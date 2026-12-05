import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { WithSkiaWeb } from '@shopify/react-native-skia/lib/module/web';
import { THEME } from '@/constants/theme';

export const EditorGate: React.FC = () => {
  return (
    <WithSkiaWeb
      opts={{
        locateFile: (file: string) => `/${file}`,
      }}
      getComponent={() => import('@/components/editor/EditorWorkspace')}
      fallback={
        <View className="flex-1 bg-canvasBg items-center justify-center gap-2.5">
          <ActivityIndicator size="small" color={THEME.textPrimary} />
          <Text className="text-[13px] font-semibold text-inkSecondary">
            Loading Canvas Engine…
          </Text>
        </View>
      }
    />
  );
};
