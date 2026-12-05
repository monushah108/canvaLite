import '../../global.css';
import React, { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { useAppTheme, useThemeStore } from '@/store/useThemeStore';

if (Platform.OS === 'web' && typeof globalThis.document !== 'undefined') {
  globalThis.document.documentElement.classList.add('dark');
}

export default function RootLayout() {
  const { setColorScheme } = useColorScheme();
  const hydrateTheme = useThemeStore((s) => s.hydrateTheme);
  const hydrated = useThemeStore((s) => s.hydrated);
  const { mode, isDark, colors } = useAppTheme();
  const [introDone, setIntroDone] = useState(false);

  useEffect(() => {
    void hydrateTheme();
    const timer = setTimeout(() => {
      setIntroDone(true);
    }, 850);
    return () => clearTimeout(timer);
  }, [hydrateTheme]);

  useEffect(() => {
    setColorScheme(mode);
  }, [mode, setColorScheme]);

  const showLoading = !hydrated || !introDone;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View className="flex-1 bg-canvasBg dark:bg-[#0B0D12]">
        <SafeAreaProvider>
          <StatusBar style={isDark ? 'light' : 'dark'} />
          {showLoading ? (
            <LoadingScreen />
          ) : (
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.bg },
                animation: 'slide_from_right',
              }}
            />
          )}
        </SafeAreaProvider>
      </View>
    </GestureHandlerRootView>
  );
}
