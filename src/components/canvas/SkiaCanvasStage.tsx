import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { Platform, View } from 'react-native';
import {
  Blur,
  Canvas,
  Circle,
  ColorMatrix,
  Group,
  Image as SkiaImageView,
  LinearGradient,
  Paragraph,
  Path,
  Rect,
  RoundedRect,
  Skia,
  Text as SkiaText,
  TextAlign,
  TextDecoration,
  FontSlant,
  FontWeight,
  drawAsImage,
  useCanvasRef,
  useImage,
  vec,
} from '@shopify/react-native-skia';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';
import type { SkImage } from '@shopify/react-native-skia';
import { resolveFontFamilies } from '@/constants/theme';
import { buildImageColorMatrix } from '@/utils/colorMatrix';
import type {
  BackgroundPattern,
  CanvasConfig,
  ExportMultiplier,
  ImageFrameShape,
  ImageLayer,
  Layer,
  ShapeLayer,
  StickerId,
  StickerLayer,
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

const VECTOR_STICKER_SVG: Partial<Record<StickerId, string>> = {
  'icon-sparkle':
    'M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z',
  'icon-heart':
    'M12 21.35 L10.55 20.03 C5.4 15.36 2 12.28 2 8.5 C2 5.42 4.42 3 7.5 3 C9.24 3 10.91 3.81 12 5.09 C13.09 3.81 14.76 3 16.5 3 C19.58 3 22 5.42 22 8.5 C22 12.28 18.6 15.36 13.45 20.04 L12 21.35 Z',
  'icon-verified':
    'M12 2 L14.9 4.1 L18.5 4.2 L19.7 7.6 L22.5 9.8 L21.4 13.2 L22.5 16.6 L19.7 18.8 L18.5 22.2 L14.9 22.3 L12 24 L9.1 22.3 L5.5 22.2 L4.3 18.8 L1.5 16.6 L2.6 13.2 L1.5 9.8 L4.3 7.6 L5.5 4.2 L9.1 4.1 Z',
  'icon-pin':
    'M12 2 C8.13 2 5 5.13 5 9 C5 14.25 12 22 12 22 C12 22 19 14.25 19 9 C19 5.13 15.87 2 12 2 Z',
  'icon-arrow':
    'M4 11 H16.17 L10.58 5.41 L12 4 L20 12 L12 20 L10.59 18.59 L16.17 13 H4 V11 Z',
  'icon-starburst':
    'M12 1 L14.5 6.5 L20.5 4.5 L18.5 10.5 L23.5 13 L18.5 15.5 L20.5 21.5 L14.5 19.5 L12 24 L9.5 19.5 L3.5 21.5 L5.5 15.5 L0.5 13 L5.5 10.5 L3.5 4.5 L9.5 6.5 Z',
  'icon-fire':
    'M13.5 0.67 C13.5 0.67 14.24 3.32 14.24 5.47 C14.24 7.53 12.89 9.2 10.83 9.2 C8.76 9.2 7.2 7.53 7.2 5.47 L7.23 5.11 C5.21 7.51 4 10.62 4 14 C4 18.42 7.58 22 12 22 C16.42 22 20 18.42 20 14 C20 8.6 17.41 3.8 13.5 0.67 Z',
  'icon-crown':
    'M3 18 L1 7 L7 12 L12 4 L17 12 L23 7 L21 18 H3 Z M3 20 H21 V22 H3 V20 Z',
  'icon-camera':
    'M9 3 L7.17 5 H4 C2.9 5 2 5.9 2 7 V19 C2 20.1 2.9 21 4 21 H20 C21.1 21 22 20.1 22 19 V7 C22 5.9 21.1 5 20 5 H16.83 L15 3 H9 Z M12 18 C9.24 18 7 15.76 7 13 C7 10.24 9.24 8 12 8 C14.76 8 17 10.24 17 13 C17 15.76 14.76 18 12 18 Z',
  'icon-lightning': 'M13 2 L4 14 H11 L10 22 L20 10 H13 Z',
  'icon-sun':
    'M12 1 L14.1 5.6 L18.9 3.6 L17.8 8.6 L22.9 9.7 L19.5 13.5 L22.9 17.3 L17.8 18.4 L18.9 23.4 L14.1 21.4 L12 24 L9.9 21.4 L5.1 23.4 L6.2 18.4 L1.1 17.3 L4.5 13.5 L1.1 9.7 L6.2 8.6 L5.1 3.6 L9.9 5.6 Z',
  'icon-moon': 'M20 14.5 A8.5 8.5 0 1 1 9.5 4 A7 7 0 0 0 20 14.5 Z',
  'icon-award':
    'M7 4 H17 V10 C17 13 14.8 15 12 15 C9.2 15 7 13 7 10 Z M4 5 H7 V9 C4.5 9 4 7 4 5 Z M17 5 H20 C20 7 19.5 9 17 9 Z M11 15 H13 V19 H16 V21 H8 V19 H11 Z',
  'icon-music':
    'M9 3 V16.5 C8.3 16.2 7.5 16 6.5 16 C4.5 16 3 17.3 3 19 C3 20.7 4.5 22 6.5 22 C8.5 22 10 20.7 10 19 V8 L19 6.5 V14.5 C18.3 14.2 17.5 14 16.5 14 C14.5 14 13 15.3 13 17 C13 18.7 14.5 20 16.5 20 C18.5 20 20 18.7 20 17 V2 L9 3 Z',
  'icon-bookmark': 'M6 3 H18 C19.1 3 20 3.9 20 5 V21 L12 17 L4 21 V5 C4 3.9 4.9 3 6 3 Z',
  'icon-chat':
    'M4 4 H20 C21.1 4 22 4.9 22 6 V16 C22 17.1 21.1 18 20 18 H8 L3 22 V6 C3 4.9 3.9 4 4 4 Z',
  'icon-globe':
    'M12 2 A10 10 0 1 0 12 22 A10 10 0 1 0 12 2 Z',
};

function buildRegularPolygonPath(sides: number, width: number, height: number) {
  const rx = width / 2;
  const ry = height / 2;
  const points = [];
  for (let i = 0; i < sides; i++) {
    const angle = ((Math.PI * 2) / sides) * i - Math.PI / 2;
    points.push(Skia.Point(Math.cos(angle) * rx, Math.sin(angle) * ry));
  }
  return Skia.Path.Polygon(points, true);
}

function buildHeartShapePath(width: number, height: number) {
  const hw = width / 2;
  const hh = height / 2;
  const builder = Skia.PathBuilder.Make();
  builder.moveTo(0, hh * 0.92);
  builder.cubicTo(-hw * 1.15, hh * 0.25, -hw * 1.02, -hh * 0.85, -hw * 0.45, -hh * 0.85);
  builder.cubicTo(-hw * 0.14, -hh * 0.85, 0, -hh * 0.52, 0, -hh * 0.36);
  builder.cubicTo(0, -hh * 0.52, hw * 0.14, -hh * 0.85, hw * 0.45, -hh * 0.85);
  builder.cubicTo(hw * 1.02, -hh * 0.85, hw * 1.15, hh * 0.25, 0, hh * 0.92);
  builder.close();
  return builder.detach();
}

function buildArrowRightPath(width: number, height: number) {
  const hw = width / 2;
  const hh = height / 2;
  return Skia.Path.Polygon(
    [
      Skia.Point(-hw, -hh * 0.38),
      Skia.Point(hw * 0.18, -hh * 0.38),
      Skia.Point(hw * 0.18, -hh * 0.92),
      Skia.Point(hw, 0),
      Skia.Point(hw * 0.18, hh * 0.92),
      Skia.Point(hw * 0.18, hh * 0.38),
      Skia.Point(-hw, hh * 0.38),
    ],
    true
  );
}

function buildSpeechBubblePath(width: number, height: number) {
  const hw = width / 2;
  const hh = height / 2;
  const boxBottom = hh * 0.58;
  const r = Math.min(hw * 0.3, (boxBottom + hh) * 0.35);
  const builder = Skia.PathBuilder.Make();
  builder.moveTo(-hw + r, -hh);
  builder.lineTo(hw - r, -hh);
  builder.quadTo(hw, -hh, hw, -hh + r);
  builder.lineTo(hw, boxBottom - r);
  builder.quadTo(hw, boxBottom, hw - r, boxBottom);
  builder.lineTo(-hw * 0.16, boxBottom);
  builder.lineTo(-hw * 0.54, hh);
  builder.lineTo(-hw * 0.44, boxBottom);
  builder.lineTo(-hw + r, boxBottom);
  builder.quadTo(-hw, boxBottom, -hw, boxBottom - r);
  builder.lineTo(-hw, -hh + r);
  builder.quadTo(-hw, -hh, -hw + r, -hh);
  builder.close();
  return builder.detach();
}

function buildArchPath(width: number, height: number) {
  const hw = width / 2;
  const hh = height / 2;
  const archBaseY = -hh + hw;
  const builder = Skia.PathBuilder.Make();
  builder.moveTo(-hw, hh);
  builder.lineTo(-hw, Math.min(hh, archBaseY));
  builder.cubicTo(-hw, -hh * 0.48, -hw * 0.55, -hh, 0, -hh);
  builder.cubicTo(hw * 0.55, -hh, hw, -hh * 0.48, hw, Math.min(hh, archBaseY));
  builder.lineTo(hw, hh);
  builder.close();
  return builder.detach();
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

function isDarkHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.55;
}

function buildPatternPath(
  pattern: Exclude<BackgroundPattern, 'none'>,
  width: number,
  height: number
) {
  const builder = Skia.PathBuilder.Make();
  const minSide = Math.min(width, height);
  const step = Math.max(48, Math.round(minSide / 14));

  if (pattern === 'grid') {
    for (let x = step; x < width; x += step) {
      builder.moveTo(x, 0);
      builder.lineTo(x, height);
    }
    for (let y = step; y < height; y += step) {
      builder.moveTo(0, y);
      builder.lineTo(width, y);
    }
    return builder.detach();
  }

  if (pattern === 'stripes') {
    const stripeStep = Math.max(64, Math.round(minSide / 10));
    for (let offset = -height; offset < width + height; offset += stripeStep) {
      builder.moveTo(offset, 0);
      builder.lineTo(offset + height * 0.65, height);
    }
    return builder.detach();
  }

  if (pattern === 'rings') {
    const cx = width * 0.5;
    const cy = height * 0.45;
    const ringStep = Math.max(96, Math.round(minSide / 6));
    const maxRadius = Math.hypot(width, height) * 0.65;
    for (let r = ringStep; r < maxRadius; r += ringStep) {
      builder.addCircle(cx, cy, r);
    }
    return builder.detach();
  }

  const radius = Math.max(2, Math.round(step * 0.045));
  for (let x = step / 2; x < width; x += step) {
    for (let y = step / 2; y < height; y += step) {
      builder.addCircle(x, y, radius);
    }
  }
  return builder.detach();
}

interface BackgroundLayerProps {
  canvasConfig: CanvasConfig;
  preloadedImage?: SkImage | null;
  onImageLoaded?: (uri: string, image: SkImage) => void;
}

const CanvasBackground: React.FC<BackgroundLayerProps> = ({
  canvasConfig,
  preloadedImage,
  onImageLoaded,
}) => {
  const {
    width,
    height,
    backgroundColor,
    backgroundGradient,
    backgroundPattern = 'none',
    backgroundImageUri,
    backgroundImageOverlay,
  } = canvasConfig;

  const hookBgImage = useImage(preloadedImage ? null : backgroundImageUri ?? null);
  const bgImage = preloadedImage ?? hookBgImage;

  useEffect(() => {
    if (backgroundImageUri && bgImage && onImageLoaded) {
      onImageLoaded(backgroundImageUri, bgImage);
    }
  }, [backgroundImageUri, bgImage, onImageLoaded]);

  const patternPath = useMemo(() => {
    if (backgroundPattern === 'none') return null;
    return buildPatternPath(backgroundPattern, width, height);
  }, [backgroundPattern, width, height]);

  const baseColor = backgroundGradient ? backgroundGradient.colors[0] : backgroundColor;
  const isDarkSurface = Boolean(backgroundImageUri) || isDarkHex(baseColor);
  const patternColor = isDarkSurface
    ? 'rgba(255, 255, 255, 0.12)'
    : 'rgba(17, 24, 39, 0.08)';
  const isStrokePattern =
    backgroundPattern === 'grid' ||
    backgroundPattern === 'stripes' ||
    backgroundPattern === 'rings';

  return (
    <>
      <Rect x={0} y={0} width={width} height={height} color={backgroundColor}>
        {backgroundGradient ? (
          <LinearGradient
            start={vec(0, 0)}
            end={
              backgroundGradient.direction === 'diagonal'
                ? vec(width, height)
                : vec(0, height)
            }
            colors={backgroundGradient.colors}
          />
        ) : null}
      </Rect>
      {backgroundGradient?.glowColor && !backgroundImageUri ? (
        <Group opacity={0.55}>
          <Circle
            cx={width * 0.78}
            cy={height * 0.22}
            r={Math.min(width, height) * 0.36}
            color={backgroundGradient.glowColor}
          >
            <Blur blur={120} mode="clamp" />
          </Circle>
          <Circle
            cx={width * 0.2}
            cy={height * 0.8}
            r={Math.min(width, height) * 0.3}
            color={backgroundGradient.glowColor}
          >
            <Blur blur={120} mode="clamp" />
          </Circle>
        </Group>
      ) : null}
      {bgImage ? (
        <SkiaImageView
          image={bgImage}
          x={0}
          y={0}
          width={width}
          height={height}
          fit="cover"
        />
      ) : null}
      {backgroundImageUri && backgroundImageOverlay ? (
        <Rect x={0} y={0} width={width} height={height} color={backgroundImageOverlay} />
      ) : null}
      {patternPath ? (
        <Path
          path={patternPath}
          color={patternColor}
          style={isStrokePattern ? 'stroke' : 'fill'}
          strokeWidth={isStrokePattern ? (backgroundPattern === 'stripes' ? 3 : 2) : 0}
        />
      ) : null}
    </>
  );
};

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

function buildImageFramePath(
  shape: ImageFrameShape,
  w: number,
  h: number
) {
  const x = -w / 2;
  const y = -h / 2;

  if (shape === 'rounded') {
    const r = Math.min(w, h) * 0.14;
    const builder = Skia.PathBuilder.Make();
    builder.addRRect(Skia.RRectXY(Skia.XYWHRect(x, y, w, h), r, r));
    return builder.detach();
  }

  if (shape === 'pill') {
    const r = Math.min(w, h) / 2;
    const builder = Skia.PathBuilder.Make();
    builder.addRRect(Skia.RRectXY(Skia.XYWHRect(x, y, w, h), r, r));
    return builder.detach();
  }

  if (shape === 'circle') {
    const d = Math.min(w, h);
    const builder = Skia.PathBuilder.Make();
    builder.addOval(Skia.XYWHRect(-d / 2, -d / 2, d, d));
    return builder.detach();
  }

  if (shape === 'arch') {
    return buildArchPath(w, h);
  }

  if (shape === 'diamond') {
    return buildRegularPolygonPath(4, w, h);
  }

  if (shape === 'hexagon') {
    return buildRegularPolygonPath(6, w, h);
  }

  if (shape === 'star') {
    return buildStarPath(w, h);
  }

  const builder = Skia.PathBuilder.Make();
  builder.addRect(Skia.XYWHRect(x, y, w, h));
  return builder.detach();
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

  const frameShape = layer.frameShape ?? 'none';
  const borderWidth = layer.borderWidth ?? 0;
  const borderColor = layer.borderColor ?? '#FFFFFF';

  const framePath = useMemo(() => {
    if (frameShape === 'none' && borderWidth <= 0) return null;
    return buildImageFramePath(frameShape, layer.width, layer.height);
  }, [frameShape, borderWidth, layer.width, layer.height]);

  if (!skImage) return null;

  const imgView = (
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

  if (!framePath) {
    return imgView;
  }

  return (
    <>
      <Group clip={frameShape !== 'none' ? framePath : undefined}>
        {imgView}
      </Group>
      {borderWidth > 0 ? (
        <Path
          path={framePath}
          color={borderColor}
          style="stroke"
          strokeWidth={borderWidth}
        />
      ) : null}
    </>
  );
};

interface TextNodeProps {
  layer: TextLayer;
}

const TextNode: React.FC<TextNodeProps> = ({ layer }) => {
  const isWeb = Platform.OS === 'web';
  const displayText = layer.uppercase ? layer.text.toUpperCase() : layer.text;
  const spacing = layer.letterSpacing ?? 0;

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
      letterSpacing: spacing,
      decoration: layer.underline ? TextDecoration.Underline : TextDecoration.NoDecoration,
      decorationColor: Skia.Color(layer.color),
      shadows: layer.textShadow
        ? [{ color: Skia.Color('rgba(17, 24, 39, 0.45)'), offset: { x: 0, y: 4 }, blurRadius: 8 }]
        : undefined,
      fontStyle: {
        weight: layer.bold ? FontWeight.Bold : FontWeight.Normal,
        slant: layer.italic ? FontSlant.Italic : FontSlant.Upright,
      },
    });

    builder.addText(displayText.length > 0 ? displayText : ' ');
    builder.pop();

    const built = builder.build();
    built.layout(layer.width);
    return built;
  }, [
    isWeb,
    displayText,
    layer.textAlign,
    layer.color,
    layer.fontFamily,
    layer.fontSize,
    layer.bold,
    layer.italic,
    layer.underline,
    layer.textShadow,
    spacing,
    layer.width,
  ]);

  if (isWeb && webFont) {
    const lines = (displayText.length > 0 ? displayText : ' ').split('\n');
    const lineHeight = layer.fontSize * 1.25;
    const totalHeight = lines.length * lineHeight;
    const highlightHeight = totalHeight + 18;
    return (
      <>
        {layer.backgroundHighlight ? (
          <RoundedRect
            x={-layer.width / 2 - 12}
            y={-highlightHeight / 2}
            width={layer.width + 24}
            height={highlightHeight}
            r={14}
            color={layer.backgroundHighlight}
          />
        ) : null}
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
            <React.Fragment key={`${index}-${line}`}>
              {layer.textShadow ? (
                <SkiaText
                  x={xPos + 2}
                  y={yPos + 4}
                  text={line}
                  font={webFont}
                  color="rgba(17, 24, 39, 0.4)"
                />
              ) : null}
              <SkiaText
                x={xPos}
                y={yPos}
                text={line}
                font={webFont}
                color={layer.color}
              />
              {layer.underline ? (
                <Rect
                  x={xPos}
                  y={yPos + Math.max(2, layer.fontSize * 0.12)}
                  width={Math.max(12, textWidth)}
                  height={Math.max(2, layer.fontSize * 0.07)}
                  color={layer.color}
                />
              ) : null}
            </React.Fragment>
          );
        })}
      </>
    );
  }

  if (!paragraph) return null;
  const paraHeight = paragraph.getHeight();

  return (
    <>
      {layer.backgroundHighlight ? (
        <RoundedRect
          x={-layer.width / 2 - 16}
          y={-paraHeight / 2 - 12}
          width={layer.width + 32}
          height={paraHeight + 24}
          r={16}
          color={layer.backgroundHighlight}
        />
      ) : null}
      <Paragraph
        paragraph={paragraph}
        x={-layer.width / 2}
        y={-paraHeight / 2}
        width={layer.width}
      />
    </>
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

  const customShapePath = useMemo(() => {
    if (shapeType === 'diamond') return buildRegularPolygonPath(4, width, height);
    if (shapeType === 'pentagon') return buildRegularPolygonPath(5, width, height);
    if (shapeType === 'hexagon') return buildRegularPolygonPath(6, width, height);
    if (shapeType === 'octagon') return buildRegularPolygonPath(8, width, height);
    if (shapeType === 'heart') return buildHeartShapePath(width, height);
    if (shapeType === 'arrowRight') return buildArrowRightPath(width, height);
    if (shapeType === 'speechBubble') return buildSpeechBubblePath(width, height);
    if (shapeType === 'arch') return buildArchPath(width, height);
    return null;
  }, [shapeType, width, height]);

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
    if (shapeType === 'circle' || shapeType === 'ring') {
      return (
        <Circle
          cx={0}
          cy={0}
          r={Math.max(4, Math.min(width, height) / 2 - (style === 'stroke' ? (sw ?? 0) / 2 : 0))}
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
    if (customShapePath) {
      return (
        <Path
          path={customShapePath}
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
      {fillColor !== 'transparent' ? renderFillAndStroke('fill', fillColor) : null}
      {strokeWidth > 0 ? renderFillAndStroke('stroke', strokeColor, strokeWidth) : null}
    </>
  );
};

interface StickerNodeProps {
  layer: StickerLayer;
}

const StickerNode: React.FC<StickerNodeProps> = ({ layer }) => {
  const isWeb = Platform.OS === 'web';
  const svgStr = VECTOR_STICKER_SVG[layer.stickerId];

  const vectorPath = useMemo(() => {
    if (!svgStr) return null;
    return Skia.Path.MakeFromSVGString(svgStr);
  }, [svgStr]);

  const checkPath = useMemo(() => {
    if (layer.stickerId !== 'icon-verified') return null;
    return Skia.Path.MakeFromSVGString('M9.5 16.2 L5.8 12.5 L7.2 11.1 L9.5 13.4 L16.8 6.1 L18.2 7.5 Z');
  }, [layer.stickerId]);

  const badgeFontSize = Math.max(18, Math.round(layer.height * 0.36));

  const webFont = useMemo(() => {
    if (!isWeb || svgStr) return null;
    return Skia.Font(undefined, badgeFontSize);
  }, [isWeb, svgStr, badgeFontSize]);

  const badgeTextColor =
    layer.variant === 'filled'
      ? isDarkHex(layer.color)
        ? '#FFFFFF'
        : '#111827'
      : layer.color;

  const badgeParagraph = useMemo(() => {
    if (isWeb || svgStr) return null;
    const builder = Skia.ParagraphBuilder.Make({
      textAlign: TextAlign.Center,
    });
    builder.pushStyle({
      color: Skia.Color(badgeTextColor),
      fontFamilies: resolveFontFamilies('System'),
      fontSize: badgeFontSize,
      letterSpacing: 1.5,
      fontStyle: {
        weight: FontWeight.Bold,
        slant: FontSlant.Upright,
      },
    });
    builder.addText(layer.label);
    builder.pop();
    const built = builder.build();
    built.layout(layer.width);
    return built;
  }, [isWeb, svgStr, badgeTextColor, badgeFontSize, layer.label, layer.width]);

  if (vectorPath) {
    const iconScale = Math.min(layer.width, layer.height) / 24;
    const innerColor = isDarkHex(layer.color) ? '#FFFFFF' : '#111827';
    return (
      <Group
        transform={[
          { translateX: -layer.width / 2 },
          { translateY: -layer.height / 2 },
          { scale: iconScale },
        ]}
      >
        {layer.variant === 'soft' ? (
          <Path path={vectorPath} color={layer.color} opacity={0.22} style="fill" />
        ) : null}
        <Path
          path={vectorPath}
          color={layer.color}
          style={layer.variant === 'outline' ? 'stroke' : 'fill'}
          strokeWidth={layer.variant === 'outline' ? 1.8 : 0}
        />
        {layer.stickerId === 'icon-pin' ? (
          <Circle
            cx={12}
            cy={9.2}
            r={2.5}
            color={layer.variant === 'outline' ? layer.color : innerColor}
          />
        ) : null}
        {layer.stickerId === 'icon-verified' && checkPath ? (
          <Path
            path={checkPath}
            color={layer.variant === 'outline' ? layer.color : innerColor}
            style="fill"
          />
        ) : null}
        {layer.stickerId === 'icon-globe' ? (
          <>
            <Circle
              cx={12}
              cy={12}
              r={9.5}
              color={layer.variant === 'outline' ? layer.color : innerColor}
              style="stroke"
              strokeWidth={1.3}
            />
            <Path
              path="M2.8 12 H21.2 M12 2.5 C15 6 15 18 12 21.5 M12 2.5 C9 6 9 18 12 21.5"
              color={layer.variant === 'outline' ? layer.color : innerColor}
              style="stroke"
              strokeWidth={1.2}
            />
          </>
        ) : null}
      </Group>
    );
  }

  // Instagram Pill Badge Sticker
  const radius = layer.height / 2;
  const x = -layer.width / 2;
  const y = -layer.height / 2;

  return (
    <>
      {layer.variant === 'filled' ? (
        <RoundedRect
          x={x}
          y={y}
          width={layer.width}
          height={layer.height}
          r={radius}
          color={layer.color}
          style="fill"
        />
      ) : null}

      {layer.variant === 'soft' ? (
        <>
          <RoundedRect
            x={x}
            y={y}
            width={layer.width}
            height={layer.height}
            r={radius}
            color={layer.color}
            opacity={0.14}
            style="fill"
          />
          <RoundedRect
            x={x}
            y={y}
            width={layer.width}
            height={layer.height}
            r={radius}
            color={layer.color}
            opacity={0.35}
            style="stroke"
            strokeWidth={3}
          />
        </>
      ) : null}

      {layer.variant === 'outline' ? (
        <RoundedRect
          x={x}
          y={y}
          width={layer.width}
          height={layer.height}
          r={radius}
          color={layer.color}
          style="stroke"
          strokeWidth={4}
        />
      ) : null}

      {isWeb && webFont ? (
        <SkiaText
          x={-webFont.measureText(layer.label).width / 2}
          y={badgeFontSize * 0.35}
          text={layer.label}
          font={webFont}
          color={badgeTextColor}
        />
      ) : badgeParagraph ? (
        <Paragraph
          paragraph={badgeParagraph}
          x={x}
          y={-badgeParagraph.getHeight() / 2}
          width={layer.width}
        />
      ) : null}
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

  const preloadedBgImage = canvasConfig.backgroundImageUri
    ? imageCache[canvasConfig.backgroundImageUri] ?? null
    : null;

  return (
    <Group transform={[{ scale }]}>
      <CanvasBackground
        canvasConfig={canvasConfig}
        preloadedImage={preloadedBgImage}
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
          {layer.type === 'sticker' ? <StickerNode layer={layer} /> : null}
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
        className="overflow-hidden shadow-lg"
        style={{
          width: displayWidth,
          height: displayHeight,
          backgroundColor: canvasConfig.backgroundColor,
        }}
      >
        <Canvas
          ref={canvasRef}
          style={{ width: displayWidth, height: displayHeight }}
          opaque
        >
          <Group transform={[{ scale: displayScale }]}>
            <CanvasBackground
              canvasConfig={canvasConfig}
              onImageLoaded={handleImageLoaded}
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
                {layer.type === 'sticker' ? <StickerNode layer={layer} /> : null}
              </LiveLayerGroup>
            ))}
          </Group>
        </Canvas>
      </View>
    );
  }
);

SkiaCanvasStage.displayName = 'SkiaCanvasStage';
