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

export interface ShapeOptionItem {
  id: ShapeType;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  defaultColor: string;
}

export const SHAPE_OPTIONS: ShapeOptionItem[] = [
  { id: 'rectangle', label: 'Square', icon: 'square', defaultColor: '#111827' },
  { id: 'roundedRect', label: 'Rounded', icon: 'stop', defaultColor: '#4F46E5' },
  { id: 'circle', label: 'Circle', icon: 'ellipse', defaultColor: '#EC4899' },
  { id: 'ring', label: 'Frame Ring', icon: 'radio-button-off', defaultColor: '#4F46E5' },
  { id: 'pill', label: 'Pill', icon: 'tablet-landscape', defaultColor: '#0EA5E9' },
  { id: 'triangle', label: 'Triangle', icon: 'triangle', defaultColor: '#F59E0B' },
  { id: 'diamond', label: 'Diamond', icon: 'diamond', defaultColor: '#8B5CF6' },
  { id: 'pentagon', label: 'Pentagon', icon: 'shield', defaultColor: '#10B981' },
  { id: 'hexagon', label: 'Hexagon', icon: 'cube', defaultColor: '#0284C7' },
  { id: 'octagon', label: 'Octagon', icon: 'alert-circle', defaultColor: '#DC2626' },
  { id: 'star', label: 'Star', icon: 'star', defaultColor: '#EAB308' },
  { id: 'heart', label: 'Heart', icon: 'heart', defaultColor: '#E11D48' },
  { id: 'arch', label: 'Arch', icon: 'albums', defaultColor: '#7C3AED' },
  { id: 'arrowRight', label: 'Arrow', icon: 'arrow-forward-circle', defaultColor: '#111827' },
  { id: 'speechBubble', label: 'Callout', icon: 'chatbubble', defaultColor: '#2563EB' },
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
    id: 'badge-featured',
    name: 'Featured',
    label: 'FEATURED',
    kind: 'badge',
    defaultColor: '#4F46E5',
  },
  {
    id: 'badge-bts',
    name: 'Behind Scenes',
    label: 'BTS',
    kind: 'badge',
    defaultColor: '#0F766E',
  },
  {
    id: 'badge-promo',
    name: 'Special Offer',
    label: 'SPECIAL',
    kind: 'badge',
    defaultColor: '#E11D48',
  },
  {
    id: 'badge-collab',
    name: 'Collab',
    label: 'COLLAB ×',
    kind: 'badge',
    defaultColor: '#2563EB',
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
  {
    id: 'icon-lightning',
    name: 'Lightning',
    label: 'Bolt',
    kind: 'icon',
    defaultColor: '#EAB308',
    previewIcon: 'flash',
  },
  {
    id: 'icon-sun',
    name: 'Sunburst',
    label: 'Sun',
    kind: 'icon',
    defaultColor: '#F97316',
    previewIcon: 'sunny',
  },
  {
    id: 'icon-moon',
    name: 'Crescent',
    label: 'Moon',
    kind: 'icon',
    defaultColor: '#4F46E5',
    previewIcon: 'moon',
  },
  {
    id: 'icon-award',
    name: 'Award',
    label: 'Award',
    kind: 'icon',
    defaultColor: '#0D9488',
    previewIcon: 'trophy',
  },
  {
    id: 'icon-music',
    name: 'Audio',
    label: 'Audio',
    kind: 'icon',
    defaultColor: '#EC4899',
    previewIcon: 'musical-notes',
  },
  {
    id: 'icon-bookmark',
    name: 'Bookmark',
    label: 'Bookmark',
    kind: 'icon',
    defaultColor: '#2563EB',
    previewIcon: 'bookmark',
  },
  {
    id: 'icon-chat',
    name: 'Bubble',
    label: 'Chat',
    kind: 'icon',
    defaultColor: '#7C3AED',
    previewIcon: 'chatbubble-ellipses',
  },
  {
    id: 'icon-globe',
    name: 'Globe',
    label: 'Globe',
    kind: 'icon',
    defaultColor: '#0284C7',
    previewIcon: 'globe',
  },
];

