import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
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
  THEME,
} from '@/constants/theme';
import type {
  BackgroundGradient,
  BackgroundPattern,
  CanvasConfig,
  FilterPreset,
  ImageAdjustments,
  ImageLayer,
  Layer,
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
  | 'img-opacity'
  | 'shape-fill'
  | 'shape-stroke'
  | 'shape-opacity'
  | 'sticker-color'
  | 'sticker-style'
  | 'sticker-opacity';

type BackgroundTab = 'gradients' | 'backdrops' | 'patterns' | 'solids';

interface BottomToolbarProps {
  selectedLayer: Layer | null;
  canvasConfig: CanvasConfig;
  onAddPhoto: () => void;
  onAddText: () => void;
  onAddShape: (shapeType: ShapeType) => void;
  onOpenStickers: () => void;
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
}) => (
  <Pressable
    onPress={onPress}
    style={[
      styles.toolBtn,
      active ? styles.toolBtnActive : null,
    ]}
  >
    <Feather
      name={icon}
      size={18}
      color={
        danger
          ? THEME.danger
          : active
            ? THEME.accentText
            : THEME.textPrimary
      }
    />
    <Text
      style={[
        styles.toolLabel,
        active ? styles.toolLabelActive : null,
        danger ? styles.toolLabelDanger : null,
      ]}
      numberOfLines={1}
    >
      {label}
    </Text>
  </Pressable>
);

