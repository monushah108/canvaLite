import React, { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { THEME } from '@/constants/theme';
import type { ActiveTransformValues } from '@/components/canvas/SkiaCanvasStage';
import type { Layer } from '@/types/canvas';

const SNAP_DISPLAY_THRESHOLD = 7;
const ROTATION_HANDLE_OFFSET = 34;
const DELETE_HANDLE_OFFSET = 34;

interface GestureOverlayProps {
  layers: Layer[];
  selectedLayerId: string | null;
  canvasWidth: number;
  canvasHeight: number;
  displayWidth: number;
  displayHeight: number;
  displayScale: number;
  activeTransform: ActiveTransformValues;
  onSelectLayer: (id: string | null) => void;
  onDoubleTapText: (id: string) => void;
  onCommitTransform: (
    id: string,
    transform: { x: number; y: number; scale: number; rotation: number }
  ) => void;
  onDeleteSelected: (id: string) => void;
}

interface UnselectedLayerHitboxProps {
  layer: Layer;
  displayScale: number;
  onSelect: (id: string) => void;
}

const UnselectedLayerHitbox: React.FC<UnselectedLayerHitboxProps> = ({
  layer,
  displayScale,
  onSelect,
}) => {
  if (!layer.visible || layer.locked) return null;

  const boxW = layer.width * displayScale;
  const boxH = layer.height * displayScale;
  const left = layer.x * displayScale - boxW / 2;
  const top = layer.y * displayScale - boxH / 2;

  const tapGesture = Gesture.Tap().onEnd((_e, success) => {
    if (success) {
      runOnJS(onSelect)(layer.id);
    }
  });

  return (
    <GestureDetector gesture={tapGesture}>
      <Animated.View
        style={[
          styles.hitbox,
          {
            left,
            top,
            width: boxW,
            height: boxH,
            transform: [
              { rotate: `${layer.rotation}rad` },
              { scale: layer.scale },
            ],
          },
        ]}
      />
    </GestureDetector>
  );
};

interface CornerHandleProps {
  cornerX: -1 | 1;
  cornerY: -1 | 1;
  baseHalfW: number;
  baseHalfH: number;
  displayScale: number;
  activeTransform: ActiveTransformValues;
  onCommit: (x: number, y: number, scale: number, rotation: number) => void;
}

const CornerHandle: React.FC<CornerHandleProps> = ({
  cornerX,
  cornerY,
  baseHalfW,
  baseHalfH,
  displayScale,
  activeTransform,
  onCommit,
}) => {
  const startScale = useSharedValue(1);
  const startVecX = useSharedValue(0);
  const startVecY = useSharedValue(0);

  const panGesture = Gesture.Pan()
    .onStart(() => {
      startScale.value = activeTransform.scale.value;
      const lx = cornerX * baseHalfW * activeTransform.scale.value * displayScale;
      const ly = cornerY * baseHalfH * activeTransform.scale.value * displayScale;
      const rot = activeTransform.rotation.value;
      const cos = Math.cos(rot);
      const sin = Math.sin(rot);
      startVecX.value = lx * cos - ly * sin;
      startVecY.value = lx * sin + ly * cos;
    })
    .onUpdate((e) => {
      const r0 = Math.hypot(startVecX.value, startVecY.value);
      if (r0 < 1) return;
      const nx = startVecX.value + e.translationX;
      const ny = startVecY.value + e.translationY;
      const ux = startVecX.value / r0;
      const uy = startVecY.value / r0;
      const projected = nx * ux + ny * uy;
      const ratio = projected / r0;
      const nextScale = Math.min(8, Math.max(0.15, startScale.value * ratio));
      activeTransform.scale.value = nextScale;
    })
    .onEnd(() => {
      runOnJS(onCommit)(
        activeTransform.x.value,
        activeTransform.y.value,
        activeTransform.scale.value,
        activeTransform.rotation.value
      );
    });

  const handleStyle = useAnimatedStyle(() => {
    const cx = activeTransform.x.value * displayScale;
    const cy = activeTransform.y.value * displayScale;
    const sc = activeTransform.scale.value;
    const rot = activeTransform.rotation.value;
    const lx = cornerX * baseHalfW * sc * displayScale;
    const ly = cornerY * baseHalfH * sc * displayScale;
    const rx = lx * Math.cos(rot) - ly * Math.sin(rot);
    const ry = lx * Math.sin(rot) + ly * Math.cos(rot);

    return {
      transform: [
        { translateX: cx + rx - 14 },
        { translateY: cy + ry - 14 },
      ],
    };
  });

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={[styles.cornerTouchArea, handleStyle]}>
        <View style={styles.cornerKnob} />
      </Animated.View>
    </GestureDetector>
  );
};

