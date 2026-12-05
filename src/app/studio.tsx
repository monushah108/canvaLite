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
  Text,
  TextInput,
  View,
} from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppLogoMark } from '@/components/ui/AppLogoMark';
import {
  BACKGROUND_GRADIENTS,
  CANVAS_PRESETS,
  SHAPE_OPTIONS,
  STICKER_CATALOG,
  THEME,
  type ShapeOptionItem,
  type StickerCatalogItem,
} from '@/constants/theme';
import { useCanvasStore } from '@/store/useCanvasStore';
import type { CanvasPreset, DraftSummary } from '@/types/canvas';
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
  const addShapeLayer = useCanvasStore((s) => s.addShapeLayer);
  const addStickerLayer = useCanvasStore((s) => s.addStickerLayer);
  const loadDraft = useCanvasStore((s) => s.loadDraft);

  const [drafts, setDrafts] = useState<DraftSummary[]>([]);
  const [isLoadingDrafts, setIsLoadingDrafts] = useState(true);
  const [isImporting, setIsImporting] = useState(false);
  const [elementFilter, setElementFilter] = useState<'Shapes' | 'Badges'>('Shapes');

  const [customModalVisible, setCustomModalVisible] = useState(false);
  const [customWidth, setCustomWidth] = useState('1080');
  const [customHeight, setCustomHeight] = useState('1350');
  const [pendingDeleteDraft, setPendingDeleteDraft] = useState<DraftSummary | null>(null);
  const [isDeletingDraft, setIsDeletingDraft] = useState(false);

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
    const aura = BACKGROUND_GRADIENTS[0];
    initNewCanvas(
      {
        width: 1080,
        height: 1080,
        backgroundColor: aura.colors[0],
        backgroundGradient: aura,
      },
      'Creative Canvas'
    );
    router.push('/editor');
  };

  const handleSelectPreset = (preset: CanvasPreset) => {
    const aura = BACKGROUND_GRADIENTS[1];
    initNewCanvas(
      {
        width: preset.width,
        height: preset.height,
        backgroundColor: aura.colors[0],
        backgroundGradient: aura,
      },
      preset.label
    );
    router.push('/editor');
  };

  const handleSelectShapeElement = (item: ShapeOptionItem) => {
    const aura = BACKGROUND_GRADIENTS[1];
    initNewCanvas(
      {
        width: 1080,
        height: 1080,
        backgroundColor: aura.colors[0],
        backgroundGradient: aura,
      },
      item.label
    );
    addShapeLayer({ shapeType: item.id, fillColor: item.defaultColor });
    router.push('/editor');
  };

  const handleSelectStickerElement = (item: StickerCatalogItem) => {
    const aura = BACKGROUND_GRADIENTS[0];
    initNewCanvas(
      {
        width: 1080,
        height: 1080,
        backgroundColor: aura.colors[0],
        backgroundGradient: aura,
      },
      item.name
    );
    addStickerLayer({ stickerId: item.id });
    router.push('/editor');
  };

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
      const scaleFactor =
        Math.max(rawW, rawH) > maxEdge ? maxEdge / Math.max(rawW, rawH) : 1;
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
    setPendingDeleteDraft(summary);
  };

  const handleConfirmDeleteDraft = async () => {
    if (!pendingDeleteDraft || isDeletingDraft) return;
    const targetId = pendingDeleteDraft.id;
    setIsDeletingDraft(true);
    try {
      await deleteDraftDocument(targetId);
      setDrafts((prev) => prev.filter((item) => item.id !== targetId));
      setPendingDeleteDraft(null);
    } finally {
      setIsDeletingDraft(false);
    }
  };

  return (
    <View className="flex-1 bg-canvasBg" style={{ paddingTop: insets.top }}>
      {/* Top Header */}
      <View className="flex-row items-center justify-between px-[18px] py-3.5 bg-white border-b border-canvasBorder">
        <View className="flex-row items-center gap-3">
          <Pressable
            onPress={() => router.back()}
            className="w-9 h-9 rounded-[10px] bg-canvasSubtle border border-canvasBorder items-center justify-center"
            hitSlop={8}
          >
            <Feather name="arrow-left" size={18} color={THEME.textPrimary} />
          </Pressable>
          <AppLogoMark size="sm" showWordmark />
        </View>
        <Pressable
          onPress={handleBlankCanvas}
          className="flex-row items-center gap-1.5 bg-inkPrimary px-3.5 py-[9px] rounded-full"
        >
          <Feather name="plus" size={16} color={THEME.accentText} />
          <Text className="text-[13px] font-semibold text-white">Blank</Text>
        </Pressable>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="pt-[18px]"
        contentContainerStyle={{ paddingBottom: Math.max(24, insets.bottom + 16) }}
        showsVerticalScrollIndicator={false}
      >
        {/* Import Photo Primary Card */}
        <Pressable
          onPress={handleImportPhoto}
          disabled={isImporting}
          className="flex-row items-center mx-5 p-3.5 rounded-[14px] bg-white border border-canvasBorder"
        >
          <View className="w-[42px] h-[42px] rounded-xl bg-canvasSubtle border border-canvasBorder items-center justify-center mr-3">
            {isImporting ? (
              <ActivityIndicator size="small" color={THEME.textPrimary} />
            ) : (
              <Feather name="image" size={20} color={THEME.textPrimary} />
            )}
          </View>
          <View className="flex-1 mr-2">
            <Text className="text-[15px] font-bold text-inkPrimary">Import Photo to Edit</Text>
            <Text className="text-xs text-inkMuted mt-0.5">
              Auto-sizes canvas to match your photo’s exact aspect ratio
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color={THEME.textMuted} />
        </Pressable>

        {/* Aspect Ratio Presets */}
        <View className="flex-row items-center justify-between px-5 mt-[22px] mb-3">
          <Text className="text-[15px] font-bold text-inkPrimary">Quick-Start Presets</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="px-5 gap-2.5"
        >
          {CANVAS_PRESETS.map((preset) => {
            const box = getPreviewBoxDimensions(preset.width, preset.height);
            return (
              <Pressable
                key={preset.id}
                onPress={() => handleSelectPreset(preset)}
                className="w-[132px] p-3 rounded-[14px] bg-white border border-canvasBorder"
              >
                <View className="h-[68px] rounded-[10px] bg-canvasSubtle items-center justify-center mb-2.5">
                  <View
                    className="rounded border-[1.5px] border-inkPrimary bg-white"
                    style={{ width: box.w, height: box.h }}
                  />
                </View>
                <Text className="text-[13px] font-bold text-inkPrimary" numberOfLines={1}>
                  {preset.label}
                </Text>
                <Text className="text-[11px] text-inkMuted mt-0.5">
                  {preset.aspectRatioLabel} · {preset.subtitle}
                </Text>
              </Pressable>
            );
          })}

          <Pressable
            onPress={() => setCustomModalVisible(true)}
            className="w-[132px] p-3 rounded-[14px] bg-white border border-canvasBorder"
          >
            <View className="h-[68px] rounded-[10px] bg-canvasSubtle items-center justify-center mb-2.5">
              <View className="w-11 h-11 rounded-[10px] border border-dashed border-canvasBorderStrong items-center justify-center">
                <Feather name="sliders" size={18} color={THEME.textPrimary} />
              </View>
            </View>
            <Text className="text-[13px] font-bold text-inkPrimary">Custom Size</Text>
            <Text className="text-[11px] text-inkMuted mt-0.5">Width × Height px</Text>
          </Pressable>
        </ScrollView>

        {/* Design Elements */}
        <View className="flex-row items-center justify-between px-5 mt-[26px] mb-3">
          <Text className="text-[15px] font-bold text-inkPrimary">Design Elements</Text>
          <View className="flex-row gap-1.5">
            {(['Shapes', 'Badges'] as const).map((cat) => {
              const active = elementFilter === cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => setElementFilter(cat)}
                  className={`px-2.5 py-1 rounded-full border ${
                    active
                      ? 'bg-inkPrimary border-inkPrimary'
                      : 'bg-canvasSubtle border-canvasBorder'
                  }`}
                >
                  <Text
                    className={`text-[11px] font-semibold ${
                      active ? 'text-white' : 'text-inkSecondary'
                    }`}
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
          contentContainerClassName="px-5 gap-2.5"
        >
          {elementFilter === 'Shapes'
            ? SHAPE_OPTIONS.map((shape) => (
                <Pressable
                  key={shape.id}
                  onPress={() => handleSelectShapeElement(shape)}
                  className="w-[112px] p-2.5 rounded-[14px] bg-white border border-canvasBorder"
                >
                  <View className="h-[76px] rounded-[10px] bg-canvasSubtle border border-canvasBorder items-center justify-center mb-2 px-1.5">
                    <Ionicons name={shape.icon} size={30} color={shape.defaultColor} />
                  </View>
                  <Text className="text-[13px] font-bold text-inkPrimary" numberOfLines={1}>
                    {shape.label}
                  </Text>
                  <Text className="text-[11px] text-inkMuted mt-0.5">Shape Element</Text>
                </Pressable>
              ))
            : STICKER_CATALOG.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => handleSelectStickerElement(item)}
                  className="w-[112px] p-2.5 rounded-[14px] bg-white border border-canvasBorder"
                >
                  <View className="h-[76px] rounded-[10px] bg-canvasSubtle border border-canvasBorder items-center justify-center mb-2 px-1.5">
                    {item.kind === 'badge' ? (
                      <View
                        className="px-2 py-1 rounded-full max-w-[86px]"
                        style={{ backgroundColor: item.defaultColor }}
                      >
                        <Text
                          className="text-[9px] font-extrabold text-white tracking-wide"
                          numberOfLines={1}
                        >
                          {item.label}
                        </Text>
                      </View>
                    ) : (
                      <Ionicons
                        name={item.previewIcon ?? 'sparkles'}
                        size={28}
                        color={item.defaultColor}
                      />
                    )}
                  </View>
                  <Text className="text-[13px] font-bold text-inkPrimary" numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text className="text-[11px] text-inkMuted mt-0.5">
                    {item.kind === 'badge' ? 'Badge' : 'Graphic'}
                  </Text>
                </Pressable>
              ))}
        </ScrollView>

        {/* Recent Drafts */}
        <View className="flex-row items-center justify-between px-5 mt-[26px] mb-3">
          <Text className="text-[15px] font-bold text-inkPrimary">Recent Drafts</Text>
          {drafts.length > 0 ? (
            <Text className="text-xs font-semibold text-inkMuted">{drafts.length}</Text>
          ) : null}
        </View>

        {isLoadingDrafts ? (
          <View className="mx-5 py-9 px-6 rounded-2xl bg-white border border-canvasBorder items-center">
            <ActivityIndicator size="small" color={THEME.textPrimary} />
          </View>
        ) : drafts.length === 0 ? (
          <View className="mx-5 py-9 px-6 rounded-2xl bg-white border border-canvasBorder items-center">
            <Feather name="folder" size={26} color={THEME.textMuted} />
            <Text className="text-sm font-bold text-inkPrimary mt-2.5">
              No saved drafts yet
            </Text>
            <Text className="text-xs text-inkMuted text-center mt-1 leading-[18px]">
              Start a blank canvas or import a photo. Your edits save automatically when you leave the editor.
            </Text>
          </View>
        ) : (
          <View className="flex-row flex-wrap px-5 gap-3">
            {drafts.map((draft) => (
              <View
                key={draft.id}
                className="w-[48%] rounded-[14px] bg-white border border-canvasBorder overflow-hidden relative"
              >
                <Pressable onPress={() => void handleOpenDraft(draft)}>
                  <View
                    className="h-[130px] border-b border-canvasBorder items-center justify-center"
                    style={{ backgroundColor: draft.backgroundColor }}
                  >
                    {draft.thumbnailUri ? (
                      <Image
                        source={{ uri: draft.thumbnailUri }}
                        className="w-full h-full"
                        resizeMode="contain"
                      />
                    ) : (
                      <Feather name="file" size={22} color={THEME.textMuted} />
                    )}
                  </View>

                  <View className="p-2.5">
                    <Text className="text-[13px] font-bold text-inkPrimary" numberOfLines={1}>
                      {draft.title}
                    </Text>
                    <Text className="text-[11px] text-inkMuted mt-0.5">
                      {draft.width}×{draft.height} · {formatRelativeTime(draft.updatedAt)}
                    </Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={() => handleDeleteDraft(draft)}
                  className="absolute top-2 right-2 z-20 w-7 h-7 rounded-full bg-white/95 border border-canvasBorder items-center justify-center shadow-sm"
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${draft.title}`}
                >
                  <Feather name="trash-2" size={14} color={THEME.danger} />
                </Pressable>
              </View>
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
          className="flex-1 bg-inkPrimary/40 justify-center px-6"
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View className="bg-white rounded-[18px] p-[18px] border border-canvasBorder">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-base font-bold text-inkPrimary">Custom Canvas</Text>
              <Pressable onPress={() => setCustomModalVisible(false)} hitSlop={8}>
                <Feather name="x" size={18} color={THEME.textPrimary} />
              </Pressable>
            </View>

            <View className="flex-row items-center gap-2.5 mb-[18px]">
              <View className="flex-1">
                <Text className="text-xs font-semibold text-inkSecondary mb-1.5">
                  Width (px)
                </Text>
                <TextInput
                  value={customWidth}
                  onChangeText={setCustomWidth}
                  keyboardType="number-pad"
                  maxLength={4}
                  className="h-11 rounded-[10px] border border-canvasBorderStrong bg-canvasSubtle px-3 text-[15px] font-semibold text-inkPrimary"
                  placeholder="1080"
                  placeholderTextColor={THEME.textMuted}
                />
              </View>
              <Text className="text-base text-inkMuted mt-5">×</Text>
              <View className="flex-1">
                <Text className="text-xs font-semibold text-inkSecondary mb-1.5">
                  Height (px)
                </Text>
                <TextInput
                  value={customHeight}
                  onChangeText={setCustomHeight}
                  keyboardType="number-pad"
                  maxLength={4}
                  className="h-11 rounded-[10px] border border-canvasBorderStrong bg-canvasSubtle px-3 text-[15px] font-semibold text-inkPrimary"
                  placeholder="1350"
                  placeholderTextColor={THEME.textMuted}
                />
              </View>
            </View>

            <Pressable
              onPress={handleCreateCustom}
              className="h-[46px] rounded-xl bg-inkPrimary items-center justify-center"
            >
              <Text className="text-sm font-bold text-white">Create Canvas</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Delete Project Confirmation Modal */}
      <Modal
        visible={pendingDeleteDraft !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setPendingDeleteDraft(null)}
      >
        <View className="flex-1 bg-inkPrimary/40 justify-center px-6">
          <View className="bg-white rounded-[18px] p-[18px] border border-canvasBorder">
            <Text className="text-base font-bold text-inkPrimary">Delete Project?</Text>
            <Text className="text-xs text-inkMuted mt-1.5 leading-[18px]">
              Remove &quot;{pendingDeleteDraft?.title}&quot; from your recent projects? This cannot be undone.
            </Text>

            <View className="flex-row gap-2.5 mt-4">
              <Pressable
                onPress={() => setPendingDeleteDraft(null)}
                disabled={isDeletingDraft}
                className="flex-1 h-11 rounded-xl border border-canvasBorderStrong bg-canvasSubtle items-center justify-center"
              >
                <Text className="text-sm font-semibold text-inkPrimary">Cancel</Text>
              </Pressable>

              <Pressable
                onPress={() => void handleConfirmDeleteDraft()}
                disabled={isDeletingDraft}
                className="flex-1 h-11 rounded-xl bg-red-600 items-center justify-center"
              >
                {isDeletingDraft ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text className="text-sm font-bold text-white">Delete</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
