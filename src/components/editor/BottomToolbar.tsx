import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Slider from '@react-native-community/slider';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BACKGROUND_GRADIENTS,
  BACKGROUND_PATTERNS,
  BACKGROUND_SWATCHES,
  COLOR_PALETTE,
  CREATIVE_BACKDROPS,
  FILTER_OPTIONS,
  FONT_OPTIONS,
  resolveFontFamilies,
  SHAPE_OPTIONS,
  TEXT_STYLE_PRESETS,
} from '@/constants/theme';
import { useAppTheme } from '@/store/useThemeStore';
import type {
  BackgroundGradient,
  BackgroundPattern,
  CanvasConfig,
  FilterPreset,
  ImageAdjustments,
  ImageFrameShape,
  ImageLayer,
  Layer,
  LayerAlignAction,
  ShapeLayer,
  ShapeType,
  StickerLayer,
  StickerVariant,
  TextAlignOption,
  TextLayer,
} from '@/types/canvas';

type ActivePanel =
  | null
  | 'shapes'
  | 'background'
  | 'text-font'
  | 'text-size'
  | 'text-color'
  | 'text-align'
  | 'text-style'
  | 'img-filters'
  | 'img-adjust'
  | 'img-frame'
  | 'img-opacity'
  | 'shape-fill'
  | 'shape-stroke'
  | 'shape-opacity'
  | 'sticker-color'
  | 'sticker-style'
  | 'sticker-opacity'
  | 'layer-position'
  | 'layer-size';

type BackgroundTab = 'gradients' | 'backdrops' | 'patterns' | 'solids';

interface BottomToolbarProps {
  selectedLayer: Layer | null;
  canvasConfig: CanvasConfig;
  onAddPhoto: () => void;
  onAddText: () => void;
  onAddShape: (shapeType: ShapeType) => void;
  onOpenStickers: () => void;
  onOpenAiGenerate: () => void;
  onOpenAiEdit: (layer: ImageLayer) => void;
  onOpenResize: () => void;
  onSelectTopImageOrAlert: () => void;
  onChangeBackground: (color: string) => void;
  onChangeBackgroundGradient: (gradient: BackgroundGradient | null) => void;
  onChangeBackgroundPattern: (pattern: BackgroundPattern) => void;
  onChangeBackgroundImage: (imageUri: string | null, overlayColor?: string | null) => void;
  onOpenLayers: () => void;
  onOpenTextEdit: (layer: TextLayer) => void;
  onOpenCropRotate: (layer: ImageLayer) => void;
  onReplaceImage: (layer: ImageLayer) => void;
  onPushSnapshot: () => void;
  onUpdateLayerTransient: (id: string, patch: Partial<Layer>) => void;
  onUpdateLayer: (id: string, patch: Partial<Layer>) => void;
  onSetImageFilter: (id: string, filter: FilterPreset) => void;
  onUpdateImageAdjustments: (
    id: string,
    patch: Partial<ImageAdjustments>,
    recordHistory?: boolean
  ) => void;
  onDuplicateLayer: (id: string) => void;
  onDeleteLayer: (id: string) => void;
  onAlignLayer: (id: string, action: LayerAlignAction) => void;
  onBringToFront: (id: string) => void;
  onSendToBack: (id: string) => void;
}

interface ToolButtonProps {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  active?: boolean;
  danger?: boolean;
  onPress: () => void;
}

