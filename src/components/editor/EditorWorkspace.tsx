import React, { useCallback, useRef, useState } from 'react';
import {
  Alert,
  Image,
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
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
import { CropRotateModal } from '@/components/editor/CropRotateModal';
import { LayersSheet } from '@/components/editor/LayersSheet';
import { StickersModal } from '@/components/editor/StickersModal';
import { TextEditModal } from '@/components/editor/TextEditModal';
import { THEME } from '@/constants/theme';
import { useCanvasStore } from '@/store/useCanvasStore';
import type { ImageLayer, ShapeType, StickerId, TextLayer } from '@/types/canvas';
import { persistAssetUri, saveDraftDocument } from '@/utils/draftStorage';

export default function EditorWorkspace() {
  const insets = useSafeAreaInsets();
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
  const setBackgroundColor = useCanvasStore((s) => s.setBackgroundColor);
  const setBackgroundGradient = useCanvasStore((s) => s.setBackgroundGradient);
  const setBackgroundPattern = useCanvasStore((s) => s.setBackgroundPattern);
  const setBackgroundImage = useCanvasStore((s) => s.setBackgroundImage);
  const undo = useCanvasStore((s) => s.undo);
  const redo = useCanvasStore((s) => s.redo);

  const { openStickers } = useLocalSearchParams<{ openStickers?: string }>();
  const [stageLayout, setStageLayout] = useState({ width: 320, height: 420 });
  const [layersVisible, setLayersVisible] = useState(false);
  const [stickersVisible, setStickersVisible] = useState(openStickers === '1');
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
    <View style={styles.root}>
      {/* Top Bar */}
      <View style={[styles.topBar, { paddingTop: Math.max(10, insets.top + 4) }]}>
        <View style={styles.topLeft}>
          <Pressable
            onPress={() => void handleBackAndSave()}
            style={styles.iconBtn}
            hitSlop={8}
          >
            <Feather name="arrow-left" size={19} color={THEME.textPrimary} />
          </Pressable>

          <Pressable
            onPress={undo}
            disabled={!canUndo}
            style={[styles.iconBtn, !canUndo ? styles.iconBtnDisabled : null]}
            hitSlop={8}
          >
            <Feather name="rotate-ccw" size={18} color={THEME.textPrimary} />
          </Pressable>

          <Pressable
            onPress={redo}
            disabled={!canRedo}
            style={[styles.iconBtn, !canRedo ? styles.iconBtnDisabled : null]}
            hitSlop={8}
          >
            <Feather name="rotate-cw" size={18} color={THEME.textPrimary} />
          </Pressable>
        </View>

        <View style={styles.dimBadge}>
          <Text style={styles.dimBadgeText}>
            {canvasConfig.width} × {canvasConfig.height}
          </Text>
        </View>

        <Pressable
          onPress={() => {
            selectLayer(null);
            setExportVisible(true);
          }}
          style={styles.exportBtn}
        >
          <Feather name="share" size={14} color={THEME.accentText} />
          <Text style={styles.exportBtnText}>Export</Text>
        </Pressable>
      </View>

      {/* Center Stage */}
      <View style={styles.stageContainer} onLayout={handleStageLayout}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => selectLayer(null)}
        />
        <GestureDetector gesture={viewportGesture}>
          <Animated.View style={[styles.viewportWrap, viewportStyle]}>
            <View
              style={[
                styles.canvasWrapper,
                { width: displayWidth, height: displayHeight },
              ]}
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
          <View style={styles.selectionPill}>
            <Text style={styles.selectionPillName} numberOfLines={1}>
              {selectedLayer.name}
            </Text>
            <View style={styles.selectionPillDivider} />
            <Pressable
              onPress={() => duplicateLayer(selectedLayer.id)}
              style={styles.selectionPillBtn}
              hitSlop={6}
            >
              <Feather name="copy" size={13} color={THEME.textPrimary} />
            </Pressable>
            <Pressable
              onPress={() => deleteLayer(selectedLayer.id)}
              style={styles.selectionPillBtn}
              hitSlop={6}
            >
              <Feather name="trash-2" size={13} color={THEME.danger} />
            </Pressable>
          </View>
        ) : null}

        {zoomPercent !== 100 ? (
          <Pressable onPress={handleResetViewport} style={styles.zoomBadge}>
            <Feather name="maximize-2" size={12} color={THEME.textPrimary} />
            <Text style={styles.zoomBadgeText}>{zoomPercent}% · Reset</Text>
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

      <ExportModal
        visible={exportVisible}
        canvasConfig={canvasConfig}
        stageRef={stageRef}
        onClose={() => setExportVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: THEME.bg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingBottom: 10,
    backgroundColor: THEME.surface,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  topLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.surfaceSubtle,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  iconBtnDisabled: {
    opacity: 0.35,
  },
  dimBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: THEME.surfaceSubtle,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  dimBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: THEME.textSecondary,
  },
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    height: 36,
    borderRadius: 999,
    backgroundColor: THEME.accent,
  },
  exportBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.accentText,
  },
  stageContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  viewportWrap: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  canvasWrapper: {
    position: 'relative',
  },
  zoomBadge: {
    position: 'absolute',
    top: 12,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: THEME.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  zoomBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: THEME.textPrimary,
  },
  selectionPill: {
    position: 'absolute',
    top: 12,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: 10,
    paddingRight: 6,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: THEME.border,
    maxWidth: 210,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  selectionPillName: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.textPrimary,
    maxWidth: 110,
  },
  selectionPillDivider: {
    width: 1,
    height: 14,
    backgroundColor: THEME.border,
  },
  selectionPillBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
