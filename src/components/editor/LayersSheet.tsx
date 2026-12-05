import React from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '@/store/useThemeStore';
import type { Layer } from '@/types/canvas';

interface LayersSheetProps {
  visible: boolean;
  layers: Layer[];
  selectedLayerId: string | null;
  onClose: () => void;
  onSelectLayer: (id: string) => void;
  onBringForward: (id: string) => void;
  onSendBackward: (id: string) => void;
  onToggleVisibility: (id: string) => void;
  onToggleLock: (id: string) => void;
  onDeleteLayer: (id: string) => void;
}

function getLayerIconName(layer: Layer): keyof typeof Feather.glyphMap {
  if (layer.type === 'image') return 'image';
  if (layer.type === 'text') return 'type';
  if (layer.type === 'sticker') return 'star';
  return 'square';
}

function getLayerSubtitle(layer: Layer): string {
  if (layer.type === 'text') {
    const trimmed = layer.text.trim();
    return trimmed.length > 0 ? trimmed : 'Empty text';
  }
  if (layer.type === 'image') {
    return `${layer.naturalWidth} × ${layer.naturalHeight}`;
  }
  if (layer.type === 'sticker') {
    return `Element · ${layer.label}`;
  }
  return layer.shapeType;
}

export const LayersSheet: React.FC<LayersSheetProps> = ({
  visible,
  layers,
  selectedLayerId,
  onClose,
  onSelectLayer,
  onBringForward,
  onSendBackward,
  onToggleVisibility,
  onToggleLock,
  onDeleteLayer,
}) => {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const topToBottom = [...layers].sort((a, b) => b.zIndex - a.zIndex);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-end">
        <Pressable className="flex-1" onPress={onClose} />
        <View
          className="bg-white dark:bg-[#141821] rounded-t-[20px] border-t border-canvasBorder dark:border-[#272E3F] max-h-[70%] pt-2.5"
          style={{ paddingBottom: Math.max(16, insets.bottom + 8) }}
        >
          <View className="w-9 h-1 rounded-full bg-canvasBorderStrong dark:bg-[#364056] self-center mb-3" />
          <View className="flex-row items-center justify-between px-5 pb-3 border-b border-canvasBorder dark:border-[#272E3F]">
            <View>
              <Text className="text-[17px] font-nunito-bold text-inkPrimary dark:text-slate-100">
                Layers
              </Text>
              <Text className="text-xs font-nunito text-inkMuted dark:text-slate-400 mt-0.5">
                {layers.length} {layers.length === 1 ? 'layer' : 'layers'}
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

          {topToBottom.length === 0 ? (
            <View className="py-10 px-6 items-center gap-1.5">
              <Feather name="layers" size={28} color={colors.textMuted} />
              <Text className="text-sm font-nunito-bold text-inkPrimary dark:text-slate-100 mt-1">
                No layers yet
              </Text>
              <Text className="text-xs font-nunito text-inkMuted dark:text-slate-400 text-center leading-[18px]">
                Add photos, text, or elements from the bottom toolbar.
              </Text>
            </View>
          ) : (
            <FlatList
              data={topToBottom}
              keyExtractor={(item) => item.id}
              className="flex-grow-0"
              contentContainerClassName="p-4 gap-2"
              renderItem={({ item, index }) => {
                const isSelected = item.id === selectedLayerId;
                const isTopMost = index === 0;
                const isBottomMost = index === topToBottom.length - 1;

                return (
                  <Pressable
                    onPress={() => {
                      if (!item.locked && item.visible) {
                        onSelectLayer(item.id);
                      }
                    }}
                    className={`flex-row items-center p-2.5 rounded-xl border ${
                      isSelected
                        ? 'border-inkPrimary dark:border-slate-200 bg-canvasSubtle dark:bg-[#1C2230]'
                        : 'border-canvasBorder dark:border-[#272E3F] bg-white dark:bg-[#141821]'
                    } ${!item.visible ? 'opacity-50' : ''}`}
                  >
                    <View className="w-9 h-9 rounded-[10px] bg-canvasSubtle dark:bg-[#1C2230] border border-canvasBorder dark:border-[#272E3F] items-center justify-center mr-2.5">
                      <Feather
                        name={getLayerIconName(item)}
                        size={16}
                        color={colors.textPrimary}
                      />
                    </View>

                    <View className="flex-1 mr-2">
                      <Text
                        className="text-sm font-nunito-semibold text-inkPrimary dark:text-slate-100"
                        numberOfLines={1}
                      >
                        {item.name}
                      </Text>
                      <Text
                        className="text-xs font-nunito text-inkMuted dark:text-slate-400 mt-0.5"
                        numberOfLines={1}
                      >
                        {getLayerSubtitle(item)}
                      </Text>
                    </View>

                    <View className="flex-row items-center gap-1">
                      <Pressable
                        onPress={() => onBringForward(item.id)}
                        disabled={isTopMost}
                        className={`w-7 h-7 rounded-lg bg-canvasSubtle dark:bg-[#1C2230] items-center justify-center ${
                          isTopMost ? 'opacity-30' : ''
                        }`}
                        hitSlop={6}
                      >
                        <Feather name="arrow-up" size={15} color={colors.textPrimary} />
                      </Pressable>

                      <Pressable
                        onPress={() => onSendBackward(item.id)}
                        disabled={isBottomMost}
                        className={`w-7 h-7 rounded-lg bg-canvasSubtle dark:bg-[#1C2230] items-center justify-center ${
                          isBottomMost ? 'opacity-30' : ''
                        }`}
                        hitSlop={6}
                      >
                        <Feather name="arrow-down" size={15} color={colors.textPrimary} />
                      </Pressable>

                      <Pressable
                        onPress={() => onToggleVisibility(item.id)}
                        className="w-7 h-7 rounded-lg bg-canvasSubtle dark:bg-[#1C2230] items-center justify-center"
                        hitSlop={6}
                      >
                        <Feather
                          name={item.visible ? 'eye' : 'eye-off'}
                          size={15}
                          color={item.visible ? colors.textPrimary : colors.textMuted}
                        />
                      </Pressable>

                      <Pressable
                        onPress={() => onToggleLock(item.id)}
                        className="w-7 h-7 rounded-lg bg-canvasSubtle dark:bg-[#1C2230] items-center justify-center"
                        hitSlop={6}
                      >
                        <Feather
                          name={item.locked ? 'lock' : 'unlock'}
                          size={15}
                          color={item.locked ? colors.textPrimary : colors.textMuted}
                        />
                      </Pressable>

                      <Pressable
                        onPress={() => onDeleteLayer(item.id)}
                        className="w-7 h-7 rounded-lg bg-canvasSubtle dark:bg-[#1C2230] items-center justify-center"
                        hitSlop={6}
                      >
                        <Feather name="trash-2" size={15} color={colors.danger} />
                      </Pressable>
                    </View>
                  </Pressable>
                );
              }}
            />
          )}
        </View>
      </View>
    </Modal>
  );
};