const ToolButton: React.FC<ToolButtonProps> = ({
  icon,
  label,
  active = false,
  danger = false,
  onPress,
}) => {
  const { colors } = useAppTheme();

  return (
    <Pressable
      onPress={onPress}
      className={`min-w-[68px] px-2.5 py-2 rounded-xl items-center justify-center gap-1 border ${
        active
          ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
          : 'bg-white dark:bg-[#141821] border-transparent'
      }`}
    >
      <Feather
        name={icon}
        size={18}
        color={
          danger
            ? colors.danger
            : active
              ? colors.accentText
              : colors.textPrimary
        }
      />
      <Text
        className={`text-[11px] font-nunito-semibold ${
          danger
            ? 'text-red-600 dark:text-red-400'
            : active
              ? 'text-white dark:text-slate-900'
              : 'text-inkPrimary dark:text-slate-100'
        }`}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
};

export const BottomToolbar: React.FC<BottomToolbarProps> = ({
  selectedLayer,
  canvasConfig,
  onAddPhoto,
  onAddText,
  onAddShape,
  onOpenStickers,
  onOpenAiGenerate,
  onOpenAiEdit,
  onOpenResize,
  onSelectTopImageOrAlert,
  onChangeBackground,
  onChangeBackgroundGradient,
  onChangeBackgroundPattern,
  onChangeBackgroundImage,
  onOpenLayers,
  onOpenTextEdit,
  onOpenCropRotate,
  onReplaceImage,
  onPushSnapshot,
  onUpdateLayerTransient,
  onUpdateLayer,
  onSetImageFilter,
  onUpdateImageAdjustments,
  onDuplicateLayer,
  onDeleteLayer,
  onAlignLayer,
  onBringToFront,
  onSendToBack,
}) => {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const layerKey = `${selectedLayer?.id ?? 'none'}:${selectedLayer?.type ?? 'none'}`;
  const [panelState, setPanelState] = useState<{ layerKey: string; panel: ActivePanel }>({
    layerKey,
    panel: null,
  });
  const [bgTab, setBgTab] = useState<BackgroundTab>('gradients');

  const panel: ActivePanel = panelState.layerKey === layerKey ? panelState.panel : null;

  const setPanel = (next: ActivePanel) => {
    setPanelState({ layerKey, panel: next });
  };

  const togglePanel = (next: ActivePanel) => {
    setPanelState((prev) => ({
      layerKey,
      panel: prev.layerKey === layerKey && prev.panel === next ? null : next,
    }));
  };

  const renderSubPanel = () => {
    if (!panel) return null;

    if (panel === 'shapes') {
      return (
        <View className="px-4 py-3 border-b border-canvasBorder dark:border-[#272E3F] bg-white dark:bg-[#141821]">
          <View className="flex-row items-center justify-between mb-2.5">
            <Text className="text-[13px] font-nunito-bold text-inkPrimary dark:text-slate-100">
              Graphic Elements
            </Text>
            <Pressable onPress={() => setPanel(null)} hitSlop={8}>
              <Feather name="x" size={16} color={colors.textMuted} />
            </Pressable>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-2 pr-2"
          >
            {SHAPE_OPTIONS.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => {
                  onAddShape(item.id);
                  setPanel(null);
                }}
                className="flex-row items-center gap-1.5 px-3 py-2 rounded-[10px] border border-canvasBorderStrong dark:border-[#364056] bg-canvasSubtle dark:bg-[#1C2230]"
              >
                <Ionicons name={item.icon} size={16} color={item.defaultColor} />
                <Text className="text-[13px] font-nunito-semibold text-inkPrimary dark:text-slate-100">
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      );
    }

    if (panel === 'background') {
      const currentPattern = canvasConfig.backgroundPattern ?? 'none';
      return (
        <View className="px-4 py-3 border-b border-canvasBorder dark:border-[#272E3F] bg-white dark:bg-[#141821]">
          <View className="flex-row items-center justify-between mb-2.5">
            <View className="flex-row gap-1.5">
              {(
                [
                  { id: 'gradients', label: 'Auras' },
                  { id: 'backdrops', label: 'Creative' },
                  { id: 'patterns', label: 'Pattern' },
                  { id: 'solids', label: 'Solids' },
                ] as { id: BackgroundTab; label: string }[]
              ).map((tab) => {
                const active = bgTab === tab.id;
                return (
                  <Pressable
                    key={tab.id}
                    onPress={() => setBgTab(tab.id)}
                    className={`px-2.5 py-[5px] rounded-full border ${
                      active
                        ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                        : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
                    }`}
                  >
                    <Text
                      className={`text-xs font-nunito-semibold ${
                        active
                          ? 'text-white dark:text-slate-900'
                          : 'text-inkPrimary dark:text-slate-100'
                      }`}
                    >
                      {tab.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Pressable onPress={() => setPanel(null)} hitSlop={8}>
              <Feather name="x" size={16} color={colors.textMuted} />
            </Pressable>
          </View>

          {bgTab === 'solids' ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2.5 py-0.5 pr-2"
            >
              {BACKGROUND_SWATCHES.map((swatch) => {
                const isSelected =
                  !canvasConfig.backgroundGradient &&
                  !canvasConfig.backgroundImageUri &&
                  canvasConfig.backgroundColor.toLowerCase() === swatch.toLowerCase();
                return (
                  <Pressable
                    key={swatch}
                    onPress={() => onChangeBackground(swatch)}
                    className={`w-8 h-8 rounded-full ${
                      isSelected
                        ? 'border-[2.5px] border-inkPrimary dark:border-white'
                        : 'border border-canvasBorderStrong dark:border-[#364056]'
                    }`}
                    style={{ backgroundColor: swatch }}
                  />
                );
              })}
            </ScrollView>
          ) : null}

          {bgTab === 'gradients' ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2 pr-2"
            >
              <Pressable
                onPress={() => onChangeBackgroundGradient(null)}
                className={`flex-row items-center gap-1.5 px-3.5 py-2 rounded-[10px] border ${
                  !canvasConfig.backgroundGradient && !canvasConfig.backgroundImageUri
                    ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                    : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
                }`}
              >
                <Text
                  className={`text-[13px] font-nunito-semibold ${
                    !canvasConfig.backgroundGradient && !canvasConfig.backgroundImageUri
                      ? 'text-white dark:text-slate-900'
                      : 'text-inkPrimary dark:text-slate-100'
                  }`}
                >
                  Solid
                </Text>
              </Pressable>
              {BACKGROUND_GRADIENTS.map((grad) => {
                const active =
                  !canvasConfig.backgroundImageUri &&
                  canvasConfig.backgroundGradient?.id === grad.id;
                return (
                  <Pressable
                    key={grad.id}
                    onPress={() => onChangeBackgroundGradient(grad)}
                    className={`flex-row items-center gap-2 px-2.5 py-[7px] rounded-[10px] bg-canvasSubtle dark:bg-[#1C2230] ${
                      active
                        ? 'border-2 border-inkPrimary dark:border-slate-100'
                        : 'border border-canvasBorder dark:border-[#272E3F]'
                    }`}
                  >
                    <View className="w-[22px] h-[22px] rounded-full overflow-hidden border border-canvasBorderStrong dark:border-[#364056]">
                      <LinearGradient
                        colors={grad.colors}
                        start={{ x: 0, y: 0 }}
                        end={grad.direction === 'diagonal' ? { x: 1, y: 1 } : { x: 0, y: 1 }}
                        style={{ width: '100%', height: '100%' }}
                      />
                    </View>
                    <Text className="text-[13px] font-nunito-semibold text-inkPrimary dark:text-slate-100">
                      {grad.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}

          {bgTab === 'backdrops' ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2 pr-2"
            >
              <Pressable
                onPress={() => onChangeBackgroundImage(null, null)}
                className={`flex-row items-center gap-1.5 px-3.5 py-2 rounded-[10px] border ${
                  !canvasConfig.backgroundImageUri
                    ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                    : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
                }`}
              >
                <Text
                  className={`text-[13px] font-nunito-semibold ${
                    !canvasConfig.backgroundImageUri
                      ? 'text-white dark:text-slate-900'
                      : 'text-inkPrimary dark:text-slate-100'
                  }`}
                >
                  None
                </Text>
              </Pressable>
              {CREATIVE_BACKDROPS.map((item) => {
                const active = canvasConfig.backgroundImageUri === item.imageUrl;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => onChangeBackgroundImage(item.imageUrl, item.overlayColor)}
                    className={`flex-row items-center gap-2 pl-1.5 pr-3 py-[5px] rounded-xl bg-canvasSubtle dark:bg-[#1C2230] ${
                      active
                        ? 'border-2 border-inkPrimary dark:border-slate-100'
                        : 'border border-canvasBorderStrong dark:border-[#364056]'
                    }`}
                  >
                    <Image
                      source={{ uri: item.imageUrl }}
                      className="w-[26px] h-[26px] rounded-[7px] bg-canvasBorder dark:bg-[#272E3F]"
                      resizeMode="cover"
                    />
                    <Text className="text-[13px] font-nunito-semibold text-inkPrimary dark:text-slate-100">
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}

          {bgTab === 'patterns' ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2 pr-2"
            >
              {BACKGROUND_PATTERNS.map((pat) => {
                const active = currentPattern === pat.id;
                return (
                  <Pressable
                    key={pat.id}
                    onPress={() => onChangeBackgroundPattern(pat.id)}
                    className={`flex-row items-center gap-1.5 px-3.5 py-2 rounded-[10px] border ${
                      active
                        ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                        : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
                    }`}
                  >
                    <Text
                      className={`text-[13px] font-nunito-semibold ${
                        active
                          ? 'text-white dark:text-slate-900'
                          : 'text-inkPrimary dark:text-slate-100'
                      }`}
                    >
                      {pat.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}
        </View>
      );
    }

    if (selectedLayer?.type === 'text') {
      if (panel === 'text-font') {
        return (
          <View className="px-4 py-3 border-b border-canvasBorder dark:border-[#272E3F] bg-white dark:bg-[#141821]">
            <View className="flex-row items-center justify-between mb-2.5">
              <Text className="text-[13px] font-nunito-bold text-inkPrimary dark:text-slate-100">
                Font Family
              </Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={colors.textMuted} />
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2 pr-2"
            >
              {FONT_OPTIONS.map((font) => {
                const active = selectedLayer.fontFamily === font.id;
                const previewFamily = resolveFontFamilies(font.id)[0];
                return (
                  <Pressable
                    key={font.id}
                    onPress={() => onUpdateLayer(selectedLayer.id, { fontFamily: font.id })}
                    className={`flex-row items-center gap-1.5 px-3.5 py-2 rounded-[10px] border ${
                      active
                        ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                        : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
                    }`}
                  >
                    <Text
                      className={`text-[13px] font-nunito-semibold ${
                        active
                          ? 'text-white dark:text-slate-900'
                          : 'text-inkPrimary dark:text-slate-100'
                      }`}
                      style={{ fontFamily: previewFamily }}
                    >
                      {font.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        );
      }

      if (panel === 'text-size') {
        return (
          <View className="px-4 py-3 border-b border-canvasBorder dark:border-[#272E3F] bg-white dark:bg-[#141821]">
            <View className="flex-row items-center justify-between mb-2.5">
              <Text className="text-[13px] font-nunito-bold text-inkPrimary dark:text-slate-100">
                Font Size · {Math.round(selectedLayer.fontSize)} px
              </Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={colors.textMuted} />
              </Pressable>
            </View>
            <Slider
              minimumValue={16}
              maximumValue={180}
              step={1}
              value={selectedLayer.fontSize}
              minimumTrackTintColor={colors.accent}
              maximumTrackTintColor={colors.borderStrong}
              thumbTintColor={colors.accent}
              onSlidingStart={onPushSnapshot}
              onValueChange={(val) =>
                onUpdateLayerTransient(selectedLayer.id, { fontSize: val })
              }
            />
          </View>
        );
      }

      if (panel === 'text-color') {
        return (
          <View className="px-4 py-3 border-b border-canvasBorder dark:border-[#272E3F] bg-white dark:bg-[#141821]">
            <View className="flex-row items-center justify-between mb-2.5">
              <Text className="text-[13px] font-nunito-bold text-inkPrimary dark:text-slate-100">
                Text Color
              </Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={colors.textMuted} />
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2.5 py-0.5 pr-2"
            >
              {COLOR_PALETTE.map((swatch) => {
                const active = selectedLayer.color.toLowerCase() === swatch.toLowerCase();
                return (
                  <Pressable
                    key={swatch}
                    onPress={() => onUpdateLayer(selectedLayer.id, { color: swatch })}
                    className={`w-8 h-8 rounded-full ${
                      active
                        ? 'border-[2.5px] border-inkPrimary dark:border-white'
                        : 'border border-canvasBorderStrong dark:border-[#364056]'
                    }`}
                    style={{ backgroundColor: swatch }}
                  />
                );
              })}
            </ScrollView>
          </View>
        );
      }

      if (panel === 'text-align') {
        const alignments: { id: TextAlignOption; icon: keyof typeof Feather.glyphMap; label: string }[] = [
          { id: 'left', icon: 'align-left', label: 'Left' },
          { id: 'center', icon: 'align-center', label: 'Center' },
          { id: 'right', icon: 'align-right', label: 'Right' },
        ];
        return (
          <View className="px-4 py-3 border-b border-canvasBorder dark:border-[#272E3F] bg-white dark:bg-[#141821]">
            <View className="flex-row items-center justify-between mb-2.5">
              <Text className="text-[13px] font-nunito-bold text-inkPrimary dark:text-slate-100">
                Text Alignment
              </Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={colors.textMuted} />
              </Pressable>
            </View>
            <View className="flex-row gap-2">
              {alignments.map((al) => {
                const active = selectedLayer.textAlign === al.id;
                return (
                  <Pressable
                    key={al.id}
                    onPress={() => onUpdateLayer(selectedLayer.id, { textAlign: al.id })}
                    className={`flex-1 flex-row items-center justify-center gap-1.5 py-[9px] rounded-[10px] border ${
                      active
                        ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                        : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
                    }`}
                  >
                    <Feather
                      name={al.icon}
                      size={16}
                      color={active ? colors.accentText : colors.textPrimary}
                    />
                    <Text
                      className={`text-[13px] font-nunito-semibold ${
                        active
                          ? 'text-white dark:text-slate-900'
                          : 'text-inkPrimary dark:text-slate-100'
                      }`}
                    >
                      {al.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        );
      }

      if (panel === 'text-style') {
        const isWide = (selectedLayer.letterSpacing ?? 0) >= 3;
        const hasHighlight = Boolean(selectedLayer.backgroundHighlight);
        return (
          <View className="px-4 py-3 border-b border-canvasBorder dark:border-[#272E3F] bg-white dark:bg-[#141821]">
            <View className="flex-row items-center justify-between mb-2.5">
              <Text className="text-[13px] font-nunito-bold text-inkPrimary dark:text-slate-100">
                Font Styles & Effects
              </Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={colors.textMuted} />
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2 pr-2 mb-2"
            >
              <Pressable
                onPress={() =>
                  onUpdateLayer(selectedLayer.id, { bold: !selectedLayer.bold })
                }
                className={`px-3.5 py-2 rounded-[10px] border ${
                  selectedLayer.bold
                    ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                    : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
                }`}
              >
                <Text
                  className={`text-[13px] font-nunito-semibold ${
                    selectedLayer.bold
                      ? 'text-white dark:text-slate-900'
                      : 'text-inkPrimary dark:text-slate-100'
                  }`}
                >
                  Bold
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  onUpdateLayer(selectedLayer.id, { italic: !selectedLayer.italic })
                }
                className={`px-3.5 py-2 rounded-[10px] border ${
                  selectedLayer.italic
                    ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                    : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
                }`}
              >
                <Text
                  className={`text-[13px] font-nunito-semibold ${
                    selectedLayer.italic
                      ? 'text-white dark:text-slate-900'
                      : 'text-inkPrimary dark:text-slate-100'
                  }`}
                >
                  Italic
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  onUpdateLayer(selectedLayer.id, { underline: !selectedLayer.underline })
                }
                className={`px-3.5 py-2 rounded-[10px] border ${
                  selectedLayer.underline
                    ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                    : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
                }`}
              >
                <Text
                  className={`text-[13px] font-nunito-semibold ${
                    selectedLayer.underline
                      ? 'text-white dark:text-slate-900'
                      : 'text-inkPrimary dark:text-slate-100'
                  }`}
                >
                  Underline
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  onUpdateLayer(selectedLayer.id, { uppercase: !selectedLayer.uppercase })
                }
                className={`px-3.5 py-2 rounded-[10px] border ${
                  selectedLayer.uppercase
                    ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                    : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
                }`}
              >
                <Text
                  className={`text-[13px] font-nunito-semibold ${
                    selectedLayer.uppercase
                      ? 'text-white dark:text-slate-900'
                      : 'text-inkPrimary dark:text-slate-100'
                  }`}
                >
                  UPPER
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  onUpdateLayer(selectedLayer.id, { letterSpacing: isWide ? 0 : 4 })
                }
                className={`px-3.5 py-2 rounded-[10px] border ${
                  isWide
                    ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                    : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
                }`}
              >
                <Text
                  className={`text-[13px] font-nunito-semibold ${
                    isWide
                      ? 'text-white dark:text-slate-900'
                      : 'text-inkPrimary dark:text-slate-100'
                  }`}
                >
                  Wide
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  onUpdateLayer(selectedLayer.id, { textShadow: !selectedLayer.textShadow })
                }
                className={`px-3.5 py-2 rounded-[10px] border ${
                  selectedLayer.textShadow
                    ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                    : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
                }`}
              >
                <Text
                  className={`text-[13px] font-nunito-semibold ${
                    selectedLayer.textShadow
                      ? 'text-white dark:text-slate-900'
                      : 'text-inkPrimary dark:text-slate-100'
                  }`}
                >
                  Shadow
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  onUpdateLayer(selectedLayer.id, {
                    backgroundHighlight: hasHighlight ? null : '#FDE047',
                  })
                }
                className={`px-3.5 py-2 rounded-[10px] border ${
                  hasHighlight
                    ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                    : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
                }`}
              >
                <Text
                  className={`text-[13px] font-nunito-semibold ${
                    hasHighlight
                      ? 'text-white dark:text-slate-900'
                      : 'text-inkPrimary dark:text-slate-100'
                  }`}
                >
                  Highlight
                </Text>
              </Pressable>
            </ScrollView>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2 pr-2"
            >
              {TEXT_STYLE_PRESETS.map((preset) => (
                <Pressable
                  key={preset.id}
                  onPress={() => onUpdateLayer(selectedLayer.id, preset.patch)}
                  className="px-3 py-1.5 rounded-full border border-indigo-200 dark:border-cyan-800 bg-indigo-50 dark:bg-cyan-950"
                >
                  <Text className="text-xs font-nunito-bold text-indigo-700 dark:text-cyan-300">
                    {preset.label}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        );
      }
    }

    if (selectedLayer?.type === 'image') {
      if (panel === 'img-filters') {
        return (
          <View className="px-4 py-3 border-b border-canvasBorder dark:border-[#272E3F] bg-white dark:bg-[#141821]">
            <View className="flex-row items-center justify-between mb-2.5">
              <Text className="text-[13px] font-nunito-bold text-inkPrimary dark:text-slate-100">
                Filters
              </Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={colors.textMuted} />
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2 pr-2"
            >
              {FILTER_OPTIONS.map((f) => {
                const active = selectedLayer.filter === f.id;
                return (
                  <Pressable
                    key={f.id}
                    onPress={() => onSetImageFilter(selectedLayer.id, f.id)}
                    className={`px-3.5 py-2 rounded-[10px] border ${
                      active
                        ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                        : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
                    }`}
                  >
                    <Text
                      className={`text-[13px] font-nunito-semibold ${
                        active
                          ? 'text-white dark:text-slate-900'
                          : 'text-inkPrimary dark:text-slate-100'
                      }`}
                    >
                      {f.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        );
      }

      if (panel === 'img-adjust') {
        const adj = selectedLayer.adjustments;
        return (
          <View className="px-4 py-3 border-b border-canvasBorder dark:border-[#272E3F] bg-white dark:bg-[#141821]">
            <View className="flex-row items-center justify-between mb-2.5">
              <Text className="text-[13px] font-nunito-bold text-inkPrimary dark:text-slate-100">
                Adjustments
              </Text>
              <View className="flex-row items-center gap-3.5">
                <Pressable
                  onPress={() =>
                    onUpdateImageAdjustments(
                      selectedLayer.id,
                      { brightness: 0, contrast: 1, saturation: 1, blur: 0 },
                      true
                    )
                  }
                  hitSlop={8}
                >
                  <Text className="text-xs font-nunito-semibold text-inkSecondary dark:text-slate-300">
                    Reset
                  </Text>
                </Pressable>
                <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                  <Feather name="x" size={16} color={colors.textMuted} />
                </Pressable>
              </View>
            </View>

            <View className="gap-0.5">
              <View className="flex-row justify-between items-center mt-1">
                <Text className="text-xs font-nunito-semibold text-inkSecondary dark:text-slate-300">
                  Brightness
                </Text>
                <Text className="text-xs font-nunito-semibold text-inkPrimary dark:text-slate-100">
                  {Math.round(adj.brightness * 100)}
                </Text>
              </View>
              <Slider
                minimumValue={-0.6}
                maximumValue={0.6}
                step={0.02}
                value={adj.brightness}
                minimumTrackTintColor={colors.accent}
                maximumTrackTintColor={colors.borderStrong}
                thumbTintColor={colors.accent}
                onSlidingStart={onPushSnapshot}
                onValueChange={(val) =>
                  onUpdateImageAdjustments(selectedLayer.id, { brightness: val })
                }
              />

              <View className="flex-row justify-between items-center mt-1">
                <Text className="text-xs font-nunito-semibold text-inkSecondary dark:text-slate-300">
                  Contrast
                </Text>
                <Text className="text-xs font-nunito-semibold text-inkPrimary dark:text-slate-100">
                  {adj.contrast.toFixed(2)}
                </Text>
              </View>
              <Slider
                minimumValue={0.5}
                maximumValue={1.8}
                step={0.02}
                value={adj.contrast}
                minimumTrackTintColor={colors.accent}
                maximumTrackTintColor={colors.borderStrong}
                thumbTintColor={colors.accent}
                onSlidingStart={onPushSnapshot}
                onValueChange={(val) =>
                  onUpdateImageAdjustments(selectedLayer.id, { contrast: val })
                }
              />

              <View className="flex-row justify-between items-center mt-1">
                <Text className="text-xs font-nunito-semibold text-inkSecondary dark:text-slate-300">
                  Saturation
                </Text>
                <Text className="text-xs font-nunito-semibold text-inkPrimary dark:text-slate-100">
                  {adj.saturation.toFixed(2)}
                </Text>
              </View>
              <Slider
                minimumValue={0}
                maximumValue={2}
                step={0.02}
                value={adj.saturation}
                minimumTrackTintColor={colors.accent}
                maximumTrackTintColor={colors.borderStrong}
                thumbTintColor={colors.accent}
                onSlidingStart={onPushSnapshot}
                onValueChange={(val) =>
                  onUpdateImageAdjustments(selectedLayer.id, { saturation: val })
                }
              />

              <View className="flex-row justify-between items-center mt-1">
                <Text className="text-xs font-nunito-semibold text-inkSecondary dark:text-slate-300">
                  Blur
                </Text>
                <Text className="text-xs font-nunito-semibold text-inkPrimary dark:text-slate-100">
                  {adj.blur.toFixed(1)}
                </Text>
              </View>
              <Slider
                minimumValue={0}
                maximumValue={18}
                step={0.5}
                value={adj.blur}
                minimumTrackTintColor={colors.accent}
                maximumTrackTintColor={colors.borderStrong}
                thumbTintColor={colors.accent}
                onSlidingStart={onPushSnapshot}
                onValueChange={(val) =>
                  onUpdateImageAdjustments(selectedLayer.id, { blur: val })
                }
              />
            </View>
          </View>
        );
      }

      if (panel === 'img-frame') {
        const currentFrame = selectedLayer.frameShape ?? 'none';
        const currentBorderColor = selectedLayer.borderColor ?? '#FFFFFF';
        const currentBorderWidth = selectedLayer.borderWidth ?? 0;

        const frameOptions: { id: ImageFrameShape; label: string }[] = [
          { id: 'none', label: 'Original' },
          { id: 'rounded', label: 'Rounded' },
          { id: 'circle', label: 'Circle' },
          { id: 'pill', label: 'Pill' },
          { id: 'arch', label: 'Arch' },
          { id: 'diamond', label: 'Diamond' },
          { id: 'hexagon', label: 'Hexagon' },
          { id: 'star', label: 'Star' },
        ];

        const borderPresets: { label: string; color: string; width: number }[] = [
          { label: 'No Border', color: '#FFFFFF', width: 0 },
          { label: 'White', color: '#FFFFFF', width: 10 },
          { label: 'Dark', color: '#111827', width: 10 },
          { label: 'Indigo', color: '#4F46E5', width: 10 },
          { label: 'Gold', color: '#F59E0B', width: 10 },
        ];

        return (
          <View className="px-4 py-3 border-b border-canvasBorder dark:border-[#272E3F] bg-white dark:bg-[#141821]">
            <View className="flex-row items-center justify-between mb-2.5">
              <Text className="text-[13px] font-nunito-bold text-inkPrimary dark:text-slate-100">
                Photo Frame & Border
              </Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={colors.textMuted} />
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2 pr-2"
            >
              {frameOptions.map((item) => {
                const active = currentFrame === item.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => onUpdateLayer(selectedLayer.id, { frameShape: item.id })}
                    className={`px-3.5 py-2 rounded-[10px] border ${
                      active
                        ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                        : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
                    }`}
                  >
                    <Text
                      className={`text-[13px] font-nunito-semibold ${
                        active
                          ? 'text-white dark:text-slate-900'
                          : 'text-inkPrimary dark:text-slate-100'
                      }`}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2 pr-2 mt-2.5"
            >
              {borderPresets.map((bp) => {
                const active =
                  bp.width === 0
                    ? currentBorderWidth === 0
                    : currentBorderWidth > 0 && currentBorderColor === bp.color;
                return (
                  <Pressable
                    key={bp.label}
                    onPress={() =>
                      onUpdateLayer(selectedLayer.id, {
                        borderColor: bp.color,
                        borderWidth: bp.width,
                      })
                    }
                    className={`flex-row items-center gap-1.5 px-3 py-1.5 rounded-full border ${
                      active
                        ? 'bg-indigo-50 dark:bg-cyan-950 border-indigo-400 dark:border-cyan-600'
                        : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
                    }`}
                  >
                    {bp.width > 0 ? (
                      <View
                        className="w-3 h-3 rounded-full border border-black/15"
                        style={{ backgroundColor: bp.color }}
                      />
                    ) : null}
                    <Text className="text-xs font-nunito-semibold text-inkPrimary dark:text-slate-100">
                      {bp.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        );
      }

      if (panel === 'img-opacity') {
        return (
          <View className="px-4 py-3 border-b border-canvasBorder dark:border-[#272E3F] bg-white dark:bg-[#141821]">
            <View className="flex-row items-center justify-between mb-2.5">
              <Text className="text-[13px] font-nunito-bold text-inkPrimary dark:text-slate-100">
                Opacity · {Math.round(selectedLayer.opacity * 100)}%
              </Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={colors.textMuted} />
              </Pressable>
            </View>
            <Slider
              minimumValue={0.05}
              maximumValue={1}
              step={0.02}
              value={selectedLayer.opacity}
              minimumTrackTintColor={colors.accent}
              maximumTrackTintColor={colors.borderStrong}
              thumbTintColor={colors.accent}
              onSlidingStart={onPushSnapshot}
              onValueChange={(val) =>
                onUpdateLayerTransient(selectedLayer.id, { opacity: val })
              }
            />
          </View>
        );
      }
    }

    if (selectedLayer?.type === 'shape') {
      if (panel === 'shape-fill') {
        return (
          <View className="px-4 py-3 border-b border-canvasBorder dark:border-[#272E3F] bg-white dark:bg-[#141821]">
            <View className="flex-row items-center justify-between mb-2.5">
              <Text className="text-[13px] font-nunito-bold text-inkPrimary dark:text-slate-100">
                Fill Color
              </Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={colors.textMuted} />
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2.5 py-0.5 pr-2"
            >
              {COLOR_PALETTE.map((swatch) => {
                const active = selectedLayer.fillColor.toLowerCase() === swatch.toLowerCase();
                return (
                  <Pressable
                    key={swatch}
                    onPress={() => onUpdateLayer(selectedLayer.id, { fillColor: swatch })}
                    className={`w-8 h-8 rounded-full ${
                      active
                        ? 'border-[2.5px] border-inkPrimary dark:border-white'
                        : 'border border-canvasBorderStrong dark:border-[#364056]'
                    }`}
                    style={{ backgroundColor: swatch }}
                  />
                );
              })}
            </ScrollView>
          </View>
        );
      }

      if (panel === 'shape-stroke') {
        return (
          <View className="px-4 py-3 border-b border-canvasBorder dark:border-[#272E3F] bg-white dark:bg-[#141821]">
            <View className="flex-row items-center justify-between mb-2.5">
              <Text className="text-[13px] font-nunito-bold text-inkPrimary dark:text-slate-100">
                Stroke · {Math.round(selectedLayer.strokeWidth)} px
              </Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={colors.textMuted} />
              </Pressable>
            </View>
            <Slider
              minimumValue={0}
              maximumValue={24}
              step={1}
              value={selectedLayer.strokeWidth}
              minimumTrackTintColor={colors.accent}
              maximumTrackTintColor={colors.borderStrong}
              thumbTintColor={colors.accent}
              onSlidingStart={onPushSnapshot}
              onValueChange={(val) =>
                onUpdateLayerTransient(selectedLayer.id, { strokeWidth: val })
              }
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2.5 py-0.5 pr-2 mt-2"
            >
              {COLOR_PALETTE.map((swatch) => {
                const active = selectedLayer.strokeColor.toLowerCase() === swatch.toLowerCase();
                return (
                  <Pressable
                    key={swatch}
                    onPress={() => onUpdateLayer(selectedLayer.id, { strokeColor: swatch })}
                    className={`w-8 h-8 rounded-full ${
                      active
                        ? 'border-[2.5px] border-inkPrimary dark:border-white'
                        : 'border border-canvasBorderStrong dark:border-[#364056]'
                    }`}
                    style={{ backgroundColor: swatch }}
                  />
                );
              })}
            </ScrollView>
          </View>
        );
      }

      if (panel === 'shape-opacity') {
        return (
          <View className="px-4 py-3 border-b border-canvasBorder dark:border-[#272E3F] bg-white dark:bg-[#141821]">
            <View className="flex-row items-center justify-between mb-2.5">
              <Text className="text-[13px] font-nunito-bold text-inkPrimary dark:text-slate-100">
                Opacity · {Math.round(selectedLayer.opacity * 100)}%
              </Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={colors.textMuted} />
              </Pressable>
            </View>
            <Slider
              minimumValue={0.05}
              maximumValue={1}
              step={0.02}
              value={selectedLayer.opacity}
              minimumTrackTintColor={colors.accent}
              maximumTrackTintColor={colors.borderStrong}
              thumbTintColor={colors.accent}
              onSlidingStart={onPushSnapshot}
              onValueChange={(val) =>
                onUpdateLayerTransient(selectedLayer.id, { opacity: val })
              }
            />
          </View>
        );
      }
    }

    if (selectedLayer?.type === 'sticker') {
      if (panel === 'sticker-color') {
        return (
          <View className="px-4 py-3 border-b border-canvasBorder dark:border-[#272E3F] bg-white dark:bg-[#141821]">
            <View className="flex-row items-center justify-between mb-2.5">
              <Text className="text-[13px] font-nunito-bold text-inkPrimary dark:text-slate-100">
                Element Color
              </Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={colors.textMuted} />
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2.5 py-0.5 pr-2"
            >
              {COLOR_PALETTE.map((swatch) => {
                const active = selectedLayer.color.toLowerCase() === swatch.toLowerCase();
                return (
                  <Pressable
                    key={swatch}
                    onPress={() => onUpdateLayer(selectedLayer.id, { color: swatch })}
                    className={`w-8 h-8 rounded-full ${
                      active
                        ? 'border-[2.5px] border-inkPrimary dark:border-white'
                        : 'border border-canvasBorderStrong dark:border-[#364056]'
                    }`}
                    style={{ backgroundColor: swatch }}
                  />
                );
              })}
            </ScrollView>
          </View>
        );
      }

      if (panel === 'sticker-style') {
        const variants: { id: StickerVariant; label: string }[] = [
          { id: 'filled', label: 'Filled' },
          { id: 'soft', label: 'Soft Tint' },
          { id: 'outline', label: 'Outline' },
        ];
        return (
          <View className="px-4 py-3 border-b border-canvasBorder dark:border-[#272E3F] bg-white dark:bg-[#141821]">
            <View className="flex-row items-center justify-between mb-2.5">
              <Text className="text-[13px] font-nunito-bold text-inkPrimary dark:text-slate-100">
                Element Style
              </Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={colors.textMuted} />
              </Pressable>
            </View>
            <View className="flex-row gap-2">
              {variants.map((v) => {
                const active = selectedLayer.variant === v.id;
                return (
                  <Pressable
                    key={v.id}
                    onPress={() => onUpdateLayer(selectedLayer.id, { variant: v.id })}
                    className={`flex-1 flex-row items-center justify-center gap-1.5 py-[9px] rounded-[10px] border ${
                      active
                        ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                        : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
                    }`}
                  >
                    <Text
                      className={`text-[13px] font-nunito-semibold ${
                        active
                          ? 'text-white dark:text-slate-900'
                          : 'text-inkPrimary dark:text-slate-100'
                      }`}
                    >
                      {v.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        );
      }

      if (panel === 'sticker-opacity') {
        return (
          <View className="px-4 py-3 border-b border-canvasBorder dark:border-[#272E3F] bg-white dark:bg-[#141821]">
            <View className="flex-row items-center justify-between mb-2.5">
              <Text className="text-[13px] font-nunito-bold text-inkPrimary dark:text-slate-100">
                Opacity · {Math.round(selectedLayer.opacity * 100)}%
              </Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={colors.textMuted} />
              </Pressable>
            </View>
            <Slider
              minimumValue={0.05}
              maximumValue={1}
              step={0.02}
              value={selectedLayer.opacity}
              minimumTrackTintColor={colors.accent}
              maximumTrackTintColor={colors.borderStrong}
              thumbTintColor={colors.accent}
              onSlidingStart={onPushSnapshot}
              onValueChange={(val) =>
                onUpdateLayerTransient(selectedLayer.id, { opacity: val })
              }
            />
          </View>
        );
      }
    }

    if (selectedLayer && panel === 'layer-position') {
      const alignButtons: {
        action: LayerAlignAction;
        label: string;
        icon: keyof typeof Feather.glyphMap;
      }[] = [
        { action: 'left', label: 'Left', icon: 'align-left' },
        { action: 'centerH', label: 'Center', icon: 'align-center' },
        { action: 'right', label: 'Right', icon: 'align-right' },
        { action: 'top', label: 'Top', icon: 'arrow-up' },
        { action: 'centerV', label: 'Middle', icon: 'minus' },
        { action: 'bottom', label: 'Bottom', icon: 'arrow-down' },
      ];

      return (
        <View className="px-4 py-3 border-b border-canvasBorder dark:border-[#272E3F] bg-white dark:bg-[#141821]">
          <View className="flex-row items-center justify-between mb-2.5">
            <Text className="text-[13px] font-nunito-bold text-inkPrimary dark:text-slate-100">
              Position & Align
            </Text>
            <View className="flex-row items-center gap-3.5">
              <Pressable
                onPress={() => onUpdateLayer(selectedLayer.id, { rotation: 0 })}
                hitSlop={8}
              >
                <Text className="text-xs font-nunito-semibold text-inkSecondary dark:text-slate-300">
                  Reset Angle
                </Text>
              </Pressable>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={colors.textMuted} />
              </Pressable>
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-2 pr-2"
          >
            {alignButtons.map((btn) => (
              <Pressable
                key={btn.action}
                onPress={() => onAlignLayer(selectedLayer.id, btn.action)}
                className="flex-row items-center gap-1.5 px-3 py-2 rounded-[10px] border border-canvasBorder dark:border-[#272E3F] bg-canvasSubtle dark:bg-[#1C2230]"
              >
                <Feather name={btn.icon} size={14} color={colors.textPrimary} />
                <Text className="text-xs font-nunito-semibold text-inkPrimary dark:text-slate-100">
                  {btn.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-2 pr-2 mt-2"
          >
            <Pressable
              onPress={() => onAlignLayer(selectedLayer.id, 'centerBoth')}
              className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-cyan-950 border border-indigo-200 dark:border-cyan-800"
            >
              <Feather name="crosshair" size={13} color={colors.textPrimary} />
              <Text className="text-xs font-nunito-bold text-indigo-700 dark:text-cyan-300">
                Center on Canvas
              </Text>
            </Pressable>

            <Pressable
              onPress={() => onBringToFront(selectedLayer.id)}
              className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full bg-canvasSubtle dark:bg-[#1C2230] border border-canvasBorder dark:border-[#272E3F]"
            >
              <Feather name="chevrons-up" size={13} color={colors.textPrimary} />
              <Text className="text-xs font-nunito-semibold text-inkPrimary dark:text-slate-100">
                To Front
              </Text>
            </Pressable>

            <Pressable
              onPress={() => onSendToBack(selectedLayer.id)}
              className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full bg-canvasSubtle dark:bg-[#1C2230] border border-canvasBorder dark:border-[#272E3F]"
            >
              <Feather name="chevrons-down" size={13} color={colors.textPrimary} />
              <Text className="text-xs font-nunito-semibold text-inkPrimary dark:text-slate-100">
                To Back
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      );
    }

    if (selectedLayer && panel === 'layer-size') {
      return (
        <View className="px-4 py-3 border-b border-canvasBorder dark:border-[#272E3F] bg-white dark:bg-[#141821]">
          <View className="flex-row items-center justify-between mb-2.5">
            <Text className="text-[13px] font-nunito-bold text-inkPrimary dark:text-slate-100">
              Element Size · {Math.round(selectedLayer.scale * 100)}%
            </Text>
            <View className="flex-row items-center gap-3.5">
              <Pressable
                onPress={() => onUpdateLayer(selectedLayer.id, { scale: 1 })}
                hitSlop={8}
              >
                <Text className="text-xs font-nunito-semibold text-inkSecondary dark:text-slate-300">
                  Reset 1x
                </Text>
              </Pressable>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={colors.textMuted} />
              </Pressable>
            </View>
          </View>
          <Slider
            minimumValue={0.2}
            maximumValue={4}
            step={0.05}
            value={selectedLayer.scale}
            minimumTrackTintColor={colors.accent}
            maximumTrackTintColor={colors.borderStrong}
            thumbTintColor={colors.accent}
            onSlidingStart={onPushSnapshot}
            onValueChange={(val) =>
              onUpdateLayerTransient(selectedLayer.id, { scale: val })
            }
          />
        </View>
      );
    }

    return null;
  };

  const renderDockItems = () => {
    if (!selectedLayer) {
      return (
        <>
          <ToolButton icon="image" label="Add Photo" onPress={onAddPhoto} />
          <ToolButton icon="zap" label="AI Image" onPress={onOpenAiGenerate} />
          <ToolButton icon="type" label="Add Text" onPress={onAddText} />
          <ToolButton icon="star" label="Stickers" onPress={onOpenStickers} />
          <ToolButton
            icon="hexagon"
            label="Elements"
            active={panel === 'shapes'}
            onPress={() => togglePanel('shapes')}
          />
          <ToolButton
            icon="sliders"
            label="Filters & Adjust"
            onPress={onSelectTopImageOrAlert}
          />
          <ToolButton
            icon="droplet"
            label="Background"
            active={panel === 'background'}
            onPress={() => togglePanel('background')}
          />
          <ToolButton icon="maximize" label="Resize" onPress={onOpenResize} />
          <ToolButton icon="layers" label="Layers" onPress={onOpenLayers} />
        </>
      );
    }

    if (selectedLayer.type === 'text') {
      return (
        <>
          <ToolButton
            icon="edit-3"
            label="Edit Text"
            onPress={() => onOpenTextEdit(selectedLayer)}
          />
          <ToolButton
            icon="type"
            label="Font"
            active={panel === 'text-font'}
            onPress={() => togglePanel('text-font')}
          />
          <ToolButton
            icon="maximize-2"
            label="Size"
            active={panel === 'text-size'}
            onPress={() => togglePanel('text-size')}
          />
          <ToolButton
            icon="droplet"
            label="Color"
            active={panel === 'text-color'}
            onPress={() => togglePanel('text-color')}
          />
          <ToolButton
            icon="align-center"
            label="Align"
            active={panel === 'text-align'}
            onPress={() => togglePanel('text-align')}
          />
          <ToolButton
            icon="bold"
            label="Style"
            active={panel === 'text-style'}
            onPress={() => togglePanel('text-style')}
          />
          <ToolButton
            icon="crosshair"
            label="Position"
            active={panel === 'layer-position'}
            onPress={() => togglePanel('layer-position')}
          />
          <ToolButton
            icon="copy"
            label="Duplicate"
            onPress={() => onDuplicateLayer(selectedLayer.id)}
          />
          <ToolButton
            icon="trash-2"
            label="Delete"
            danger
            onPress={() => onDeleteLayer(selectedLayer.id)}
          />
        </>
      );
    }

    if (selectedLayer.type === 'image') {
      return (
        <>
          <ToolButton
            icon="zap"
            label="AI Edit"
            onPress={() => onOpenAiEdit(selectedLayer)}
          />
          <ToolButton
            icon="crop"
            label="Crop/Rotate"
            onPress={() => onOpenCropRotate(selectedLayer)}
          />
          <ToolButton
            icon="grid"
            label="Frame"
            active={panel === 'img-frame'}
            onPress={() => togglePanel('img-frame')}
          />
          <ToolButton
            icon="aperture"
            label="Filters"
            active={panel === 'img-filters'}
            onPress={() => togglePanel('img-filters')}
          />
          <ToolButton
            icon="sliders"
            label="Adjustments"
            active={panel === 'img-adjust'}
            onPress={() => togglePanel('img-adjust')}
          />
          <ToolButton
            icon="crosshair"
            label="Position"
            active={panel === 'layer-position'}
            onPress={() => togglePanel('layer-position')}
          />
          <ToolButton
            icon="maximize-2"
            label="Size"
            active={panel === 'layer-size'}
            onPress={() => togglePanel('layer-size')}
          />
          <ToolButton
            icon="sun"
            label="Opacity"
            active={panel === 'img-opacity'}
            onPress={() => togglePanel('img-opacity')}
          />
          <ToolButton
            icon="refresh-cw"
            label="Replace"
            onPress={() => onReplaceImage(selectedLayer)}
          />
          <ToolButton
            icon="trash-2"
            label="Delete"
            danger
            onPress={() => onDeleteLayer(selectedLayer.id)}
          />
        </>
      );
    }

    if (selectedLayer.type === 'sticker') {
      const stickerLayer = selectedLayer as StickerLayer;
      return (
        <>
          <ToolButton
            icon="droplet"
            label="Color"
            active={panel === 'sticker-color'}
            onPress={() => togglePanel('sticker-color')}
          />
          <ToolButton
            icon="layers"
            label="Style"
            active={panel === 'sticker-style'}
            onPress={() => togglePanel('sticker-style')}
          />
          <ToolButton
            icon="maximize-2"
            label="Size"
            active={panel === 'layer-size'}
            onPress={() => togglePanel('layer-size')}
          />
          <ToolButton
            icon="crosshair"
            label="Position"
            active={panel === 'layer-position'}
            onPress={() => togglePanel('layer-position')}
          />
          <ToolButton
            icon="sun"
            label="Opacity"
            active={panel === 'sticker-opacity'}
            onPress={() => togglePanel('sticker-opacity')}
          />
          <ToolButton
            icon="copy"
            label="Duplicate"
            onPress={() => onDuplicateLayer(stickerLayer.id)}
          />
          <ToolButton
            icon="trash-2"
            label="Delete"
            danger
            onPress={() => onDeleteLayer(stickerLayer.id)}
          />
        </>
      );
    }

    // Shape selected
    const shapeLayer = selectedLayer as ShapeLayer;
    return (
      <>
        <ToolButton
          icon="droplet"
          label="Fill"
          active={panel === 'shape-fill'}
          onPress={() => togglePanel('shape-fill')}
        />
        <ToolButton
          icon="edit-2"
          label="Stroke"
          active={panel === 'shape-stroke'}
          onPress={() => togglePanel('shape-stroke')}
        />
        <ToolButton
          icon="maximize-2"
          label="Size"
          active={panel === 'layer-size'}
          onPress={() => togglePanel('layer-size')}
        />
        <ToolButton
          icon="crosshair"
          label="Position"
          active={panel === 'layer-position'}
          onPress={() => togglePanel('layer-position')}
        />
        <ToolButton
          icon="sun"
          label="Opacity"
          active={panel === 'shape-opacity'}
          onPress={() => togglePanel('shape-opacity')}
        />
        <ToolButton
          icon="copy"
          label="Duplicate"
          onPress={() => onDuplicateLayer(shapeLayer.id)}
        />
        <ToolButton
          icon="trash-2"
          label="Delete"
          danger
          onPress={() => onDeleteLayer(shapeLayer.id)}
        />
      </>
    );
  };

  return (
    <View
      className="bg-white dark:bg-[#141821] border-t border-canvasBorder dark:border-[#272E3F]"
      style={{ paddingBottom: Math.max(10, insets.bottom) }}
    >
      {renderSubPanel()}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="px-3 py-2.5 gap-2 items-center"
      >
        {renderDockItems()}
      </ScrollView>
    </View>
  );
};
