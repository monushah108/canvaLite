import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { LoadSkiaWeb } from '@shopify/react-native-skia/lib/module/web';
import { useAppTheme } from '@/store/useThemeStore';

export const EditorGate: React.FC = () => {
  const { colors } = useAppTheme();
  const [EditorComponent, setEditorComponent] = useState<React.ComponentType | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadEditor = useCallback(async () => {
    setErrorMsg(null);
    try {
      await LoadSkiaWeb({
        locateFile: (file: string) => `/${file}`,
      });
      const mod = await import('@/components/editor/EditorWorkspace');
      setEditorComponent(() => mod.default);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to load the canvas editor.'
      );
    }
  }, []);

  useEffect(() => {
    let active = true;
    LoadSkiaWeb({
      locateFile: (file: string) => `/${file}`,
    })
      .then(() => import('@/components/editor/EditorWorkspace'))
      .then((mod) => {
        if (active) {
          setEditorComponent(() => mod.default);
        }
      })
      .catch((err) => {
        if (active) {
          setErrorMsg(
            err instanceof Error ? err.message : 'Unable to load the canvas editor.'
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  if (errorMsg) {
    return (
      <View className="flex-1 bg-canvasBg dark:bg-[#0B0D12] items-center justify-center px-6 gap-3">
        <Text className="text-sm font-nunito-bold text-inkPrimary dark:text-slate-100 text-center">
          Canvas failed to initialize
        </Text>
        <Text className="text-xs font-nunito text-inkMuted dark:text-slate-400 text-center">
          {errorMsg}
        </Text>
        <Pressable
          onPress={() => void loadEditor()}
          className="px-4 py-2 rounded-full bg-inkPrimary dark:bg-slate-100 mt-1"
        >
          <Text className="text-xs font-nunito-bold text-white dark:text-slate-900">
            Retry
          </Text>
        </Pressable>
      </View>
    );
  }

  if (!EditorComponent) {
    return (
      <View className="flex-1 bg-canvasBg dark:bg-[#0B0D12] items-center justify-center">
        <ActivityIndicator size="small" color={colors.textPrimary} />
      </View>
    );
  }

  return <EditorComponent />;
};
