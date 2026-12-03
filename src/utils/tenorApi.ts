import AsyncStorage from '@react-native-async-storage/async-storage';

const TENOR_KEY_STORAGE = '@canvas_studio_tenor_key_v1';
const TENOR_BASE_URL = 'https://tenor.googleapis.com/v2';

export interface TenorStickerItem {
  id: string;
  title: string;
  previewUrl: string;
  mediaUrl: string;
  width: number;
  height: number;
}

interface TenorMediaFormat {
  url: string;
  dims: [number, number];
  size: number;
}

interface TenorApiResult {
  id: string;
  content_description?: string;
  title?: string;
  media_formats: Record<string, TenorMediaFormat | undefined>;
}

interface TenorApiResponse {
  results?: TenorApiResult[];
  error?: {
    message?: string;
    code?: number;
  };
}

export async function getTenorApiKey(): Promise<string> {
  const envKey = process.env.EXPO_PUBLIC_TENOR_API_KEY?.trim();
  if (envKey) {
    return envKey;
  }
  try {
    const stored = await AsyncStorage.getItem(TENOR_KEY_STORAGE);
    return stored?.trim() ?? '';
  } catch {
    return '';
  }
}

export async function saveTenorApiKey(key: string): Promise<void> {
  const cleaned = key.trim();
  if (!cleaned) {
    await AsyncStorage.removeItem(TENOR_KEY_STORAGE);
    return;
  }
  await AsyncStorage.setItem(TENOR_KEY_STORAGE, cleaned);
}

function pickFormat(
  formats: Record<string, TenorMediaFormat | undefined>,
  preferredOrder: string[]
): TenorMediaFormat | null {
  for (const key of preferredOrder) {
    const candidate = formats[key];
    if (candidate && candidate.url) {
      return candidate;
    }
  }
  return null;
}

export async function fetchTenorStickers(params: {
  apiKey: string;
  query: string;
  limit?: number;
}): Promise<TenorStickerItem[]> {
  const { apiKey, query, limit = 24 } = params;
  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    throw new Error('Missing Tenor API key.');
  }

  const trimmedQuery = query.trim();
  const endpoint = trimmedQuery.length > 0 ? 'search' : 'featured';
  const searchParams = new URLSearchParams({
    key: trimmedKey,
    client_key: 'canvas_studio_lite',
    searchfilter: 'sticker',
    media_filter:
      'png_transparent,webp_transparent,gif_transparent,tinygif_transparent,tinygif,gif',
    limit: String(limit),
  });

  if (trimmedQuery.length > 0) {
    searchParams.set('q', trimmedQuery);
  }

  const response = await fetch(`${TENOR_BASE_URL}/${endpoint}?${searchParams.toString()}`);
  const payload = (await response.json()) as TenorApiResponse;

  if (!response.ok || payload.error) {
    const msg = payload.error?.message ?? `Tenor request failed (${response.status})`;
    throw new Error(msg);
  }

  const items: TenorStickerItem[] = [];
  for (const entry of payload.results ?? []) {
    const preview = pickFormat(entry.media_formats, [
      'tinygif_transparent',
      'webp_transparent',
      'png_transparent',
      'gif_transparent',
      'tinygif',
      'gif',
    ]);
    const media = pickFormat(entry.media_formats, [
      'png_transparent',
      'webp_transparent',
      'gif_transparent',
      'tinygif_transparent',
      'gif',
      'tinygif',
    ]);

    if (!preview || !media) continue;

    items.push({
      id: entry.id,
      title: entry.content_description || entry.title || 'Tenor Sticker',
      previewUrl: preview.url,
      mediaUrl: media.url,
      width: media.dims?.[0] > 0 ? media.dims[0] : 512,
      height: media.dims?.[1] > 0 ? media.dims[1] : 512,
    });
  }

  return items;
}
