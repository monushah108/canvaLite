import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

export type PillButtonVariant = 'solidDark' | 'solidLight' | 'outline';

interface PillButtonProps {
  label: string;
  onPress: () => void;
  variant?: PillButtonVariant;
  leftIcon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export const PillButton: React.FC<PillButtonProps> = ({
  label,
  onPress,
  variant = 'solidDark',
  leftIcon,
  style,
  accessibilityLabel,
}) => {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      style={({ pressed }) => [
        styles.base,
        variant === 'solidDark' && styles.solidDark,
        variant === 'solidLight' && styles.solidLight,
        variant === 'outline' && styles.outline,
        pressed && styles.pressed,
        style,
      ]}
    >
      {leftIcon ? <View style={styles.iconSlot}>{leftIcon}</View> : null}
      <Text
        style={[
          styles.label,
          variant === 'solidDark' && styles.labelLight,
          (variant === 'solidLight' || variant === 'outline') && styles.labelDark,
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  solidDark: {
    backgroundColor: '#111111',
  },
  solidLight: {
    backgroundColor: '#FFFFFF',
  },
  outline: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.99 }],
  },
  iconSlot: {
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: -0.1,
  },
  labelLight: {
    color: '#FFFFFF',
  },
  labelDark: {
    color: '#111827',
  },
});
