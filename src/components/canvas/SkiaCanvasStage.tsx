import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import {
  Blur,
  Canvas,
  Circle,
  ColorMatrix,
  Group,
  Image as SkiaImageView,
  Paragraph,
  Path,
  Rect,
  RoundedRect,
  Skia,
  Text as SkiaText,
  TextAlign,
  FontSlant,
  FontWeight,
  drawAsImage,
  useCanvasRef,
  useImage,
} from '@shopify/react-native-skia';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';
import type { SkImage } from '@shopify/react-native-skia';
import { resolveFontFamilies } from '@/constants/theme';
import { buildImageColorMatrix } from '@/utils/colorMatrix';
import type {
  CanvasConfig,
  ExportMultiplier,
  ImageLayer,
  Layer,
  ShapeLayer,
  TextLayer,
} from '@/types/canvas';

export interface ActiveTransformValues {
  layerId: SharedValue<string | null>;
  x: SharedValue<number>;
  y: SharedValue<number>;
  scale: SharedValue<number>;
  rotation: SharedValue<number>;
}

export interface SkiaCanvasStageHandle {
  makeImageSnapshot: () => SkImage | null;
  exportAtResolution: (multiplier: ExportMultiplier) => Promise<SkImage | null>;
}

interface SkiaCanvasStageProps {
  canvasConfig: CanvasConfig;
  layers: Layer[];
  displayWidth: number;
  displayHeight: number;
  displayScale: number;
  activeTransform: ActiveTransformValues;
}

function buildTrianglePath(width: number, height: number) {
  const hw = width / 2;
  const hh = height / 2;
  return Skia.Path.Polygon(
    [
      Skia.Point(0, -hh),
      Skia.Point(hw, hh),
      Skia.Point(-hw, hh),
    ],
    true
  );
}

function buildStarPath(width: number, height: number) {
  const outerRx = width / 2;
  const outerRy = height / 2;
  const innerRx = outerRx * 0.42;
  const innerRy = outerRy * 0.42;
  const points = [];
  const totalPoints = 10;

  for (let i = 0; i < totalPoints; i++) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const rx = i % 2 === 0 ? outerRx : innerRx;
    const ry = i % 2 === 0 ? outerRy : innerRy;
    points.push(Skia.Point(Math.cos(angle) * rx, Math.sin(angle) * ry));
  }

  return Skia.Path.Polygon(points, true);
}

interface LiveLayerTransformProps {
  layer: Layer;
  activeTransform: ActiveTransformValues;
  children: React.ReactNode;
}

const LiveLayerGroup: React.FC<LiveLayerTransformProps> = ({
  layer,
  activeTransform,
  children,
}) => {
  const transform = useDerivedValue(() => {
    const isActive = activeTransform.layerId.value === layer.id;
    const tx = isActive ? activeTransform.x.value : layer.x;
    const ty = isActive ? activeTransform.y.value : layer.y;
    const sc = isActive ? activeTransform.scale.value : layer.scale;
    const rot = isActive ? activeTransform.rotation.value : layer.rotation;

    return [
      { translateX: tx },
      { translateY: ty },
      { rotate: rot },
      { scale: sc },
    ];
  }, [layer.id, layer.x, layer.y, layer.scale, layer.rotation]);

  return (
    <Group transform={transform} opacity={layer.opacity}>
      {children}
    </Group>
  );
};

interface ImageNodeProps {
  layer: ImageLayer;
  preloadedImage?: SkImage | null;
  onImageLoaded?: (uri: string, image: SkImage) => void;
}

const ImageNode: React.FC<ImageNodeProps> = ({
  layer,
  preloadedImage,
  onImageLoaded,
}) => {
  const hookImage = useImage(preloadedImage ? null : layer.uri);
  const skImage = preloadedImage ?? hookImage;

  useEffect(() => {
    if (hookImage && onImageLoaded) {
      onImageLoaded(layer.uri, hookImage);
    }
  }, [hookImage, layer.uri, onImageLoaded]);

  const colorMatrix = useMemo(
    () => buildImageColorMatrix(layer.filter, layer.adjustments),
    [layer.filter, layer.adjustments]
  );

  if (!skImage) return null;

  return (
    <SkiaImageView
      image={skImage}
      x={-layer.width / 2}
      y={-layer.height / 2}
      width={layer.width}
      height={layer.height}
      fit="cover"
    >
      <ColorMatrix matrix={colorMatrix} />
      {layer.adjustments.blur > 0 ? (
        <Blur blur={layer.adjustments.blur} mode="clamp" />
      ) : null}
    </SkiaImageView>
  );
};

