import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

interface AppLogoMarkProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

const SIZE_MAP = {
  sm: 28,
  md: 36,
  lg: 52,
} as const;

export const AppLogoMark: React.FC<AppLogoMarkProps> = ({
  size = 'sm',
  showWordmark = false,
}) => {
  const iconPx = SIZE_MAP[size];

  const svgIcon = (
    <Svg width={iconPx} height={iconPx} viewBox="0 0 36 36" fill="none">
      <Rect width="36" height="36" rx="9" fill="#4F46E5" />
      <Path
        d="M23.5 12.6 C21.8 11 19.6 10.2 17 10.2 C12.4 10.2 9.2 13.6 9.2 18 C9.2 22.4 12.4 25.8 17 25.8 C19.6 25.8 21.8 25 23.5 23.4"
        stroke="#FFFFFF"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
    </Svg>
  );

  if (!showWordmark) {
    return <View className="items-center justify-center">{svgIcon}</View>;
  }

  return (
    <View className="flex-row items-center gap-2">
      {svgIcon}
      <Text
        className={`font-nunito-bold text-inkPrimary dark:text-slate-100 tracking-tight ${
          size === 'lg' ? 'text-2xl' : 'text-[17px]'
        }`}
      >
        CanvaLite
      </Text>
    </View>
  );
};
