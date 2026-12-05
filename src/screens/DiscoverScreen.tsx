import React, { useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppLogoMark } from '@/components/ui/AppLogoMark';
import {
  CONTENT_TYPES,
  GAMING_CONTENT_ITEMS,
  POPULAR_CATEGORIES,
  type ContentTypeItem,
  type GamingFeedItem,
  type PopularCategoryItem,
} from '@/constants/discoverData';
import {
  BACKGROUND_GRADIENTS,
  CREATIVE_BACKDROPS,
  FONT_OPTIONS,
  resolveFontFamilies,
  SHAPE_OPTIONS,
  STICKER_CATALOG,
  type ShapeOptionItem,
  type StickerCatalogItem,
} from '@/constants/theme';
import type {
  BackgroundGradient,
  CreativeBackdropPreset,
  FilterPreset,
  FontFamilyOption,
} from '@/types/canvas';

type BottomNavTab = 'home' | 'explore' | 'challenges' | 'profile';

export interface DiscoverScreenProps {
  onOpenStudio: () => void;
  onImportPhoto: () => void;
  onCreateBlankCanvas: (width: number, height: number, title: string) => void;
  onOpenSampleEdit: (imageUrl: string, title: string, filter: FilterPreset) => void;
  onOpenStickersFlow: () => void;
  onSelectGradientBackground: (gradient: BackgroundGradient) => void;
  onSelectBackdropBackground: (backdrop: CreativeBackdropPreset) => void;
  onSelectShapeElement: (item: ShapeOptionItem) => void;
  onSelectCatalogSticker: (item: StickerCatalogItem) => void;
  onSelectFontPreset: (fontFamily: FontFamilyOption, label: string) => void;
}

function getContentTypeIcon(
  id: ContentTypeItem['id']
): keyof typeof Ionicons.glyphMap {
  if (id === 'elements') return 'shapes-outline';
  if (id === 'fonts') return 'text-outline';
  if (id === 'images') return 'images-outline';
  return 'sparkles-outline';
}

function getBrandIcon(
  brand: PopularCategoryItem['brand']
): keyof typeof Ionicons.glyphMap {
  if (brand === 'facebook') return 'logo-facebook';
  if (brand === 'youtube') return 'logo-youtube';
  return 'logo-instagram';
}

