import React from 'react';
import { Pressable, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useAppTheme } from '@/store/useThemeStore';

interface ThemeToggleButtonProps {
  compact?: boolean;
}

export const ThemeToggleButton: React.FC<ThemeToggleButtonProps> = ({
  compact = false,
}) => {
  const { isDark, toggleMode } = useAppTheme();

  return (
    <Pressable
      onPress={toggleMode}
      className={
        compact
          ? 'w-9 h-9 rounded-[10px] items-center justify-center bg-canvasSubtle dark:bg-[#1C2230] border border-canvasBorder dark:border-[#272E3F]'
          : 'flex-row items-center gap-1.5 px-3 h-9 rounded-full bg-canvasSubtle dark:bg-[#1C2230] border border-canvasBorder dark:border-[#272E3F]'
      }
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <Feather
        name={isDark ? 'sun' : 'moon'}
        size={15}
        color={isDark ? '#FDE047' : '#111827'}
      />
      {!compact ? (
        <Text className="text-xs font-nunito-bold text-inkPrimary dark:text-slate-100">
          {isDark ? 'Light' : 'Dark'}
        </Text>
      ) : null}
    </Pressable>
  );
};
