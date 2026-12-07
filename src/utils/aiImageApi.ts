import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'react-native';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import type { FilterPreset, ImageAdjustments } from '@/types/canvas';
import { persistBase64Image } from '@/utils/draftStorage';

const GEMINI_KEY_STORAGE = '@canvas_studio_gemini_key_v1';
const GEMINI_IMAGE_MODEL = 'gemini-2.5-flash-image';
const GEMINI_FALLBACK_MODEL = 'gemini-2.0-flash-exp-image-generation';

export type AiStylePreset =
  | 'none'
  | 'photo'
  | '3d'
  | 'illustration'
  | 'minimal'
  | 'neon';

export type AiAspectOption = '1:1' | '4:5' | '16:9';

export interface AiGeneratedResult {
  uri: string;
  width: number;
  height: number;
  provider: 'gemini' | 'pollinations';
  caption?: string;
}

export interface SmartLookPreset {
  id: string;
  label: string;
  filter: FilterPreset;
  adjustments: ImageAdjustments;
}

export const SMART_LOOK_PRESETS: SmartLookPreset[] = [
  {
    id: 'auto-enhance',
    label: 'Auto Enhance',
    filter: 'vivid',
    adjustments: { brightness: 0.06, contrast: 1.14, saturation: 1.15, blur: 0 },
  },
  {
    id: 'golden-hour',
    label: 'Golden Hour',
    filter: 'warm',
    adjustments: { brightness: 0.08, contrast: 1.08, saturation: 1.2, blur: 0 },
  },
  {
    id: 'studio-cool',
    label: 'Cool Studio',
    filter: 'cool',
    adjustments: { brightness: 0.04, contrast: 1.12, saturation: 0.96, blur: 0 },
  },
  {
    id: 'editorial-bw',
    label: 'Editorial B&W',
    filter: 'mono',
    adjustments: { brightness: 0.02, contrast: 1.24, saturation: 0, blur: 0 },
  },
  {
    id: 'dreamy-soft',
    label: 'Dreamy Soft',
    filter: 'fade',
    adjustments: { brightness: 0.1, contrast: 0.92, saturation: 0.9, blur: 1.5 },
  },
  {
    id: 'vivid-pop',
    label: 'Vivid Pop',
    filter: 'vivid',
    adjustments: { brightness: 0.04, contrast: 1.22, saturation: 1.38, blur: 0 },
  },
];

export async function getGeminiApiKey(): Promise<string> {
  const envKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY?.trim();
  if (envKey) {
    return envKey;
  }
  try {
    const stored = await AsyncStorage.getItem(GEMINI_KEY_STORAGE);
    return stored?.trim() ?? '';
  } catch {
    return '';
  }
}

export async function saveGeminiApiKey(key: string): Promise<void> {
  const cleaned = key.trim();
  if (!cleaned) {
    await AsyncStorage.removeItem(GEMINI_KEY_STORAGE);
    return;
  }
  await AsyncStorage.setItem(GEMINI_KEY_STORAGE, cleaned);
}

function getDimensionsForAspect(aspect: AiAspectOption): { width: number; height: number } {
  if (aspect === '4:5') return { width: 896, height: 1120 };
  if (aspect === '16:9') return { width: 1280, height: 720 };
  return { width: 1024, height: 1024 };
}

function buildStyledPrompt(prompt: string, style: AiStylePreset): string {
  const base = prompt.trim();
  if (style === 'photo') {
    return `${base}, editorial studio photography, natural lighting, sharp focus, high detail`;
  }
  if (style === '3d') {
    return `${base}, clean 3D clay and glass render, soft studio rim light, smooth shading`;
  }
  if (style === 'illustration') {
    return `${base}, modern digital editorial illustration, clean shapes, rich palette`;
  }
  if (style === 'minimal') {
    return `${base}, minimalist graphic design, clean composition, crisp negative space`;
  }
  if (style === 'neon') {
    return `${base}, dramatic neon cyber lighting, moody contrast, glowing highlights`;
  }
  return base;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let result = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0;

    const triplet = (a << 16) | (b << 8) | c;
    result += chars[(triplet >> 18) & 63];
    result += chars[(triplet >> 12) & 63];
    result += i + 1 < bytes.length ? chars[(triplet >> 6) & 63] : '=';
    result += i + 2 < bytes.length ? chars[triplet & 63] : '=';
  }
  return result;
}

function measureImageUri(
  uri: string,
  fallbackW: number,
  fallbackH: number
): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    Image.getSize(
      uri,
      (w, h) => resolve({ width: w > 0 ? w : fallbackW, height: h > 0 ? h : fallbackH }),
      () => resolve({ width: fallbackW, height: fallbackH })
    );
  });
}

interface GeminiPart {
  text?: string;
  inlineData?: {
    mimeType?: string;
    data?: string;
  };
}

interface GeminiResponse {
  candidates?: {
    content?: {
      parts?: GeminiPart[];
    };
  }[];
  error?: {
    message?: string;
    code?: number;
  };
}

async function callGeminiImageEndpoint(
  apiKey: string,
  parts: GeminiPart[]
): Promise<{ base64: string; mimeType: string; caption?: string }> {
  const models = [GEMINI_IMAGE_MODEL, GEMINI_FALLBACK_MODEL];
  let lastError = 'Gemini did not return an image.';

  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          responseModalities: ['TEXT', 'IMAGE'],
        },
      }),
    });

    const data = (await response.json()) as GeminiResponse;

    if (!response.ok || data.error) {
      lastError = data.error?.message ?? `Gemini API error (${response.status})`;
      // Retry fallback model if model is not found or unsupported
      if (response.status === 404 || response.status === 400) {
        continue;
      }
      throw new Error(lastError);
    }

    const resParts = data.candidates?.[0]?.content?.parts ?? [];
    let caption: string | undefined;
    for (const part of resParts) {
      if (part.text && !caption) {
        caption = part.text.trim();
      }
      if (part.inlineData?.data) {
        return {
          base64: part.inlineData.data,
          mimeType: part.inlineData.mimeType ?? 'image/png',
          caption,
        };
      }
    }

    lastError = caption
      ? `Model responded with text only: ${caption}`
      : 'No image data returned by Gemini.';
  }

  throw new Error(lastError);
}

