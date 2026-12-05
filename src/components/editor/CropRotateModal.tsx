import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { FlipType, ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '@/store/useThemeStore';
import { persistAssetUri } from '@/utils/draftStorage';

type AspectOption = 'original' | '1:1' | '4:3' | '16:9' | '9:16';

const ASPECT_OPTIONS: { id: AspectOption; label: string; ratio: number | null }[] = [
  { id: 'original', label: 'Original', ratio: null },
  { id: '1:1', label: '1:1', ratio: 1 },
  { id: '4:3', label: '4:3', ratio: 4 / 3 },
  { id: '16:9', label: '16:9', ratio: 16 / 9 },
  { id: '9:16', label: '9:16', ratio: 9 / 16 },
];

interface CropRotateModalProps {
  visible: boolean;
  uri: string;
  naturalWidth: number;
  naturalHeight: number;
  onClose: () => void;
  onApply: (nextUri: string, nextWidth: number, nextHeight: number) => void;
}

export const CropRotateModal: React.FC<CropRotateModalProps> = ({
  visible,
  uri,
  naturalWidth,
  naturalHeight,
  onClose,
  onApply,
}) => {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const [rotationDeg, setRotationDeg] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [aspect, setAspect] = useState<AspectOption>('original');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleApply = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    try {
      const ctx = ImageManipulator.manipulate(uri);
      const normalizedRot = ((rotationDeg % 360) + 360) % 360;
      if (normalizedRot !== 0) {
        ctx.rotate(normalizedRot);
      }
      if (flipH) {
        ctx.flip(FlipType.Horizontal);
      }
      if (flipV) {
        ctx.flip(FlipType.Vertical);
      }

      const rotatedSwapped = normalizedRot === 90 || normalizedRot === 270;
      const workingW = rotatedSwapped ? naturalHeight : naturalWidth;
      const workingH = rotatedSwapped ? naturalWidth : naturalHeight;

      const selectedRatio = ASPECT_OPTIONS.find((item) => item.id === aspect)?.ratio ?? null;
      if (selectedRatio !== null && workingW > 0 && workingH > 0) {
        const currentRatio = workingW / workingH;
        let cropW = workingW;
        let cropH = workingH;

        if (currentRatio > selectedRatio) {
          cropW = Math.round(workingH * selectedRatio);
        } else {
          cropH = Math.round(workingW / selectedRatio);
        }

        const originX = Math.max(0, Math.round((workingW - cropW) / 2));
        const originY = Math.max(0, Math.round((workingH - cropH) / 2));

        ctx.crop({
          originX,
          originY,
          width: Math.max(1, cropW),
          height: Math.max(1, cropH),
        });
      }

      const rendered = await ctx.renderAsync();
      const saved = await rendered.saveAsync({
        format: SaveFormat.PNG,
        compress: 1,
      });

      const persistedUri = await persistAssetUri(saved.uri);
      onApply(persistedUri, saved.width, saved.height);
      onClose();
    } catch {
      setIsProcessing(false);
    }
  };

  const previewTransform = [
    { rotate: `${rotationDeg}deg` },
    { scaleX: flipH ? -1 : 1 },
    { scaleY: flipV ? -1 : 1 },
  ];

  const selectedRatio = ASPECT_OPTIONS.find((a) => a.id === aspect)?.ratio ?? null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 bg-black/55 justify-end">
        <View
          className="bg-white dark:bg-[#141821] rounded-t-[20px] border-t border-canvasBorder dark:border-[#272E3F] px-[18px] pt-3.5"
          style={{ paddingBottom: Math.max(20, insets.bottom + 10) }}
        >
          <View className="flex-row items-center justify-between mb-3.5">
            <Pressable onPress={onClose} className="py-1.5 px-1">
              <Text className="text-sm font-nunito-medium text-inkSecondary dark:text-slate-300">
                Cancel
              </Text>
            </Pressable>
            <Text className="text-base font-nunito-bold text-inkPrimary dark:text-slate-100">
              Crop & Rotate
            </Text>
            <Pressable
              onPress={handleApply}
              disabled={isProcessing}
              className="bg-inkPrimary dark:bg-slate-100 px-4 py-[7px] rounded-full"
            >
              {isProcessing ? (
                <ActivityIndicator size="small" color={colors.accentText} />
              ) : (
                <Text className="text-[13px] font-nunito-semibold text-white dark:text-slate-900">
                  Apply
                </Text>
              )}
            </Pressable>
          </View>

          <View className="h-[260px] rounded-[14px] bg-canvasSubtle dark:bg-[#1C2230] border border-canvasBorder dark:border-[#272E3F] items-center justify-center mb-4">
            <View
              className="overflow-hidden border-[1.5px] border-inkPrimary dark:border-slate-200 bg-white dark:bg-[#0B0D12] items-center justify-center"
              style={
                selectedRatio
                  ? { aspectRatio: selectedRatio, maxHeight: 240, maxWidth: '88%' }
                  : { width: '88%', height: 240 }
              }
            >
              <Image
                source={{ uri }}
                className="w-full h-full"
                style={{ transform: previewTransform }}
                resizeMode="contain"
              />
            </View>
          </View>

          <Text className="text-xs font-nunito-semibold text-inkMuted dark:text-slate-400 uppercase tracking-wider mb-2">
            Transform
          </Text>
          <View className="flex-row gap-2 mb-4">
            <Pressable
              onPress={() => setRotationDeg((prev) => prev - 90)}
              className="flex-1 flex-row items-center justify-center gap-1.5 py-2.5 rounded-[10px] border border-canvasBorder dark:border-[#272E3F] bg-canvasSubtle dark:bg-[#1C2230]"
            >
              <Feather name="rotate-ccw" size={16} color={colors.textPrimary} />
              <Text className="text-xs font-nunito-semibold text-inkPrimary dark:text-slate-100">
                -90°
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setRotationDeg((prev) => prev + 90)}
              className="flex-1 flex-row items-center justify-center gap-1.5 py-2.5 rounded-[10px] border border-canvasBorder dark:border-[#272E3F] bg-canvasSubtle dark:bg-[#1C2230]"
            >
              <Feather name="rotate-cw" size={16} color={colors.textPrimary} />
              <Text className="text-xs font-nunito-semibold text-inkPrimary dark:text-slate-100">
                +90°
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setFlipH((prev) => !prev)}
              className={`flex-1 flex-row items-center justify-center gap-1.5 py-2.5 rounded-[10px] border ${
                flipH
                  ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                  : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
              }`}
            >
              <Feather
                name="repeat"
                size={16}
                color={flipH ? colors.accentText : colors.textPrimary}
              />
              <Text
                className={`text-xs font-nunito-semibold ${
                  flipH
                    ? 'text-white dark:text-slate-900'
                    : 'text-inkPrimary dark:text-slate-100'
                }`}
              >
                Flip H
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setFlipV((prev) => !prev)}
              className={`flex-1 flex-row items-center justify-center gap-1.5 py-2.5 rounded-[10px] border ${
                flipV
                  ? 'bg-inkPrimary dark:bg-slate-100 border-inkPrimary dark:border-slate-100'
                  : 'bg-canvasSubtle dark:bg-[#1C2230] border-canvasBorder dark:border-[#272E3F]'
              }`}
            >
              <Feather
                name="refresh-cw"
                size={16}
                color={flipV ? colors.accentText : colors.textPrimary}
              />
              <Text
                className={`text-xs font-nunito-semibold ${
                  flipV
                    ? 'text-white dark:text-slate-900'
                    : 'text-inkPrimary dark:text-slate-100'
                }`}
              >
                Flip V
              </Text>
            </Pressable>
          </View>

          <Text className="text-xs font-nunito-semibold text-inkMuted dark:text-slate-400 uppercase tracking-wider mb-2">
            Crop Aspect Ratio
          </Text>
          <View className="flex-row gap-2">
            {ASPECT_OPTIONS.map((item) => {
              const active = aspect === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setAspect(item.id)}
                  className={`flex-1 py-[9px] rounded-[10px] border items-center ${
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
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
};
