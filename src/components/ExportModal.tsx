import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Platform,
  Pressable,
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
      <View className="flex-1 bg-inkPrimary/35 justify-end">
        <Pressable className="flex-1" onPress={handleClose} />
        <View
          className="bg-white rounded-t-[22px] border-t border-canvasBorder px-5 pt-2.5"
          style={{ paddingBottom: Math.max(22, insets.bottom + 10) }}
        >
          <View className="w-9 h-1 rounded-full bg-canvasBorderStrong self-center mb-3" />

          <View className="flex-row items-center justify-between mb-3.5">
            <View>
              <Text className="text-[17px] font-bold text-inkPrimary">Export Design</Text>
              <Text className="text-xs text-inkMuted mt-0.5">
                {outputWidth} × {outputHeight} px
              </Text>
            </View>
            <Pressable
              onPress={handleClose}
              className="w-8 h-8 rounded-full bg-canvasSubtle items-center justify-center"
              hitSlop={8}
            >
              <Feather name="x" size={18} color={THEME.textPrimary} />
            </Pressable>
          </View>

          {previewDataUri ? (
            <View className="h-[150px] rounded-[14px] bg-canvasSubtle border border-canvasBorder p-2.5 mb-4 items-center justify-center">
              <Image
                source={{ uri: previewDataUri }}
                className="w-full h-full"
                resizeMode="contain"
              />
            </View>
          ) : null}

          <Text className="text-xs font-semibold text-inkMuted uppercase tracking-wider mb-2">
            File Format
          </Text>
          <View className="flex-row gap-2.5">
            {(['png', 'jpg'] as ExportFormat[]).map((fmt) => {
              const active = format === fmt;
              return (
                <Pressable
                  key={fmt}
                  onPress={() => setFormat(fmt)}
                  className={`flex-1 py-2.5 px-3 rounded-xl border items-center ${
                    active
                      ? 'bg-inkPrimary border-inkPrimary'
                      : 'bg-white border-canvasBorder'
                  }`}
                >
                  <Text
                    className={`text-sm font-bold ${
                      active ? 'text-white' : 'text-inkPrimary'
                    }`}
                  >
                    {fmt.toUpperCase()}
                  </Text>
                  <Text
                    className={`text-[11px] mt-0.5 ${
                      active ? 'text-gray-300' : 'text-inkMuted'
                    }`}
                  >
                    {fmt === 'png' ? 'Lossless' : 'Smaller size'}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text className="text-xs font-semibold text-inkMuted uppercase tracking-wider mb-2 mt-3.5">
            Resolution
          </Text>
          <View className="flex-row gap-2.5">
            {([1, 2] as ExportMultiplier[]).map((mult) => {
              const active = multiplier === mult;
              return (
                <Pressable
                  key={mult}
                  onPress={() => setMultiplier(mult)}
                  className={`flex-1 py-2.5 px-3 rounded-xl border items-center ${
                    active
                      ? 'bg-inkPrimary border-inkPrimary'
                      : 'bg-white border-canvasBorder'
                  }`}
                >
                  <Text
                    className={`text-sm font-bold ${
                      active ? 'text-white' : 'text-inkPrimary'
                    }`}
                  >
                    {mult}x
                  </Text>
                  <Text
                    className={`text-[11px] mt-0.5 ${
                      active ? 'text-gray-300' : 'text-inkMuted'
                    }`}
                  >
                    {canvasConfig.width * mult} × {canvasConfig.height * mult}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {statusMessage ? (
            <View className="flex-row items-center gap-2 mt-3.5 px-3 py-2.5 rounded-[10px] bg-canvasSubtle border border-canvasBorder">
              <Feather name="check-circle" size={15} color={THEME.textPrimary} />
              <Text className="text-[13px] font-semibold text-inkPrimary">{statusMessage}</Text>
            </View>
          ) : null}

          <View className="flex-row gap-2.5 mt-[18px]">
            <Pressable
              onPress={handleShare}
              disabled={isExporting}
              className="flex-1 h-12 rounded-xl border border-canvasBorderStrong bg-white flex-row items-center justify-center gap-2"
            >
              <Feather name="share" size={16} color={THEME.textPrimary} />
              <Text className="text-sm font-bold text-inkPrimary">Share</Text>
            </Pressable>

            <Pressable
              onPress={handleSaveToGallery}
              disabled={isExporting}
              className="flex-[1.6] h-12 rounded-xl bg-inkPrimary flex-row items-center justify-center gap-2"
            >
              {isExporting ? (
                <ActivityIndicator size="small" color={THEME.accentText} />
              ) : (
                <>
                  <Feather name="download" size={16} color={THEME.accentText} />
                  <Text className="text-sm font-bold text-white">Save to Gallery</Text>
                </>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};
