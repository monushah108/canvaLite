import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { FlipType, ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { THEME } from '@/constants/theme';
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
  const [rotationDeg, setRotationDeg] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [aspect, setAspect] = useState<AspectOption>('original');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (visible) {
      setRotationDeg(0);
      setFlipH(false);
      setFlipV(false);
      setAspect('original');
      setIsProcessing(false);
    }
  }, [visible, uri]);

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
      <View style={styles.backdrop}>
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(20, insets.bottom + 10) },
          ]}
        >
          <View style={styles.header}>
            <Pressable onPress={onClose} style={styles.headerBtn}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Text style={styles.title}>Crop & Rotate</Text>
            <Pressable
              onPress={handleApply}
              disabled={isProcessing}
              style={styles.applyBtn}
            >
              {isProcessing ? (
                <ActivityIndicator size="small" color={THEME.accentText} />
              ) : (
                <Text style={styles.applyText}>Apply</Text>
              )}
            </Pressable>
          </View>

          <View style={styles.previewArea}>
            <View
              style={[
                styles.previewFrame,
                selectedRatio
                  ? { aspectRatio: selectedRatio, maxHeight: 240, maxWidth: '88%' }
                  : { width: '88%', height: 240 },
              ]}
            >
              <Image
                source={{ uri }}
                style={[styles.previewImage, { transform: previewTransform }]}
                resizeMode="contain"
              />
            </View>
          </View>

          <Text style={styles.sectionLabel}>Transform</Text>
          <View style={styles.transformRow}>
            <Pressable
              onPress={() => setRotationDeg((prev) => prev - 90)}
              style={styles.toolChip}
            >
              <Feather name="rotate-ccw" size={16} color={THEME.textPrimary} />
              <Text style={styles.toolChipLabel}>-90°</Text>
            </Pressable>

            <Pressable
              onPress={() => setRotationDeg((prev) => prev + 90)}
              style={styles.toolChip}
            >
              <Feather name="rotate-cw" size={16} color={THEME.textPrimary} />
              <Text style={styles.toolChipLabel}>+90°</Text>
            </Pressable>

            <Pressable
              onPress={() => setFlipH((prev) => !prev)}
              style={[styles.toolChip, flipH ? styles.toolChipActive : null]}
            >
              <Feather
                name="repeat"
                size={16}
                color={flipH ? THEME.accentText : THEME.textPrimary}
              />
              <Text
                style={[
                  styles.toolChipLabel,
                  flipH ? styles.toolChipLabelActive : null,
                ]}
              >
                Flip H
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setFlipV((prev) => !prev)}
              style={[styles.toolChip, flipV ? styles.toolChipActive : null]}
            >
              <Feather
                name="refresh-cw"
                size={16}
                color={flipV ? THEME.accentText : THEME.textPrimary}
              />
              <Text
                style={[
                  styles.toolChipLabel,
                  flipV ? styles.toolChipLabelActive : null,
                ]}
              >
                Flip V
              </Text>
            </Pressable>
          </View>

          <Text style={styles.sectionLabel}>Crop Aspect Ratio</Text>
          <View style={styles.aspectRow}>
            {ASPECT_OPTIONS.map((item) => {
              const active = aspect === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setAspect(item.id)}
                  style={[styles.aspectPill, active ? styles.aspectPillActive : null]}
                >
                  <Text
                    style={[
                      styles.aspectLabel,
                      active ? styles.aspectLabelActive : null,
                    ]}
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

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: THEME.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    borderColor: THEME.border,
    paddingHorizontal: 18,
    paddingTop: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  headerBtn: {
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '500',
    color: THEME.textSecondary,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.textPrimary,
  },
  applyBtn: {
    backgroundColor: THEME.accent,
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 999,
    minWidth: 70,
    alignItems: 'center',
  },
  applyText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.accentText,
  },
  previewArea: {
    height: 250,
    borderRadius: 14,
    backgroundColor: THEME.surfaceSubtle,
    borderWidth: 1,
    borderColor: THEME.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    overflow: 'hidden',
  },
  previewFrame: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: THEME.borderStrong,
    backgroundColor: THEME.surface,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  transformRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  toolChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: THEME.border,
    backgroundColor: THEME.surface,
  },
  toolChipActive: {
    backgroundColor: THEME.accent,
    borderColor: THEME.accent,
  },
  toolChipLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.textPrimary,
  },
  toolChipLabelActive: {
    color: THEME.accentText,
  },
  aspectRow: {
    flexDirection: 'row',
    gap: 8,
  },
  aspectPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: THEME.border,
    backgroundColor: THEME.surface,
  },
  aspectPillActive: {
    backgroundColor: THEME.accent,
    borderColor: THEME.accent,
  },
  aspectLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.textPrimary,
  },
  aspectLabelActive: {
    color: THEME.accentText,
  },
});
