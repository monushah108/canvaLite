import { Platform } from 'react-native';
import type { Ionicons } from '@expo/vector-icons';
import type {
  BackgroundGradient,
  BackgroundPattern,
  CanvasPreset,
  CreativeBackdropPreset,
  FilterPreset,
  FontFamilyOption,
  ShapeType,
  StickerId,
} from '@/types/canvas';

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
    id: 'ig-portrait',
    label: 'IG Portrait',
    subtitle: '1080 × 1350',
    width: 1080,
    height: 1350,
    aspectRatioLabel: '4:5',
  },
  {
    id: 'story',
    label: 'Story / Reel',
    subtitle: '1080 × 1920',
    width: 1080,
    height: 1920,
    aspectRatioLabel: '9:16',
  },
  {
    id: 'yt-thumb',
    label: 'YouTube Cover',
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
  '#C2410C',
  '#D97706',
  '#059669',
  '#0284C7',
  '#4338CA',
  '#7C3AED',
  '#BE185D',
  '#FEF3C7',
  '#D1FAE5',
  '#DBEAFE',
  '#FCE7F3',
];

export const BACKGROUND_SWATCHES: string[] = [
  '#FFFFFF',
  '#FAF7F2',
  '#F5EFE6',
  '#F3F4F6',
  '#E2E8F0',
  '#111827',
  '#27221E',
  '#1F2937',
  '#FEF3C7',
  '#FCE7F3',
  '#DBEAFE',
  '#DCFCE7',
  '#EDE9FE',
  '#FFE4E6',
  '#3F6212',
  '#C2410C',
];

export const BACKGROUND_GRADIENTS: BackgroundGradient[] = [
  {
    id: 'sunset-aura',
    label: 'Sunset Aura',
    colors: ['#FDE68A', '#F9A8D4'],
    direction: 'diagonal',
    glowColor: 'rgba(249, 115, 22, 0.35)',
  },
  {
    id: 'warm-linen',
    label: 'Warm Linen',
    colors: ['#FAF7F2', '#EADBC8'],
    direction: 'vertical',
    glowColor: 'rgba(217, 119, 6, 0.16)',
  },
  {
    id: 'soft-peach',
    label: 'Peach Glow',
    colors: ['#FFF1E6', '#FAD2E1'],
    direction: 'diagonal',
    glowColor: 'rgba(236, 72, 153, 0.22)',
  },
  {
    id: 'matcha-mist',
    label: 'Matcha',
    colors: ['#ECFDF5', '#A7F3D0'],
    direction: 'vertical',
    glowColor: 'rgba(16, 185, 129, 0.22)',
  },
  {
    id: 'morning-sky',
    label: 'Electric Sky',
    colors: ['#EFF6FF', '#93C5FD'],
    direction: 'diagonal',
    glowColor: 'rgba(59, 130, 246, 0.28)',
  },
  {
    id: 'lavender-haze',
    label: 'Lavender Aura',
    colors: ['#F5F3FF', '#C4B5FD'],
    direction: 'diagonal',
    glowColor: 'rgba(139, 92, 246, 0.28)',
  },
  {
    id: 'cyber-dusk',
    label: 'Cyber Dusk',
    colors: ['#4C1D95', '#DB2777'],
    direction: 'diagonal',
    glowColor: 'rgba(56, 189, 248, 0.32)',
  },
  {
    id: 'midnight-ink',
    label: 'Midnight Aura',
    colors: ['#1E293B', '#030712'],
    direction: 'vertical',
    glowColor: 'rgba(99, 102, 241, 0.28)',
  },
];

export const BACKGROUND_PATTERNS: { id: BackgroundPattern; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'dots', label: 'Dot Grid' },
  { id: 'grid', label: 'Line Grid' },
  { id: 'stripes', label: 'Stripes' },
  { id: 'rings', label: 'Aura Rings' },
];

