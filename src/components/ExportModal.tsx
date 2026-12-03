import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ImageFormat } from '@shopify/react-native-skia';
import { File, Paths } from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { THEME } from '@/constants/theme';
import type { SkiaCanvasStageHandle } from '@/components/canvas/SkiaCanvasStage';
import type { CanvasConfig, ExportFormat, ExportMultiplier } from '@/types/canvas';

interface ExportModalProps {
  visible: boolean;
  canvasConfig: CanvasConfig;
  stageRef: React.RefObject<SkiaCanvasStageHandle | null>;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  visible,
  canvasConfig,
  stageRef,
  onClose,
}) => {
  const insets = useSafeAreaInsets();
  const [format, setFormat] = useState<ExportFormat>('png');
  const [multiplier, setMultiplier] = useState<ExportMultiplier>(1);
  const [previewDataUri, setPreviewDataUri] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleCapturePreview = () => {
    setStatusMessage(null);
    const snap = stageRef.current?.makeImageSnapshot();
    if (snap) {
      const base64 = snap.encodeToBase64(ImageFormat.PNG, 90);
      setPreviewDataUri(`data:image/png;base64,${base64}`);
    } else {
      setPreviewDataUri(null);
    }
  };

  const handleClose = () => {
    setStatusMessage(null);
    onClose();
  };

  const renderExportFile = async (): Promise<File | null> => {
    const skImage = await stageRef.current?.exportAtResolution(multiplier);
    if (!skImage) {
      Alert.alert('Export failed', 'Could not capture canvas snapshot.');
      return null;
    }

    const skiaFormat = format === 'png' ? ImageFormat.PNG : ImageFormat.JPEG;
    const quality = format === 'png' ? 100 : 92;
    const bytes = skImage.encodeToBytes(skiaFormat, quality);

    const ext = format === 'png' ? 'png' : 'jpg';
    const file = new File(Paths.cache, `canvas_export_${Date.now()}.${ext}`);
    await file.write(bytes);
    return file;
  };

  const handleSaveToGallery = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setStatusMessage(null);

    try {
      if (Platform.OS === 'web') {
        const skImage = await stageRef.current?.exportAtResolution(multiplier);
        if (!skImage) {
          Alert.alert('Export failed', 'Could not capture canvas snapshot.');
          setIsExporting(false);
          return;
        }
        const skiaFormat = format === 'png' ? ImageFormat.PNG : ImageFormat.JPEG;
        const quality = format === 'png' ? 100 : 92;
        const base64 = skImage.encodeToBase64(skiaFormat, quality);
        const mime = format === 'png' ? 'image/png' : 'image/jpeg';
        const ext = format === 'png' ? 'png' : 'jpg';
        const link = globalThis.document?.createElement('a');
        if (link) {
          link.href = `data:${mime};base64,${base64}`;
          link.download = `canvas_export_${Date.now()}.${ext}`;
          link.click();
          setStatusMessage('Download started.');
        }
        setIsExporting(false);
        return;
      }

      const permission = await MediaLibrary.requestPermissionsAsync(true);
      if (!permission.granted) {
        Alert.alert(
          'Permission required',
          'Please grant photo library access in Settings to save images to your gallery.'
        );
        setIsExporting(false);
        return;
      }

      const file = await renderExportFile();
      if (!file) {
        setIsExporting(false);
        return;
      }

      await MediaLibrary.Asset.create(file.uri);
      setStatusMessage('Saved to your photo gallery.');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to save to gallery.';
      Alert.alert('Save failed', msg);
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setStatusMessage(null);

    try {
      const available = await Sharing.isAvailableAsync();
      if (!available) {
        Alert.alert('Unavailable', 'Sharing is not supported on this device.');
        setIsExporting(false);
        return;
      }

      const file = await renderExportFile();
      if (!file) {
        setIsExporting(false);
        return;
      }

      await Sharing.shareAsync(file.uri, {
        mimeType: format === 'png' ? 'image/png' : 'image/jpeg',
        dialogTitle: 'Share Canvas Design',
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to share image.';
      Alert.alert('Share failed', msg);
    } finally {
      setIsExporting(false);
    }
  };

  const outputWidth = canvasConfig.width * multiplier;
  const outputHeight = canvasConfig.height * multiplier;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onShow={handleCapturePreview}
      onRequestClose={handleClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={styles.backdropDismiss} onPress={handleClose} />
        <View style={[styles.sheet, { paddingBottom: Math.max(22, insets.bottom + 10) }]}>
          <View style={styles.handleBar} />

          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Export Design</Text>
              <Text style={styles.subtitle}>
                {outputWidth} × {outputHeight} px
              </Text>
            </View>
            <Pressable onPress={handleClose} style={styles.closeBtn} hitSlop={8}>
              <Feather name="x" size={18} color={THEME.textPrimary} />
            </Pressable>
          </View>

          {previewDataUri ? (
            <View style={styles.previewWrap}>
              <Image
                source={{ uri: previewDataUri }}
                style={styles.previewImage}
                resizeMode="contain"
              />
            </View>
          ) : null}

          <Text style={styles.sectionLabel}>File Format</Text>
          <View style={styles.segmentRow}>
            {(['png', 'jpg'] as ExportFormat[]).map((fmt) => {
              const active = format === fmt;
              return (
                <Pressable
                  key={fmt}
                  onPress={() => setFormat(fmt)}
                  style={[styles.segmentBtn, active ? styles.segmentBtnActive : null]}
                >
                  <Text style={[styles.segmentText, active ? styles.segmentTextActive : null]}>
                    {fmt.toUpperCase()}
                  </Text>
                  <Text
                    style={[
                      styles.segmentSub,
                      active ? styles.segmentSubActive : null,
                    ]}
                  >
                    {fmt === 'png' ? 'Lossless' : 'Smaller size'}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.sectionLabel, { marginTop: 14 }]}>Resolution</Text>
          <View style={styles.segmentRow}>
            {([1, 2] as ExportMultiplier[]).map((mult) => {
              const active = multiplier === mult;
              return (
                <Pressable
                  key={mult}
                  onPress={() => setMultiplier(mult)}
                  style={[styles.segmentBtn, active ? styles.segmentBtnActive : null]}
                >
                  <Text style={[styles.segmentText, active ? styles.segmentTextActive : null]}>
                    {mult}x
                  </Text>
                  <Text
                    style={[
                      styles.segmentSub,
                      active ? styles.segmentSubActive : null,
                    ]}
                  >
                    {canvasConfig.width * mult} × {canvasConfig.height * mult}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {statusMessage ? (
            <View style={styles.statusBanner}>
              <Feather name="check-circle" size={15} color={THEME.textPrimary} />
              <Text style={styles.statusText}>{statusMessage}</Text>
            </View>
          ) : null}

          <View style={styles.ctaRow}>
            <Pressable
              onPress={handleShare}
              disabled={isExporting}
              style={styles.secondaryBtn}
            >
              <Feather name="share" size={16} color={THEME.textPrimary} />
              <Text style={styles.secondaryBtnText}>Share</Text>
            </Pressable>

            <Pressable
              onPress={handleSaveToGallery}
              disabled={isExporting}
              style={styles.primaryBtn}
            >
              {isExporting ? (
                <ActivityIndicator size="small" color={THEME.accentText} />
              ) : (
                <>
                  <Feather name="download" size={16} color={THEME.accentText} />
                  <Text style={styles.primaryBtnText}>Save to Gallery</Text>
                </>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.36)',
    justifyContent: 'flex-end',
  },
  backdropDismiss: {
    flex: 1,
  },
  sheet: {
    backgroundColor: THEME.surface,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderTopWidth: 1,
    borderColor: THEME.border,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  handleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: THEME.borderStrong,
    alignSelf: 'center',
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: THEME.textPrimary,
  },
  subtitle: {
    fontSize: 12,
    color: THEME.textMuted,
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: THEME.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewWrap: {
    height: 150,
    borderRadius: 14,
    backgroundColor: THEME.surfaceSubtle,
    borderWidth: 1,
    borderColor: THEME.border,
    padding: 10,
    marginBottom: 16,
    alignItems: 'center',
    justifyContent: 'center',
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
  segmentRow: {
    flexDirection: 'row',
    gap: 10,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.border,
    backgroundColor: THEME.surface,
    alignItems: 'center',
  },
  segmentBtnActive: {
    backgroundColor: THEME.accent,
    borderColor: THEME.accent,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.textPrimary,
  },
  segmentTextActive: {
    color: THEME.accentText,
  },
  segmentSub: {
    fontSize: 11,
    color: THEME.textMuted,
    marginTop: 2,
  },
  segmentSubActive: {
    color: '#D1D5DB',
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: THEME.surfaceSubtle,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.textPrimary,
  },
  ctaRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.border,
    backgroundColor: THEME.surface,
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.textPrimary,
  },
  primaryBtn: {
    flex: 1.4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: 12,
    backgroundColor: THEME.accent,
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.accentText,
  },
});