interface TextNodeProps {
  layer: TextLayer;
}

const TextNode: React.FC<TextNodeProps> = ({ layer }) => {
  const isWeb = Platform.OS === 'web';

  const webFont = useMemo(() => {
    if (!isWeb) return null;
    return Skia.Font(undefined, layer.fontSize);
  }, [isWeb, layer.fontSize]);

  const paragraph = useMemo(() => {
    if (isWeb) return null;
    const alignMap: Record<TextLayer['textAlign'], TextAlign> = {
      left: TextAlign.Left,
      center: TextAlign.Center,
      right: TextAlign.Right,
    };

    const builder = Skia.ParagraphBuilder.Make({
      textAlign: alignMap[layer.textAlign],
    });

    builder.pushStyle({
      color: Skia.Color(layer.color),
      fontFamilies: resolveFontFamilies(layer.fontFamily),
      fontSize: layer.fontSize,
      fontStyle: {
        weight: layer.bold ? FontWeight.Bold : FontWeight.Normal,
        slant: layer.italic ? FontSlant.Italic : FontSlant.Upright,
      },
    });

    builder.addText(layer.text.length > 0 ? layer.text : ' ');
    builder.pop();

    const built = builder.build();
    built.layout(layer.width);
    return built;
  }, [
    isWeb,
    layer.text,
    layer.textAlign,
    layer.color,
    layer.fontFamily,
    layer.fontSize,
    layer.bold,
    layer.italic,
    layer.width,
  ]);

  if (isWeb && webFont) {
    const lines = (layer.text.length > 0 ? layer.text : ' ').split('\n');
    const lineHeight = layer.fontSize * 1.25;
    const totalHeight = lines.length * lineHeight;
    return (
      <>
        {lines.map((line, index) => {
          const textWidth = webFont.measureText(line).width;
          let xPos = -textWidth / 2;
          if (layer.textAlign === 'left') {
            xPos = -layer.width / 2;
          } else if (layer.textAlign === 'right') {
            xPos = layer.width / 2 - textWidth;
          }
          const yPos = -totalHeight / 2 + (index + 0.82) * lineHeight;
          return (
            <SkiaText
              key={`${index}-${line}`}
              x={xPos}
              y={yPos}
              text={line}
              font={webFont}
              color={layer.color}
            />
          );
        })}
      </>
    );
  }

  if (!paragraph) return null;
  const paraHeight = paragraph.getHeight();

  return (
    <Paragraph
      paragraph={paragraph}
      x={-layer.width / 2}
      y={-paraHeight / 2}
      width={layer.width}
    />
  );
};

interface ShapeNodeProps {
  layer: ShapeLayer;
}

const ShapeNode: React.FC<ShapeNodeProps> = ({ layer }) => {
  const { width, height, shapeType, fillColor, strokeColor, strokeWidth, cornerRadius } = layer;
  const x = -width / 2;
  const y = -height / 2;

  const trianglePath = useMemo(
    () => (shapeType === 'triangle' ? buildTrianglePath(width, height) : null),
    [shapeType, width, height]
  );

  const starPath = useMemo(
    () => (shapeType === 'star' ? buildStarPath(width, height) : null),
    [shapeType, width, height]
  );

  const renderFillAndStroke = (style: 'fill' | 'stroke', color: string, sw?: number) => {
    if (shapeType === 'rectangle') {
      return (
        <Rect
          x={x}
          y={y}
          width={width}
          height={height}
          color={color}
          style={style}
          strokeWidth={sw}
        />
      );
    }
    if (shapeType === 'roundedRect') {
      return (
        <RoundedRect
          x={x}
          y={y}
          width={width}
          height={height}
          r={cornerRadius}
          color={color}
          style={style}
          strokeWidth={sw}
        />
      );
    }
    if (shapeType === 'pill') {
      return (
        <RoundedRect
          x={x}
          y={y}
          width={width}
          height={height}
          r={Math.min(width, height) / 2}
          color={color}
          style={style}
          strokeWidth={sw}
        />
      );
    }
    if (shapeType === 'circle') {
      return (
        <Circle
          cx={0}
          cy={0}
          r={Math.min(width, height) / 2}
          color={color}
          style={style}
          strokeWidth={sw}
        />
      );
    }
    if (shapeType === 'triangle' && trianglePath) {
      return (
        <Path
          path={trianglePath}
          color={color}
          style={style}
          strokeWidth={sw}
        />
      );
    }
    if (shapeType === 'star' && starPath) {
      return (
        <Path
          path={starPath}
          color={color}
          style={style}
          strokeWidth={sw}
        />
      );
    }
    return null;
  };

  return (
    <>
      {renderFillAndStroke('fill', fillColor)}
      {strokeWidth > 0 ? renderFillAndStroke('stroke', strokeColor, strokeWidth) : null}
    </>
  );
};

