import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import type { DraftDocument, DraftSummary } from '@/types/canvas';

const DRAFTS_INDEX_KEY = '@canvas_studio_drafts_v1';
const WEB_DRAFT_DOC_PREFIX = '@canvas_studio_draft_doc_v1_';
const DRAFTS_FOLDER_NAME = 'canvas-drafts';
const ASSETS_FOLDER_NAME = 'canvas-assets';

function getDraftsDirectory(): Directory {
  const dir = new Directory(Paths.document, DRAFTS_FOLDER_NAME);
  if (!dir.exists) {
    dir.create({ intermediates: true, idempotent: true });
  }
  return dir;
}

function getAssetsDirectory(): Directory {
  const dir = new Directory(Paths.document, ASSETS_FOLDER_NAME);
  if (!dir.exists) {
    dir.create({ intermediates: true, idempotent: true });
  }
  return dir;
}

/**
 * Copies a temporary/picked image into the app's persistent document directory
 * on native so saved drafts continue working even if OS cache files are purged.
 */
export async function persistAssetUri(sourceUri: string): Promise<string> {
  if (Platform.OS === 'web') {
    return sourceUri;
  }

  try {
    const assetsDir = getAssetsDirectory();
    if (sourceUri.startsWith(assetsDir.uri)) {
      return sourceUri;
    }

    const cleanExt = sourceUri.split('.').pop()?.split('?')[0]?.toLowerCase() ?? 'jpg';
    const safeExt = ['png', 'jpg', 'jpeg', 'webp'].includes(cleanExt) ? cleanExt : 'jpg';
    const fileName = `img_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${safeExt}`;

    const srcFile = new File(sourceUri);
    const destFile = new File(assetsDir, fileName);
    await srcFile.copy(destFile);
    return destFile.uri;
  } catch {
    return sourceUri;
  }
}

