import React from 'react';
import { WithSkiaWeb } from '@shopify/react-native-skia/lib/module/web';
import { LoadingScreen } from '@/components/ui/LoadingScreen';

export const EditorGate: React.FC = () => {
  return (
    <WithSkiaWeb
      opts={{
        locateFile: (file: string) => `/${file}`,
      }}
      getComponent={() => import('@/components/editor/EditorWorkspace')}
      fallback={
        <LoadingScreen
          label="Loading Canvas Engine…"
          subtitle="Preparing Skia graphics & typography"
        />
      }
    />
  );
};