export async function generateAiImage(params: {
  prompt: string;
  style?: AiStylePreset;
  aspect?: AiAspectOption;
}): Promise<AiGeneratedResult> {
  const cleanedPrompt = params.prompt.trim();
  if (!cleanedPrompt) {
    throw new Error('Please describe the image you want to generate.');
  }

  const style = params.style ?? 'none';
  const aspect = params.aspect ?? '1:1';
  const styledPrompt = buildStyledPrompt(cleanedPrompt, style);
  const { width, height } = getDimensionsForAspect(aspect);
  const geminiKey = await getGeminiApiKey();

  if (geminiKey) {
    const aspectHint =
      aspect === '1:1'
        ? 'square 1:1 composition'
        : aspect === '4:5'
          ? 'vertical 4:5 portrait composition'
          : 'widescreen 16:9 landscape composition';
    const fullPrompt = `${styledPrompt}. Render in a ${aspectHint}.`;

    const result = await callGeminiImageEndpoint(geminiKey, [{ text: fullPrompt }]);
    const persistedUri = await persistBase64Image(result.base64, result.mimeType);
    const measured = await measureImageUri(persistedUri, width, height);

    return {
      uri: persistedUri,
      width: measured.width,
      height: measured.height,
      provider: 'gemini',
      caption: result.caption,
    };
  }

  // Zero-config free fallback via Pollinations.ai when no Gemini key is set
  const seed = Math.floor(Math.random() * 999999);
  const encoded = encodeURIComponent(styledPrompt);
  const url = `https://image.pollinations.ai/prompt/${encoded}?width=${width}&height=${height}&nologo=true&seed=${seed}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(
      `AI image service returned HTTP ${response.status}. Try again or add a free Gemini API key.`
    );
  }

  const contentType = response.headers.get('content-type') ?? 'image/jpeg';
  if (!contentType.startsWith('image/')) {
    throw new Error(
      'AI image service did not return an image. Please try again or add a Gemini API key.'
    );
  }

  const buffer = await response.arrayBuffer();
  const base64 = arrayBufferToBase64(buffer);
  const persistedUri = await persistBase64Image(base64, contentType);
  const measured = await measureImageUri(persistedUri, width, height);

  return {
    uri: persistedUri,
    width: measured.width,
    height: measured.height,
    provider: 'pollinations',
  };
}

async function encodeUriToJpegBase64(uri: string): Promise<string> {
  const ctx = ImageManipulator.manipulate(uri, { maxWidth: 1024, maxHeight: 1024 });
  const rendered = await ctx.renderAsync();
  const saved = await rendered.saveAsync({
    format: SaveFormat.JPEG,
    compress: 0.85,
    base64: true,
  });

  if (saved.base64) {
    return saved.base64;
  }

  const response = await fetch(saved.uri);
  const buffer = await response.arrayBuffer();
  return arrayBufferToBase64(buffer);
}

export async function editAiImage(params: {
  sourceUri: string;
  instruction: string;
  fallbackWidth?: number;
  fallbackHeight?: number;
}): Promise<AiGeneratedResult> {
  const instruction = params.instruction.trim();
  if (!instruction) {
    throw new Error('Describe what you want to change in the image.');
  }

  const geminiKey = await getGeminiApiKey();
  if (!geminiKey) {
    throw new Error(
      'Add a free Google Gemini API key (key icon at top right) for pixel-level AI image editing, or apply a Smart Look below.'
    );
  }

  const sourceBase64 = await encodeUriToJpegBase64(params.sourceUri);
  const result = await callGeminiImageEndpoint(geminiKey, [
    {
      inlineData: {
        mimeType: 'image/jpeg',
        data: sourceBase64,
      },
    },
    {
      text: `Edit this image according to this instruction while preserving its core subject unless asked to replace it: ${instruction}`,
    },
  ]);

  const persistedUri = await persistBase64Image(result.base64, result.mimeType);
  const measured = await measureImageUri(
    persistedUri,
    params.fallbackWidth ?? 1024,
    params.fallbackHeight ?? 1024
  );

  return {
    uri: persistedUri,
    width: measured.width,
    height: measured.height,
    provider: 'gemini',
    caption: result.caption,
  };
}

export function inferSmartLookFromPrompt(prompt: string): SmartLookPreset {
  const p = prompt.toLowerCase();
  if (p.includes('black') || p.includes('white') || p.includes('mono') || p.includes('bw')) {
    return SMART_LOOK_PRESETS[3];
  }
  if (p.includes('warm') || p.includes('gold') || p.includes('sunset') || p.includes('sun')) {
    return SMART_LOOK_PRESETS[1];
  }
  if (p.includes('cool') || p.includes('blue') || p.includes('cyber') || p.includes('neon')) {
    return SMART_LOOK_PRESETS[2];
  }
  if (p.includes('blur') || p.includes('soft') || p.includes('dream') || p.includes('pastel')) {
    return SMART_LOOK_PRESETS[4];
  }
  if (p.includes('vivid') || p.includes('pop') || p.includes('vibrant') || p.includes('color')) {
    return SMART_LOOK_PRESETS[5];
  }
  return SMART_LOOK_PRESETS[0];
}
