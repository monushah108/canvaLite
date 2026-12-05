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
  Text,
  TextInput,
  View,
} from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { STICKER_CATALOG, type StickerCatalogItem } from '@/constants/theme';
import { useAppTheme } from '@/store/useThemeStore';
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
  const { colors } = useAppTheme();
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
          className="flex-1 max-w-[32%] rounded-[14px] border border-canvasBorder dark:border-[#272E3F] bg-white dark:bg-[#141821] p-2 items-center"
        >
          <View className="w-full h-[68px] rounded-[10px] bg-canvasSubtle dark:bg-[#1C2230] items-center justify-center mb-1.5 px-1">
            <View
              className="px-2.5 py-1.5 rounded-full max-w-[96%]"
              style={{ backgroundColor: item.defaultColor }}
            >
              <Text
                className="text-[10px] font-nunito-extrabold tracking-wide text-white"
                numberOfLines={1}
              >
                {item.label}
              </Text>
            </View>
          </View>
          <Text
            className="text-[11px] font-nunito-semibold text-inkPrimary dark:text-slate-100"
            numberOfLines={1}
          >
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
        className="flex-1 max-w-[32%] rounded-[14px] border border-canvasBorder dark:border-[#272E3F] bg-white dark:bg-[#141821] p-2 items-center"
      >
        <View className="w-full h-[68px] rounded-[10px] bg-canvasSubtle dark:bg-[#1C2230] items-center justify-center mb-1.5 px-1">
          <View
            className="w-12 h-12 rounded-full items-center justify-center"
            style={{ backgroundColor: `${item.defaultColor}22` }}
          >
            <Ionicons name={iconName} size={28} color={item.defaultColor} />
          </View>
        </View>
        <Text
          className="text-[11px] font-nunito-semibold text-inkPrimary dark:text-slate-100"
          numberOfLines={1}
        >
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
      className="flex-1 max-w-[32%] rounded-[14px] border border-canvasBorder dark:border-[#272E3F] bg-white dark:bg-[#141821] p-2 items-center"
    >
      <View className="w-full h-[78px] rounded-[10px] bg-canvasSubtle dark:bg-[#1C2230] items-center justify-center p-1.5 mb-1.5 overflow-hidden">
        <Image
          source={{ uri: item.previewUrl }}
          className="w-full h-full"
          resizeMode="contain"
        />
      </View>
      <Text
        className="text-[11px] font-nunito-semibold text-inkPrimary dark:text-slate-100"
        numberOfLines={1}
      >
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
        className="flex-1 bg-black/55 justify-end"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable className="flex-1" onPress={onClose} />
        <View
          className="bg-white dark:bg-[#141821] rounded-t-[22px] border-t border-canvasBorder dark:border-[#272E3F] h-[76%] pt-2.5"
          style={{ paddingBottom: Math.max(16, insets.bottom + 8) }}
        >
          <View className="w-9 h-1 rounded-full bg-canvasBorderStrong dark:bg-[#364056] self-center mb-3" />

          {/* Header Tabs */}
          <View className="flex-row items-center justify-between px-4 pb-3 border-b border-canvasBorder dark:border-[#272E3F]">
            <View className="flex-row gap-2">
              <Pressable
                onPress={() => setActiveTab('discover')}
                className={`px-3.5 py-1.5 rounded-full border ${
                  activeTab === 'discover'
                    ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                    : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
                }`}
              >
                <Text
                  className={`text-[13px] font-nunito-semibold ${
                    activeTab === 'discover'
                      ? 'text-white dark:text-slate-900'
                      : 'text-inkPrimary dark:text-slate-100'
                  }`}
                >
                  Discover Stickers
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setActiveTab('studio')}
                className={`px-3.5 py-1.5 rounded-full border ${
                  activeTab === 'studio'
                    ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                    : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
                }`}
              >
                <Text
                  className={`text-[13px] font-nunito-semibold ${
                    activeTab === 'studio'
                      ? 'text-white dark:text-slate-900'
                      : 'text-inkPrimary dark:text-slate-100'
                  }`}
                >
                  Elements
                </Text>
              </Pressable>
            </View>

            <View className="flex-row items-center gap-2">
              {activeTab === 'discover' ? (
                <Pressable
                  onPress={() => setShowKeyEditor((prev) => !prev)}
                  className={`w-8 h-8 rounded-full border items-center justify-center ${
                    tenorKey
                      ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                      : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
                  }`}
                  hitSlop={8}
                >
                  <Feather
                    name="key"
                    size={14}
                    color={tenorKey ? colors.accentText : colors.textSecondary}
                  />
                </Pressable>
              ) : null}
              <Pressable
                onPress={onClose}
                className="w-8 h-8 rounded-full bg-canvasSubtle dark:bg-[#1C2230] items-center justify-center"
                hitSlop={8}
              >
                <Feather name="x" size={18} color={colors.textPrimary} />
              </Pressable>
            </View>
          </View>

          {activeTab === 'discover' ? (
            <View className="flex-1">
              {showKeyEditor ? (
                <View className="mx-3.5 mt-3 p-3 rounded-xl bg-canvasSubtle dark:bg-[#1C2230] border border-canvasBorder dark:border-[#272E3F]">
                  <Text className="text-[13px] font-nunito-bold text-inkPrimary dark:text-slate-100">
                    Optional Tenor API v2 Key
                  </Text>
                  <Text className="text-[11px] font-nunito text-inkMuted dark:text-slate-400 mt-1 leading-4">
                    Stickers already work out of the box. Paste a Google Tenor API v2 key here
                    if you want to switch to Tenor’s catalog.
                  </Text>
                  <TextInput
                    value={keyInput}
                    onChangeText={setKeyInput}
                    placeholder="Optional Tenor API Key (leave empty for default)..."
                    placeholderTextColor={colors.textMuted}
                    autoCapitalize="none"
                    autoCorrect={false}
                    className="h-9 rounded-[10px] border border-canvasBorderStrong dark:border-[#364056] bg-white dark:bg-[#141821] px-2.5 font-nunito text-xs text-inkPrimary dark:text-slate-100 mt-2"
                  />
                  <View className="flex-row justify-end gap-2 mt-2.5">
                    <Pressable
                      onPress={() => setShowKeyEditor(false)}
                      className="px-3 py-1.5 rounded-lg"
                    >
                      <Text className="text-xs font-nunito-semibold text-inkSecondary dark:text-slate-300">
                        Cancel
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => void handleSaveKey()}
                      className="px-3.5 py-1.5 rounded-lg bg-inkPrimary dark:bg-slate-100"
                    >
                      <Text className="text-xs font-nunito-semibold text-white dark:text-slate-900">
                        Apply
                      </Text>
                    </Pressable>
                  </View>
                </View>
              ) : null}

              {/* Search Bar */}
              <View className="flex-row items-center gap-2 mx-3.5 mt-3 pl-3 pr-1.5 h-[42px] rounded-xl bg-canvasSubtle dark:bg-[#1C2230] border border-canvasBorder dark:border-[#272E3F]">
                <Feather name="search" size={16} color={colors.textMuted} />
                <TextInput
                  value={searchText}
                  onChangeText={setSearchText}
                  onSubmitEditing={handleSearchSubmit}
                  returnKeyType="search"
                  placeholder="Search stickers (e.g. heart, sparkle, cat)..."
                  placeholderTextColor={colors.textMuted}
                  className="flex-1 font-nunito text-[13px] text-inkPrimary dark:text-slate-100"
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
                    <Feather name="x-circle" size={16} color={colors.textMuted} />
                  </Pressable>
                ) : null}
                <Pressable
                  onPress={handleSearchSubmit}
                  className="bg-inkPrimary dark:bg-slate-100 px-3 py-1.5 rounded-[10px]"
                >
                  <Text className="text-xs font-nunito-semibold text-white dark:text-slate-900">
                    Search
                  </Text>
                </Pressable>
              </View>

              {/* Category Chips */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="grow-0 mt-2.5"
                contentContainerClassName="px-3.5 gap-2"
              >
                {STICKER_CATEGORIES.map((cat) => {
                  const active = activeCategory === cat.id;
                  return (
                    <Pressable
                      key={cat.id}
                      onPress={() => handleSelectCategory(cat.id, cat.query)}
                      className={`px-3 py-1.5 rounded-full border ${
                        active
                          ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                          : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
                      }`}
                    >
                      <Text
                        className={`text-xs font-nunito-semibold ${
                          active
                            ? 'text-white dark:text-slate-900'
                            : 'text-inkSecondary dark:text-slate-300'
                        }`}
                      >
                        {cat.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              {isLoading ? (
                <View className="flex-1 items-center justify-center gap-2.5 px-6">
                  <ActivityIndicator size="small" color={colors.textPrimary} />
                  <Text className="text-[13px] font-nunito text-inkMuted dark:text-slate-400 text-center">
                    Loading stickers…
                  </Text>
                </View>
              ) : errorMsg ? (
                <View className="flex-1 items-center justify-center gap-2.5 px-6">
                  <Feather name="alert-circle" size={22} color={colors.danger} />
                  <Text className="text-[13px] font-nunito text-red-500 text-center">{errorMsg}</Text>
                  <Pressable
                    onPress={() => void runStickerSearch(searchText)}
                    className="px-4 py-2 rounded-full bg-inkPrimary dark:bg-slate-100"
                  >
                    <Text className="text-xs font-nunito-semibold text-white dark:text-slate-900">
                      Retry
                    </Text>
                  </Pressable>
                </View>
              ) : remoteResults.length === 0 ? (
                <View className="flex-1 items-center justify-center gap-2.5 px-6">
                  <Feather name="smile" size={24} color={colors.textMuted} />
                  <Text className="text-[13px] font-nunito text-inkMuted dark:text-slate-400 text-center">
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
                  contentContainerClassName="p-3.5 gap-2.5"
                  columnWrapperClassName="gap-2.5"
                  showsVerticalScrollIndicator={false}
                />
              )}
            </View>
          ) : (
            <View className="flex-1">
              <View className="flex-row items-center gap-2 mx-3.5 mt-3 px-3 h-[42px] rounded-xl bg-canvasSubtle dark:bg-[#1C2230] border border-canvasBorder dark:border-[#272E3F]">
                <Feather name="search" size={16} color={colors.textMuted} />
                <TextInput
                  value={studioSearch}
                  onChangeText={setStudioSearch}
                  placeholder="Filter elements, badges & icons..."
                  placeholderTextColor={colors.textMuted}
                  className="flex-1 font-nunito text-[13px] text-inkPrimary dark:text-slate-100"
                />
                {studioSearch.length > 0 ? (
                  <Pressable onPress={() => setStudioSearch('')} hitSlop={8}>
                    <Feather name="x-circle" size={16} color={colors.textMuted} />
                  </Pressable>
                ) : null}
              </View>

              <FlatList
                key="studio-grid"
                data={filteredStudioItems}
                keyExtractor={(item) => item.id}
                numColumns={3}
                renderItem={renderStudioItem}
                contentContainerClassName="p-3.5 gap-2.5"
                columnWrapperClassName="gap-2.5"
                showsVerticalScrollIndicator={false}
              />
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
