import React, { useCallback, useRef, useState } from 'react';
import {
  Alert,
  Image,
  LayoutChangeEvent,
  Pressable,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ImageFormat } from '@shopify/react-native-skia';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ExportModal } from '@/components/ExportModal';
import { GestureOverlay } from '@/components/canvas/GestureOverlay';
import {
  SkiaCanvasStage,
  type ActiveTransformValues,
  type SkiaCanvasStageHandle,
} from '@/components/canvas/SkiaCanvasStage';
import { BottomToolbar } from '@/components/editor/BottomToolbar';
import { AiImageModal, type AiModalTab } from '@/components/editor/AiImageModal';
import { CropRotateModal } from '@/components/editor/CropRotateModal';
import { LayersSheet } from '@/components/editor/LayersSheet';
import { ResizeCanvasModal } from '@/components/editor/ResizeCanvasModal';
import { StickersModal } from '@/components/editor/StickersModal';
import { TextEditModal } from '@/components/editor/TextEditModal';
import { ThemeToggleButton } from '@/components/ui/ThemeToggleButton';
import { useCanvasStore } from '@/store/useCanvasStore';
import { useAppTheme } from '@/store/useThemeStore';
import type { ImageLayer, ShapeType, StickerId, TextLayer } from '@/types/canvas';
import { persistAssetUri, saveDraftDocument } from '@/utils/draftStorage';

