import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

interface AppLogoMarkProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

const SIZE_MAP = {
  sm: 30,
  md: 38,
  lg: 56,
} as const;

export const AppLogoMark: React.FC<AppLogoMarkProps> = ({
  size = 'sm',
  showWordmark = false,
}) => {
  const iconPx = SIZE_MAP[size];

  const svgIcon = (
    <Svg width={iconPx} height={iconPx} viewBox="0 0 40 40" fill="none">
      <Defs>
        <LinearGradient id="canvaLiteBg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#00C4CC" />
          <Stop offset="0.55" stopColor="#4F46E5" />
          <Stop offset="1" stopColor="#7C3AED" />
        </LinearGradient>
        <LinearGradient id="canvaLiteShine" x1="8" y1="6" x2="32" y2="34" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.32" />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </LinearGradient>
      </Defs>

      <Rect x="1.5" y="1.5" width="37" height="37" rx="11" fill="url(#canvaLiteBg)" />
      <Rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="10.5"
        stroke="url(#canvaLiteShine)"
        strokeWidth="1"
      />

      {/* Crisp geometric CanvaLite "C" canvas arc */}
      <Path
        d="M25.6 13.8 C23.7 11.9 21.1 10.9 18.2 11 C12.7 11.2 8.7 15.3 8.8 20.5 C8.9 25.6 12.9 29.5 18.3 29.5 C21.3 29.5 23.9 28.4 25.8 26.5"
        stroke="#FFFFFF"
        strokeWidth="4.2"
        strokeLinecap="round"
      />

      {/* Four-point creative studio sparkle accent */}
      <Path
        d="M29.5 10.5 L30.7 13.7 L33.9 14.9 L30.7 16.1 L29.5 19.3 L28.3 16.1 L25.1 14.9 L28.3 13.7 Z"
        fill="#FDE047"
      />
      <Circle cx="24.5" cy="21.5" r="1.8" fill="#A5F3FC" />
    </Svg>
  );

  if (!showWordmark) {
    return <View style={styles.iconOnly}>{svgIcon}</View>;
  }

  return (
    <View style={styles.logoRow}>
      {svgIcon}
      <View style={styles.wordmarkRow}>
        <Text style={[styles.brandPrimary, size === 'lg' && styles.brandPrimaryLg]}>
          Canva
        </Text>
        <Text style={[styles.brandAccent, size === 'lg' && styles.brandAccentLg]}>
          Lite
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  iconOnly: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  wordmarkRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  brandPrimary: {
    fontSize: 17,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: -0.4,
  },
  brandAccent: {
    fontSize: 17,
    fontWeight: '800',
    color: '#4F46E5',
    letterSpacing: -0.4,
  },
  brandPrimaryLg: {
    fontSize: 24,
  },
  brandAccentLg: {
    fontSize: 24,
  },
});
