import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { INSTAGRAM_TEMPLATES } from '@/constants/templates';
import { CANVAS_PRESETS, THEME } from '@/constants/theme';
import { useCanvasStore } from '@/store/useCanvasStore';
import type { CanvasPreset, DraftSummary, InstagramTemplate } from '@/types/canvas';
import {
  deleteDraftDocument,
  listDraftSummaries,
  loadDraftDocument,
  persistAssetUri,
} from '@/utils/draftStorage';

function formatRelativeTime(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function getPreviewBoxDimensions(width: number, height: number): { w: number; h: number } {
  const maxSize = 44;
  const ratio = width / Math.max(1, height);
  if (ratio >= 1) {
    return { w: maxSize, h: Math.max(20, Math.round(maxSize / ratio)) };
  }
  return { w: Math.max(20, Math.round(maxSize * ratio)), h: maxSize };
}

export default function StudioScreen() {
  const insets = useSafeAreaInsets();
  const initNewCanvas = useCanvasStore((s) => s.initNewCanvas);
  const initFromTemplate = useCanvasStore((s) => s.initFromTemplate);
  const loadDraft = useCanvasStore((s) => s.loadDraft);

  const [drafts, setDrafts] = useState<DraftSummary[]>([]);
  const [isLoadingDrafts, setIsLoadingDrafts] = useState(true);
  const [isImporting, setIsImporting] = useState(false);
  const [templateFilter, setTemplateFilter] = useState<'All' | 'Post' | 'Carousel' | 'Story'>('All');

  const [customModalVisible, setCustomModalVisible] = useState(false);
  const [customWidth, setCustomWidth] = useState('1080');
  const [customHeight, setCustomHeight] = useState('1350');

  const refreshDrafts = useCallback(async () => {
    setIsLoadingDrafts(true);
    const items = await listDraftSummaries();
    setDrafts(items);
    setIsLoadingDrafts(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refreshDrafts();
    }, [refreshDrafts])
  );

  const handleBlankCanvas = () => {
    initNewCanvas(
      { width: 1080, height: 1080, backgroundColor: '#FFFFFF' },
      'Blank Canvas'
    );
    router.push('/editor');
  };

  const handleSelectPreset = (preset: CanvasPreset) => {
    initNewCanvas(
      {
        width: preset.width,
        height: preset.height,
        backgroundColor: '#FFFFFF',
      },
      preset.label
    );
    router.push('/editor');
  };

  const handleSelectTemplate = (template: InstagramTemplate) => {
    initFromTemplate(template);
    router.push('/editor');
  };

  const filteredTemplates =
    templateFilter === 'All'
      ? INSTAGRAM_TEMPLATES
      : INSTAGRAM_TEMPLATES.filter((t) => t.category === templateFilter);

  const handleCreateCustom = () => {
    const parsedW = Number.parseInt(customWidth, 10);
    const parsedH = Number.parseInt(customHeight, 10);

    if (
      Number.isNaN(parsedW) ||
      Number.isNaN(parsedH) ||
      parsedW < 100 ||
      parsedH < 100 ||
      parsedW > 4096 ||
      parsedH > 4096
    ) {
      Alert.alert(
        'Invalid dimensions',
        'Please enter width and height values between 100 and 4096 pixels.'
      );
      return;
    }

    setCustomModalVisible(false);
    initNewCanvas(
      {
        width: parsedW,
        height: parsedH,
        backgroundColor: '#FFFFFF',
      },
      `Custom ${parsedW}×${parsedH}`
    );
    router.push('/editor');
  };

  const handleImportPhoto = async () => {
    if (isImporting) return;
    setIsImporting(true);
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          'Permission required',
          'Please allow photo library access to import a photo for editing.'
        );
        setIsImporting(false);
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 1,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        setIsImporting(false);
        return;
      }

      const asset = result.assets[0];
      const persistedUri = await persistAssetUri(asset.uri);
      const rawW = asset.width > 0 ? asset.width : 1080;
      const rawH = asset.height > 0 ? asset.height : 1080;

      const maxEdge = 1440;
      const scaleFactor = Math.max(rawW, rawH) > maxEdge ? maxEdge / Math.max(rawW, rawH) : 1;
      const canvasW = Math.max(320, Math.round(rawW * scaleFactor));
      const canvasH = Math.max(320, Math.round(rawH * scaleFactor));

      initNewCanvas(
        {
          width: canvasW,
          height: canvasH,
          backgroundColor: '#FFFFFF',
        },
        'Photo Edit',
        {
          uri: persistedUri,
          naturalWidth: rawW,
          naturalHeight: rawH,
          name: 'Imported Photo',
        }
      );

      router.push('/editor');
    } catch {
      Alert.alert('Import failed', 'Unable to open the selected image.');
    } finally {
      setIsImporting(false);
    }
  };

  const handleOpenDraft = async (summary: DraftSummary) => {
    const doc = await loadDraftDocument(summary.id);
    if (!doc) {
      Alert.alert('Draft unavailable', 'This draft file could not be loaded.');
      await deleteDraftDocument(summary.id);
      void refreshDrafts();
      return;
    }
    loadDraft(doc);
    router.push('/editor');
  };

  const handleDeleteDraft = (summary: DraftSummary) => {
    Alert.alert('Delete Draft', `Remove "${summary.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteDraftDocument(summary.id);
          void refreshDrafts();
        },
      },
    ]);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Top Header */}
      <View style={styles.header}>
        <View style={styles.headerLeftRow}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backBtn}
            hitSlop={8}
          >
            <Feather name="arrow-left" size={18} color={THEME.textPrimary} />
          </Pressable>
          <View>
            <Text style={styles.appTitle}>Canvas Studio</Text>
            <Text style={styles.appSubtitle}>Templates & Drafts</Text>
          </View>
        </View>
        <Pressable onPress={handleBlankCanvas} style={styles.blankCta}>
          <Feather name="plus" size={16} color={THEME.accentText} />
          <Text style={styles.blankCtaText}>Blank</Text>
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(24, insets.bottom + 16) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Import Photo Primary Card */}
        <Pressable
          onPress={handleImportPhoto}
          disabled={isImporting}
          style={styles.importCard}
        >
          <View style={styles.importIconCircle}>
            {isImporting ? (
              <ActivityIndicator size="small" color={THEME.textPrimary} />
            ) : (
              <Feather name="image" size={20} color={THEME.textPrimary} />
            )}
          </View>
          <View style={styles.importMeta}>
            <Text style={styles.importTitle}>Import Photo to Edit</Text>
            <Text style={styles.importSub}>
              Auto-sizes canvas to match your photo’s exact aspect ratio
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color={THEME.textMuted} />
        </Pressable>

        {/* Aspect Ratio Presets */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick-Start Presets</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.presetsRow}
        >
          {CANVAS_PRESETS.map((preset) => {
            const box = getPreviewBoxDimensions(preset.width, preset.height);
            return (
              <Pressable
                key={preset.id}
                onPress={() => handleSelectPreset(preset)}
                style={styles.presetCard}
              >
                <View style={styles.presetStage}>
                  <View
                    style={[
                      styles.presetFrame,
                      { width: box.w, height: box.h },
                    ]}
                  />
                </View>
                <Text style={styles.presetLabel} numberOfLines={1}>
                  {preset.label}
                </Text>
                <Text style={styles.presetSub}>
                  {preset.aspectRatioLabel} · {preset.subtitle}
                </Text>
              </Pressable>
            );
          })}

          <Pressable
            onPress={() => setCustomModalVisible(true)}
            style={styles.presetCard}
          >
            <View style={styles.presetStage}>
              <View style={styles.customPlusBox}>
                <Feather name="sliders" size={18} color={THEME.textPrimary} />
              </View>
            </View>
            <Text style={styles.presetLabel}>Custom Size</Text>
            <Text style={styles.presetSub}>Width × Height px</Text>
          </Pressable>
        </ScrollView>

        {/* Instagram Templates */}
        <View style={[styles.sectionHeader, { marginTop: 26 }]}>
          <Text style={styles.sectionTitle}>Instagram Templates</Text>
          <View style={styles.filterPills}>
            {(['All', 'Post', 'Carousel', 'Story'] as const).map((cat) => {
              const active = templateFilter === cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => setTemplateFilter(cat)}
                  style={[styles.filterPill, active ? styles.filterPillActive : null]}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      active ? styles.filterPillTextActive : null,
                    ]}
                  >
                    {cat}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.presetsRow}
        >
          {filteredTemplates.map((tpl) => {
            const box = getPreviewBoxDimensions(
              tpl.canvasConfig.width,
              tpl.canvasConfig.height
            );
            const bgColor = tpl.canvasConfig.backgroundGradient
              ? tpl.canvasConfig.backgroundGradient.colors[0]
              : tpl.canvasConfig.backgroundColor;
            const isDark =
              bgColor === '#111827' ||
              tpl.canvasConfig.backgroundGradient?.id === 'midnight-ink';

            return (
              <Pressable
                key={tpl.id}
                onPress={() => handleSelectTemplate(tpl)}
                style={styles.templateCard}
              >
                <View style={[styles.templateStage, { backgroundColor: bgColor }]}>
                  <View
                    style={[
                      styles.templateMiniCard,
                      {
                        width: Math.round(box.w * 1.45),
                        height: Math.round(box.h * 1.45),
                        borderColor: isDark ? 'rgba(255,255,255,0.28)' : THEME.borderStrong,
                        backgroundColor: isDark
                          ? 'rgba(255,255,255,0.08)'
                          : 'rgba(255,255,255,0.78)',
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.templateMiniLine,
                        { backgroundColor: isDark ? '#FFFFFF' : '#111827' },
                      ]}
                    />
                    <View
                      style={[
                        styles.templateMiniSubLine,
                        {
                          backgroundColor: isDark
                            ? 'rgba(255,255,255,0.5)'
                            : '#9CA3AF',
                        },
                      ]}
                    />
                  </View>
                  <View style={styles.templateBadge}>
                    <Text style={styles.templateBadgeText}>{tpl.aspectLabel}</Text>
                  </View>
                </View>
                <Text style={styles.presetLabel} numberOfLines={1}>
                  {tpl.title}
                </Text>
                <Text style={styles.presetSub}>
                  {tpl.category} · {tpl.layers.length} layers
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Recent Drafts */}
        <View style={[styles.sectionHeader, { marginTop: 26 }]}>
          <Text style={styles.sectionTitle}>Recent Drafts</Text>
          {drafts.length > 0 ? (
            <Text style={styles.sectionCount}>{drafts.length}</Text>
          ) : null}
        </View>

        {isLoadingDrafts ? (
          <View style={styles.emptyBox}>
            <ActivityIndicator size="small" color={THEME.textPrimary} />
          </View>
        ) : drafts.length === 0 ? (
          <View style={styles.emptyBox}>
            <Feather name="folder" size={26} color={THEME.textMuted} />
            <Text style={styles.emptyTitle}>No saved drafts yet</Text>
            <Text style={styles.emptySub}>
              Start a blank canvas or import a photo. Your edits save automatically when you leave the editor.
            </Text>
          </View>
        ) : (
          <View style={styles.draftsGrid}>
            {drafts.map((draft) => (
              <Pressable
                key={draft.id}
                onPress={() => void handleOpenDraft(draft)}
                style={styles.draftCard}
              >
                <View
                  style={[
                    styles.draftThumbWrap,
                    { backgroundColor: draft.backgroundColor },
                  ]}
                >
                  {draft.thumbnailUri ? (
                    <Image
                      source={{ uri: draft.thumbnailUri }}
                      style={styles.draftThumb}
                      resizeMode="contain"
                    />
                  ) : (
                    <Feather name="file" size={22} color={THEME.textMuted} />
                  )}

                  <Pressable
                    onPress={(e) => {
                      e.stopPropagation();
                      handleDeleteDraft(draft);
                    }}
                    style={styles.draftDeleteBtn}
                    hitSlop={6}
                  >
                    <Feather name="trash-2" size={13} color={THEME.textSecondary} />
                  </Pressable>
                </View>

                <View style={styles.draftMeta}>
                  <Text style={styles.draftTitle} numberOfLines={1}>
                    {draft.title}
                  </Text>
                  <Text style={styles.draftSub}>
                    {draft.width}×{draft.height} · {formatRelativeTime(draft.updatedAt)}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Custom Dimensions Modal */}
      <Modal
        visible={customModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCustomModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Custom Canvas</Text>
              <Pressable onPress={() => setCustomModalVisible(false)} hitSlop={8}>
                <Feather name="x" size={18} color={THEME.textPrimary} />
              </Pressable>
            </View>

            <View style={styles.inputRow}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Width (px)</Text>
                <TextInput
                  value={customWidth}
                  onChangeText={setCustomWidth}
                  keyboardType="number-pad"
                  maxLength={4}
                  style={styles.input}
                  placeholder="1080"
                  placeholderTextColor={THEME.textMuted}
                />
              </View>
              <Text style={styles.multiplySign}>×</Text>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Height (px)</Text>
                <TextInput
                  value={customHeight}
                  onChangeText={setCustomHeight}
                  keyboardType="number-pad"
                  maxLength={4}
                  style={styles.input}
                  placeholder="1350"
                  placeholderTextColor={THEME.textMuted}
                />
              </View>
            </View>

            <Pressable onPress={handleCreateCustom} style={styles.modalPrimaryBtn}>
              <Text style={styles.modalPrimaryText}>Create Canvas</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
    backgroundColor: THEME.surface,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  headerLeftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: THEME.surfaceSubtle,
    borderWidth: 1,
    borderColor: THEME.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: THEME.textPrimary,
    letterSpacing: -0.3,
  },
  appSubtitle: {
    fontSize: 12,
    color: THEME.textMuted,
    marginTop: 1,
  },
  blankCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: THEME.accent,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
  },
  blankCtaText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.accentText,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 18,
  },
  importCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    padding: 14,
    borderRadius: 14,
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  importIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: THEME.surfaceSubtle,
    borderWidth: 1,
    borderColor: THEME.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  importMeta: {
    flex: 1,
    marginRight: 8,
  },
  importTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.textPrimary,
  },
  importSub: {
    fontSize: 12,
    color: THEME.textMuted,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 22,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.textPrimary,
  },
  sectionCount: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.textMuted,
  },
  presetsRow: {
    paddingHorizontal: 20,
    gap: 10,
  },
  presetCard: {
    width: 132,
    padding: 12,
    borderRadius: 14,
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  presetStage: {
    height: 68,
    borderRadius: 10,
    backgroundColor: THEME.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  presetFrame: {
    backgroundColor: THEME.surface,
    borderWidth: 1.5,
    borderColor: THEME.textPrimary,
    borderRadius: 4,
  },
  customPlusBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: THEME.borderStrong,
    backgroundColor: THEME.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.textPrimary,
  },
  presetSub: {
    fontSize: 11,
    color: THEME.textMuted,
    marginTop: 2,
  },
  filterPills: {
    flexDirection: 'row',
    gap: 6,
  },
  filterPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  filterPillActive: {
    backgroundColor: THEME.accent,
    borderColor: THEME.accent,
  },
  filterPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: THEME.textSecondary,
  },
  filterPillTextActive: {
    color: THEME.accentText,
  },
  templateCard: {
    width: 148,
    padding: 10,
    borderRadius: 14,
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  templateStage: {
    height: 98,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: THEME.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    position: 'relative',
    overflow: 'hidden',
  },
  templateMiniCard: {
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    gap: 4,
  },
  templateMiniLine: {
    width: '72%',
    height: 4,
    borderRadius: 2,
  },
  templateMiniSubLine: {
    width: '48%',
    height: 3,
    borderRadius: 2,
  },
  templateBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderWidth: 1,
    borderColor: THEME.border,
  },
  templateBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: THEME.textPrimary,
  },
  emptyBox: {
    marginHorizontal: 20,
    paddingVertical: 36,
    paddingHorizontal: 24,
    borderRadius: 16,
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: THEME.border,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.textPrimary,
    marginTop: 10,
  },
  emptySub: {
    fontSize: 12,
    color: THEME.textMuted,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
  },
  draftsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    gap: 12,
  },
  draftCard: {
    width: '48%',
    borderRadius: 14,
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: THEME.border,
    overflow: 'hidden',
  },
  draftThumbWrap: {
    height: 130,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  draftThumb: {
    width: '100%',
    height: '100%',
  },
  draftDeleteBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderWidth: 1,
    borderColor: THEME.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  draftMeta: {
    padding: 10,
  },
  draftTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.textPrimary,
  },
  draftSub: {
    fontSize: 11,
    color: THEME.textMuted,
    marginTop: 2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.42)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    backgroundColor: THEME.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: THEME.border,
    padding: 18,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.textPrimary,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    marginBottom: 18,
  },
  inputGroup: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.textSecondary,
    marginBottom: 6,
  },
  input: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: THEME.border,
    backgroundColor: THEME.surfaceSubtle,
    paddingHorizontal: 12,
    fontSize: 15,
    fontWeight: '600',
    color: THEME.textPrimary,
  },
  multiplySign: {
    fontSize: 18,
    fontWeight: '600',
    color: THEME.textMuted,
    paddingBottom: 10,
  },
  modalPrimaryBtn: {
    height: 46,
    borderRadius: 12,
    backgroundColor: THEME.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalPrimaryText: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.accentText,
  },
});