export const BottomToolbar: React.FC<BottomToolbarProps> = ({
  selectedLayer,
  canvasConfig,
  onAddPhoto,
  onAddText,
  onAddShape,
  onOpenStickers,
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
}) => {
  const insets = useSafeAreaInsets();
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
        <View style={styles.subPanel}>
          <View style={styles.subHeader}>
            <Text style={styles.subTitle}>Graphic Elements</Text>
            <Pressable onPress={() => setPanel(null)} hitSlop={8}>
              <Feather name="x" size={16} color={THEME.textMuted} />
            </Pressable>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalRow}
          >
            {SHAPE_OPTIONS.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => {
                  onAddShape(item.id);
                  setPanel(null);
                }}
                style={styles.elementChipBtn}
              >
                <Ionicons name={item.icon} size={16} color={item.defaultColor} />
                <Text style={styles.chipText}>{item.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      );
    }

    if (panel === 'background') {
      const currentPattern = canvasConfig.backgroundPattern ?? 'none';
      return (
        <View style={styles.subPanel}>
          <View style={styles.subHeader}>
            <View style={styles.tabRow}>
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
                    style={[styles.tabPill, active ? styles.tabPillActive : null]}
                  >
                    <Text style={[styles.tabPillText, active ? styles.tabPillTextActive : null]}>
                      {tab.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Pressable onPress={() => setPanel(null)} hitSlop={8}>
              <Feather name="x" size={16} color={THEME.textMuted} />
            </Pressable>
          </View>

          {bgTab === 'solids' ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.swatchRow}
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
                    style={[
                      styles.swatch,
                      { backgroundColor: swatch },
                      isSelected ? styles.swatchActive : null,
                    ]}
                  />
                );
              })}
            </ScrollView>
          ) : null}

          {bgTab === 'gradients' ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalRow}
            >
              <Pressable
                onPress={() => onChangeBackgroundGradient(null)}
                style={[
                  styles.chipBtn,
                  !canvasConfig.backgroundGradient && !canvasConfig.backgroundImageUri
                    ? styles.chipBtnActive
                    : null,
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    !canvasConfig.backgroundGradient && !canvasConfig.backgroundImageUri
                      ? styles.chipTextActive
                      : null,
                  ]}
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
                    style={[styles.gradientChip, active ? styles.gradientChipActive : null]}
                  >
                    <LinearGradient
                      colors={grad.colors}
                      start={{ x: 0, y: 0 }}
                      end={grad.direction === 'diagonal' ? { x: 1, y: 1 } : { x: 0, y: 1 }}
                      style={styles.gradientPreview}
                    />
                    <Text style={styles.chipText}>{grad.label}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}

          {bgTab === 'backdrops' ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalRow}
            >
              <Pressable
                onPress={() => onChangeBackgroundImage(null, null)}
                style={[
                  styles.chipBtn,
                  !canvasConfig.backgroundImageUri ? styles.chipBtnActive : null,
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    !canvasConfig.backgroundImageUri ? styles.chipTextActive : null,
                  ]}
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
                    style={[styles.backdropChip, active ? styles.gradientChipActive : null]}
                  >
                    <Image
                      source={{ uri: item.imageUrl }}
                      style={styles.backdropThumb}
                      resizeMode="cover"
                    />
                    <Text style={styles.chipText}>{item.label}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}

          {bgTab === 'patterns' ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalRow}
            >
              {BACKGROUND_PATTERNS.map((pat) => {
                const active = currentPattern === pat.id;
                return (
                  <Pressable
                    key={pat.id}
                    onPress={() => onChangeBackgroundPattern(pat.id)}
                    style={[styles.chipBtn, active ? styles.chipBtnActive : null]}
                  >
                    <Text style={[styles.chipText, active ? styles.chipTextActive : null]}>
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
          <View style={styles.subPanel}>
            <View style={styles.subHeader}>
              <Text style={styles.subTitle}>Font Family</Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={THEME.textMuted} />
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalRow}
            >
              {FONT_OPTIONS.map((font) => {
                const active = selectedLayer.fontFamily === font.id;
                const previewFamily = resolveFontFamilies(font.id)[0];
                return (
                  <Pressable
                    key={font.id}
                    onPress={() => onUpdateLayer(selectedLayer.id, { fontFamily: font.id })}
                    style={[styles.chipBtn, active ? styles.chipBtnActive : null]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { fontFamily: previewFamily },
                        active ? styles.chipTextActive : null,
                      ]}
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
          <View style={styles.subPanel}>
            <View style={styles.subHeader}>
              <Text style={styles.subTitle}>
                Font Size · {Math.round(selectedLayer.fontSize)} px
              </Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={THEME.textMuted} />
              </Pressable>
            </View>
            <Slider
              minimumValue={16}
              maximumValue={180}
              step={1}
              value={selectedLayer.fontSize}
              minimumTrackTintColor={THEME.accent}
              maximumTrackTintColor={THEME.borderStrong}
              thumbTintColor={THEME.accent}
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
          <View style={styles.subPanel}>
            <View style={styles.subHeader}>
              <Text style={styles.subTitle}>Text Color</Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={THEME.textMuted} />
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.swatchRow}
            >
              {COLOR_PALETTE.map((swatch) => {
                const active = selectedLayer.color.toLowerCase() === swatch.toLowerCase();
                return (
                  <Pressable
                    key={swatch}
                    onPress={() => onUpdateLayer(selectedLayer.id, { color: swatch })}
                    style={[
                      styles.swatch,
                      { backgroundColor: swatch },
                      active ? styles.swatchActive : null,
                    ]}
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
          <View style={styles.subPanel}>
            <View style={styles.subHeader}>
              <Text style={styles.subTitle}>Text Alignment</Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={THEME.textMuted} />
              </Pressable>
            </View>
            <View style={styles.segmentRow}>
              {alignments.map((al) => {
                const active = selectedLayer.textAlign === al.id;
                return (
                  <Pressable
                    key={al.id}
                    onPress={() => onUpdateLayer(selectedLayer.id, { textAlign: al.id })}
                    style={[styles.segmentBtn, active ? styles.segmentBtnActive : null]}
                  >
                    <Feather
                      name={al.icon}
                      size={16}
                      color={active ? THEME.accentText : THEME.textPrimary}
                    />
                    <Text style={[styles.chipText, active ? styles.chipTextActive : null]}>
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
          <View style={styles.subPanel}>
            <View style={styles.subHeader}>
              <Text style={styles.subTitle}>Font Styles & Effects</Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={THEME.textMuted} />
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={[styles.horizontalRow, { marginBottom: 8 }]}
            >
              <Pressable
                onPress={() =>
                  onUpdateLayer(selectedLayer.id, { bold: !selectedLayer.bold })
                }
                style={[styles.chipBtn, selectedLayer.bold ? styles.chipBtnActive : null]}
              >
                <Text style={[styles.chipText, selectedLayer.bold ? styles.chipTextActive : null]}>
                  Bold
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  onUpdateLayer(selectedLayer.id, { italic: !selectedLayer.italic })
                }
                style={[styles.chipBtn, selectedLayer.italic ? styles.chipBtnActive : null]}
              >
                <Text
                  style={[styles.chipText, selectedLayer.italic ? styles.chipTextActive : null]}
                >
                  Italic
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  onUpdateLayer(selectedLayer.id, { underline: !selectedLayer.underline })
                }
                style={[styles.chipBtn, selectedLayer.underline ? styles.chipBtnActive : null]}
              >
                <Text
                  style={[
                    styles.chipText,
                    selectedLayer.underline ? styles.chipTextActive : null,
                  ]}
                >
                  Underline
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  onUpdateLayer(selectedLayer.id, { uppercase: !selectedLayer.uppercase })
                }
                style={[styles.chipBtn, selectedLayer.uppercase ? styles.chipBtnActive : null]}
              >
                <Text
                  style={[
                    styles.chipText,
                    selectedLayer.uppercase ? styles.chipTextActive : null,
                  ]}
                >
                  UPPER
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  onUpdateLayer(selectedLayer.id, { letterSpacing: isWide ? 0 : 4 })
                }
                style={[styles.chipBtn, isWide ? styles.chipBtnActive : null]}
              >
                <Text style={[styles.chipText, isWide ? styles.chipTextActive : null]}>
                  Wide
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  onUpdateLayer(selectedLayer.id, { textShadow: !selectedLayer.textShadow })
                }
                style={[styles.chipBtn, selectedLayer.textShadow ? styles.chipBtnActive : null]}
              >
                <Text
                  style={[
                    styles.chipText,
                    selectedLayer.textShadow ? styles.chipTextActive : null,
                  ]}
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
                style={[styles.chipBtn, hasHighlight ? styles.chipBtnActive : null]}
              >
                <Text style={[styles.chipText, hasHighlight ? styles.chipTextActive : null]}>
                  Highlight
                </Text>
              </Pressable>
            </ScrollView>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalRow}
            >
              {TEXT_STYLE_PRESETS.map((preset) => (
                <Pressable
                  key={preset.id}
                  onPress={() => onUpdateLayer(selectedLayer.id, preset.patch)}
                  style={styles.presetStyleChip}
                >
                  <Text style={styles.presetStyleText}>{preset.label}</Text>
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
          <View style={styles.subPanel}>
            <View style={styles.subHeader}>
              <Text style={styles.subTitle}>Filters</Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={THEME.textMuted} />
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalRow}
            >
              {FILTER_OPTIONS.map((f) => {
                const active = selectedLayer.filter === f.id;
                return (
                  <Pressable
                    key={f.id}
                    onPress={() => onSetImageFilter(selectedLayer.id, f.id)}
                    style={[styles.chipBtn, active ? styles.chipBtnActive : null]}
                  >
                    <Text style={[styles.chipText, active ? styles.chipTextActive : null]}>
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
          <View style={styles.subPanel}>
            <View style={styles.subHeader}>
              <Text style={styles.subTitle}>Adjustments</Text>
              <View style={styles.headerRightActions}>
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
                  <Text style={styles.resetText}>Reset</Text>
                </Pressable>
                <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                  <Feather name="x" size={16} color={THEME.textMuted} />
                </Pressable>
              </View>
            </View>

            <View style={styles.sliderGroup}>
              <View style={styles.sliderRow}>
                <Text style={styles.sliderLabel}>Brightness</Text>
                <Text style={styles.sliderValue}>
                  {Math.round(adj.brightness * 100)}
                </Text>
              </View>
              <Slider
                minimumValue={-0.6}
                maximumValue={0.6}
                step={0.02}
                value={adj.brightness}
                minimumTrackTintColor={THEME.accent}
                maximumTrackTintColor={THEME.borderStrong}
                thumbTintColor={THEME.accent}
                onSlidingStart={onPushSnapshot}
                onValueChange={(val) =>
                  onUpdateImageAdjustments(selectedLayer.id, { brightness: val })
                }
              />

              <View style={styles.sliderRow}>
                <Text style={styles.sliderLabel}>Contrast</Text>
                <Text style={styles.sliderValue}>{adj.contrast.toFixed(2)}</Text>
              </View>
              <Slider
                minimumValue={0.5}
                maximumValue={1.8}
                step={0.02}
                value={adj.contrast}
                minimumTrackTintColor={THEME.accent}
                maximumTrackTintColor={THEME.borderStrong}
                thumbTintColor={THEME.accent}
                onSlidingStart={onPushSnapshot}
                onValueChange={(val) =>
                  onUpdateImageAdjustments(selectedLayer.id, { contrast: val })
                }
              />

              <View style={styles.sliderRow}>
                <Text style={styles.sliderLabel}>Saturation</Text>
                <Text style={styles.sliderValue}>{adj.saturation.toFixed(2)}</Text>
              </View>
              <Slider
                minimumValue={0}
                maximumValue={2}
                step={0.02}
                value={adj.saturation}
                minimumTrackTintColor={THEME.accent}
                maximumTrackTintColor={THEME.borderStrong}
                thumbTintColor={THEME.accent}
                onSlidingStart={onPushSnapshot}
                onValueChange={(val) =>
                  onUpdateImageAdjustments(selectedLayer.id, { saturation: val })
                }
              />

              <View style={styles.sliderRow}>
                <Text style={styles.sliderLabel}>Blur</Text>
                <Text style={styles.sliderValue}>{adj.blur.toFixed(1)}</Text>
              </View>
              <Slider
                minimumValue={0}
                maximumValue={18}
                step={0.5}
                value={adj.blur}
                minimumTrackTintColor={THEME.accent}
                maximumTrackTintColor={THEME.borderStrong}
                thumbTintColor={THEME.accent}
                onSlidingStart={onPushSnapshot}
                onValueChange={(val) =>
                  onUpdateImageAdjustments(selectedLayer.id, { blur: val })
                }
              />
            </View>
          </View>
        );
      }

      if (panel === 'img-opacity') {
        return (
          <View style={styles.subPanel}>
            <View style={styles.subHeader}>
              <Text style={styles.subTitle}>
                Opacity · {Math.round(selectedLayer.opacity * 100)}%
              </Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={THEME.textMuted} />
              </Pressable>
            </View>
            <Slider
              minimumValue={0.05}
              maximumValue={1}
              step={0.02}
              value={selectedLayer.opacity}
              minimumTrackTintColor={THEME.accent}
              maximumTrackTintColor={THEME.borderStrong}
              thumbTintColor={THEME.accent}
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
          <View style={styles.subPanel}>
            <View style={styles.subHeader}>
              <Text style={styles.subTitle}>Fill Color</Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={THEME.textMuted} />
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.swatchRow}
            >
              {COLOR_PALETTE.map((swatch) => {
                const active = selectedLayer.fillColor.toLowerCase() === swatch.toLowerCase();
                return (
                  <Pressable
                    key={swatch}
                    onPress={() => onUpdateLayer(selectedLayer.id, { fillColor: swatch })}
                    style={[
                      styles.swatch,
                      { backgroundColor: swatch },
                      active ? styles.swatchActive : null,
                    ]}
                  />
                );
              })}
            </ScrollView>
          </View>
        );
      }

      if (panel === 'shape-stroke') {
        return (
          <View style={styles.subPanel}>
            <View style={styles.subHeader}>
              <Text style={styles.subTitle}>
                Stroke · {Math.round(selectedLayer.strokeWidth)} px
              </Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={THEME.textMuted} />
              </Pressable>
            </View>
            <Slider
              minimumValue={0}
              maximumValue={24}
              step={1}
              value={selectedLayer.strokeWidth}
              minimumTrackTintColor={THEME.accent}
              maximumTrackTintColor={THEME.borderStrong}
              thumbTintColor={THEME.accent}
              onSlidingStart={onPushSnapshot}
              onValueChange={(val) =>
                onUpdateLayerTransient(selectedLayer.id, { strokeWidth: val })
              }
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={[styles.swatchRow, { marginTop: 8 }]}
            >
              {COLOR_PALETTE.map((swatch) => {
                const active = selectedLayer.strokeColor.toLowerCase() === swatch.toLowerCase();
                return (
                  <Pressable
                    key={swatch}
                    onPress={() => onUpdateLayer(selectedLayer.id, { strokeColor: swatch })}
                    style={[
                      styles.swatch,
                      { backgroundColor: swatch },
                      active ? styles.swatchActive : null,
                    ]}
                  />
                );
              })}
            </ScrollView>
          </View>
        );
      }

      if (panel === 'shape-opacity') {
        return (
          <View style={styles.subPanel}>
            <View style={styles.subHeader}>
              <Text style={styles.subTitle}>
                Opacity · {Math.round(selectedLayer.opacity * 100)}%
              </Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={THEME.textMuted} />
              </Pressable>
            </View>
            <Slider
              minimumValue={0.05}
              maximumValue={1}
              step={0.02}
              value={selectedLayer.opacity}
              minimumTrackTintColor={THEME.accent}
              maximumTrackTintColor={THEME.borderStrong}
              thumbTintColor={THEME.accent}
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
          <View style={styles.subPanel}>
            <View style={styles.subHeader}>
              <Text style={styles.subTitle}>Sticker Color</Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={THEME.textMuted} />
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.swatchRow}
            >
              {COLOR_PALETTE.map((swatch) => {
                const active = selectedLayer.color.toLowerCase() === swatch.toLowerCase();
                return (
                  <Pressable
                    key={swatch}
                    onPress={() => onUpdateLayer(selectedLayer.id, { color: swatch })}
                    style={[
                      styles.swatch,
                      { backgroundColor: swatch },
                      active ? styles.swatchActive : null,
                    ]}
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
          <View style={styles.subPanel}>
            <View style={styles.subHeader}>
              <Text style={styles.subTitle}>Sticker Style</Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={THEME.textMuted} />
              </Pressable>
            </View>
            <View style={styles.segmentRow}>
              {variants.map((v) => {
                const active = selectedLayer.variant === v.id;
                return (
                  <Pressable
                    key={v.id}
                    onPress={() => onUpdateLayer(selectedLayer.id, { variant: v.id })}
                    style={[styles.segmentBtn, active ? styles.segmentBtnActive : null]}
                  >
                    <Text style={[styles.chipText, active ? styles.chipTextActive : null]}>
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
          <View style={styles.subPanel}>
            <View style={styles.subHeader}>
              <Text style={styles.subTitle}>
                Opacity · {Math.round(selectedLayer.opacity * 100)}%
              </Text>
              <Pressable onPress={() => setPanel(null)} hitSlop={8}>
                <Feather name="x" size={16} color={THEME.textMuted} />
              </Pressable>
            </View>
            <Slider
              minimumValue={0.05}
              maximumValue={1}
              step={0.02}
              value={selectedLayer.opacity}
              minimumTrackTintColor={THEME.accent}
              maximumTrackTintColor={THEME.borderStrong}
              thumbTintColor={THEME.accent}
              onSlidingStart={onPushSnapshot}
              onValueChange={(val) =>
                onUpdateLayerTransient(selectedLayer.id, { opacity: val })
              }
            />
          </View>
        );
      }
    }

    return null;
  };

  const renderDockItems = () => {
    if (!selectedLayer) {
      return (
        <>
          <ToolButton icon="image" label="Add Photo" onPress={onAddPhoto} />
          <ToolButton icon="type" label="Add Text" onPress={onAddText} />
          <ToolButton
            icon="star"
            label="Stickers"
            onPress={onOpenStickers}
          />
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
            icon="crop"
            label="Crop/Rotate"
            onPress={() => onOpenCropRotate(selectedLayer)}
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
      style={[
        styles.container,
        { paddingBottom: Math.max(10, insets.bottom) },
      ]}
    >
      {renderSubPanel()}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.dockContent}
      >
        {renderDockItems()}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: THEME.surface,
    borderTopWidth: 1,
    borderTopColor: THEME.border,
  },
  subPanel: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
    backgroundColor: THEME.surface,
  },
  subHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  subTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.textPrimary,
  },
  subGroupLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: THEME.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 6,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  resetText: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.textSecondary,
  },
  tabRow: {
    flexDirection: 'row',
    gap: 6,
  },
  tabPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: THEME.surfaceSubtle,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  tabPillActive: {
    backgroundColor: THEME.accent,
    borderColor: THEME.accent,
  },
  tabPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.textPrimary,
  },
  tabPillTextActive: {
    color: THEME.accentText,
  },
  horizontalRow: {
    gap: 8,
    paddingRight: 8,
  },
  chipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: THEME.border,
    backgroundColor: THEME.surfaceSubtle,
  },
  chipBtnActive: {
    backgroundColor: THEME.accent,
    borderColor: THEME.accent,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.textPrimary,
  },
  chipTextActive: {
    color: THEME.accentText,
  },
  elementChipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: THEME.borderStrong,
    backgroundColor: THEME.surfaceSubtle,
  },
  presetStyleChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#C7D2FE',
    backgroundColor: '#EEF2FF',
  },
  presetStyleText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4338CA',
  },
  dotIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  stickerBadgePreview: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stickerBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: '#FFFFFF',
  },
  gradientChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: THEME.border,
    backgroundColor: THEME.surfaceSubtle,
  },
  gradientChipActive: {
    borderColor: THEME.accent,
    borderWidth: 2,
  },
  gradientPreview: {
    width: 22,
    height: 22,
    borderRadius: 11,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: THEME.borderStrong,
  },
  backdropChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 6,
    paddingRight: 12,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.borderStrong,
    backgroundColor: THEME.surfaceSubtle,
  },
  backdropThumb: {
    width: 26,
    height: 26,
    borderRadius: 7,
    backgroundColor: THEME.border,
  },
  swatchRow: {
    gap: 10,
    paddingVertical: 2,
    paddingRight: 8,
  },
  swatch: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: THEME.borderStrong,
  },
  swatchActive: {
    borderWidth: 2.5,
    borderColor: THEME.accent,
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 8,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: THEME.border,
    backgroundColor: THEME.surfaceSubtle,
  },
  segmentBtnActive: {
    backgroundColor: THEME.accent,
    borderColor: THEME.accent,
  },
  sliderGroup: {
    gap: 2,
  },
  sliderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  sliderLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.textSecondary,
  },
  sliderValue: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.textPrimary,
  },
  dockContent: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    alignItems: 'center',
  },
  toolBtn: {
    minWidth: 68,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  toolBtnActive: {
    backgroundColor: THEME.accent,
    borderColor: THEME.accent,
  },
  toolLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: THEME.textPrimary,
  },
  toolLabelActive: {
    color: THEME.accentText,
  },
  toolLabelDanger: {
    color: THEME.danger,
  },
});
