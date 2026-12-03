import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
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
        <View style={styles.loading}>
          <ActivityIndicator size="small" color={THEME.textPrimary} />
          <Text style={styles.text}>Loading Canvas Engine…</Text>
        </View>
      }
    />
  );
};

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: THEME.bg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  text: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.textSecondary,
  },
});
