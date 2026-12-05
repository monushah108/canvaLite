import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { AppLogoMark } from '@/components/ui/AppLogoMark';

interface LoadingScreenProps {
  label?: string;
  subtitle?: string;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  label = 'Preparing Studio…',
  subtitle = 'Creative canvas, fonts & aura backdrops',
}) => {
  const pulse = useSharedValue(1);
  const progress = useSharedValue(0);

  useEffect(() => {
    pulse.set(
      withRepeat(
        withSequence(
          withTiming(1.06, { duration: 750, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 750, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      )
    );
    progress.set(
      withRepeat(
        withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.cubic) }),
        -1,
        true
      )
    );
  }, [progress, pulse]);

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const barAnimatedStyle = useAnimatedStyle(() => ({
    width: `${Math.round(28 + progress.value * 72)}%`,
  }));

  return (
    <Animated.View
      entering={FadeIn.duration(240)}
      exiting={FadeOut.duration(260)}
      className="flex-1 bg-canvasBg dark:bg-[#0B0D12] items-center justify-center px-8"
    >
      <View className="items-center">
        <Animated.View style={logoAnimatedStyle}>
          <View className="p-5 rounded-3xl bg-white dark:bg-[#141821] border border-canvasBorder dark:border-[#272E3F] shadow-md items-center justify-center mb-5">
            <AppLogoMark size="lg" />
          </View>
        </Animated.View>

        <View className="flex-row items-baseline mb-1.5">
          <Text className="text-2xl font-extrabold text-inkPrimary dark:text-slate-100 tracking-tight">
            Canva
          </Text>
          <Text className="text-2xl font-extrabold text-indigo-600 dark:text-cyan-400 tracking-tight">
            Lite
          </Text>
        </View>

        <Text className="text-sm font-semibold text-inkSecondary dark:text-slate-300">
          {label}
        </Text>
        <Text className="text-xs text-inkMuted dark:text-slate-500 mt-1 text-center">
          {subtitle}
        </Text>

        <View className="w-44 h-1.5 rounded-full bg-gray-200 dark:bg-[#1C2230] overflow-hidden mt-6">
          <Animated.View
            style={[
              {
                height: '100%',
                borderRadius: 999,
                backgroundColor: '#4F46E5',
              },
              barAnimatedStyle,
            ]}
          />
        </View>
      </View>
    </Animated.View>
  );
};
