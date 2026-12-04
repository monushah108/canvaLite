import React, { useMemo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { resolveFontFamilies, STICKER_CATALOG } from '@/constants/theme';
import type {
  BackgroundPattern,
  InstagramTemplate,
  StickerId,
  TemplateLayer,
} from '@/types/canvas';

interface TemplatePreviewProps {
  template: InstagramTemplate;
  maxWidth: number;
  maxHeight: number;
  borderRadius?: number;
}

const STICKER_ICON_MAP = new Map<StickerId, keyof typeof Ionicons.glyphMap>(
  STICKER_CATALOG.map((item) => [item.id, item.previewIcon ?? 'sparkles'])
);

function renderPatternOverlay(pattern: BackgroundPattern | undefined, w: number, h: number) {
  if (!pattern || pattern === 'none') return null;

  if (pattern === 'rings') {
    const base = Math.min(w, h);
    return (
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {[0.55, 0.85, 1.15].map((mult) => {
          const size = base * mult;
          return (
            <View
              key={mult}
              style={{
                position: 'absolute',
                width: size,
                height: size,
                borderRadius: size / 2,
                borderWidth: 1,
                borderColor: 'rgba(255, 255, 255, 0.22)',
                left: w * 0.5 - size / 2,
                top: h * 0.45 - size / 2,
              }}
            />
          );
        })}
      </View>
    );
  }

  if (pattern === 'grid') {
    return (
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {[0.25, 0.5, 0.75].map((ratio) => (
          <React.Fragment key={ratio}>
            <View
              style={{
                position: 'absolute',
                left: w * ratio,
                top: 0,
                bottom: 0,
                width: StyleSheet.hairlineWidth,
                backgroundColor: 'rgba(17, 24, 39, 0.14)',
              }}
            />
            <View
              style={{
                position: 'absolute',
                top: h * ratio,
                left: 0,
                right: 0,
                height: StyleSheet.hairlineWidth,
                backgroundColor: 'rgba(17, 24, 39, 0.14)',
              }}
            />
          </React.Fragment>
        ))}
      </View>
    );
  }

  if (pattern === 'stripes') {
    return (
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
        {[-0.2, 0.2, 0.6, 1.0].map((offset) => (
          <View
            key={offset}
            style={{
              position: 'absolute',
              left: w * offset,
              top: -h * 0.2,
              width: 1.5,
              height: h * 1.5,
              backgroundColor: 'rgba(255, 255, 255, 0.16)',
              transform: [{ rotate: '-25deg' }],
            }}
          />
        ))}
      </View>
    );
  }

  // dots
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {[0.2, 0.5, 0.8].map((ry) =>
        [0.2, 0.5, 0.8].map((rx) => (
          <View
            key={`${rx}-${ry}`}
            style={{
              position: 'absolute',
              left: w * rx - 1.5,
              top: h * ry - 1.5,
              width: 3,
              height: 3,
              borderRadius: 1.5,
              backgroundColor: 'rgba(17, 24, 39, 0.16)',
            }}
          />
        ))
      )}
    </View>
  );
}