export const DiscoverScreen: React.FC<DiscoverScreenProps> = ({
  onOpenStudio,
  onImportPhoto,
  onCreateBlankCanvas,
  onOpenSampleEdit,
  onOpenStickersFlow,
  onSelectGradientBackground,
  onSelectBackdropBackground,
  onSelectShapeElement,
  onSelectCatalogSticker,
  onSelectFontPreset,
}) => {
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<BottomNavTab>('explore');
  const [createMenuVisible, setCreateMenuVisible] = useState(false);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredShapes = normalizedQuery
    ? SHAPE_OPTIONS.filter((s) => s.label.toLowerCase().includes(normalizedQuery))
    : SHAPE_OPTIONS;

  const filteredFonts = normalizedQuery
    ? FONT_OPTIONS.filter((f) => f.label.toLowerCase().includes(normalizedQuery))
    : FONT_OPTIONS;

  const filteredCatalogStickers = normalizedQuery
    ? STICKER_CATALOG.filter(
        (s) =>
          s.name.toLowerCase().includes(normalizedQuery) ||
          s.label.toLowerCase().includes(normalizedQuery)
      )
    : STICKER_CATALOG;

  const filteredGradients = normalizedQuery
    ? BACKGROUND_GRADIENTS.filter((g) => g.label.toLowerCase().includes(normalizedQuery))
    : BACKGROUND_GRADIENTS;

  const filteredBackdrops = normalizedQuery
    ? CREATIVE_BACKDROPS.filter((b) => b.label.toLowerCase().includes(normalizedQuery))
    : CREATIVE_BACKDROPS;

  const filteredCategories = normalizedQuery
    ? POPULAR_CATEGORIES.filter((cat) =>
        cat.title.toLowerCase().includes(normalizedQuery)
      )
    : POPULAR_CATEGORIES;

  const filteredGaming = normalizedQuery
    ? GAMING_CONTENT_ITEMS.filter(
        (item) =>
          item.title.toLowerCase().includes(normalizedQuery) ||
          item.subtitle.toLowerCase().includes(normalizedQuery)
      )
    : GAMING_CONTENT_ITEMS;

  const handleContentTypePress = (item: ContentTypeItem) => {
    if (item.id === 'images') {
      onImportPhoto();
      return;
    }
    if (item.id === 'stickers') {
      onOpenStickersFlow();
      return;
    }
    if (item.id === 'fonts') {
      onSelectFontPreset('Editorial', 'Typography');
      return;
    }
    onOpenStudio();
  };

  const handleCategoryPress = (category: PopularCategoryItem) => {
    onCreateBlankCanvas(category.width, category.height, `${category.title} Post`);
  };

  const handleGamingPress = (item: GamingFeedItem) => {
    onOpenSampleEdit(item.imageUrl, item.title, item.filter);
  };

  const handleNavPress = (tab: BottomNavTab) => {
    setActiveTab(tab);
    if (tab === 'home') {
      onOpenStudio();
    } else if (tab === 'challenges') {
      Alert.alert(
        'Creative Prompts',
        'Try combining Aura Backgrounds with Graphic Elements and Editorial Fonts in CanvaLite.'
      );
    } else if (tab === 'profile') {
      onOpenStudio();
    }
  };

  return (
    <View className="flex-1 bg-white" style={{ paddingTop: insets.top }}>
      {/* Top Header with SVG CanvaLite Icon & Logo */}
      <View className="flex-row items-center justify-between px-[18px] py-3 bg-white">
        <Pressable
          onPress={onOpenStudio}
          className="items-start justify-center"
          hitSlop={8}
          accessibilityLabel="CanvaLite workspace"
        >
          <AppLogoMark size="sm" showWordmark />
        </Pressable>

        <View className="flex-row items-center gap-2.5">
          <Text className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
            Discover
          </Text>
          <Pressable
            onPress={onOpenStudio}
            className="w-9 h-9 rounded-full bg-gray-100 items-center justify-center"
            hitSlop={8}
            accessibilityLabel="Open drafts and elements studio"
          >
            <Feather name="layers" size={18} color="#111827" />
          </Pressable>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="pt-1"
        contentContainerStyle={{ paddingBottom: 104 + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        {/* Search Bar */}
        <View className="flex-row items-center bg-gray-100 rounded-xl mx-[18px] px-3 h-11 gap-2">
          <Feather name="search" size={18} color="#6B7280" />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search elements, fonts, backdrops..."
            placeholderTextColor="#6B7280"
            className="flex-1 text-sm text-gray-900"
          />
          {searchQuery.length > 0 ? (
            <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
              <Feather name="x-circle" size={16} color="#9CA3AF" />
            </Pressable>
          ) : null}
          <Pressable
            onPress={() => setCreateMenuVisible(true)}
            className="w-[30px] h-[30px] rounded-lg items-center justify-center"
            hitSlop={8}
          >
            <Feather name="sliders" size={17} color="#111827" />
          </Pressable>
        </View>

        {/* Content Type Row */}
        <View className="flex-row items-center justify-between px-[18px] mt-5 mb-3">
          <Text className="text-base font-bold text-gray-900">Content Type</Text>
          <Pressable onPress={onOpenStudio} hitSlop={8}>
            <Text className="text-[13px] font-semibold text-indigo-600">View All</Text>
          </Pressable>
        </View>

        <View className="flex-row justify-between px-[18px]">
          {CONTENT_TYPES.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => handleContentTypePress(item)}
              className="items-center w-[23%]"
            >
              <View
                className="w-[58px] h-[58px] rounded-[20px] border items-center justify-center mb-1.5"
                style={{
                  backgroundColor: item.tintBg,
                  borderColor: item.borderColor,
                }}
              >
                <Ionicons
                  name={getContentTypeIcon(item.id)}
                  size={24}
                  color={item.iconColor}
                />
              </View>
              <Text className="text-xs font-semibold text-gray-900">{item.label}</Text>
            </Pressable>
          ))}
        </View>

        {/* Graphic Elements Showcase */}
        <View className="flex-row items-center justify-between px-[18px] mt-6 mb-3">
          <View>
            <Text className="text-lg font-extrabold text-gray-900 tracking-tight">
              Design Elements
            </Text>
            <Text className="text-xs text-gray-500 mt-0.5">
              Shapes, frames, arches, callouts & graphic symbols
            </Text>
          </View>
          <Pressable onPress={onOpenStudio} hitSlop={8}>
            <Text className="text-[13px] font-semibold text-indigo-600">Open Studio</Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="px-[18px] gap-3"
        >
          {filteredShapes.map((shape) => (
            <Pressable
              key={shape.id}
              onPress={() => onSelectShapeElement(shape)}
              className="w-[92px] items-center gap-1.5"
            >
              <View className="w-[92px] h-[88px] rounded-2xl bg-gray-50 border border-gray-200 items-center justify-center">
                <Ionicons name={shape.icon} size={30} color={shape.defaultColor} />
              </View>
              <Text className="text-xs font-semibold text-gray-900 text-center" numberOfLines={1}>
                {shape.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Badges & Graphic Accents */}
        <View className="flex-row items-center justify-between px-[18px] mt-[22px] mb-3">
          <View>
            <Text className="text-lg font-extrabold text-gray-900 tracking-tight">
              Badges & Accents
            </Text>
            <Text className="text-xs text-gray-500 mt-0.5">
              Tap any badge or vector accent to place on canvas
            </Text>
          </View>
          <Pressable onPress={onOpenStickersFlow} hitSlop={8}>
            <Text className="text-[13px] font-semibold text-indigo-600">Browse More</Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="px-[18px] gap-3"
        >
          {filteredCatalogStickers.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => onSelectCatalogSticker(item)}
              className="w-24 items-center gap-1.5"
            >
              <View className="w-24 h-[86px] rounded-2xl bg-gray-100 border border-gray-200 items-center justify-center p-2">
                {item.kind === 'badge' ? (
                  <View
                    className="px-2.5 py-1.5 rounded-full max-w-[84px]"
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
                    size={30}
                    color={item.defaultColor}
                  />
                )}
              </View>
              <Text className="text-[11px] font-semibold text-gray-700 text-center" numberOfLines={1}>
                {item.name}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Font Families Showcase */}
        <View className="flex-row items-center justify-between px-[18px] mt-[22px] mb-3">
          <View>
            <Text className="text-lg font-extrabold text-gray-900 tracking-tight">
              Font Families
            </Text>
            <Text className="text-xs text-gray-500 mt-0.5">
              Start typing with curated typography styles
            </Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="px-[18px] gap-3"
        >
          {filteredFonts.map((font) => {
            const familyName = resolveFontFamilies(font.id)[0];
            return (
              <Pressable
                key={font.id}
                onPress={() => onSelectFontPreset(font.id, font.label)}
                className="w-[102px] h-[84px] rounded-2xl bg-slate-50 border border-slate-200 items-center justify-center px-2 gap-1"
              >
                <Text
                  className="text-[26px] text-gray-900 font-bold"
                  style={{ fontFamily: familyName }}
                  numberOfLines={1}
                >
                  Aa
                </Text>
                <Text className="text-[11px] font-semibold text-slate-600" numberOfLines={1}>
                  {font.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Creative Backgrounds Showcase */}
        <View className="flex-row items-center justify-between px-[18px] mt-6 mb-3">
          <View>
            <Text className="text-lg font-extrabold text-gray-900 tracking-tight">
              Creative Backgrounds
            </Text>
            <Text className="text-xs text-gray-500 mt-0.5">
              Aura gradients and editorial textures for your canvas
            </Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="px-[18px] gap-3"
        >
          {filteredBackdrops.map((backdrop) => (
            <Pressable
              key={backdrop.id}
              onPress={() => onSelectBackdropBackground(backdrop)}
              className="w-[118px] gap-1.5"
            >
              <View className="w-[118px] h-[136px] rounded-2xl overflow-hidden relative bg-gray-100 border border-black/10">
                <Image
                  source={{ uri: backdrop.imageUrl }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
                {backdrop.overlayColor ? (
                  <View
                    className="absolute inset-0"
                    style={{ backgroundColor: backdrop.overlayColor }}
                  />
                ) : null}
                <View className="absolute left-2 bottom-2 bg-gray-900/65 px-2 py-0.5 rounded-full">
                  <Text className="text-[10px] font-bold text-white">Backdrop</Text>
                </View>
              </View>
              <Text className="text-[13px] font-bold text-gray-900" numberOfLines={1}>
                {backdrop.label}
              </Text>
            </Pressable>
          ))}

          {filteredGradients.map((grad) => (
            <Pressable
              key={grad.id}
              onPress={() => onSelectGradientBackground(grad)}
              className="w-[118px] gap-1.5"
            >
              <View className="w-[118px] h-[136px] rounded-2xl overflow-hidden relative bg-gray-100 border border-black/10">
                <LinearGradient
                  colors={grad.colors}
                  start={{ x: 0, y: 0 }}
                  end={grad.direction === 'diagonal' ? { x: 1, y: 1 } : { x: 0, y: 1 }}
                  style={{ width: '100%', height: '100%' }}
                >
                  {grad.glowColor ? (
                    <View
                      className="absolute w-[84px] h-[84px] rounded-full -top-[18px] -right-[18px]"
                      style={{ backgroundColor: grad.glowColor }}
                    />
                  ) : null}
                  <View className="absolute left-2 bottom-2 bg-gray-900/65 px-2 py-0.5 rounded-full">
                    <Text className="text-[10px] font-bold text-white">Aura</Text>
                  </View>
                </LinearGradient>
              </View>
              <Text className="text-[13px] font-bold text-gray-900" numberOfLines={1}>
                {grad.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Top Popular Categories */}
        <View className="px-[18px] mt-6 mb-3">
          <Text className="text-lg font-extrabold text-gray-900 tracking-tight">
            Top Popular Categories
          </Text>
          <Text className="text-xs text-gray-500 mt-0.5">
            Browse and collect assets to use in your next edit
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="px-[18px] gap-3"
        >
          {filteredCategories.map((cat) => (
            <Pressable
              key={cat.id}
              onPress={() => handleCategoryPress(cat)}
              className="items-center w-[106px]"
            >
              <View className="w-[106px] h-[106px] rounded-2xl overflow-hidden mb-2">
                <LinearGradient
                  colors={cat.gradientColors}
                  start={{ x: 0.1, y: 0 }}
                  end={{ x: 0.9, y: 1 }}
                  style={{ width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Ionicons
                    name={getBrandIcon(cat.brand)}
                    size={44}
                    color="#FFFFFF"
                  />
                </LinearGradient>
              </View>
              <Text className="text-[13px] font-semibold text-gray-900">{cat.title}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Secondary Feed: Gaming Content */}
        <View className="flex-row items-center justify-between px-[18px] mt-6 mb-3">
          <Text className="text-base font-bold text-gray-900">Gaming Content</Text>
          <Pressable onPress={onOpenStudio} hitSlop={8}>
            <Text className="text-[13px] font-semibold text-indigo-600">See More</Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="px-[18px] gap-3"
        >
          {filteredGaming.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => handleGamingPress(item)}
              className="w-[168px] h-28 rounded-[14px] overflow-hidden relative bg-gray-100"
            >
              <Image
                source={{ uri: item.imageUrl }}
                className="w-full h-full"
                resizeMode="cover"
              />
              <View className="absolute left-0 right-0 bottom-0">
                <LinearGradient
                  colors={['transparent', 'rgba(17, 24, 39, 0.78)']}
                  style={{ paddingHorizontal: 10, paddingVertical: 8 }}
                >
                  <Text className="text-[13px] font-bold text-white" numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text className="text-[10px] text-white/85" numberOfLines={1}>
                    {item.subtitle}
                  </Text>
                </LinearGradient>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </ScrollView>

      {/* Floating 5-Item Bottom Navigation Bar */}
      <View
        className="absolute left-0 right-0 bottom-0 bg-white/95 border-t border-gray-100 pt-2"
        style={{ paddingBottom: Math.max(10, insets.bottom) }}
      >
        <View className="flex-row items-center justify-around px-3">
          <Pressable
            onPress={() => handleNavPress('home')}
            className="w-11 h-10 items-center justify-center"
            hitSlop={6}
          >
            <Ionicons
              name={activeTab === 'home' ? 'home' : 'home-outline'}
              size={22}
              color={activeTab === 'home' ? '#111827' : '#9CA3AF'}
            />
          </Pressable>

          <Pressable
            onPress={() => handleNavPress('explore')}
            className="w-11 h-10 items-center justify-center"
            hitSlop={6}
          >
            <Ionicons
              name={activeTab === 'explore' ? 'compass' : 'compass-outline'}
              size={24}
              color={activeTab === 'explore' ? '#4F46E5' : '#9CA3AF'}
            />
          </Pressable>

          {/* Elevated Center "+" Button */}
          <Pressable
            onPress={() => setCreateMenuVisible(true)}
            className="-mt-3"
            accessibilityRole="button"
            accessibilityLabel="Create or pick photo"
          >
            <View className="w-[52px] h-[52px] rounded-full bg-gray-100 border border-gray-200 items-center justify-center shadow-md">
              <Feather name="plus" size={24} color="#111827" />
            </View>
          </Pressable>

          <Pressable
            onPress={() => handleNavPress('challenges')}
            className="w-11 h-10 items-center justify-center"
            hitSlop={6}
          >
            <Ionicons
              name={activeTab === 'challenges' ? 'trophy' : 'trophy-outline'}
              size={22}
              color={activeTab === 'challenges' ? '#111827' : '#9CA3AF'}
            />
          </Pressable>

          <Pressable
            onPress={() => handleNavPress('profile')}
            className="w-11 h-10 items-center justify-center"
            hitSlop={6}
          >
            <Ionicons
              name={activeTab === 'profile' ? 'person' : 'person-outline'}
              size={22}
              color={activeTab === 'profile' ? '#111827' : '#9CA3AF'}
            />
          </Pressable>
        </View>
      </View>

      {/* Create Action Sheet Modal */}
      <Modal
        visible={createMenuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCreateMenuVisible(false)}
      >
        <View className="flex-1 bg-gray-900/35 justify-end">
          <Pressable
            className="flex-1"
            onPress={() => setCreateMenuVisible(false)}
          />
          <View
            className="bg-white rounded-t-[22px] px-5 pt-2.5"
            style={{ paddingBottom: Math.max(20, insets.bottom + 10) }}
          >
            <View className="w-9 h-1 rounded-full bg-gray-300 self-center mb-3.5" />
            <Text className="text-[17px] font-bold text-gray-900 mb-3">Start Creating</Text>

            <Pressable
              onPress={() => {
                setCreateMenuVisible(false);
                onImportPhoto();
              }}
              className="flex-row items-center p-3 rounded-[14px] border border-gray-200 bg-white mb-2.5"
            >
              <View className="w-10 h-10 rounded-xl bg-gray-100 items-center justify-center mr-3">
                <Feather name="image" size={18} color="#111827" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-gray-900">Edit a Photo</Text>
                <Text className="text-xs text-gray-500 mt-0.5">
                  Pick from your gallery and auto-size canvas
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color="#9CA3AF" />
            </Pressable>

            <Pressable
              onPress={() => {
                setCreateMenuVisible(false);
                onCreateBlankCanvas(1080, 1080, 'Creative Canvas');
              }}
              className="flex-row items-center p-3 rounded-[14px] border border-gray-200 bg-white mb-2.5"
            >
              <View className="w-10 h-10 rounded-xl bg-gray-100 items-center justify-center mr-3">
                <Feather name="plus-square" size={18} color="#111827" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-gray-900">Creative Aura Canvas (1:1)</Text>
                <Text className="text-xs text-gray-500 mt-0.5">
                  Start with aura backdrop, elements, fonts, and stickers
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color="#9CA3AF" />
            </Pressable>

            <Pressable
              onPress={() => {
                setCreateMenuVisible(false);
                onOpenStickersFlow();
              }}
              className="flex-row items-center p-3 rounded-[14px] border border-gray-200 bg-white mb-2.5"
            >
              <View className="w-10 h-10 rounded-xl bg-gray-100 items-center justify-center mr-3">
                <Ionicons name="sparkles-outline" size={18} color="#111827" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-gray-900">Browse Elements & Stickers</Text>
                <Text className="text-xs text-gray-500 mt-0.5">
                  Badges, vector shapes, icons, and sticker search
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color="#9CA3AF" />
            </Pressable>

            <Pressable
              onPress={() => {
                setCreateMenuVisible(false);
                onOpenStudio();
              }}
              className="flex-row items-center p-3 rounded-[14px] border border-gray-200 bg-white mb-2.5"
            >
              <View className="w-10 h-10 rounded-xl bg-gray-100 items-center justify-center mr-3">
                <Feather name="grid" size={18} color="#111827" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-gray-900">Elements & Drafts</Text>
                <Text className="text-xs text-gray-500 mt-0.5">
                  Browse canvas sizes, elements, and recent projects
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color="#9CA3AF" />
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
};
