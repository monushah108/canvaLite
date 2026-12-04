import type { FilterPreset } from '@/types/canvas';

export interface CollageTileItem {
  id: string;
  imageUrl: string;
  overlayTint?: string;
  splitHalf?: boolean;
  badgeText?: string;
}

export interface ContentTypeItem {
  id: 'stickers' | 'images' | 'templates' | 'replays';
  label: string;
  tintBg: string;
  iconColor: string;
  borderColor: string;
}

export interface PopularCategoryItem {
  id: string;
  title: string;
  brand: 'facebook' | 'youtube' | 'instagram';
  width: number;
  height: number;
  gradientColors: [string, string];
}

export interface GamingFeedItem {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  filter: FilterPreset;
}

export const PAYWALL_COLLAGE_COLUMNS: CollageTileItem[][] = [
  [
    {
      id: 'c1-1',
      imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      badgeText: 'POP',
    },
    {
      id: 'c1-2',
      imageUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
      overlayTint: 'rgba(236, 72, 153, 0.22)',
    },
    {
      id: 'c1-3',
      imageUrl: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80',
      overlayTint: 'rgba(17, 24, 39, 0.12)',
    },
  ],
  [
    {
      id: 'c2-1',
      imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
      splitHalf: true,
    },
    {
      id: 'c2-2',
      imageUrl: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=400&q=80',
      overlayTint: 'rgba(245, 158, 11, 0.2)',
    },
    {
      id: 'c2-3',
      imageUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
      overlayTint: 'rgba(37, 99, 235, 0.16)',
    },
  ],
  [
    {
      id: 'c3-1',
      imageUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80',
      overlayTint: 'rgba(20, 184, 166, 0.25)',
    },
    {
      id: 'c3-2',
      imageUrl: 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=400&q=80',
      splitHalf: true,
    },
    {
      id: 'c3-3',
      imageUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
      overlayTint: 'rgba(124, 58, 237, 0.2)',
    },
  ],
];

export const TOON_PROMO_IMAGE =
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=500&q=80';

export const CONTENT_TYPES: ContentTypeItem[] = [
  {
    id: 'stickers',
    label: 'Stickers',
    tintBg: '#FDF2F8',
    iconColor: '#DB2777',
    borderColor: '#FCE7F3',
  },
  {
    id: 'images',
    label: 'Images',
    tintBg: '#F5F3FF',
    iconColor: '#7C3AED',
    borderColor: '#EDE9FE',
  },
  {
    id: 'templates',
    label: 'Templates',
    tintBg: '#FFF7ED',
    iconColor: '#EA580C',
    borderColor: '#FFEDD5',
  },
  {
    id: 'replays',
    label: 'Replays',
    tintBg: '#EFF6FF',
    iconColor: '#2563EB',
    borderColor: '#DBEAFE',
  },
];

export const POPULAR_CATEGORIES: PopularCategoryItem[] = [
  {
    id: 'cat-facebook',
    title: 'Facebook',
    brand: 'facebook',
    width: 1200,
    height: 630,
    gradientColors: ['#1877F2', '#0D5BD9'],
  },
  {
    id: 'cat-youtube',
    title: 'Youtube',
    brand: 'youtube',
    width: 1280,
    height: 720,
    gradientColors: ['#FF0000', '#DC2626'],
  },
  {
    id: 'cat-instagram',
    title: 'Instagram',
    brand: 'instagram',
    width: 1080,
    height: 1080,
    gradientColors: ['#F58529', '#DD2A7B'],
  },
];

export const GAMING_CONTENT_ITEMS: GamingFeedItem[] = [
  {
    id: 'gaming-1',
    title: 'Neon Arcade',
    subtitle: 'Cyber Glow Edit',
    imageUrl:
      'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80',
    filter: 'vivid',
  },
  {
    id: 'gaming-2',
    title: 'Stream Cover',
    subtitle: 'Esports Overlay',
    imageUrl:
      'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80',
    filter: 'cool',
  },
  {
    id: 'gaming-3',
    title: 'Setup Highlight',
    subtitle: 'RGB Studio Frame',
    imageUrl:
      'https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=600&q=80',
    filter: 'warm',
  },
];