export const CREATIVE_BACKDROPS: CreativeBackdropPreset[] = [
  {
    id: 'backdrop-holo',
    label: 'Holo Silk',
    imageUrl:
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=900&q=80',
    overlayColor: 'rgba(255, 255, 255, 0.12)',
  },
  {
    id: 'backdrop-pastel',
    label: 'Pastel Wave',
    imageUrl:
      'https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=900&q=80',
    overlayColor: 'rgba(255, 255, 255, 0.08)',
  },
  {
    id: 'backdrop-clouds',
    label: 'Dream Clouds',
    imageUrl:
      'https://images.unsplash.com/photo-1534088568595-a066f410bcda?auto=format&fit=crop&w=900&q=80',
    overlayColor: 'rgba(255, 255, 255, 0.14)',
  },
  {
    id: 'backdrop-sunlight',
    label: 'Warm Shadow',
    imageUrl:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80',
    overlayColor: 'rgba(255, 255, 255, 0.18)',
  },
  {
    id: 'backdrop-neon',
    label: 'Neon Bokeh',
    imageUrl:
      'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=900&q=80',
    overlayColor: 'rgba(17, 24, 39, 0.15)',
  },
  {
    id: 'backdrop-paper',
    label: 'Stone Paper',
    imageUrl:
      'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=900&q=80',
    overlayColor: 'rgba(255, 255, 255, 0.22)',
  },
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

export interface StickerCatalogItem {
  id: StickerId;
  name: string;
  label: string;
  kind: 'badge' | 'icon';
  defaultColor: string;
  previewIcon?: keyof typeof Ionicons.glyphMap;
}

export const STICKER_CATALOG: StickerCatalogItem[] = [
  {
    id: 'badge-new-post',
    name: 'New Post',
    label: 'NEW POST',
    kind: 'badge',
    defaultColor: '#111827',
  },
  {
    id: 'badge-link-bio',
    name: 'Link in Bio',
    label: 'LINK IN BIO',
    kind: 'badge',
    defaultColor: '#111827',
  },
  {
    id: 'badge-save-this',
    name: 'Save This',
    label: 'SAVE THIS',
    kind: 'badge',
    defaultColor: '#27221E',
  },
  {
    id: 'badge-swipe-up',
    name: 'Swipe Up',
    label: 'SWIPE →',
    kind: 'badge',
    defaultColor: '#111827',
  },
  {
    id: 'badge-out-now',
    name: 'Out Now',
    label: 'OUT NOW',
    kind: 'badge',
    defaultColor: '#C2410C',
  },
  {
    id: 'badge-limited',
    name: 'Limited',
    label: 'LIMITED DROP',
    kind: 'badge',
    defaultColor: '#BE185D',
  },
  {
    id: 'badge-tap-here',
    name: 'Tap Here',
    label: 'TAP HERE',
    kind: 'badge',
    defaultColor: '#0284C7',
  },
  {
    id: 'badge-qa',
    name: 'Q&A',
    label: 'ASK ME Q&A',
    kind: 'badge',
    defaultColor: '#7C3AED',
  },
  {
    id: 'icon-sparkle',
    name: 'Sparkle',
    label: 'Sparkle',
    kind: 'icon',
    defaultColor: '#D97706',
    previewIcon: 'sparkles',
  },
  {
    id: 'icon-heart',
    name: 'Heart',
    label: 'Heart',
    kind: 'icon',
    defaultColor: '#DC2626',
    previewIcon: 'heart',
  },
  {
    id: 'icon-verified',
    name: 'Verified',
    label: 'Verified',
    kind: 'icon',
    defaultColor: '#0284C7',
    previewIcon: 'checkmark-circle',
  },
  {
    id: 'icon-pin',
    name: 'Location',
    label: 'Location',
    kind: 'icon',
    defaultColor: '#111827',
    previewIcon: 'location',
  },
  {
    id: 'icon-arrow',
    name: 'Arrow',
    label: 'Arrow',
    kind: 'icon',
    defaultColor: '#111827',
    previewIcon: 'arrow-forward',
  },
  {
    id: 'icon-starburst',
    name: 'Starburst',
    label: 'Starburst',
    kind: 'icon',
    defaultColor: '#059669',
    previewIcon: 'star',
  },
  {
    id: 'icon-fire',
    name: 'Trending',
    label: 'Trending',
    kind: 'icon',
    defaultColor: '#EA580C',
    previewIcon: 'flame',
  },
  {
    id: 'icon-crown',
    name: 'Crown',
    label: 'Crown',
    kind: 'icon',
    defaultColor: '#CA8A04',
    previewIcon: 'ribbon',
  },
  {
    id: 'icon-camera',
    name: 'Snapshot',
    label: 'Snapshot',
    kind: 'icon',
    defaultColor: '#111827',
    previewIcon: 'camera',
  },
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