interface RotationHandleProps {
  baseHalfH: number;
  displayScale: number;
  activeTransform: ActiveTransformValues;
  onCommit: (x: number, y: number, scale: number, rotation: number) => void;
}

const RotationHandle: React.FC<RotationHandleProps> = ({
  baseHalfH,
  displayScale,
  activeTransform,
  onCommit,
}) => {
  const startRotation = useSharedValue(0);
  const startVecX = useSharedValue(0);
  const startVecY = useSharedValue(0);

  const panGesture = Gesture.Pan()
    .onStart(() => {
      startRotation.value = activeTransform.rotation.value;
      const ly = -(baseHalfH * activeTransform.scale.value * displayScale + ROTATION_HANDLE_OFFSET);
      const rot = activeTransform.rotation.value;
      startVecX.value = -ly * Math.sin(rot);
      startVecY.value = ly * Math.cos(rot);
    })
    .onUpdate((e) => {
      const startAngle = Math.atan2(startVecY.value, startVecX.value);
      const curAngle = Math.atan2(
        startVecY.value + e.translationY,
        startVecX.value + e.translationX
      );
      let nextRot = startRotation.value + (curAngle - startAngle);
      // Gentle magnetic snap near 0, 90, -90, 180 degrees
      const snapStep = Math.PI / 2;
      const nearest = Math.round(nextRot / snapStep) * snapStep;
      if (Math.abs(nextRot - nearest) < 0.045) {
        nextRot = nearest;
      }
      activeTransform.rotation.value = nextRot;
    })
    .onEnd(() => {
      runOnJS(onCommit)(
        activeTransform.x.value,
        activeTransform.y.value,
        activeTransform.scale.value,
        activeTransform.rotation.value
      );
    });

  const handleStyle = useAnimatedStyle(() => {
    const cx = activeTransform.x.value * displayScale;
    const cy = activeTransform.y.value * displayScale;
    const sc = activeTransform.scale.value;
    const rot = activeTransform.rotation.value;
    const ly = -(baseHalfH * sc * displayScale + ROTATION_HANDLE_OFFSET);
    const rx = -ly * Math.sin(rot);
    const ry = ly * Math.cos(rot);

    return {
      transform: [
        { translateX: cx + rx - 15 },
        { translateY: cy + ry - 15 },
      ],
    };
  });

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={[styles.actionBadgeTouch, handleStyle]}>
        <View style={styles.rotateKnob}>
          <Feather name="rotate-cw" size={12} color={THEME.textPrimary} />
        </View>
      </Animated.View>
    </GestureDetector>
  );
};