export const FONT_OPTIONS: { id: FontFamilyOption; label: string; families: string[] }[] = [
  {
    id: 'Nunito',
    label: 'Nunito',
    families: Platform.select({
      ios: ['Nunito_700Bold', 'Nunito_400Regular', 'Nunito', 'Helvetica Neue'],
      android: ['Nunito_700Bold', 'Nunito_400Regular', 'Nunito', 'sans-serif'],
      default: ['Nunito_700Bold', 'Nunito_400Regular', 'Nunito', 'sans-serif'],
    }),
  },
  {
    id: 'System',
    label: 'Sans',
    families: Platform.select({
      ios: ['Helvetica Neue', 'System'],
      android: ['sans-serif', 'Roboto'],
      default: ['system-ui', 'sans-serif'],
    }),
  },
  {
    id: 'Serif',
    label: 'Classic Serif',
    families: Platform.select({
      ios: ['Georgia', 'Times New Roman'],
      android: ['serif'],
      default: ['Georgia', 'serif'],
    }),
  },
  {
    id: 'Monospace',
    label: 'Typewriter',
    families: Platform.select({
      ios: ['Menlo', 'Courier New'],
      android: ['monospace'],
      default: ['Courier New', 'monospace'],
    }),
  },
  {
    id: 'Condensed',
    label: 'Poster',
    families: Platform.select({
      ios: ['Avenir Next Condensed', 'Avenir Next'],
      android: ['sans-serif-condensed', 'sans-serif'],
      default: ['Arial Narrow', 'sans-serif'],
    }),
  },
  {
    id: 'Rounded',
    label: 'Rounded',
    families: Platform.select({
      ios: ['Avenir Next', 'Helvetica Neue'],
      android: ['sans-serif-medium', 'sans-serif'],
      default: ['Trebuchet MS', 'sans-serif'],
    }),
  },
  {
    id: 'Display',
    label: 'Display',
    families: Platform.select({
      ios: ['Impact', 'Arial-BoldMT'],
      android: ['sans-serif-black', 'sans-serif'],
      default: ['Impact', 'Arial Black', 'sans-serif'],
    }),
  },
  {
    id: 'Script',
    label: 'Script',
    families: Platform.select({
      ios: ['Snell Roundhand', 'Zapfino'],
      android: ['cursive', 'serif'],
      default: ['Brush Script MT', 'cursive'],
    }),
  },
  {
    id: 'Editorial',
    label: 'Editorial',
    families: Platform.select({
      ios: ['Didot', 'Baskerville'],
      android: ['serif'],
      default: ['Playfair Display', 'Georgia', 'serif'],
    }),
  },
  {
    id: 'Geometric',
    label: 'Geometric',
    families: Platform.select({
      ios: ['Futura', 'Avenir'],
      android: ['sans-serif-light', 'sans-serif'],
      default: ['Futura', 'Century Gothic', 'sans-serif'],
    }),
  },
  {
    id: 'Slab',
    label: 'Slab',
    families: Platform.select({
      ios: ['Rockwell', 'American Typewriter'],
      android: ['serif'],
      default: ['Rockwell', 'Courier New', 'serif'],
    }),
  },
];

export interface TextStylePreset {
  id: string;
  label: string;
  patch: Partial<{
    fontFamily: FontFamilyOption;
    bold: boolean;
    italic: boolean;
    underline: boolean;
    uppercase: boolean;
    letterSpacing: number;
    textShadow: boolean;
    backgroundHighlight: string | null;
  }>;
}

export const TEXT_STYLE_PRESETS: TextStylePreset[] = [
  {
    id: 'clean',
    label: 'Clean',
    patch: {
      bold: false,
      italic: false,
      underline: false,
      uppercase: false,
      letterSpacing: 0,
      textShadow: false,
      backgroundHighlight: null,
    },
  },
  {
    id: 'headline',
    label: 'Headline',
    patch: {
      fontFamily: 'Display',
      bold: true,
      italic: false,
      underline: false,
      uppercase: true,
      letterSpacing: 2,
      textShadow: false,
      backgroundHighlight: null,
    },
  },
  {
    id: 'editorial',
    label: 'Editorial',
    patch: {
      fontFamily: 'Editorial',
      bold: false,
      italic: true,
      underline: false,
      uppercase: false,
      letterSpacing: 1,
      textShadow: false,
      backgroundHighlight: null,
    },
  },
  {
    id: 'badge-tag',
    label: 'Highlight',
    patch: {
      fontFamily: 'Geometric',
      bold: true,
      italic: false,
      underline: false,
      uppercase: true,
      letterSpacing: 3,
      textShadow: false,
      backgroundHighlight: '#FDE047',
    },
  },
  {
    id: 'drop-shadow',
    label: 'Glow Shadow',
    patch: {
      bold: true,
      italic: false,
      underline: false,
      uppercase: false,
      letterSpacing: 1,
      textShadow: true,
      backgroundHighlight: null,
    },
  },
  {
    id: 'underlined',
    label: 'Signature',
    patch: {
      fontFamily: 'Script',
      bold: false,
      italic: false,
      underline: true,
      uppercase: false,
      letterSpacing: 0,
      textShadow: false,
      backgroundHighlight: null,
    },
  },
];

export function resolveFontFamilies(option: FontFamilyOption): string[] {
  const match = FONT_OPTIONS.find((item) => item.id === option);
  return match ? match.families : FONT_OPTIONS[0].families;
}
