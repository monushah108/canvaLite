import type { FilterPreset } from '@/types/canvas';

export interface ContentTypeItem {
  id: 'elements' | 'fonts' | 'images' | 'stickers';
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

export const CONTENT_TYPES: ContentTypeItem[] = [
  {
    id: 'elements',
    label: 'Elements',
    tintBg: '#EEF2FF',
    iconColor: '#4F46E5',
    borderColor: '#E0E7FF',
  },
  {
    id: 'fonts',
    label: 'Fonts',
    tintBg: '#FDF2F8',
    iconColor: '#DB2777',
    borderColor: '#FCE7F3',
  },
  {
    id: 'images',
    label: 'Images',
    tintBg: '#EFF6FF',
    iconColor: '#2563EB',
    borderColor: '#DBEAFE',
  },
  {
    id: 'stickers',
    label: 'Stickers',
    tintBg: '#FFF7ED',
    iconColor: '#EA580C',
    borderColor: '#FFEDD5',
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
