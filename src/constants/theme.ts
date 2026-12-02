import { Platform } from 'react-native';
import type { CanvasPreset, FilterPreset, FontFamilyOption, ShapeType } from '@/types/canvas';

export const THEME = {
  bg: '#F8F9FA',
  surface: '#FFFFFF',
  surfaceSubtle: '#F3F4F6',
  border: '#E5E7EB',
  borderStrong: '#D1D5DB',
  textPrimary: '#111827',
  textSecondary: '#4B5563',
  textMuted: '#6B7280',
  accent: '#111827',
  accentText: '#FFFFFF',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  guideLine: '#111827',
} as const;

export const CANVAS_PRESETS: CanvasPreset[] = [
  {
    id: 'ig-post',
    label: 'Instagram Post',
    subtitle: '1080 × 1080',
    width: 1080,
    height: 1080,
    aspectRatioLabel: '1:1',
  },
  {
    id: 'story',
    label: 'Story',
    subtitle: '1080 × 1920',
    width: 1080,
    height: 1920,
    aspectRatioLabel: '9:16',
  },
  {
    id: 'yt-thumb',
    label: 'YouTube Thumbnail',
    subtitle: '1280 × 720',
    width: 1280,
    height: 720,
    aspectRatioLabel: '16:9',
  },
  {
    id: 'a4-print',
    label: 'A4 Print',
    subtitle: '1240 × 1754',
    width: 1240,
    height: 1754,
    aspectRatioLabel: 'A4',
  },
];

export const COLOR_PALETTE: string[] = [
  '#111827',
  '#374151',
  '#6B7280',
  '#9CA3AF',
  '#E5E7EB',
  '#FFFFFF',
  '#B91C1C',
  '#D97706',
  '#059669',
  '#0284C7',
  '#4338CA',
  '#7C3AED',
  '#F5D0FE',
  '#FEF3C7',
  '#D1FAE5',
  '#DBEAFE',
];

export const BACKGROUND_SWATCHES: string[] = [
  '#FFFFFF',
  '#F9FAFB',
  '#F3F4F6',
  '#E5E7EB',
  '#111827',
  '#1F2937',
  '#FEF3C7',
  '#FCE7F3',
  '#DBEAFE',
  '#DCFCE7',
  '#F5EFE6',
  '#E2E8F0',
];

export const FILTER_OPTIONS: { id: FilterPreset; label: string }[] = [
  { id: 'original', label: 'Original' },
  { id: 'vivid', label: 'Vivid' },
  { id: 'mono', label: 'Mono' },
  { id: 'warm', label: 'Warm' },
  { id: 'cool', label: 'Cool' },
  { id: 'fade', label: 'Fade' },
];

export const SHAPE_OPTIONS: { id: ShapeType; label: string }[] = [
  { id: 'rectangle', label: 'Square' },
  { id: 'roundedRect', label: 'Rounded' },
  { id: 'circle', label: 'Circle' },
  { id: 'triangle', label: 'Triangle' },
  { id: 'star', label: 'Star' },
  { id: 'pill', label: 'Pill' },
];

export const FONT_OPTIONS: { id: FontFamilyOption; label: string; families: string[] }[] = [
  {
    id: 'System',
    label: 'Sans',
    families: Platform.select({
      ios: ['Helvetica Neue', 'System'],
      android: ['sans-serif', 'Roboto'],
      default: ['sans-serif'],
    }),
  },
  {
    id: 'Serif',
    label: 'Serif',
    families: Platform.select({
      ios: ['Georgia', 'Times New Roman'],
      android: ['serif'],
      default: ['serif'],
    }),
  },
  {
    id: 'Monospace',
    label: 'Mono',
    families: Platform.select({
      ios: ['Menlo', 'Courier New'],
      android: ['monospace'],
      default: ['monospace'],
    }),
  },
  {
    id: 'Condensed',
    label: 'Editorial',
    families: Platform.select({
      ios: ['Avenir Next Condensed', 'Avenir Next'],
      android: ['sans-serif-condensed', 'sans-serif'],
      default: ['sans-serif'],
    }),
  },
];

export function resolveFontFamilies(option: FontFamilyOption): string[] {
  const match = FONT_OPTIONS.find((item) => item.id === option);
  return match ? match.families : FONT_OPTIONS[0].families;
}
