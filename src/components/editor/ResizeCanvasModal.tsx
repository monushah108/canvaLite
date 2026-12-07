import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CANVAS_PRESETS } from '@/constants/theme';
import { useAppTheme } from '@/store/useThemeStore';

interface ResizeCanvasModalProps {
  visible: boolean;
  currentWidth: number;
  currentHeight: number;
  onClose: () => void;
  onApply: (width: number, height: number, scaleLayers: boolean) => void;
}

const EXTRA_PRESETS = [
  { id: 'fb-linkedin', label: 'LinkedIn / FB', subtitle: '1200 × 630', width: 1200, height: 630, ratio: '1.9:1' },
  { id: 'slide-hd', label: 'Slide 16:9', subtitle: '1920 × 1080', width: 1920, height: 1080, ratio: '16:9' },
];

export const ResizeCanvasModal: React.FC<ResizeCanvasModalProps> = ({
  visible,
  currentWidth,
  currentHeight,
  onClose,
  onApply,
}) => {
  const insets = useSafeAreaInsets();
  const { isDark, colors } = useAppTheme();

  const [widthText, setWidthText] = useState(String(currentWidth));
  const [heightText, setHeightText] = useState(String(currentHeight));
  const [scaleLayers, setScaleLayers] = useState(true);

  const allPresets = [
    ...CANVAS_PRESETS.map((p) => ({
      id: p.id,
      label: p.label,
      subtitle: p.subtitle,
      width: p.width,
      height: p.height,
      ratio: p.aspectRatioLabel,
    })),
    ...EXTRA_PRESETS,
  ];

  const handleApplyCustom = () => {
    const parsedW = parseInt(widthText, 10);
    const parsedH = parseInt(heightText, 10);
    const w = Number.isFinite(parsedW) ? Math.min(4096, Math.max(200, parsedW)) : currentWidth;
    const h = Number.isFinite(parsedH) ? Math.min(4096, Math.max(200, parsedH)) : currentHeight;
    onApply(w, h, scaleLayers);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        className="flex-1 bg-black/55 justify-end"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable className="flex-1" onPress={onClose} />
        <View
          className="bg-white dark:bg-[#141821] rounded-t-[24px] border-t border-canvasBorder dark:border-[#272E3F] px-4 pt-2.5"
          style={{ paddingBottom: Math.max(20, insets.bottom + 10) }}
        >
          <View className="w-9 h-1 rounded-full bg-canvasBorderStrong dark:bg-[#364056] self-center mb-3" />

          <View className="flex-row items-center justify-between pb-3 border-b border-canvasBorder dark:border-[#272E3F]">
            <View>
              <Text className="text-base font-nunito-extrabold text-inkPrimary dark:text-slate-100">
                Resize Canvas
              </Text>
              <Text className="text-xs font-nunito text-inkMuted dark:text-slate-400 mt-0.5">
                Current: {currentWidth} × {currentHeight} px
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-canvasSubtle dark:bg-[#1C2230] items-center justify-center"
              hitSlop={8}
            >
              <Feather name="x" size={18} color={colors.textPrimary} />
            </Pressable>
          </View>

          <ScrollView
            className="max-h-[420px]"
            contentContainerClassName="pt-3.5 pb-2 gap-4"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Auto-scale switch row */}
            <Pressable
              onPress={() => setScaleLayers((prev) => !prev)}
              className="flex-row items-center justify-between p-3 rounded-2xl bg-canvasSubtle dark:bg-[#1C2230] border border-canvasBorder dark:border-[#272E3F]"
            >
              <View className="flex-1 mr-3">
                <Text className="text-[13px] font-nunito-bold text-inkPrimary dark:text-slate-100">
                  Scale layers proportionally
                </Text>
                <Text className="text-[11px] font-nunito text-inkMuted dark:text-slate-400 mt-0.5">
                  Automatically fits photos, text & elements to the new size
                </Text>
              </View>
              <View
                className={`w-11 h-6 rounded-full p-0.5 justify-center ${
                  scaleLayers
                    ? 'bg-brandIndigo items-end'
                    : 'bg-canvasBorderStrong dark:bg-[#364056] items-start'
                }`}
              >
                <View className="w-5 h-5 rounded-full bg-white" />
              </View>
            </Pressable>

            {/* Quick Format Presets */}
            <View>
              <Text className="text-xs font-nunito-bold text-inkMuted dark:text-slate-400 uppercase tracking-wider mb-2">
                Switch Format (1-Tap)
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {allPresets.map((preset) => {
                  const isCurrent =
                    preset.width === currentWidth && preset.height === currentHeight;
                  return (
                    <Pressable
                      key={preset.id}
                      onPress={() => {
                        onApply(preset.width, preset.height, scaleLayers);
                        onClose();
                      }}
                      className={`w-[48.5%] p-3 rounded-xl border ${
                        isCurrent
                          ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                          : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
                      }`}
                    >
                      <View className="flex-row items-center justify-between">
                        <Text
                          className={`text-[13px] font-nunito-bold ${
                            isCurrent
                              ? 'text-white dark:text-slate-900'
                              : 'text-inkPrimary dark:text-slate-100'
                          }`}
                          numberOfLines={1}
                        >
                          {preset.label}
                        </Text>
                        <Text
                          className={`text-[10px] font-nunito-bold ${
                            isCurrent
                              ? 'text-gray-300 dark:text-slate-600'
                              : isDark
                                ? 'text-cyan-400'
                                : 'text-indigo-600'
                          }`}
                        >
                          {preset.ratio}
                        </Text>
                      </View>
                      <Text
                        className={`text-[11px] font-nunito mt-0.5 ${
                          isCurrent
                            ? 'text-gray-300 dark:text-slate-600'
                            : 'text-inkMuted dark:text-slate-400'
                        }`}
                      >
                        {preset.subtitle}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Custom Dimensions */}
            <View>
              <Text className="text-xs font-nunito-bold text-inkMuted dark:text-slate-400 uppercase tracking-wider mb-2">
                Custom Dimensions (px)
              </Text>
              <View className="flex-row items-center gap-2.5">
                <View className="flex-1">
                  <TextInput
                    value={widthText}
                    onChangeText={setWidthText}
                    keyboardType="number-pad"
                    maxLength={4}
                    placeholder="Width"
                    placeholderTextColor={colors.textMuted}
                    className="h-11 rounded-xl border border-canvasBorderStrong dark:border-[#364056] bg-canvasSubtle dark:bg-[#1C2230] px-3 font-nunito-bold text-sm text-inkPrimary dark:text-slate-100"
                  />
                </View>
                <Text className="text-sm font-nunito-bold text-inkMuted dark:text-slate-400">
                  ×
                </Text>
                <View className="flex-1">
                  <TextInput
                    value={heightText}
                    onChangeText={setHeightText}
                    keyboardType="number-pad"
                    maxLength={4}
                    placeholder="Height"
                    placeholderTextColor={colors.textMuted}
                    className="h-11 rounded-xl border border-canvasBorderStrong dark:border-[#364056] bg-canvasSubtle dark:bg-[#1C2230] px-3 font-nunito-bold text-sm text-inkPrimary dark:text-slate-100"
                  />
                </View>
                <Pressable
                  onPress={handleApplyCustom}
                  className="h-11 px-4 rounded-xl bg-brandIndigo items-center justify-center"
                >
                  <Text className="text-xs font-nunito-bold text-white">
                    Apply
                  </Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