export async function listDraftSummaries(): Promise<DraftSummary[]> {
  try {
    const raw = await AsyncStorage.getItem(DRAFTS_INDEX_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as DraftSummary[];
    return parsed.sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    return [];
  }
}

export async function loadDraftDocument(draftId: string): Promise<DraftDocument | null> {
  try {
    if (Platform.OS === 'web') {
      const raw = await AsyncStorage.getItem(`${WEB_DRAFT_DOC_PREFIX}${draftId}`);
      return raw ? (JSON.parse(raw) as DraftDocument) : null;
    }

    const draftsDir = getDraftsDirectory();
    const docFile = new File(draftsDir, `${draftId}.json`);
    if (!docFile.exists) {
      return null;
    }
    const content = await docFile.text();
    return JSON.parse(content) as DraftDocument;
  } catch {
    return null;
  }
}

export async function saveDraftDocument(
  doc: DraftDocument,
  thumbnailBase64?: string | null
): Promise<DraftSummary> {
  let thumbnailUri = doc.thumbnailUri;

  if (Platform.OS === 'web') {
    if (thumbnailBase64) {
      thumbnailUri = `data:image/png;base64,${thumbnailBase64}`;
    }
    const persistedDoc: DraftDocument = {
      ...doc,
      thumbnailUri,
      updatedAt: Date.now(),
    };

    try {
      await AsyncStorage.setItem(
        `${WEB_DRAFT_DOC_PREFIX}${doc.id}`,
        JSON.stringify(persistedDoc)
      );
    } catch {
      // If web localStorage quota is tight with embedded thumbnail, retry without thumbnail
      await AsyncStorage.setItem(
        `${WEB_DRAFT_DOC_PREFIX}${doc.id}`,
        JSON.stringify({ ...persistedDoc, thumbnailUri: null })
      );
      thumbnailUri = null;
    }

    const summary: DraftSummary = {
      id: persistedDoc.id,
      title: persistedDoc.title,
      width: persistedDoc.canvasConfig.width,
      height: persistedDoc.canvasConfig.height,
      backgroundColor: persistedDoc.canvasConfig.backgroundColor,
      layerCount: persistedDoc.layers.length,
      thumbnailUri,
      updatedAt: persistedDoc.updatedAt,
    };

    const existing = await listDraftSummaries();
    const filtered = existing.filter((item) => item.id !== summary.id);
    const next = [summary, ...filtered].slice(0, 30);
    await AsyncStorage.setItem(DRAFTS_INDEX_KEY, JSON.stringify(next));
    return summary;
  }

  const draftsDir = getDraftsDirectory();
  if (thumbnailBase64) {
    const thumbFile = new File(draftsDir, `${doc.id}-thumb.png`);
    if (thumbFile.exists) {
      thumbFile.delete();
    }
    const bytes = base64ToUint8Array(thumbnailBase64);
    await thumbFile.write(bytes);
    thumbnailUri = `${thumbFile.uri}?t=${Date.now()}`;
  }

  const persistedDoc: DraftDocument = {
    ...doc,
    thumbnailUri,
    updatedAt: Date.now(),
  };

  const docFile = new File(draftsDir, `${doc.id}.json`);
  await docFile.write(JSON.stringify(persistedDoc));

  const summary: DraftSummary = {
    id: persistedDoc.id,
    title: persistedDoc.title,
    width: persistedDoc.canvasConfig.width,
    height: persistedDoc.canvasConfig.height,
    backgroundColor: persistedDoc.canvasConfig.backgroundColor,
    layerCount: persistedDoc.layers.length,
    thumbnailUri,
    updatedAt: persistedDoc.updatedAt,
  };

  const existing = await listDraftSummaries();
  const filtered = existing.filter((item) => item.id !== summary.id);
  const next = [summary, ...filtered].slice(0, 30);
  await AsyncStorage.setItem(DRAFTS_INDEX_KEY, JSON.stringify(next));

  return summary;
}

export async function deleteDraftDocument(draftId: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      await AsyncStorage.removeItem(`${WEB_DRAFT_DOC_PREFIX}${draftId}`);
    } else {
      const draftsDir = getDraftsDirectory();
      const docFile = new File(draftsDir, `${draftId}.json`);
      if (docFile.exists) {
        docFile.delete();
      }
      const thumbFile = new File(draftsDir, `${draftId}-thumb.png`);
      if (thumbFile.exists) {
        thumbFile.delete();
      }
    }

    const existing = await listDraftSummaries();
    const next = existing.filter((item) => item.id !== draftId);
    await AsyncStorage.setItem(DRAFTS_INDEX_KEY, JSON.stringify(next));
  } catch {
    // Ignore cleanup errors
  }
}

export async function persistBase64Image(
  base64: string,
  mimeType = 'image/png'
): Promise<string> {
  const cleanBase64 = base64.includes(',') ? base64.split(',').pop() ?? base64 : base64;
  if (Platform.OS === 'web') {
    return `data:${mimeType};base64,${cleanBase64}`;
  }

  const assetsDir = getAssetsDirectory();
  const ext = mimeType.includes('jpeg') || mimeType.includes('jpg')
    ? 'jpg'
    : mimeType.includes('webp')
      ? 'webp'
      : 'png';
  const fileName = `ai_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const destFile = new File(assetsDir, fileName);
  const bytes = base64ToUint8Array(cleanBase64);
  await destFile.write(bytes);
  return destFile.uri;
}

export function base64ToUint8Array(base64: string): Uint8Array {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const clean = base64.replace(/=+$/, '');
  const len = clean.length;
  const bytesLength = Math.floor((len * 3) / 4);
  const bytes = new Uint8Array(bytesLength);

  let p = 0;
  for (let i = 0; i < len; i += 4) {
    const enc1 = chars.indexOf(clean[i]);
    const enc2 = chars.indexOf(clean[i + 1]);
    const enc3 = i + 2 < len ? chars.indexOf(clean[i + 2]) : 0;
    const enc4 = i + 3 < len ? chars.indexOf(clean[i + 3]) : 0;

    const chr1 = (enc1 << 2) | (enc2 >> 4);
    const chr2 = ((enc2 & 15) << 4) | (enc3 >> 2);
    const chr3 = ((enc3 & 3) << 6) | enc4;

    bytes[p++] = chr1;
    if (i + 2 < len) bytes[p++] = chr2;
    if (i + 3 < len) bytes[p++] = chr3;
  }

  return bytes;
}
