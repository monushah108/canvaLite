import React from 'react';
import { Pressable, type PressableProps } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

interface AnimatedScalePressableProps extends PressableProps {
  activeScale?: number;
  className?: string;
}

export const AnimatedScalePressable: React.FC<AnimatedScalePressableProps> = ({
  activeScale = 0.96,
  className,
  style,
  onPressIn,
  onPressOut,
  children,
  ...rest
}) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        {...rest}
        className={className}
        style={style}
        onPressIn={(e) => {
          scale.set(withSpring(activeScale, { damping: 16, stiffness: 320 }));
          onPressIn?.(e);
        }}
        onPressOut={(e) => {
          scale.set(withSpring(1, { damping: 16, stiffness: 320 }));
          onPressOut?.(e);
        }}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
};
