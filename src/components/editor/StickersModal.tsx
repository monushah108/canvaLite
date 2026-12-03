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
  getTenorApiKey,
  saveTenorApiKey,
  searchStickers,
  type RemoteStickerItem,
} from '@/utils/tenorApi';

type StickerTab = 'discover' | 'studio';

const STICKER_CATEGORIES = [
  { id: 'trending', label: 'Trending', query: '' },
  { id: 'love', label: 'Love', query: 'love' },
  { id: 'sparkle', label: 'Sparkle', query: 'sparkle' },
  { id: 'cute', label: 'Cute', query: 'cute' },
  { id: 'cat', label: 'Cats', query: 'cat' },
  { id: 'happy', label: 'Happy', query: 'happy' },
  { id: 'fire', label: 'Fire', query: 'fire' },
  { id: 'aesthetic', label: 'Aesthetic', query: 'flower' },
];

interface StickersModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectStudioSticker: (stickerId: StickerId) => void;
  onSelectRemoteSticker: (item: RemoteStickerItem) => void;
}

export const StickersModal: React.FC<StickersModalProps> = ({
  visible,
  onClose,
  onSelectStudioSticker,
  onSelectRemoteSticker,
}) => {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<StickerTab>('discover');

  const [tenorKey, setTenorKey] = useState('');
  const [keyInput, setKeyInput] = useState('');
  const [showKeyEditor, setShowKeyEditor] = useState(false);

  const [searchText, setSearchText] = useState('');
  const [activeCategory, setActiveCategory] = useState('trending');
  const [remoteResults, setRemoteResults] = useState<RemoteStickerItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [studioSearch, setStudioSearch] = useState('');

  const runStickerSearch = async (query: string, keyOverride?: string) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const results = await searchStickers({
        query,
        tenorApiKey: keyOverride ?? tenorKey,
        limit: 24,
      });
      setRemoteResults(results);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load stickers.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleModalShow = async () => {
    const existingKey = await getTenorApiKey();
    setTenorKey(existingKey);
    setKeyInput(existingKey);
    if (remoteResults.length === 0 && !isLoading) {
      void runStickerSearch(searchText, existingKey);
    }
  };

  const handleSaveKey = async () => {
    const cleaned = keyInput.trim();
    await saveTenorApiKey(cleaned);
    setTenorKey(cleaned);
    setShowKeyEditor(false);
    void runStickerSearch(searchText, cleaned);
  };

  const handleSearchSubmit = () => {
    setActiveCategory('');
    void runStickerSearch(searchText);
  };

  const handleSelectCategory = (catId: string, query: string) => {
    setActiveCategory(catId);
    setSearchText(query);
    void runStickerSearch(query);
  };

  const filteredStudioItems = studioSearch.trim()
    ? STICKER_CATALOG.filter(
        (item) =>
          item.name.toLowerCase().includes(studioSearch.trim().toLowerCase()) ||
          item.label.toLowerCase().includes(studioSearch.trim().toLowerCase())
      )
    : STICKER_CATALOG;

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

  const renderRemoteItem = ({ item }: { item: RemoteStickerItem }) => (
    <Pressable
      onPress={() => {
        onSelectRemoteSticker(item);
        onClose();
      }}
      style={styles.remoteCard}
    >
      <View style={styles.remotePreviewWrap}>
        <Image
          source={{ uri: item.previewUrl }}
          style={styles.remoteImage}
          resizeMode="contain"
        />
      </View>
      <Text style={styles.cardLabel} numberOfLines={1}>
        {item.title}
      </Text>
    </Pressable>
  );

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

          {/* Header Tabs */}
          <View style={styles.header}>
            <View style={styles.tabGroup}>
              <Pressable
                onPress={() => setActiveTab('discover')}
                style={[
                  styles.tabBtn,
                  activeTab === 'discover' ? styles.tabBtnActive : null,
                ]}
              >
                <Text
                  style={[
                    styles.tabBtnText,
                    activeTab === 'discover' ? styles.tabBtnTextActive : null,
                  ]}
                >
                  Discover Stickers
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setActiveTab('studio')}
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
                  IG Badges
                </Text>
              </Pressable>
            </View>

            <View style={styles.headerActions}>
              {activeTab === 'discover' ? (
                <Pressable
                  onPress={() => setShowKeyEditor((prev) => !prev)}
                  style={[
                    styles.keyIconBtn,
                    tenorKey ? styles.keyIconBtnActive : null,
                  ]}
                  hitSlop={8}
                >
                  <Feather
                    name="key"
                    size={14}
                    color={tenorKey ? THEME.accentText : THEME.textSecondary}
                  />
                </Pressable>
              ) : null}
              <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={8}>
                <Feather name="x" size={18} color={THEME.textPrimary} />
              </Pressable>
            </View>
          </View>

          {activeTab === 'discover' ? (
            <View style={styles.flexOne}>
              {showKeyEditor ? (
                <View style={styles.keySetupCard}>
                  <Text style={styles.keySetupTitle}>Optional Tenor API v2 Key</Text>
                  <Text style={styles.keySetupDesc}>
                    Stickers already work out of the box. Paste a Google Tenor API v2 key here
                    if you want to switch to Tenor’s catalog.
                  </Text>
                  <TextInput
                    value={keyInput}
                    onChangeText={setKeyInput}
                    placeholder="Optional Tenor API Key (leave empty for default)..."
                    placeholderTextColor={THEME.textMuted}
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={styles.keyInput}
                  />
                  <View style={styles.keyBtnRow}>
                    <Pressable
                      onPress={() => setShowKeyEditor(false)}
                      style={styles.keyCancelBtn}
                    >
                      <Text style={styles.keyCancelText}>Cancel</Text>
                    </Pressable>
                    <Pressable onPress={() => void handleSaveKey()} style={styles.keySaveBtn}>
                      <Text style={styles.keySaveText}>Apply</Text>
                    </Pressable>
                  </View>
                </View>
              ) : null}

              {/* Search Bar */}
              <View style={styles.searchBar}>
                <Feather name="search" size={16} color={THEME.textMuted} />
                <TextInput
                  value={searchText}
                  onChangeText={setSearchText}
                  onSubmitEditing={handleSearchSubmit}
                  returnKeyType="search"
                  placeholder="Search stickers (e.g. heart, sparkle, cat)..."
                  placeholderTextColor={THEME.textMuted}
                  style={styles.searchInput}
                />
                {searchText.length > 0 ? (
                  <Pressable
                    onPress={() => {
                      setSearchText('');
                      setActiveCategory('trending');
                      void runStickerSearch('');
                    }}
                    hitSlop={8}
                  >
                    <Feather name="x-circle" size={16} color={THEME.textMuted} />
                  </Pressable>
                ) : null}
                <Pressable onPress={handleSearchSubmit} style={styles.searchGoBtn}>
                  <Text style={styles.searchGoText}>Search</Text>
                </Pressable>
              </View>

              {/* Category Chips */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.catScroll}
                contentContainerStyle={styles.catRow}
              >
                {STICKER_CATEGORIES.map((cat) => {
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

              {isLoading ? (
                <View style={styles.centerBox}>
                  <ActivityIndicator size="small" color={THEME.textPrimary} />
                  <Text style={styles.centerText}>Loading stickers…</Text>
                </View>
              ) : errorMsg ? (
                <View style={styles.centerBox}>
                  <Feather name="alert-circle" size={22} color={THEME.danger} />
                  <Text style={styles.errorText}>{errorMsg}</Text>
                  <Pressable
                    onPress={() => void runStickerSearch(searchText)}
                    style={styles.retryBtn}
                  >
                    <Text style={styles.retryText}>Retry</Text>
                  </Pressable>
                </View>
              ) : remoteResults.length === 0 ? (
                <View style={styles.centerBox}>
                  <Feather name="smile" size={24} color={THEME.textMuted} />
                  <Text style={styles.centerText}>
                    No stickers found. Try another keyword like &quot;love&quot; or &quot;cat&quot;.
                  </Text>
                </View>
              ) : (
                <FlatList
                  key="remote-grid"
                  data={remoteResults}
                  keyExtractor={(item) => item.id}
                  numColumns={3}
                  renderItem={renderRemoteItem}
                  contentContainerStyle={styles.gridContent}
                  columnWrapperStyle={styles.gridRow}
                  showsVerticalScrollIndicator={false}
                />
              )}
            </View>
          ) : (
            <View style={styles.flexOne}>
              <View style={styles.searchBar}>
                <Feather name="search" size={16} color={THEME.textMuted} />
                <TextInput
                  value={studioSearch}
                  onChangeText={setStudioSearch}
                  placeholder="Filter IG badges & icons..."
                  placeholderTextColor={THEME.textMuted}
                  style={styles.searchInput}
                />
                {studioSearch.length > 0 ? (
                  <Pressable onPress={() => setStudioSearch('')} hitSlop={8}>
                    <Feather name="x-circle" size={16} color={THEME.textMuted} />
                  </Pressable>
                ) : null}
              </View>

              <FlatList
                key="studio-grid"
                data={filteredStudioItems}
                keyExtractor={(item) => item.id}
                numColumns={3}
                renderItem={renderStudioItem}
                contentContainerStyle={styles.gridContent}
                columnWrapperStyle={styles.gridRow}
                showsVerticalScrollIndicator={false}
              />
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
    height: '76%',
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
    paddingHorizontal: 13,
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
  keyIconBtnActive: {
    backgroundColor: THEME.accent,
    borderColor: THEME.accent,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: THEME.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flexOne: {
    flex: 1,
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
  keySetupCard: {
    marginHorizontal: 14,
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: THEME.border,
    backgroundColor: THEME.surfaceSubtle,
  },
  keySetupTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.textPrimary,
    marginBottom: 4,
  },
  keySetupDesc: {
    fontSize: 12,
    color: THEME.textSecondary,
    lineHeight: 17,
    marginBottom: 10,
  },
  keyInput: {
    height: 40,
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
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: THEME.border,
    backgroundColor: THEME.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyCancelText: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.textSecondary,
  },
  keySaveBtn: {
    flex: 1.5,
    height: 38,
    borderRadius: 10,
    backgroundColor: THEME.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keySaveText: {
    fontSize: 12,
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
  remoteCard: {
    flex: 1,
    maxWidth: '32%',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.border,
    backgroundColor: THEME.surface,
    padding: 8,
    alignItems: 'center',
  },
  remotePreviewWrap: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 8,
    backgroundColor: THEME.surfaceSubtle,
    padding: 6,
    marginBottom: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  remoteImage: {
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
