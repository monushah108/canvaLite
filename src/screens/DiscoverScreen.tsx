import React, { useMemo, useState } from 'react';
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
  onOpenAiFlow: () => void;
  onSelectGradientBackground: (gradient: BackgroundGradient) => void;
  onSelectBackdropBackground: (backdrop: CreativeBackdropPreset) => void;
  onSelectFontPreset: (fontFamily: FontFamilyOption, label: string) => void;
}

type BackdropFilter = 'all' | 'auras' | 'backdrops';

function getContentTypeIcon(
  id: ContentTypeItem['id']
): keyof typeof Ionicons.glyphMap {
  if (id === 'elements') return 'shapes-outline';
  if (id === 'fonts') return 'text-outline';
  if (id === 'images') return 'images-outline';
  return 'sparkles-outline';
}

function getContentTypeSubtitle(id: ContentTypeItem['id']): string {
  if (id === 'elements') return 'Shapes';
  if (id === 'fonts') return 'Styles';
  if (id === 'images') return 'Gallery';
  return 'Badges';
}

function getBrandIcon(
  brand: PopularCategoryItem['brand']
): keyof typeof Ionicons.glyphMap {
  if (brand === 'facebook') return 'logo-facebook';
  if (brand === 'youtube') return 'logo-youtube';
  return 'logo-instagram';
}

function getCategoryRatioTag(cat: PopularCategoryItem): string {
  if (cat.brand === 'facebook') return 'Post';
  if (cat.brand === 'youtube') return '16:9';
  return '1:1';
}