export default function EditorWorkspace() {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const stageRef = useRef<SkiaCanvasStageHandle | null>(null);

  const draftId = useCanvasStore((s) => s.draftId);
  const draftTitle = useCanvasStore((s) => s.draftTitle);
  const layers = useCanvasStore((s) => s.layers);
  const selectedLayerId = useCanvasStore((s) => s.selectedLayerId);
  const canvasConfig = useCanvasStore((s) => s.canvasConfig);
  const canUndo = useCanvasStore((s) => s.past.length > 0);
  const canRedo = useCanvasStore((s) => s.future.length > 0);

  const selectLayer = useCanvasStore((s) => s.selectLayer);
  const addImageLayer = useCanvasStore((s) => s.addImageLayer);
  const addTextLayer = useCanvasStore((s) => s.addTextLayer);
  const addShapeLayer = useCanvasStore((s) => s.addShapeLayer);
  const addStickerLayer = useCanvasStore((s) => s.addStickerLayer);
  const pushSnapshot = useCanvasStore((s) => s.pushSnapshot);
  const updateLayerTransient = useCanvasStore((s) => s.updateLayerTransient);
  const updateLayer = useCanvasStore((s) => s.updateLayer);
  const updateImageAdjustments = useCanvasStore((s) => s.updateImageAdjustments);
  const setImageFilter = useCanvasStore((s) => s.setImageFilter);
  const replaceImageSource = useCanvasStore((s) => s.replaceImageSource);
  const commitLayerTransform = useCanvasStore((s) => s.commitLayerTransform);
  const duplicateLayer = useCanvasStore((s) => s.duplicateLayer);
  const deleteLayer = useCanvasStore((s) => s.deleteLayer);
  const toggleLayerVisibility = useCanvasStore((s) => s.toggleLayerVisibility);
  const toggleLayerLock = useCanvasStore((s) => s.toggleLayerLock);
  const bringForward = useCanvasStore((s) => s.bringForward);
  const sendBackward = useCanvasStore((s) => s.sendBackward);
  const bringToFront = useCanvasStore((s) => s.bringToFront);
  const sendToBack = useCanvasStore((s) => s.sendToBack);
  const alignLayer = useCanvasStore((s) => s.alignLayer);
  const resizeCanvas = useCanvasStore((s) => s.resizeCanvas);
  const setBackgroundColor = useCanvasStore((s) => s.setBackgroundColor);
  const setBackgroundGradient = useCanvasStore((s) => s.setBackgroundGradient);
  const setBackgroundPattern = useCanvasStore((s) => s.setBackgroundPattern);
  const setBackgroundImage = useCanvasStore((s) => s.setBackgroundImage);
  const undo = useCanvasStore((s) => s.undo);
  const redo = useCanvasStore((s) => s.redo);

  const { openStickers, openAi } = useLocalSearchParams<{
    openStickers?: string;
    openAi?: string;
  }>();
  const [stageLayout, setStageLayout] = useState({ width: 320, height: 420 });
  const [layersVisible, setLayersVisible] = useState(false);
  const [stickersVisible, setStickersVisible] = useState(openStickers === '1');
  const [aiModalVisible, setAiModalVisible] = useState(openAi === '1');
  const [aiInitialTab, setAiInitialTab] = useState<AiModalTab>('generate');
  const [resizeVisible, setResizeVisible] = useState(false);
  const [exportVisible, setExportVisible] = useState(false);
  const [editingTextLayer, setEditingTextLayer] = useState<TextLayer | null>(null);
  const [croppingImageLayer, setCroppingImageLayer] = useState<ImageLayer | null>(null);
  const [zoomPercent, setZoomPercent] = useState(100);

  const activeLayerId = useSharedValue<string | null>(null);
  const activeX = useSharedValue(0);
  const activeY = useSharedValue(0);
  const activeScale = useSharedValue(1);
  const activeRotation = useSharedValue(0);

  const activeTransform: ActiveTransformValues = {
    layerId: activeLayerId,
    x: activeX,
    y: activeY,
    scale: activeScale,
    rotation: activeRotation,
  };

  const vpScale = useSharedValue(1);
  const vpSavedScale = useSharedValue(1);
  const vpTranslateX = useSharedValue(0);
  const vpTranslateY = useSharedValue(0);
  const vpSavedX = useSharedValue(0);
  const vpSavedY = useSharedValue(0);

  const viewportPinch = Gesture.Pinch()
    .onStart(() => {
      vpSavedScale.value = vpScale.value;
    })
    .onUpdate((e) => {
      const next = Math.min(3.5, Math.max(0.5, vpSavedScale.value * e.scale));
      vpScale.value = next;
    })
    .onEnd(() => {
      runOnJS(setZoomPercent)(Math.round(vpScale.value * 100));
    });

  const viewportPan = Gesture.Pan()
    .minPointers(2)
    .onStart(() => {
      vpSavedX.value = vpTranslateX.value;
      vpSavedY.value = vpTranslateY.value;
    })
    .onUpdate((e) => {
      vpTranslateX.value = vpSavedX.value + e.translationX;
      vpTranslateY.value = vpSavedY.value + e.translationY;
    });

  const viewportGesture = Gesture.Simultaneous(viewportPinch, viewportPan);

  const viewportStyle = useAnimatedStyle(() => ({
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [
      { translateX: vpTranslateX.value },
      { translateY: vpTranslateY.value },
      { scale: vpScale.value },
    ],
  }));

  const handleResetViewport = () => {
    vpScale.set(withTiming(1, { duration: 180 }));
    vpTranslateX.set(withTiming(0, { duration: 180 }));
    vpTranslateY.set(withTiming(0, { duration: 180 }));
    setZoomPercent(100);
  };

  const handleStageLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setStageLayout({ width, height });
    }
  };

  const padding = 56;
  const availW = Math.max(120, stageLayout.width - padding);
  const availH = Math.max(120, stageLayout.height - padding);
  const displayScale = Math.min(
    availW / canvasConfig.width,
    availH / canvasConfig.height
  );
  const displayWidth = Math.round(canvasConfig.width * displayScale);
  const displayHeight = Math.round(canvasConfig.height * displayScale);

  const selectedLayer = layers.find((l) => l.id === selectedLayerId) ?? null;
  const topVisibleImageLayer =
    [...layers]
      .filter((l): l is ImageLayer => l.type === 'image' && l.visible && !l.locked)
      .sort((a, b) => b.zIndex - a.zIndex)[0] ?? null;
  const targetAiImageLayer =
    selectedLayer?.type === 'image' ? selectedLayer : topVisibleImageLayer;

  const handleBackAndSave = useCallback(async () => {
    try {
      selectLayer(null);
      const id = draftId ?? `draft_${Date.now()}`;
      const snap = stageRef.current?.makeImageSnapshot();
      const thumbBase64 = snap ? snap.encodeToBase64(ImageFormat.PNG, 70) : null;

      await saveDraftDocument(
        {
          id,
          title: draftTitle,
          canvasConfig,
          layers,
          thumbnailUri: null,
          updatedAt: Date.now(),
        },
        thumbBase64
      );
    } catch {
      // Proceed back even if thumbnail write fails
    } finally {
      router.back();
    }
  }, [draftId, draftTitle, canvasConfig, layers, selectLayer]);

  const pickImageAsset = async (): Promise<{
    uri: string;
    width: number;
    height: number;
  } | null> => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        'Permission required',
        'Please allow photo library access to add photos.'
      );
      return null;
    }

    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 1,
    });

    if (res.canceled || !res.assets || res.assets.length === 0) {
      return null;
    }

    const asset = res.assets[0];
    const persisted = await persistAssetUri(asset.uri);
    return {
      uri: persisted,
      width: asset.width > 0 ? asset.width : 1080,
      height: asset.height > 0 ? asset.height : 1080,
    };
  };

  const handleAddPhoto = async () => {
    const picked = await pickImageAsset();
    if (!picked) return;
    addImageLayer({
      uri: picked.uri,
      naturalWidth: picked.width,
      naturalHeight: picked.height,
    });
  };

  const handleReplaceImage = async (layer: ImageLayer) => {
    const picked = await pickImageAsset();
    if (!picked) return;
    replaceImageSource(layer.id, picked.uri, picked.width, picked.height);
  };

  const handleAddText = () => {
    const id = addTextLayer({ text: 'Your Text' });
    const created = useCanvasStore.getState().layers.find((l) => l.id === id);
    if (created && created.type === 'text') {
      setEditingTextLayer(created);
    }
  };

  const handleAddShape = (shapeType: ShapeType) => {
    addShapeLayer({ shapeType });
  };

  const handleAddSticker = (stickerId: StickerId) => {
    addStickerLayer({ stickerId });
  };

  const handleSelectTopImageOrAlert = () => {
    const topImage = [...layers]
      .filter((l) => l.type === 'image' && l.visible && !l.locked)
      .sort((a, b) => b.zIndex - a.zIndex)[0];

    if (topImage) {
      selectLayer(topImage.id);
    } else {
      Alert.alert(
        'No photo layer',
        'Add a photo to your canvas first to apply filters and adjustments.'
      );
    }
  };

  const handleDoubleTapText = (id: string) => {
    const found = layers.find((l) => l.id === id);
    if (found && found.type === 'text') {
      setEditingTextLayer(found);
    }
  };

  return (
    <View className="flex-1 bg-canvasBg dark:bg-[#0B0D12]">
      {/* Top Bar */}
      <View
        className="flex-row items-center justify-between px-3.5 pb-2.5 bg-white dark:bg-[#0F1219] border-b border-canvasBorder dark:border-[#1E2433]"
        style={{ paddingTop: Math.max(10, insets.top + 4) }}
      >
        <View className="flex-row items-center gap-1.5">
          <Pressable
            onPress={() => void handleBackAndSave()}
            className="w-9 h-9 rounded-[10px] items-center justify-center bg-canvasSubtle dark:bg-[#1C2230] border border-canvasBorder dark:border-[#272E3F]"
            hitSlop={8}
          >
            <Feather name="arrow-left" size={19} color={colors.textPrimary} />
          </Pressable>

          <Pressable
            onPress={undo}
            disabled={!canUndo}
            className={`w-9 h-9 rounded-[10px] items-center justify-center bg-canvasSubtle dark:bg-[#1C2230] border border-canvasBorder dark:border-[#272E3F] ${
              !canUndo ? 'opacity-35' : ''
            }`}
            hitSlop={8}
          >
            <Feather name="rotate-ccw" size={18} color={colors.textPrimary} />
          </Pressable>

          <Pressable
            onPress={redo}
            disabled={!canRedo}
            className={`w-9 h-9 rounded-[10px] items-center justify-center bg-canvasSubtle dark:bg-[#1C2230] border border-canvasBorder dark:border-[#272E3F] ${
              !canRedo ? 'opacity-35' : ''
            }`}
            hitSlop={8}
          >
            <Feather name="rotate-cw" size={18} color={colors.textPrimary} />
          </Pressable>
        </View>

        <Pressable
          onPress={() => setResizeVisible(true)}
          className="flex-row items-center gap-1 px-2.5 py-[5px] rounded-full bg-canvasSubtle dark:bg-[#1C2230] border border-canvasBorder dark:border-[#272E3F]"
          hitSlop={6}
          accessibilityLabel="Resize canvas"
        >
          <Text className="text-[11px] font-nunito-semibold text-inkSecondary dark:text-slate-300">
            {canvasConfig.width} × {canvasConfig.height}
          </Text>
          <Feather name="chevron-down" size={11} color={colors.textMuted} />
        </Pressable>

        <View className="flex-row items-center gap-1.5">
          <ThemeToggleButton compact />
          <Pressable
            onPress={() => {
              selectLayer(null);
              setExportVisible(true);
            }}
            className="flex-row items-center gap-1.5 px-3.5 h-9 rounded-full bg-inkPrimary dark:bg-slate-100"
          >
            <Feather name="share" size={14} color={colors.accentText} />
            <Text className="text-[13px] font-nunito-semibold text-white dark:text-slate-900">
              Export
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Center Stage */}
      <View
        className="flex-1 items-center justify-center overflow-hidden relative"
        onLayout={handleStageLayout}
      >
        <Pressable
          className="absolute inset-0"
          onPress={() => selectLayer(null)}
        />
        <GestureDetector gesture={viewportGesture}>
          <Animated.View style={viewportStyle}>
            <View
              className="relative"
              style={{ width: displayWidth, height: displayHeight }}
            >
              <SkiaCanvasStage
                ref={stageRef}
                canvasConfig={canvasConfig}
                layers={layers}
                displayWidth={displayWidth}
                displayHeight={displayHeight}
                displayScale={displayScale}
                activeTransform={activeTransform}
              />

              <GestureOverlay
                layers={layers}
                selectedLayerId={selectedLayerId}
                canvasWidth={canvasConfig.width}
                canvasHeight={canvasConfig.height}
                displayWidth={displayWidth}
                displayHeight={displayHeight}
                displayScale={displayScale}
                activeTransform={activeTransform}
                onSelectLayer={selectLayer}
                onDoubleTapText={handleDoubleTapText}
                onCommitTransform={commitLayerTransform}
                onDeleteSelected={deleteLayer}
              />
            </View>
          </Animated.View>
        </GestureDetector>

        {selectedLayer ? (
          <View className="absolute top-3 left-3.5 flex-row items-center gap-1.5 pl-2.5 pr-1.5 py-[5px] rounded-full bg-white dark:bg-[#141821] border border-canvasBorder dark:border-[#272E3F] max-w-[210px] shadow-sm">
            <Text
              className="text-[11px] font-nunito-bold text-inkPrimary dark:text-slate-100 max-w-[110px]"
              numberOfLines={1}
            >
              {selectedLayer.name}
            </Text>
            <View className="w-[1px] h-3.5 bg-canvasBorder dark:bg-[#272E3F]" />
            <Pressable
              onPress={() => duplicateLayer(selectedLayer.id)}
              className="w-6 h-6 rounded-full items-center justify-center"
              hitSlop={6}
            >
              <Feather name="copy" size={13} color={colors.textPrimary} />
            </Pressable>
            <Pressable
              onPress={() => deleteLayer(selectedLayer.id)}
              className="w-6 h-6 rounded-full items-center justify-center"
              hitSlop={6}
            >
              <Feather name="trash-2" size={13} color={colors.danger} />
            </Pressable>
          </View>
        ) : null}

        {zoomPercent !== 100 ? (
          <Pressable
            onPress={handleResetViewport}
            className="absolute top-3 right-3.5 flex-row items-center gap-1 px-2.5 py-1.5 rounded-full bg-white dark:bg-[#141821] border border-canvasBorder dark:border-[#272E3F] shadow-sm"
          >
            <Feather name="maximize-2" size={12} color={colors.textPrimary} />
            <Text className="text-[11px] font-nunito-semibold text-inkPrimary dark:text-slate-100">
              {zoomPercent}% · Reset
            </Text>
          </Pressable>
        ) : null}
      </View>

      {/* Dynamic Contextual Bottom Toolbar */}
      <BottomToolbar
        selectedLayer={selectedLayer}
        canvasConfig={canvasConfig}
        onAddPhoto={() => void handleAddPhoto()}
        onAddText={handleAddText}
        onAddShape={handleAddShape}
        onOpenStickers={() => setStickersVisible(true)}
        onOpenAiGenerate={() => {
          setAiInitialTab('generate');
          setAiModalVisible(true);
        }}
        onOpenAiEdit={() => {
          setAiInitialTab('edit');
          setAiModalVisible(true);
        }}
        onOpenResize={() => setResizeVisible(true)}
        onSelectTopImageOrAlert={handleSelectTopImageOrAlert}
        onChangeBackground={setBackgroundColor}
        onChangeBackgroundGradient={setBackgroundGradient}
        onChangeBackgroundPattern={setBackgroundPattern}
        onChangeBackgroundImage={setBackgroundImage}
        onOpenLayers={() => setLayersVisible(true)}
        onOpenTextEdit={(layer) => setEditingTextLayer(layer)}
        onOpenCropRotate={(layer) => setCroppingImageLayer(layer)}
        onReplaceImage={(layer) => void handleReplaceImage(layer)}
        onPushSnapshot={pushSnapshot}
        onUpdateLayerTransient={updateLayerTransient}
        onUpdateLayer={updateLayer}
        onSetImageFilter={setImageFilter}
        onUpdateImageAdjustments={updateImageAdjustments}
        onDuplicateLayer={(id) => {
          duplicateLayer(id);
        }}
        onDeleteLayer={deleteLayer}
        onAlignLayer={alignLayer}
        onBringToFront={bringToFront}
        onSendToBack={sendToBack}
      />

      {/* Sheets & Modals */}
      <LayersSheet
        visible={layersVisible}
        layers={layers}
        selectedLayerId={selectedLayerId}
        onClose={() => setLayersVisible(false)}
        onSelectLayer={(id) => {
          selectLayer(id);
          setLayersVisible(false);
        }}
        onBringForward={bringForward}
        onSendBackward={sendBackward}
        onToggleVisibility={toggleLayerVisibility}
        onToggleLock={toggleLayerLock}
        onDeleteLayer={deleteLayer}
      />

      {editingTextLayer ? (
        <TextEditModal
          key={editingTextLayer.id}
          visible
          initialText={editingTextLayer.text}
          onCancel={() => setEditingTextLayer(null)}
          onSave={(nextText) => {
            updateLayer(editingTextLayer.id, { text: nextText });
            setEditingTextLayer(null);
          }}
        />
      ) : null}

      {croppingImageLayer ? (
        <CropRotateModal
          key={croppingImageLayer.id}
          visible
          uri={croppingImageLayer.uri}
          naturalWidth={croppingImageLayer.naturalWidth}
          naturalHeight={croppingImageLayer.naturalHeight}
          onClose={() => setCroppingImageLayer(null)}
          onApply={(nextUri, nextW, nextH) => {
            replaceImageSource(croppingImageLayer.id, nextUri, nextW, nextH);
          }}
        />
      ) : null}

      <StickersModal
        visible={stickersVisible}
        onClose={() => setStickersVisible(false)}
        onSelectStudioSticker={handleAddSticker}
        onSelectRemoteSticker={(item) => {
          Image.getSize(
            item.mediaUrl,
            (w, h) => {
              addImageLayer({
                uri: item.mediaUrl,
                naturalWidth: w > 0 ? w : item.width,
                naturalHeight: h > 0 ? h : item.height,
                name: item.title,
              });
            },
            () => {
              addImageLayer({
                uri: item.mediaUrl,
                naturalWidth: item.width,
                naturalHeight: item.height,
                name: item.title,
              });
            }
          );
        }}
      />

      {aiModalVisible ? (
        <AiImageModal
          key={aiInitialTab}
          visible
          initialTab={aiInitialTab}
          targetImageLayer={targetAiImageLayer}
          onClose={() => setAiModalVisible(false)}
          onPickPhotoForEdit={() => {
            void handleAddPhoto();
          }}
          onAddGeneratedLayer={(result, name) => {
            addImageLayer({
              uri: result.uri,
              naturalWidth: result.width,
              naturalHeight: result.height,
              name: name ?? 'AI Image',
            });
          }}
          onSetGeneratedAsBackground={(uri) => {
            setBackgroundImage(uri, null);
          }}
          onReplaceTargetLayer={(layerId, result) => {
            replaceImageSource(layerId, result.uri, result.width, result.height);
          }}
          onApplySmartLook={(layerId, preset) => {
            setImageFilter(layerId, preset.filter);
            updateImageAdjustments(layerId, preset.adjustments, false);
          }}
        />
      ) : null}

      {resizeVisible ? (
        <ResizeCanvasModal
          key={`${canvasConfig.width}x${canvasConfig.height}`}
          visible
          currentWidth={canvasConfig.width}
          currentHeight={canvasConfig.height}
          onClose={() => setResizeVisible(false)}
          onApply={(w, h, scaleLayers) => resizeCanvas(w, h, scaleLayers)}
        />
      ) : null}

      <ExportModal
        visible={exportVisible}
        canvasConfig={canvasConfig}
        stageRef={stageRef}
        onClose={() => setExportVisible(false)}
      />
    </View>
  );
}
