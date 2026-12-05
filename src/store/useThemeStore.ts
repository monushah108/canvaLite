import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

export type ThemeMode = 'dark' | 'light';

const THEME_STORAGE_KEY = '@canvalite_theme_mode_v1';

export interface AppThemeColors {
  bg: string;
  surface: string;
  surfaceSubtle: string;
  border: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentText: string;
  danger: string;
  guideLine: string;
}

const DARK_COLORS: AppThemeColors = {
  bg: '#0B0D12',
  surface: '#141821',
  surfaceSubtle: '#1C2230',
  border: '#272E3F',
  borderStrong: '#364056',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  accent: '#F8FAFC',
  accentText: '#0B0D12',
  danger: '#F87171',
  guideLine: '#818CF8',
};

const LIGHT_COLORS: AppThemeColors = {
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
  guideLine: '#6366F1',
};

interface ThemeState {
  mode: ThemeMode;
  hydrated: boolean;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
  hydrateTheme: () => Promise<void>;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: 'dark',
  hydrated: false,

  setMode: (mode) => {
    set({ mode });
    void AsyncStorage.setItem(THEME_STORAGE_KEY, mode).catch(() => {});
  },

  toggleMode: () => {
    const next: ThemeMode = get().mode === 'dark' ? 'light' : 'dark';
    set({ mode: next });
    void AsyncStorage.setItem(THEME_STORAGE_KEY, next).catch(() => {});
  },

  hydrateTheme: async () => {
    if (get().hydrated) return;
    try {
      const saved = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') {
        set({ mode: saved, hydrated: true });
        return;
      }
    } catch {
      // Fallback to default classic dark mode
    }
    set({ hydrated: true });
  },
}));

export function useAppTheme() {
  const mode = useThemeStore((s) => s.mode);
  const toggleMode = useThemeStore((s) => s.toggleMode);
  const setMode = useThemeStore((s) => s.setMode);
  const isDark = mode === 'dark';

  return {
    mode,
    isDark,
    toggleMode,
    setMode,
    colors: isDark ? DARK_COLORS : LIGHT_COLORS,
  };
}