function renderMiniLayer(layer: TemplateLayer, index: number, scale: number) {
  const scaledW = Math.max(2, layer.width * layer.scale * scale);
  const scaledH = Math.max(2, layer.height * layer.scale * scale);
  const left = layer.x * scale - scaledW / 2;
  const top = layer.y * scale - scaledH / 2;
  const basePos = {
    position: 'absolute' as const,
    left,
    top,
    width: scaledW,
    height: scaledH,
    opacity: layer.opacity,
    transform: [{ rotate: `${layer.rotation}rad` }],
  };

  if (layer.type === 'shape') {
    const borderRadius =
      layer.shapeType === 'circle' || layer.shapeType === 'pill'
        ? Math.min(scaledW, scaledH) / 2
        : layer.shapeType === 'roundedRect'
          ? Math.max(2, layer.cornerRadius * scale)
          : 0;
    const isTransparentFill = layer.fillColor === 'transparent';

    return (
      <View
        key={`shape-${index}`}
        style={[
          basePos,
          {
            backgroundColor: isTransparentFill ? 'transparent' : layer.fillColor,
            borderRadius,
            borderWidth: layer.strokeWidth > 0 ? Math.max(1, layer.strokeWidth * scale) : 0,
            borderColor: layer.strokeColor,
          },
        ]}
      />
    );
  }

  if (layer.type === 'text') {
    const fontSize = Math.max(4.5, layer.fontSize * layer.scale * scale);
    const fontFamily = resolveFontFamilies(layer.fontFamily)[0];
    return (
      <View
        key={`text-${index}`}
        style={[
          basePos,
          {
            justifyContent: 'center',
            alignItems:
              layer.textAlign === 'left'
                ? 'flex-start'
                : layer.textAlign === 'right'
                  ? 'flex-end'
                  : 'center',
          },
        ]}
      >
        <Text
          style={{
            fontSize,
            lineHeight: fontSize * 1.18,
            color: layer.color,
            fontWeight: layer.bold ? '800' : '500',
            fontStyle: layer.italic ? 'italic' : 'normal',
            textAlign: layer.textAlign,
            fontFamily,
          }}
        >
          {layer.text}
        </Text>
      </View>
    );
  }

  if (layer.type === 'sticker') {
    const isBadge = layer.stickerId.startsWith('badge-');
    if (!isBadge) {
      const iconName = STICKER_ICON_MAP.get(layer.stickerId) ?? 'sparkles';
      const iconSize = Math.max(10, Math.min(scaledW, scaledH) * 0.85);
      return (
        <View
          key={`sticker-${index}`}
          style={[basePos, { alignItems: 'center', justifyContent: 'center' }]}
        >
          <Ionicons name={iconName} size={iconSize} color={layer.color} />
        </View>
      );
    }

    const bgColor =
      layer.variant === 'filled'
        ? layer.color
        : layer.variant === 'soft'
          ? 'rgba(255, 255, 255, 0.24)'
          : 'transparent';
    const textColor = layer.variant === 'filled' ? '#FFFFFF' : layer.color;

    return (
      <View
        key={`sticker-${index}`}
        style={[
          basePos,
          {
            borderRadius: scaledH / 2,
            backgroundColor: bgColor,
            borderWidth: layer.variant === 'filled' ? 0 : 1,
            borderColor: layer.color,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 3,
          },
        ]}
      >
        <Text
          numberOfLines={1}
          style={{
            fontSize: Math.max(4, scaledH * 0.38),
            fontWeight: '800',
            color: textColor,
            letterSpacing: 0.4,
          }}
        >
          {layer.label}
        </Text>
      </View>
    );
  }

  return (
    <Image
      key={`img-${index}`}
      source={{ uri: layer.uri }}
      style={[basePos, { borderRadius: 4 }]}
      resizeMode="cover"
    />
  );
}

export const TemplatePreview: React.FC<TemplatePreviewProps> = ({
  template,
  maxWidth,
  maxHeight,
  borderRadius = 10,
}) => {
  const { canvasConfig, layers } = template;

  const { previewWidth, previewHeight, scale, sortedLayers } = useMemo(() => {
    const s = Math.min(maxWidth / canvasConfig.width, maxHeight / canvasConfig.height);
    const ordered = [...layers]
      .filter((l) => l.visible)
      .sort((a, b) => a.zIndex - b.zIndex);
    return {
      previewWidth: Math.round(canvasConfig.width * s),
      previewHeight: Math.round(canvasConfig.height * s),
      scale: s,
      sortedLayers: ordered,
    };
  }, [canvasConfig.height, canvasConfig.width, layers, maxHeight, maxWidth]);

  return (
    <View
      style={[
        styles.stage,
        {
          width: previewWidth,
          height: previewHeight,
          borderRadius,
          backgroundColor: canvasConfig.backgroundColor,
        },
      ]}
    >
      {canvasConfig.backgroundGradient ? (
        <LinearGradient
          colors={canvasConfig.backgroundGradient.colors}
          start={{ x: 0, y: 0 }}
          end={
            canvasConfig.backgroundGradient.direction === 'diagonal'
              ? { x: 1, y: 1 }
              : { x: 0, y: 1 }
          }
          style={StyleSheet.absoluteFill}
        />
      ) : null}

      {canvasConfig.backgroundGradient?.glowColor && !canvasConfig.backgroundImageUri ? (
        <>
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              width: previewWidth * 0.72,
              height: previewWidth * 0.72,
              borderRadius: previewWidth * 0.36,
              backgroundColor: canvasConfig.backgroundGradient.glowColor,
              top: -previewHeight * 0.12,
              right: -previewWidth * 0.14,
            }}
          />
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              width: previewWidth * 0.62,
              height: previewWidth * 0.62,
              borderRadius: previewWidth * 0.31,
              backgroundColor: canvasConfig.backgroundGradient.glowColor,
              bottom: -previewHeight * 0.14,
              left: -previewWidth * 0.14,
            }}
          />
        </>
      ) : null}

      {canvasConfig.backgroundImageUri ? (
        <Image
          source={{ uri: canvasConfig.backgroundImageUri }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
      ) : null}

      {canvasConfig.backgroundImageUri && canvasConfig.backgroundImageOverlay ? (
        <View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: canvasConfig.backgroundImageOverlay },
          ]}
        />
      ) : null}

      {renderPatternOverlay(canvasConfig.backgroundPattern, previewWidth, previewHeight)}

      {sortedLayers.map((layer, idx) => renderMiniLayer(layer, idx, scale))}
    </View>
  );
};

const styles = StyleSheet.create({
  stage: {
    overflow: 'hidden',
    position: 'relative',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(17, 24, 39, 0.1)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
});
