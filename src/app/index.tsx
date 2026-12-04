import React from 'react';
import { Alert, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { BACKGROUND_GRADIENTS, type StickerCatalogItem } from '@/constants/theme';
import { DiscoverScreen } from '@/screens/DiscoverScreen';
import { useCanvasStore } from '@/store/useCanvasStore';
import type {
  BackgroundGradient,
  CreativeBackdropPreset,
  FilterPreset,
  InstagramTemplate,
} from '@/types/canvas';
import { persistAssetUri } from '@/utils/draftStorage';
import type { RemoteStickerItem } from '@/utils/tenorApi';

export default function IndexRoute() {
  const initNewCanvas = useCanvasStore((s) => s.initNewCanvas);
  const initFromTemplate = useCanvasStore((s) => s.initFromTemplate);
  const addStickerLayer = useCanvasStore((s) => s.addStickerLayer);
  const setImageFilter = useCanvasStore((s) => s.setImageFilter);

  const defaultAuraGradient = BACKGROUND_GRADIENTS[0];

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
          backgroundColor: '#FAF7F2',
          backgroundGradient: defaultAuraGradient,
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
    initNewCanvas(
      {
        width,
        height,
        backgroundColor: defaultAuraGradient.colors[0],
        backgroundGradient: defaultAuraGradient,
        backgroundPattern: 'rings',
      },
      title
    );
    router.push('/editor');
  };

  const handleOpenSampleEdit = (
    imageUrl: string,
    title: string,
    filter: FilterPreset
  ) => {
    const startWithDimensions = (w: number, h: number) => {
      initNewCanvas(
        {
          width: 1080,
          height: 1080,
          backgroundColor: '#1E293B',
          backgroundGradient: BACKGROUND_GRADIENTS[7],
        },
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
      {
        width: 1080,
        height: 1080,
        backgroundColor: defaultAuraGradient.colors[0],
        backgroundGradient: defaultAuraGradient,
      },
      'Sticker Collage'
    );
    router.push('/editor?openStickers=1');
  };

  const handleSelectTemplate = (template: InstagramTemplate) => {
    initFromTemplate(template);
    router.push('/editor');
  };

  const handleSelectGradientBackground = (gradient: BackgroundGradient) => {
    initNewCanvas(
      {
        width: 1080,
        height: 1080,
        backgroundColor: gradient.colors[0],
        backgroundGradient: gradient,
        backgroundPattern: 'rings',
      },
      gradient.label
    );
    router.push('/editor');
  };

  const handleSelectBackdropBackground = (backdrop: CreativeBackdropPreset) => {
    initNewCanvas(
      {
        width: 1080,
        height: 1080,
        backgroundColor: '#111827',
        backgroundImageUri: backdrop.imageUrl,
        backgroundImageOverlay: backdrop.overlayColor ?? null,
      },
      backdrop.label
    );
    router.push('/editor');
  };

  const handleSelectCatalogSticker = (item: StickerCatalogItem) => {
    initNewCanvas(
      {
        width: 1080,
        height: 1080,
        backgroundColor: defaultAuraGradient.colors[0],
        backgroundGradient: defaultAuraGradient,
      },
      item.name
    );
    addStickerLayer({ stickerId: item.id });
    router.push('/editor');
  };

  const handleSelectRemoteSticker = (item: RemoteStickerItem) => {
    initNewCanvas(
      {
        width: 1080,
        height: 1080,
        backgroundColor: BACKGROUND_GRADIENTS[5].colors[0],
        backgroundGradient: BACKGROUND_GRADIENTS[5],
      },
      item.title,
      {
        uri: item.mediaUrl,
        naturalWidth: item.width,
        naturalHeight: item.height,
        name: item.title,
      }
    );
    router.push('/editor');
  };

  return (
    <DiscoverScreen
      onOpenStudio={() => router.push('/studio')}
      onImportPhoto={() => void handleImportPhoto()}
      onCreateBlankCanvas={handleCreateBlankCanvas}
      onOpenSampleEdit={handleOpenSampleEdit}
      onOpenStickersFlow={handleOpenStickersFlow}
      onSelectTemplate={handleSelectTemplate}
      onSelectGradientBackground={handleSelectGradientBackground}
      onSelectBackdropBackground={handleSelectBackdropBackground}
      onSelectCatalogSticker={handleSelectCatalogSticker}
      onSelectRemoteSticker={handleSelectRemoteSticker}
    />
  );
}
