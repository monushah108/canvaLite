import React, { useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AnimatedScalePressable } from '@/components/ui/AnimatedScalePressable';
import { AppLogoMark } from '@/components/ui/AppLogoMark';
import { ThemeToggleButton } from '@/components/ui/ThemeToggleButton';
import {
  CONTENT_TYPES,
  POPULAR_CATEGORIES,
  type ContentTypeItem,
  type PopularCategoryItem,
} from '@/constants/discoverData';
import {
  BACKGROUND_GRADIENTS,
  CREATIVE_BACKDROPS,
  FONT_OPTIONS,
  resolveFontFamilies,
} from '@/constants/theme';
import { useAppTheme } from '@/store/useThemeStore';
import type {
  BackgroundGradient,
  CreativeBackdropPreset,
  FontFamilyOption,
} from '@/types/canvas';

export interface DiscoverScreenProps {
  onOpenStudio: () => void;
  onImportPhoto: () => void;
  onCreateBlankCanvas: (width: number, height: number, title: string) => void;
  onOpenStickersFlow: () => void;
  onSelectGradientBackground: (gradient: BackgroundGradient) => void;
  onSelectBackdropBackground: (backdrop: CreativeBackdropPreset) => void;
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
  onOpenStickersFlow,
  onSelectGradientBackground,
  onSelectBackdropBackground,
  onSelectFontPreset,
}) => {
  const insets = useSafeAreaInsets();
  const { isDark, colors } = useAppTheme();
  const [createMenuVisible, setCreateMenuVisible] = useState(false);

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

  return (
    <View
      className="flex-1 bg-canvasBg dark:bg-[#0B0D12]"
      style={{ paddingTop: insets.top }}
    >
      {/* Top Header with SVG CanvaLite Icon, Logo, Create & Theme Toggle */}
      <View className="flex-row items-center justify-between px-[18px] py-3 bg-white dark:bg-[#0F1219] border-b border-gray-100 dark:border-[#1E2433]">
        <Pressable
          onPress={onOpenStudio}
          className="items-start justify-center"
          hitSlop={8}
          accessibilityLabel="CanvaLite workspace"
        >
          <AppLogoMark size="sm" showWordmark />
        </Pressable>

        <View className="flex-row items-center gap-2">
          <ThemeToggleButton compact />
          <Pressable
            onPress={() => setCreateMenuVisible(true)}
            className="flex-row items-center gap-1 px-3 h-9 rounded-full bg-inkPrimary dark:bg-slate-100"
            hitSlop={6}
            accessibilityLabel="Create new design"
          >
            <Feather name="plus" size={15} color={colors.accentText} />
            <Text className="text-xs font-nunito-bold text-white dark:text-slate-900">
              Create
            </Text>
          </Pressable>
          <Pressable
            onPress={onOpenStudio}
            className="w-9 h-9 rounded-full bg-gray-100 dark:bg-[#1C2230] border border-gray-200 dark:border-[#272E3F] items-center justify-center"
            hitSlop={8}
            accessibilityLabel="Open drafts and elements studio"
          >
            <Feather name="layers" size={17} color={colors.textPrimary} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="pt-4"
        contentContainerStyle={{ paddingBottom: Math.max(28, insets.bottom + 16) }}
        showsVerticalScrollIndicator={false}
      >
        {/* Content Type Row */}
        <Animated.View entering={FadeInDown.delay(40).duration(380)}>
          <View className="flex-row items-center justify-between px-[18px] mb-3">
            <Text className="text-base font-nunito-bold text-gray-900 dark:text-slate-100">
              Content Type
            </Text>
            <Pressable onPress={onOpenStudio} hitSlop={8}>
              <Text className="text-[13px] font-nunito-semibold text-indigo-600 dark:text-cyan-400">
                View All
              </Text>
            </Pressable>
          </View>

          <View className="flex-row justify-between px-[18px]">
            {CONTENT_TYPES.map((item) => (
              <View key={item.id} className="w-[23%]">
                <AnimatedScalePressable
                  onPress={() => handleContentTypePress(item)}
                  className="items-center"
                >
                  <View
                    className="w-[58px] h-[58px] rounded-[20px] border items-center justify-center mb-1.5"
                    style={{
                      backgroundColor: isDark ? '#171C28' : item.tintBg,
                      borderColor: isDark ? '#2B3347' : item.borderColor,
                    }}
                  >
                    <Ionicons
                      name={getContentTypeIcon(item.id)}
                      size={24}
                      color={item.iconColor}
                    />
                  </View>
                  <Text className="text-xs font-nunito-semibold text-gray-900 dark:text-slate-200">
                    {item.label}
                  </Text>
                </AnimatedScalePressable>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Font Families Showcase */}
        <Animated.View entering={FadeInDown.delay(110).duration(380)}>
          <View className="flex-row items-center justify-between px-[18px] mt-6 mb-3">
            <View>
              <Text className="text-lg font-nunito-extrabold text-gray-900 dark:text-slate-100 tracking-tight">
                Font Families
              </Text>
              <Text className="text-xs font-nunito text-gray-500 dark:text-slate-400 mt-0.5">
                Start typing with classic typography styles
              </Text>
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="px-[18px] gap-3"
          >
            {FONT_OPTIONS.map((font) => {
              const familyName = resolveFontFamilies(font.id)[0];
              return (
                <AnimatedScalePressable
                  key={font.id}
                  onPress={() => onSelectFontPreset(font.id, font.label)}
                  className="w-[104px] h-[86px] rounded-2xl bg-white dark:bg-[#141821] border border-slate-200 dark:border-[#272E3F] items-center justify-center px-2 gap-1"
                >
                  <Text
                    className="text-[26px] text-gray-900 dark:text-slate-100 font-bold"
                    style={{ fontFamily: familyName }}
                    numberOfLines={1}
                  >
                    Aa
                  </Text>
                  <Text
                    className="text-[11px] font-nunito-semibold text-slate-600 dark:text-slate-400"
                    numberOfLines={1}
                  >
                    {font.label}
                  </Text>
                </AnimatedScalePressable>
              );
            })}
          </ScrollView>
        </Animated.View>

        {/* Creative Backgrounds Showcase */}
        <Animated.View entering={FadeInDown.delay(180).duration(380)}>
          <View className="flex-row items-center justify-between px-[18px] mt-6 mb-3">
            <View>
              <Text className="text-lg font-nunito-extrabold text-gray-900 dark:text-slate-100 tracking-tight">
                Creative Backgrounds
              </Text>
              <Text className="text-xs font-nunito text-gray-500 dark:text-slate-400 mt-0.5">
                Aura gradients and editorial textures for your canvas
              </Text>
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="px-[18px] gap-3"
          >
            {CREATIVE_BACKDROPS.map((backdrop) => (
              <AnimatedScalePressable
                key={backdrop.id}
                onPress={() => onSelectBackdropBackground(backdrop)}
                className="w-[118px] gap-1.5"
              >
                <View className="w-[118px] h-[136px] rounded-2xl overflow-hidden relative bg-gray-100 dark:bg-[#141821] border border-black/10 dark:border-[#272E3F]">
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
                  <View className="absolute left-2 bottom-2 bg-gray-900/75 px-2 py-0.5 rounded-full">
                    <Text className="text-[10px] font-nunito-bold text-white">Backdrop</Text>
                  </View>
                </View>
                <Text
                  className="text-[13px] font-nunito-bold text-gray-900 dark:text-slate-200"
                  numberOfLines={1}
                >
                  {backdrop.label}
                </Text>
              </AnimatedScalePressable>
            ))}

            {BACKGROUND_GRADIENTS.map((grad) => (
              <AnimatedScalePressable
                key={grad.id}
                onPress={() => onSelectGradientBackground(grad)}
                className="w-[118px] gap-1.5"
              >
                <View className="w-[118px] h-[136px] rounded-2xl overflow-hidden relative bg-gray-100 dark:bg-[#141821] border border-black/10 dark:border-[#272E3F]">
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
                    <View className="absolute left-2 bottom-2 bg-gray-900/75 px-2 py-0.5 rounded-full">
                      <Text className="text-[10px] font-nunito-bold text-white">Aura</Text>
                    </View>
                  </LinearGradient>
                </View>
                <Text
                  className="text-[13px] font-nunito-bold text-gray-900 dark:text-slate-200"
                  numberOfLines={1}
                >
                  {grad.label}
                </Text>
              </AnimatedScalePressable>
            ))}
          </ScrollView>
        </Animated.View>

        {/* Top Popular Categories */}
        <Animated.View entering={FadeInDown.delay(250).duration(380)}>
          <View className="px-[18px] mt-6 mb-3">
            <Text className="text-lg font-nunito-extrabold text-gray-900 dark:text-slate-100 tracking-tight">
              Top Popular Categories
            </Text>
            <Text className="text-xs font-nunito text-gray-500 dark:text-slate-400 mt-0.5">
              Quick-launch classic social sizes
            </Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="px-[18px] gap-3"
          >
            {POPULAR_CATEGORIES.map((cat) => (
              <AnimatedScalePressable
                key={cat.id}
                onPress={() => handleCategoryPress(cat)}
                className="items-center w-[106px]"
              >
                <View className="w-[106px] h-[106px] rounded-2xl overflow-hidden mb-2 border border-black/5 dark:border-[#272E3F]">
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
                <Text className="text-[13px] font-nunito-semibold text-gray-900 dark:text-slate-200">
                  {cat.title}
                </Text>
              </AnimatedScalePressable>
            ))}
          </ScrollView>
        </Animated.View>
      </ScrollView>

      {/* Create Action Sheet Modal */}
      <Modal
        visible={createMenuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCreateMenuVisible(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <Pressable
            className="flex-1"
            onPress={() => setCreateMenuVisible(false)}
          />
          <View
            className="bg-white dark:bg-[#141821] border-t border-gray-200 dark:border-[#272E3F] rounded-t-[22px] px-5 pt-2.5"
            style={{ paddingBottom: Math.max(20, insets.bottom + 10) }}
          >
            <View className="w-9 h-1 rounded-full bg-gray-300 dark:bg-[#364056] self-center mb-3.5" />
            <Text className="text-[17px] font-nunito-bold text-gray-900 dark:text-slate-100 mb-3">
              Start Creating
            </Text>

            <Pressable
              onPress={() => {
                setCreateMenuVisible(false);
                onImportPhoto();
              }}
              className="flex-row items-center p-3 rounded-[14px] border border-gray-200 dark:border-[#272E3F] bg-white dark:bg-[#1C2230] mb-2.5"
            >
              <View className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-[#252D3F] items-center justify-center mr-3">
                <Feather name="image" size={18} color={colors.textPrimary} />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-nunito-bold text-gray-900 dark:text-slate-100">
                  Edit a Photo
                </Text>
                <Text className="text-xs font-nunito text-gray-500 dark:text-slate-400 mt-0.5">
                  Pick from your gallery and auto-size canvas
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={colors.textMuted} />
            </Pressable>

            <Pressable
              onPress={() => {
                setCreateMenuVisible(false);
                onCreateBlankCanvas(1080, 1080, 'Creative Canvas');
              }}
              className="flex-row items-center p-3 rounded-[14px] border border-gray-200 dark:border-[#272E3F] bg-white dark:bg-[#1C2230] mb-2.5"
            >
              <View className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-[#252D3F] items-center justify-center mr-3">
                <Feather name="plus-square" size={18} color={colors.textPrimary} />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-nunito-bold text-gray-900 dark:text-slate-100">
                  Creative Aura Canvas (1:1)
                </Text>
                <Text className="text-xs font-nunito text-gray-500 dark:text-slate-400 mt-0.5">
                  Start with aura backdrop, elements, fonts, and stickers
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={colors.textMuted} />
            </Pressable>

            <Pressable
              onPress={() => {
                setCreateMenuVisible(false);
                onOpenStickersFlow();
              }}
              className="flex-row items-center p-3 rounded-[14px] border border-gray-200 dark:border-[#272E3F] bg-white dark:bg-[#1C2230] mb-2.5"
            >
              <View className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-[#252D3F] items-center justify-center mr-3">
                <Ionicons name="sparkles-outline" size={18} color={colors.textPrimary} />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-nunito-bold text-gray-900 dark:text-slate-100">
                  Browse Elements & Stickers
                </Text>
                <Text className="text-xs font-nunito text-gray-500 dark:text-slate-400 mt-0.5">
                  Badges, vector shapes, icons, and sticker search
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={colors.textMuted} />
            </Pressable>

            <Pressable
              onPress={() => {
                setCreateMenuVisible(false);
                onOpenStudio();
              }}
              className="flex-row items-center p-3 rounded-[14px] border border-gray-200 dark:border-[#272E3F] bg-white dark:bg-[#1C2230] mb-2.5"
            >
              <View className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-[#252D3F] items-center justify-center mr-3">
                <Feather name="grid" size={18} color={colors.textPrimary} />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-nunito-bold text-gray-900 dark:text-slate-100">
                  Elements & Drafts
                </Text>
                <Text className="text-xs font-nunito text-gray-500 dark:text-slate-400 mt-0.5">
                  Browse canvas sizes, elements, and recent projects
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={colors.textMuted} />
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
};
