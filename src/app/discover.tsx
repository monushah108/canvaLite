import React from 'react';
import { Alert, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { DiscoverScreen } from '@/screens/DiscoverScreen';
import { useCanvasStore } from '@/store/useCanvasStore';
import type { FilterPreset } from '@/types/canvas';
import { persistAssetUri } from '@/utils/draftStorage';

export default function DiscoverRoute() {
  const initNewCanvas = useCanvasStore((s) => s.initNewCanvas);
  const setImageFilter = useCanvasStore((s) => s.setImageFilter);

  const handleImportPhoto = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          'Permission required',
          'Please allow photo library access to import a photo for editing.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 1,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      const asset = result.assets[0];
      const persistedUri = await persistAssetUri(asset.uri);
      const rawW = asset.width > 0 ? asset.width : 1080;
      const rawH = asset.height > 0 ? asset.height : 1080;

      const maxEdge = 1440;
      const scaleFactor = Math.max(rawW, rawH) > maxEdge ? maxEdge / Math.max(rawW, rawH) : 1;
      const canvasW = Math.max(320, Math.round(rawW * scaleFactor));
      const canvasH = Math.max(320, Math.round(rawH * scaleFactor));

      initNewCanvas(
        {
          width: canvasW,
          height: canvasH,
          backgroundColor: '#FFFFFF',
        },
        'Photo Edit',
        {
          uri: persistedUri,
          naturalWidth: rawW,
          naturalHeight: rawH,
          name: 'Imported Photo',
        }
      );

      router.push('/editor');
    } catch {
      Alert.alert('Import failed', 'Unable to open the selected image.');
    }
  };

  const handleCreateBlankCanvas = (width: number, height: number, title: string) => {
    initNewCanvas({ width, height, backgroundColor: '#FFFFFF' }, title);
    router.push('/editor');
  };

  const handleOpenSampleEdit = (
    imageUrl: string,
    title: string,
    filter: FilterPreset
  ) => {
    const startWithDimensions = (w: number, h: number) => {
      initNewCanvas(
        { width: 1080, height: 1080, backgroundColor: '#FFFFFF' },
        title,
        {
          uri: imageUrl,
          naturalWidth: w,
          naturalHeight: h,
          name: title,
        }
      );
      const createdId = useCanvasStore.getState().selectedLayerId;
      if (createdId) {
        setImageFilter(createdId, filter);
      }
      router.push('/editor');
    };

    Image.getSize(
      imageUrl,
      (w, h) => startWithDimensions(w > 0 ? w : 1080, h > 0 ? h : 1080),
      () => startWithDimensions(1080, 1080)
    );
  };

  const handleOpenStickersFlow = () => {
    initNewCanvas(
      { width: 1080, height: 1080, backgroundColor: '#FFFFFF' },
      'Sticker Collage'
    );
    router.push('/editor?openStickers=1');
  };

  return (
    <DiscoverScreen
      onOpenPaywall={() => router.push('/paywall')}
      onOpenStudio={() => router.push('/studio')}
      onImportPhoto={() => void handleImportPhoto()}
      onCreateBlankCanvas={handleCreateBlankCanvas}
      onOpenSampleEdit={handleOpenSampleEdit}
      onOpenStickersFlow={handleOpenStickersFlow}
    />
  );
}