export const GestureOverlay: React.FC<GestureOverlayProps> = ({
  layers,
  selectedLayerId,
  canvasWidth,
  canvasHeight,
  displayWidth,
  displayHeight,
  displayScale,
  activeTransform,
  onSelectLayer,
  onDoubleTapText,
  onCommitTransform,
  onDeleteSelected,
}) => {
  const selectedLayer = layers.find((l) => l.id === selectedLayerId && l.visible) ?? null;

  const startX = useSharedValue(0);
  const startY = useSharedValue(0);
  const startScale = useSharedValue(1);
  const startRotation = useSharedValue(0);
  const showSnapX = useSharedValue(false);
  const showSnapY = useSharedValue(false);

  useEffect(() => {
    if (selectedLayer) {
      activeTransform.layerId.value = selectedLayer.id;
      activeTransform.x.value = selectedLayer.x;
      activeTransform.y.value = selectedLayer.y;
      activeTransform.scale.value = selectedLayer.scale;
      activeTransform.rotation.value = selectedLayer.rotation;
    } else {
      activeTransform.layerId.value = null;
    }
  }, [
    selectedLayer?.id,
    selectedLayer?.x,
    selectedLayer?.y,
    selectedLayer?.scale,
    selectedLayer?.rotation,
    activeTransform,
  ]);

  const commitFromUI = (x: number, y: number, scale: number, rotation: number) => {
    if (!selectedLayer) return;
    onCommitTransform(selectedLayer.id, { x, y, scale, rotation });
  };

  const bgTap = Gesture.Tap().onEnd((_e, success) => {
    if (success) {
      runOnJS(onSelectLayer)(null);
    }
  });

  const panGesture = Gesture.Pan()
    .minDistance(2)
    .onStart(() => {
      startX.value = activeTransform.x.value;
      startY.value = activeTransform.y.value;
    })
    .onUpdate((e) => {
      const snapThresholdCanvas = SNAP_DISPLAY_THRESHOLD / Math.max(0.05, displayScale);
      let nextX = startX.value + e.translationX / displayScale;
      let nextY = startY.value + e.translationY / displayScale;

      const centerX = canvasWidth / 2;
      const centerY = canvasHeight / 2;

      if (Math.abs(nextX - centerX) < snapThresholdCanvas) {
        nextX = centerX;
        showSnapX.value = true;
      } else {
        showSnapX.value = false;
      }

      if (Math.abs(nextY - centerY) < snapThresholdCanvas) {
        nextY = centerY;
        showSnapY.value = true;
      } else {
        showSnapY.value = false;
      }

      activeTransform.x.value = nextX;
      activeTransform.y.value = nextY;
    })
    .onFinalize(() => {
      showSnapX.value = false;
      showSnapY.value = false;
      runOnJS(commitFromUI)(
        activeTransform.x.value,
        activeTransform.y.value,
        activeTransform.scale.value,
        activeTransform.rotation.value
      );
    });

  const pinchGesture = Gesture.Pinch()
    .onStart(() => {
      startScale.value = activeTransform.scale.value;
    })
    .onUpdate((e) => {
      const nextScale = Math.min(8, Math.max(0.15, startScale.value * e.scale));
      activeTransform.scale.value = nextScale;
    })
    .onFinalize(() => {
      runOnJS(commitFromUI)(
        activeTransform.x.value,
        activeTransform.y.value,
        activeTransform.scale.value,
        activeTransform.rotation.value
      );
    });

  const rotateGesture = Gesture.Rotation()
    .onStart(() => {
      startRotation.value = activeTransform.rotation.value;
    })
    .onUpdate((e) => {
      activeTransform.rotation.value = startRotation.value + e.rotation;
    })
    .onFinalize(() => {
      runOnJS(commitFromUI)(
        activeTransform.x.value,
        activeTransform.y.value,
        activeTransform.scale.value,
        activeTransform.rotation.value
      );
    });

  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd((_e, success) => {
      if (success && selectedLayer && selectedLayer.type === 'text') {
        runOnJS(onDoubleTapText)(selectedLayer.id);
      }
    });

  const selectedBodyGesture = Gesture.Simultaneous(
    doubleTapGesture,
    panGesture,
    pinchGesture,
    rotateGesture
  );

  const selectedBoxStyle = useAnimatedStyle(() => {
    if (!selectedLayer) {
      return { opacity: 0 };
    }
    const w = selectedLayer.width * activeTransform.scale.value * displayScale;
    const h = selectedLayer.height * activeTransform.scale.value * displayScale;
    const cx = activeTransform.x.value * displayScale;
    const cy = activeTransform.y.value * displayScale;

    return {
      opacity: 1,
      width: w,
      height: h,
      transform: [
        { translateX: cx - w / 2 },
        { translateY: cy - h / 2 },
        { rotate: `${activeTransform.rotation.value}rad` },
      ],
    };
  }, [selectedLayer?.id, selectedLayer?.width, selectedLayer?.height, displayScale]);

  const deleteBadgeStyle = useAnimatedStyle(() => {
    if (!selectedLayer) {
      return { opacity: 0 };
    }
    const cx = activeTransform.x.value * displayScale;
    const cy = activeTransform.y.value * displayScale;
    const sc = activeTransform.scale.value;
    const rot = activeTransform.rotation.value;
    const ly = (selectedLayer.height / 2) * sc * displayScale + DELETE_HANDLE_OFFSET;
    const rx = -ly * Math.sin(rot);
    const ry = ly * Math.cos(rot);

    return {
      opacity: 1,
      transform: [
        { translateX: cx + rx - 14 },
        { translateY: cy + ry - 14 },
      ],
    };
  }, [selectedLayer?.id, selectedLayer?.height, displayScale]);

  const snapXStyle = useAnimatedStyle(() => ({
    opacity: showSnapX.value ? 0.85 : 0,
  }));

  const snapYStyle = useAnimatedStyle(() => ({
    opacity: showSnapY.value ? 0.85 : 0,
  }));

  const sortedLayers = [...layers].sort((a, b) => a.zIndex - b.zIndex);

  return (
    <View
      style={[
        styles.overlayRoot,
        { width: displayWidth, height: displayHeight },
      ]}
      pointerEvents="box-none"
    >
      {/* Background deselect target */}
      <GestureDetector gesture={bgTap}>
        <View style={StyleSheet.absoluteFill} />
      </GestureDetector>

      {/* Unselected layers */}
      {sortedLayers.map((layer) =>
        layer.id === selectedLayerId ? null : (
          <UnselectedLayerHitbox
            key={layer.id}
            layer={layer}
            displayScale={displayScale}
            onSelect={onSelectLayer}
          />
        )
      )}

      {/* Center alignment snap guidelines */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.snapLineVertical,
          { left: displayWidth / 2 },
          snapXStyle,
        ]}
      />
      <Animated.View
        pointerEvents="none"
        style={[
          styles.snapLineHorizontal,
          { top: displayHeight / 2 },
          snapYStyle,
        ]}
      />

      {/* Active selected layer bounding box & handles */}
      {selectedLayer ? (
        <>
          <GestureDetector gesture={selectedBodyGesture}>
            <Animated.View style={[styles.selectionBox, selectedBoxStyle]}>
              <View style={styles.rotationStem} pointerEvents="none" />
            </Animated.View>
          </GestureDetector>

          <CornerHandle
            cornerX={-1}
            cornerY={-1}
            baseHalfW={selectedLayer.width / 2}
            baseHalfH={selectedLayer.height / 2}
            displayScale={displayScale}
            activeTransform={activeTransform}
            onCommit={commitFromUI}
          />
          <CornerHandle
            cornerX={1}
            cornerY={-1}
            baseHalfW={selectedLayer.width / 2}
            baseHalfH={selectedLayer.height / 2}
            displayScale={displayScale}
            activeTransform={activeTransform}
            onCommit={commitFromUI}
          />
          <CornerHandle
            cornerX={-1}
            cornerY={1}
            baseHalfW={selectedLayer.width / 2}
            baseHalfH={selectedLayer.height / 2}
            displayScale={displayScale}
            activeTransform={activeTransform}
            onCommit={commitFromUI}
          />
          <CornerHandle
            cornerX={1}
            cornerY={1}
            baseHalfW={selectedLayer.width / 2}
            baseHalfH={selectedLayer.height / 2}
            displayScale={displayScale}
            activeTransform={activeTransform}
            onCommit={commitFromUI}
          />

          <RotationHandle
            baseHalfH={selectedLayer.height / 2}
            displayScale={displayScale}
            activeTransform={activeTransform}
            onCommit={commitFromUI}
          />

          <Animated.View style={[styles.deleteBadgeWrap, deleteBadgeStyle]}>
            <Pressable
              onPress={() => onDeleteSelected(selectedLayer.id)}
              style={styles.deleteBadge}
              hitSlop={8}
            >
              <Feather name="trash-2" size={12} color={THEME.danger} />
            </Pressable>
          </Animated.View>
        </>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  overlayRoot: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  hitbox: {
    position: 'absolute',
  },
  selectionBox: {
    position: 'absolute',
    top: 0,
    left: 0,
    borderWidth: 1.5,
    borderColor: THEME.textPrimary,
  },
  rotationStem: {
    position: 'absolute',
    top: -20,
    left: '50%',
    marginLeft: -0.75,
    width: 1.5,
    height: 20,
    backgroundColor: THEME.textPrimary,
  },
  cornerTouchArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cornerKnob: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: THEME.surface,
    borderWidth: 2,
    borderColor: THEME.textPrimary,
  },
  actionBadgeTouch: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rotateKnob: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: THEME.surface,
    borderWidth: 1.5,
    borderColor: THEME.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  deleteBadgeWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: THEME.border,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  snapLineVertical: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: THEME.guideLine,
  },
  snapLineHorizontal: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: THEME.guideLine,
  },
});