export const DiscoverScreen: React.FC<DiscoverScreenProps> = ({
  onOpenStudio,
  onImportPhoto,
  onCreateBlankCanvas,
  onOpenStickersFlow,
  onOpenAiFlow,
  onSelectGradientBackground,
  onSelectBackdropBackground,
  onSelectFontPreset,
}) => {
  const insets = useSafeAreaInsets();
  const { isDark, colors } = useAppTheme();
  const [createMenuVisible, setCreateMenuVisible] = useState(false);
  const [bgFilter, setBgFilter] = useState<BackdropFilter>('all');

  const showBackdrops = bgFilter === 'all' || bgFilter === 'backdrops';
  const showAuras = bgFilter === 'all' || bgFilter === 'auras';

  const heroColors: [string, string] = useMemo(
    () => (isDark ? ['#1B2138', '#121624'] : ['#4F46E5', '#3730A3']),
    [isDark]
  );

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
      onSelectFontPreset('Nunito', 'Nunito');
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
      {/* Top Header */}
      <View className="flex-row items-center justify-between px-[18px] py-3 bg-white dark:bg-[#0F1219] border-b border-gray-200/80 dark:border-[#1E2433]">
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
            className="flex-row items-center gap-1.5 px-3.5 h-9 rounded-full bg-inkPrimary dark:bg-slate-100"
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
            <Feather name="folder" size={16} color={colors.textPrimary} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="pt-4"
        contentContainerStyle={{ paddingBottom: Math.max(32, insets.bottom + 20) }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Studio Banner */}
        <Animated.View
          entering={FadeInDown.delay(30).duration(360)}
          className="px-[18px]"
        >
          <View className="rounded-[22px] overflow-hidden border border-indigo-500/20 dark:border-[#2B3450]">
            <LinearGradient
              colors={heroColors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ padding: 18, position: 'relative' }}
            >
              {/* Subtle ambient accents */}
              <View className="absolute -right-8 -top-10 w-36 h-36 rounded-full bg-white/10 dark:bg-indigo-500/15" />
              <View className="absolute right-8 -bottom-10 w-24 h-24 rounded-full bg-white/5 dark:bg-cyan-400/10" />

              <View className="flex-row items-center justify-between mb-2">
                <View className="flex-row items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 dark:bg-white/10">
                  <Feather name="layers" size={12} color="#E0E7FF" />
                  <Text className="text-[11px] font-nunito-bold text-indigo-100 tracking-wide">
                    CANVAS STUDIO
                  </Text>
                </View>

                <Pressable
                  onPress={onOpenStudio}
                  className="flex-row items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 dark:bg-white/10"
                  hitSlop={6}
                >
                  <Text className="text-[11px] font-nunito-semibold text-white">
                    My Drafts
                  </Text>
                  <Feather name="arrow-up-right" size={12} color="#FFFFFF" />
                </Pressable>
              </View>

              <Text className="text-[22px] font-nunito-extrabold text-white tracking-tight leading-7">
                Design, layer & export in seconds
              </Text>
              <Text className="text-[13px] font-nunito text-indigo-100/90 dark:text-slate-300 mt-1 leading-[18px]">
                Pick a photo, style bold typography, and customize aura backdrops.
              </Text>

              <View className="flex-row flex-wrap items-center gap-2 mt-4">
                <AnimatedScalePressable
                  onPress={() => onCreateBlankCanvas(1080, 1080, 'Creative Canvas')}
                  className="flex-row items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white"
                >
                  <Feather name="plus-circle" size={15} color="#111827" />
                  <Text className="text-[13px] font-nunito-bold text-gray-900">
                    New Canvas
                  </Text>
                </AnimatedScalePressable>

                <AnimatedScalePressable
                  onPress={onImportPhoto}
                  className="flex-row items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/15 dark:bg-[#232B42] border border-white/25 dark:border-[#374366]"
                >
                  <Feather name="image" size={15} color="#FFFFFF" />
                  <Text className="text-[13px] font-nunito-bold text-white">
                    Import Photo
                  </Text>
                </AnimatedScalePressable>

                <AnimatedScalePressable
                  onPress={onOpenAiFlow}
                  className="flex-row items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/15 dark:bg-[#232B42] border border-white/25 dark:border-[#374366]"
                >
                  <Ionicons name="sparkles-outline" size={15} color="#FFFFFF" />
                  <Text className="text-[13px] font-nunito-bold text-white">
                    AI Image
                  </Text>
                </AnimatedScalePressable>
              </View>
            </LinearGradient>
          </View>
        </Animated.View>

        {/* Content Type Quick Actions */}
        <Animated.View entering={FadeInDown.delay(80).duration(360)}>
          <View className="flex-row items-center justify-between px-[18px] mt-6 mb-3">
            <View>
              <Text className="text-[17px] font-nunito-extrabold text-gray-900 dark:text-slate-100 tracking-tight">
                Quick Tools
              </Text>
              <Text className="text-xs font-nunito text-gray-500 dark:text-slate-400 mt-0.5">
                Jump straight into an editing workflow
              </Text>
            </View>
            <Pressable
              onPress={onOpenStudio}
              className="flex-row items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-[#192033]"
              hitSlop={8}
            >
              <Text className="text-xs font-nunito-bold text-indigo-600 dark:text-cyan-400">
                Studio
              </Text>
              <Feather
                name="chevron-right"
                size={13}
                color={isDark ? '#22D3EE' : '#4F46E5'}
              />
            </Pressable>
          </View>

          <View className="flex-row justify-between px-[18px] gap-2">
            {CONTENT_TYPES.map((item) => (
              <View key={item.id} className="flex-1">
                <AnimatedScalePressable
                  onPress={() => handleContentTypePress(item)}
                  className="items-center py-3 px-1.5 rounded-2xl bg-white dark:bg-[#141821] border border-slate-200/90 dark:border-[#242B3D]"
                >
                  <View
                    className="w-11 h-11 rounded-[14px] border items-center justify-center mb-2"
                    style={{
                      backgroundColor: isDark ? '#1A2030' : item.tintBg,
                      borderColor: isDark ? '#2D3650' : item.borderColor,
                    }}
                  >
                    <Ionicons
                      name={getContentTypeIcon(item.id)}
                      size={21}
                      color={item.iconColor}
                    />
                  </View>
                  <Text
                    className="text-xs font-nunito-bold text-gray-900 dark:text-slate-100"
                    numberOfLines={1}
                  >
                    {item.label}
                  </Text>
                  <Text
                    className="text-[10px] font-nunito text-gray-500 dark:text-slate-400 mt-0.5"
                    numberOfLines={1}
                  >
                    {getContentTypeSubtitle(item.id)}
                  </Text>
                </AnimatedScalePressable>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Top Popular Categories */}
        <Animated.View entering={FadeInDown.delay(130).duration(360)}>
          <View className="flex-row items-center justify-between px-[18px] mt-6 mb-3">
            <View>
              <Text className="text-[17px] font-nunito-extrabold text-gray-900 dark:text-slate-100 tracking-tight">
                Popular Sizes
              </Text>
              <Text className="text-xs font-nunito text-gray-500 dark:text-slate-400 mt-0.5">
                Ready-to-post social canvas dimensions
              </Text>
            </View>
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
                className="w-[132px] p-2.5 rounded-2xl bg-white dark:bg-[#141821] border border-slate-200/90 dark:border-[#242B3D]"
              >
                <View className="w-full h-[94px] rounded-xl overflow-hidden mb-2.5 relative">
                  <LinearGradient
                    colors={cat.gradientColors}
                    start={{ x: 0.1, y: 0 }}
                    end={{ x: 0.9, y: 1 }}
                    style={{
                      width: '100%',
                      height: '100%',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <View className="w-12 h-12 rounded-2xl bg-white/20 items-center justify-center">
                      <Ionicons
                        name={getBrandIcon(cat.brand)}
                        size={28}
                        color="#FFFFFF"
                      />
                    </View>
                    <View className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/30">
                      <Text className="text-[10px] font-nunito-bold text-white">
                        {getCategoryRatioTag(cat)}
                      </Text>
                    </View>
                  </LinearGradient>
                </View>
                <Text
                  className="text-[13px] font-nunito-bold text-gray-900 dark:text-slate-100"
                  numberOfLines={1}
                >
                  {cat.title}
                </Text>
                <Text className="text-[11px] font-nunito text-gray-500 dark:text-slate-400 mt-0.5">
                  {cat.width} × {cat.height}
                </Text>
              </AnimatedScalePressable>
            ))}
          </ScrollView>
        </Animated.View>

        {/* Font Families Showcase */}
        <Animated.View entering={FadeInDown.delay(180).duration(360)}>
          <View className="flex-row items-center justify-between px-[18px] mt-6 mb-3">
            <View>
              <Text className="text-[17px] font-nunito-extrabold text-gray-900 dark:text-slate-100 tracking-tight">
                Font Families
              </Text>
              <Text className="text-xs font-nunito text-gray-500 dark:text-slate-400 mt-0.5">
                Tap a typeface to start a typography canvas
              </Text>
            </View>
            <View className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-[#1C2230]">
              <Text className="text-[11px] font-nunito-bold text-slate-600 dark:text-slate-300">
                {FONT_OPTIONS.length} Styles
              </Text>
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="px-[18px] gap-2.5"
          >
            {FONT_OPTIONS.map((font) => {
              const familyName = resolveFontFamilies(font.id)[0];
              return (
                <AnimatedScalePressable
                  key={font.id}
                  onPress={() => onSelectFontPreset(font.id, font.label)}
                  className="w-[114px] h-[96px] rounded-2xl bg-white dark:bg-[#141821] border border-slate-200/90 dark:border-[#242B3D] overflow-hidden justify-between"
                >
                  <View className="flex-1 items-center justify-center px-2 pt-1.5">
                    <Text
                      className="text-[28px] text-gray-900 dark:text-slate-100 font-bold"
                      style={{ fontFamily: familyName }}
                      numberOfLines={1}
                    >
                      Aa
                    </Text>
                  </View>
                  <View className="w-full py-1.5 px-2 bg-slate-50 dark:bg-[#1A202E] border-t border-slate-100 dark:border-[#242B3D] items-center">
                    <Text
                      className="text-[11px] font-nunito-bold text-slate-700 dark:text-slate-300"
                      numberOfLines={1}
                    >
                      {font.label}
                    </Text>
                  </View>
                </AnimatedScalePressable>
              );
            })}
          </ScrollView>
        </Animated.View>

        {/* Creative Backgrounds Showcase */}
        <Animated.View entering={FadeInDown.delay(230).duration(360)}>
          <View className="flex-row items-end justify-between px-[18px] mt-6 mb-3">
            <View className="flex-1 mr-3">
              <Text className="text-[17px] font-nunito-extrabold text-gray-900 dark:text-slate-100 tracking-tight">
                Creative Backgrounds
              </Text>
              <Text className="text-xs font-nunito text-gray-500 dark:text-slate-400 mt-0.5">
                Aura gradients and editorial textures
              </Text>
            </View>

            <View className="flex-row gap-1 bg-slate-100 dark:bg-[#141821] p-1 rounded-full border border-slate-200/80 dark:border-[#242B3D]">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'auras', label: 'Auras' },
                  { id: 'backdrops', label: 'Photo' },
                ] as const
              ).map((tab) => {
                const active = bgFilter === tab.id;
                return (
                  <Pressable
                    key={tab.id}
                    onPress={() => setBgFilter(tab.id)}
                    className={`px-2.5 py-1 rounded-full ${
                      active ? 'bg-inkPrimary dark:bg-slate-100' : ''
                    }`}
                  >
                    <Text
                      className={`text-[11px] font-nunito-bold ${
                        active
                          ? 'text-white dark:text-slate-900'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {tab.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="px-[18px] gap-3"
          >
            {showBackdrops
              ? CREATIVE_BACKDROPS.map((backdrop) => (
                  <AnimatedScalePressable
                    key={backdrop.id}
                    onPress={() => onSelectBackdropBackground(backdrop)}
                    className="w-[124px] p-2 rounded-2xl bg-white dark:bg-[#141821] border border-slate-200/90 dark:border-[#242B3D] gap-2"
                  >
                    <View className="w-full h-[132px] rounded-xl overflow-hidden relative bg-gray-100 dark:bg-[#1C2230]">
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
                        <Text className="text-[10px] font-nunito-bold text-white">
                          Backdrop
                        </Text>
                      </View>
                    </View>
                    <Text
                      className="text-[12px] font-nunito-bold text-gray-900 dark:text-slate-200 px-0.5"
                      numberOfLines={1}
                    >
                      {backdrop.label}
                    </Text>
                  </AnimatedScalePressable>
                ))
              : null}

            {showAuras
              ? BACKGROUND_GRADIENTS.map((grad) => (
                  <AnimatedScalePressable
                    key={grad.id}
                    onPress={() => onSelectGradientBackground(grad)}
                    className="w-[124px] p-2 rounded-2xl bg-white dark:bg-[#141821] border border-slate-200/90 dark:border-[#242B3D] gap-2"
                  >
                    <View className="w-full h-[132px] rounded-xl overflow-hidden relative bg-gray-100 dark:bg-[#1C2230]">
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
                          <Text className="text-[10px] font-nunito-bold text-white">
                            Aura
                          </Text>
                        </View>
                      </LinearGradient>
                    </View>
                    <View className="flex-row items-center justify-between px-0.5">
                      <Text
                        className="flex-1 text-[12px] font-nunito-bold text-gray-900 dark:text-slate-200 mr-1.5"
                        numberOfLines={1}
                      >
                        {grad.label}
                      </Text>
                      <View
                        className="w-3 h-3 rounded-full border border-black/10 dark:border-white/20"
                        style={{ backgroundColor: grad.colors[1] }}
                      />
                    </View>
                  </AnimatedScalePressable>
                ))
              : null}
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
        <View className="flex-1 bg-black/55 justify-end">
          <Pressable
            className="flex-1"
            onPress={() => setCreateMenuVisible(false)}
          />
          <View
            className="bg-white dark:bg-[#141821] border-t border-gray-200 dark:border-[#272E3F] rounded-t-[24px] px-5 pt-2.5"
            style={{ paddingBottom: Math.max(22, insets.bottom + 12) }}
          >
            <View className="w-9 h-1 rounded-full bg-gray-300 dark:bg-[#364056] self-center mb-3.5" />
            <View className="flex-row items-center justify-between mb-3.5">
              <View>
                <Text className="text-[18px] font-nunito-extrabold text-gray-900 dark:text-slate-100">
                  Start Creating
                </Text>
                <Text className="text-xs font-nunito text-gray-500 dark:text-slate-400 mt-0.5">
                  Choose how you want to begin your design
                </Text>
              </View>
              <Pressable
                onPress={() => setCreateMenuVisible(false)}
                className="w-8 h-8 rounded-full bg-gray-100 dark:bg-[#1C2230] items-center justify-center"
                hitSlop={8}
              >
                <Feather name="x" size={16} color={colors.textPrimary} />
              </Pressable>
            </View>

            <Pressable
              onPress={() => {
                setCreateMenuVisible(false);
                onOpenAiFlow();
              }}
              className="flex-row items-center p-3.5 rounded-2xl border border-gray-200 dark:border-[#272E3F] bg-gray-50/70 dark:bg-[#1C2230] mb-2.5"
            >
              <View className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-500/15 items-center justify-center mr-3">
                <Ionicons name="sparkles" size={18} color={isDark ? '#C084FC' : '#7C3AED'} />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-nunito-bold text-gray-900 dark:text-slate-100">
                  AI Image Studio
                </Text>
                <Text className="text-xs font-nunito text-gray-500 dark:text-slate-400 mt-0.5">
                  Generate new art or edit any photo with AI prompts
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={colors.textMuted} />
            </Pressable>

            <Pressable
              onPress={() => {
                setCreateMenuVisible(false);
                onImportPhoto();
              }}
              className="flex-row items-center p-3.5 rounded-2xl border border-gray-200 dark:border-[#272E3F] bg-gray-50/70 dark:bg-[#1C2230] mb-2.5"
            >
              <View className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/15 items-center justify-center mr-3">
                <Feather name="image" size={18} color={isDark ? '#60A5FA' : '#2563EB'} />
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
              className="flex-row items-center p-3.5 rounded-2xl border border-gray-200 dark:border-[#272E3F] bg-gray-50/70 dark:bg-[#1C2230] mb-2.5"
            >
              <View className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 items-center justify-center mr-3">
                <Feather name="plus-square" size={18} color={isDark ? '#818CF8' : '#4F46E5'} />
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
              className="flex-row items-center p-3.5 rounded-2xl border border-gray-200 dark:border-[#272E3F] bg-gray-50/70 dark:bg-[#1C2230] mb-2.5"
            >
              <View className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-500/15 items-center justify-center mr-3">
                <Ionicons name="sparkles-outline" size={18} color={isDark ? '#FB923C' : '#EA580C'} />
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
              className="flex-row items-center p-3.5 rounded-2xl border border-gray-200 dark:border-[#272E3F] bg-gray-50/70 dark:bg-[#1C2230]"
            >
              <View className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 items-center justify-center mr-3">
                <Feather name="folder" size={18} color={isDark ? '#34D399' : '#059669'} />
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
