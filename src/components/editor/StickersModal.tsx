import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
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
import { Feather, Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { STICKER_CATALOG, THEME, type StickerCatalogItem } from '@/constants/theme';
import type { StickerId } from '@/types/canvas';
import {
  fetchTenorStickers,
  getTenorApiKey,
  saveTenorApiKey,
  type TenorStickerItem,
} from '@/utils/tenorApi';

type StickerTab = 'studio' | 'tenor';

const TENOR_CATEGORIES = [
  { id: 'trending', label: 'Trending', query: '' },
  { id: 'love', label: 'Love', query: 'love heart' },
  { id: 'sparkle', label: 'Sparkle', query: 'sparkle aesthetic' },
  { id: 'vibes', label: 'Vibes', query: 'good vibes' },
  { id: 'party', label: 'Party', query: 'celebration confetti' },
  { id: 'arrow', label: 'Arrows', query: 'arrow pointer' },
  { id: 'minimal', label: 'Minimal', query: 'minimal aesthetic' },
  { id: 'fire', label: 'Hype', query: 'fire hype' },
];

interface StickersModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectStudioSticker: (stickerId: StickerId) => void;
  onSelectTenorSticker: (item: TenorStickerItem) => void;
}

export const StickersModal: React.FC<StickersModalProps> = ({
  visible,
  onClose,
  onSelectStudioSticker,
  onSelectTenorSticker,
}) => {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<StickerTab>('studio');

  // Tenor state
  const [apiKey, setApiKey] = useState('');
  const [keyInput, setKeyInput] = useState('');
  const [showKeyEditor, setShowKeyEditor] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [activeCategory, setActiveCategory] = useState('trending');
  const [tenorResults, setTenorResults] = useState<TenorStickerItem[]>([]);
  const [isLoadingTenor, setIsLoadingTenor] = useState(false);
  const [tenorError, setTenorError] = useState<string | null>(null);

  const loadTenor = async (keyToUse: string, query: string) => {
    if (!keyToUse.trim()) {
      setTenorResults([]);
      setTenorError(null);
      return;
    }
    setIsLoadingTenor(true);
    setTenorError(null);
    try {
      const results = await fetchTenorStickers({
        apiKey: keyToUse,
        query,
        limit: 24,
      });
      setTenorResults(results);
    } catch (err) {
      setTenorError(err instanceof Error ? err.message : 'Unable to load Tenor stickers.');
    } finally {
      setIsLoadingTenor(false);
    }
  };

  const handleModalShow = async () => {
    const existingKey = await getTenorApiKey();
    setApiKey(existingKey);
    setKeyInput(existingKey);
    if (existingKey && activeTab === 'tenor' && tenorResults.length === 0) {
      void loadTenor(existingKey, searchText);
    }
  };

  const handleSwitchTab = async (tab: StickerTab) => {
    setActiveTab(tab);
    if (tab === 'tenor') {
      const existingKey = apiKey || (await getTenorApiKey());
      if (existingKey && !apiKey) {
        setApiKey(existingKey);
        setKeyInput(existingKey);
      }
      if (existingKey && tenorResults.length === 0 && !isLoadingTenor) {
        void loadTenor(existingKey, searchText);
      }
    }
  };

  const handleSaveKey = async () => {
    const cleaned = keyInput.trim();
    await saveTenorApiKey(cleaned);
    setApiKey(cleaned);
    setShowKeyEditor(false);
    if (cleaned) {
      void loadTenor(cleaned, searchText);
    } else {
      setTenorResults([]);
    }
  };

  const handleSearchSubmit = () => {
    setActiveCategory('');
    void loadTenor(apiKey, searchText);
  };

  const handleSelectCategory = (catId: string, query: string) => {
    setActiveCategory(catId);
    setSearchText(query);
    void loadTenor(apiKey, query);
  };

  const renderStudioItem = ({ item }: { item: StickerCatalogItem }) => {
    if (item.kind === 'badge') {
      return (
        <Pressable
          onPress={() => {
            onSelectStudioSticker(item.id);
            onClose();
          }}
          style={styles.studioCard}
        >
          <View style={styles.studioPreviewBox}>
            <View
              style={[
                styles.badgePreviewPill,
                { backgroundColor: item.defaultColor },
              ]}
            >
              <Text style={styles.badgePreviewText} numberOfLines={1}>
                {item.label}
              </Text>
            </View>
          </View>
          <Text style={styles.cardLabel} numberOfLines={1}>
            {item.name}
          </Text>
        </Pressable>
      );
    }

    const iconName = (item.previewIcon ?? 'star') as keyof typeof Ionicons.glyphMap;
    return (
      <Pressable
        onPress={() => {
          onSelectStudioSticker(item.id);
          onClose();
        }}
        style={styles.studioCard}
      >
        <View style={styles.studioPreviewBox}>
          <View
            style={[
              styles.iconPreviewCircle,
              { backgroundColor: `${item.defaultColor}18` },
            ]}
          >
            <Ionicons name={iconName} size={28} color={item.defaultColor} />
          </View>
        </View>
        <Text style={styles.cardLabel} numberOfLines={1}>
          {item.name}
        </Text>
      </Pressable>
    );
  };

  const renderTenorItem = ({ item }: { item: TenorStickerItem }) => (
    <Pressable
      onPress={() => {
        onSelectTenorSticker(item);
        onClose();
      }}
      style={styles.tenorCard}
    >
      <Image
        source={{ uri: item.previewUrl }}
        style={styles.tenorImage}
        resizeMode="contain"
      />
    </Pressable>
  );

  const hasApiKey = apiKey.trim().length > 0;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onShow={() => void handleModalShow()}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={styles.backdropDismiss} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: Math.max(16, insets.bottom + 8) }]}>
          <View style={styles.handleBar} />

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.tabGroup}>
              <Pressable
                onPress={() => void handleSwitchTab('studio')}
                style={[
                  styles.tabBtn,
                  activeTab === 'studio' ? styles.tabBtnActive : null,
                ]}
              >
                <Text
                  style={[
                    styles.tabBtnText,
                    activeTab === 'studio' ? styles.tabBtnTextActive : null,
                  ]}
                >
                  Studio Stickers
                </Text>
              </Pressable>

              <Pressable
                onPress={() => void handleSwitchTab('tenor')}
                style={[
                  styles.tabBtn,
                  activeTab === 'tenor' ? styles.tabBtnActive : null,
                ]}
              >
                <Text
                  style={[
                    styles.tabBtnText,
                    activeTab === 'tenor' ? styles.tabBtnTextActive : null,
                  ]}
                >
                  Tenor Stickers
                </Text>
              </Pressable>
            </View>

            <View style={styles.headerActions}>
              {activeTab === 'tenor' && hasApiKey ? (
                <Pressable
                  onPress={() => setShowKeyEditor((prev) => !prev)}
                  style={styles.keyIconBtn}
                  hitSlop={8}
                >
                  <Feather name="key" size={15} color={THEME.textSecondary} />
                </Pressable>
              ) : null}
              <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={8}>
                <Feather name="x" size={18} color={THEME.textPrimary} />
              </Pressable>
            </View>
          </View>

          {activeTab === 'studio' ? (
            <FlatList
              key="studio-grid"
              data={STICKER_CATALOG}
              keyExtractor={(item) => item.id}
              numColumns={3}
              renderItem={renderStudioItem}
              contentContainerStyle={styles.gridContent}
              columnWrapperStyle={styles.gridRow}
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <View style={styles.tenorContainer}>
              {!hasApiKey || showKeyEditor ? (
                <View style={styles.keySetupCard}>
                  <View style={styles.keySetupHeader}>
                    <Feather name="key" size={16} color={THEME.textPrimary} />
                    <Text style={styles.keySetupTitle}>Connect Tenor Stickers</Text>
                  </View>
                  <Text style={styles.keySetupDesc}>
                    Enter your free Google Tenor API v2 key (or set{' '}
                    <Text style={styles.codeInline}>EXPO_PUBLIC_TENOR_API_KEY</Text> in{' '}
                    <Text style={styles.codeInline}>.env</Text>) to search live transparent
                    Tenor stickers.
                  </Text>
                  <TextInput
                    value={keyInput}
                    onChangeText={setKeyInput}
                    placeholder="Paste Tenor API Key..."
                    placeholderTextColor={THEME.textMuted}
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={styles.keyInput}
                  />
                  <View style={styles.keyBtnRow}>
                    {showKeyEditor ? (
                      <Pressable
                        onPress={() => setShowKeyEditor(false)}
                        style={styles.keyCancelBtn}
                      >
                        <Text style={styles.keyCancelText}>Cancel</Text>
                      </Pressable>
                    ) : null}
                    <Pressable onPress={() => void handleSaveKey()} style={styles.keySaveBtn}>
                      <Text style={styles.keySaveText}>Save & Load Stickers</Text>
                    </Pressable>
                  </View>
                </View>
              ) : null}

              {hasApiKey ? (
                <>
                  {/* Search Bar */}
                  <View style={styles.searchBar}>
                    <Feather name="search" size={16} color={THEME.textMuted} />
                    <TextInput
                      value={searchText}
                      onChangeText={setSearchText}
                      onSubmitEditing={handleSearchSubmit}
                      returnKeyType="search"
                      placeholder="Search Tenor stickers (e.g. sparkle, love)..."
                      placeholderTextColor={THEME.textMuted}
                      style={styles.searchInput}
                    />
                    {searchText.length > 0 ? (
                      <Pressable
                        onPress={() => {
                          setSearchText('');
                          setActiveCategory('trending');
                          void loadTenor(apiKey, '');
                        }}
                        hitSlop={8}
                      >
                        <Feather name="x-circle" size={16} color={THEME.textMuted} />
                      </Pressable>
                    ) : null}
                    <Pressable onPress={handleSearchSubmit} style={styles.searchGoBtn}>
                      <Text style={styles.searchGoText}>Go</Text>
                    </Pressable>
                  </View>

                  {/* Category Pills */}
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.catScroll}
                    contentContainerStyle={styles.catRow}
                  >
                    {TENOR_CATEGORIES.map((cat) => {
                      const active = activeCategory === cat.id;
                      return (
                        <Pressable
                          key={cat.id}
                          onPress={() => handleSelectCategory(cat.id, cat.query)}
                          style={[styles.catPill, active ? styles.catPillActive : null]}
                        >
                          <Text
                            style={[
                              styles.catPillText,
                              active ? styles.catPillTextActive : null,
                            ]}
                          >
                            {cat.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>

                  {isLoadingTenor ? (
                    <View style={styles.centerBox}>
                      <ActivityIndicator size="small" color={THEME.textPrimary} />
                      <Text style={styles.centerText}>Loading Tenor stickers…</Text>
                    </View>
                  ) : tenorError ? (
                    <View style={styles.centerBox}>
                      <Feather name="alert-circle" size={22} color={THEME.danger} />
                      <Text style={styles.errorText}>{tenorError}</Text>
                      <Pressable
                        onPress={() => setShowKeyEditor(true)}
                        style={styles.retryBtn}
                      >
                        <Text style={styles.retryText}>Update API Key</Text>
                      </Pressable>
                    </View>
                  ) : tenorResults.length === 0 ? (
                    <View style={styles.centerBox}>
                      <Feather name="smile" size={24} color={THEME.textMuted} />
                      <Text style={styles.centerText}>No stickers found for that search.</Text>
                    </View>
                  ) : (
                    <FlatList
                      key="tenor-grid"
                      data={tenorResults}
                      keyExtractor={(item) => item.id}
                      numColumns={3}
                      renderItem={renderTenorItem}
                      contentContainerStyle={styles.gridContent}
                      columnWrapperStyle={styles.gridRow}
                      showsVerticalScrollIndicator={false}
                    />
                  )}
                </>
              ) : null}
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.36)',
    justifyContent: 'flex-end',
  },
  backdropDismiss: {
    flex: 1,
  },
  sheet: {
    backgroundColor: THEME.surface,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderTopWidth: 1,
    borderColor: THEME.border,
    height: '74%',
    paddingTop: 10,
  },
  handleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: THEME.borderStrong,
    alignSelf: 'center',
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  tabGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  tabBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: THEME.surfaceSubtle,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  tabBtnActive: {
    backgroundColor: THEME.accent,
    borderColor: THEME.accent,
  },
  tabBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.textPrimary,
  },
  tabBtnTextActive: {
    color: THEME.accentText,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  keyIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: THEME.surfaceSubtle,
    borderWidth: 1,
    borderColor: THEME.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: THEME.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridContent: {
    padding: 14,
    gap: 10,
  },
  gridRow: {
    gap: 10,
  },
  studioCard: {
    flex: 1,
    maxWidth: '32%',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: THEME.border,
    backgroundColor: THEME.surface,
    padding: 8,
    alignItems: 'center',
  },
  studioPreviewBox: {
    width: '100%',
    height: 68,
    borderRadius: 10,
    backgroundColor: THEME.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    paddingHorizontal: 4,
  },
  badgePreviewPill: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    maxWidth: '96%',
  },
  badgePreviewText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
    color: '#FFFFFF',
  },
  iconPreviewCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: THEME.textPrimary,
  },
  tenorContainer: {
    flex: 1,
  },
  keySetupCard: {
    margin: 16,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: THEME.border,
    backgroundColor: THEME.surfaceSubtle,
  },
  keySetupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  keySetupTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.textPrimary,
  },
  keySetupDesc: {
    fontSize: 12,
    color: THEME.textSecondary,
    lineHeight: 18,
    marginBottom: 12,
  },
  codeInline: {
    fontWeight: '700',
    color: THEME.textPrimary,
  },
  keyInput: {
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: THEME.borderStrong,
    backgroundColor: THEME.surface,
    paddingHorizontal: 12,
    fontSize: 13,
    color: THEME.textPrimary,
    marginBottom: 10,
  },
  keyBtnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  keyCancelBtn: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: THEME.border,
    backgroundColor: THEME.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyCancelText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.textSecondary,
  },
  keySaveBtn: {
    flex: 2,
    height: 40,
    borderRadius: 10,
    backgroundColor: THEME.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keySaveText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.accentText,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 14,
    marginTop: 12,
    paddingHorizontal: 12,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.border,
    backgroundColor: THEME.surfaceSubtle,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: THEME.textPrimary,
  },
  searchGoBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: THEME.accent,
  },
  searchGoText: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.accentText,
  },
  catScroll: {
    flexGrow: 0,
    marginTop: 10,
  },
  catRow: {
    paddingHorizontal: 14,
    gap: 6,
  },
  catPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: THEME.border,
    backgroundColor: THEME.surface,
  },
  catPillActive: {
    backgroundColor: THEME.accent,
    borderColor: THEME.accent,
  },
  catPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.textSecondary,
  },
  catPillTextActive: {
    color: THEME.accentText,
  },
  tenorCard: {
    flex: 1,
    maxWidth: '32%',
    aspectRatio: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.border,
    backgroundColor: THEME.surfaceSubtle,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tenorImage: {
    width: '100%',
    height: '100%',
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 10,
  },
  centerText: {
    fontSize: 13,
    color: THEME.textMuted,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 13,
    color: THEME.danger,
    textAlign: 'center',
  },
  retryBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: THEME.accent,
  },
  retryText: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.accentText,
  },
});