interface StaticExportSceneProps {
  canvasConfig: CanvasConfig;
  layers: Layer[];
  scale: number;
  imageCache: Record<string, SkImage>;
}

const StaticExportScene: React.FC<StaticExportSceneProps> = ({
  canvasConfig,
  layers,
  scale,
  imageCache,
}) => {
  const sortedVisible = [...layers]
    .filter((l) => l.visible)
    .sort((a, b) => a.zIndex - b.zIndex);

  return (
    <Group transform={[{ scale }]}>
      <Rect
        x={0}
        y={0}
        width={canvasConfig.width}
        height={canvasConfig.height}
        color={canvasConfig.backgroundColor}
      />
      {sortedVisible.map((layer) => (
        <Group
          key={layer.id}
          transform={[
            { translateX: layer.x },
            { translateY: layer.y },
            { rotate: layer.rotation },
            { scale: layer.scale },
          ]}
          opacity={layer.opacity}
        >
          {layer.type === 'image' ? (
            <ImageNode layer={layer} preloadedImage={imageCache[layer.uri] ?? null} />
          ) : null}
          {layer.type === 'text' ? <TextNode layer={layer} /> : null}
          {layer.type === 'shape' ? <ShapeNode layer={layer} /> : null}
        </Group>
      ))}
    </Group>
  );
};

export const SkiaCanvasStage = forwardRef<SkiaCanvasStageHandle, SkiaCanvasStageProps>(
  ({ canvasConfig, layers, displayWidth, displayHeight, displayScale, activeTransform }, ref) => {
    const canvasRef = useCanvasRef();
    const imageCacheRef = useRef<Record<string, SkImage>>({});

    const handleImageLoaded = useMemo(
      () => (uri: string, image: SkImage) => {
        imageCacheRef.current[uri] = image;
      },
      []
    );

    const sortedVisibleLayers = useMemo(
      () => [...layers].filter((l) => l.visible).sort((a, b) => a.zIndex - b.zIndex),
      [layers]
    );

    useImperativeHandle(
      ref,
      () => ({
        makeImageSnapshot: () => {
          return canvasRef.current?.makeImageSnapshot() ?? null;
        },
        exportAtResolution: async (multiplier: ExportMultiplier) => {
          const targetWidth = Math.round(canvasConfig.width * multiplier);
          const targetHeight = Math.round(canvasConfig.height * multiplier);

          const offscreen = await drawAsImage(
            <StaticExportScene
              canvasConfig={canvasConfig}
              layers={layers}
              scale={multiplier}
              imageCache={imageCacheRef.current}
            />,
            { width: targetWidth, height: targetHeight }
          );

          if (offscreen) {
            return offscreen;
          }

          return (await canvasRef.current?.makeImageSnapshotAsync()) ?? null;
        },
      }),
      [canvasConfig, layers, canvasRef]
    );

    return (
      <View
        style={[
          styles.canvasShadow,
          {
            width: displayWidth,
            height: displayHeight,
            backgroundColor: canvasConfig.backgroundColor,
          },
        ]}
      >
        <Canvas
          ref={canvasRef}
          style={{ width: displayWidth, height: displayHeight }}
          opaque
        >
          <Group transform={[{ scale: displayScale }]}>
            <Rect
              x={0}
              y={0}
              width={canvasConfig.width}
              height={canvasConfig.height}
              color={canvasConfig.backgroundColor}
            />
            {sortedVisibleLayers.map((layer) => (
              <LiveLayerGroup
                key={layer.id}
                layer={layer}
                activeTransform={activeTransform}
              >
                {layer.type === 'image' ? (
                  <ImageNode
                    layer={layer}
                    onImageLoaded={handleImageLoaded}
                  />
                ) : null}
                {layer.type === 'text' ? <TextNode layer={layer} /> : null}
                {layer.type === 'shape' ? <ShapeNode layer={layer} /> : null}
              </LiveLayerGroup>
            ))}
          </Group>
        </Canvas>
      </View>
    );
  }
);

SkiaCanvasStage.displayName = 'SkiaCanvasStage';

const styles = StyleSheet.create({
  canvasShadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 6,
    overflow: 'hidden',
  },
});
