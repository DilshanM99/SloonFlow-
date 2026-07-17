import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Hex maps for selected colors
export const COLOR_MAPS: Record<string, { primary: string; hover: string; darkPrimary: string }> = {
  indigo: { primary: '#4F46E5', hover: '#4338CA', darkPrimary: '#818CF8' },
  purple: { primary: '#8B5CF6', hover: '#7C3AED', darkPrimary: '#A78BFA' },
  rose: { primary: '#EC4899', hover: '#DB2777', darkPrimary: '#F472B6' },
  sage: { primary: '#10B981', hover: '#059669', darkPrimary: '#34D399' },
  gold: { primary: '#D97706', hover: '#B45309', darkPrimary: '#F59E0B' },
};

interface ThemeStore {
  isDark: boolean;
  primaryColor: string; // 'indigo', 'purple', 'rose', 'sage', 'gold'
  toggle: () => void;
  setDark: (isDark: boolean) => void;
  setPrimaryColor: (color: string) => void;
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set, get) => ({
      isDark: false,
      primaryColor: 'indigo', // Indigo default
      toggle: () =>
        set((state) => {
          const newValue = !state.isDark;
          document.documentElement.classList.toggle('dark', newValue);
          // Apply active dynamic theme variables to document properties
          const colorObj = COLOR_MAPS[state.primaryColor];
          const activeColor = newValue ? colorObj.darkPrimary : colorObj.primary;
          document.documentElement.style.setProperty('--primary', activeColor);
          document.documentElement.style.setProperty('--primary-hover', colorObj.hover);
          document.documentElement.style.setProperty('--ring', activeColor);
          return { isDark: newValue };
        }),
      setDark: (isDark) =>
        set((state) => {
          document.documentElement.classList.toggle('dark', isDark);
          const colorObj = COLOR_MAPS[state.primaryColor];
          const activeColor = isDark ? colorObj.darkPrimary : colorObj.primary;
          document.documentElement.style.setProperty('--primary', activeColor);
          document.documentElement.style.setProperty('--primary-hover', colorObj.hover);
          document.documentElement.style.setProperty('--ring', activeColor);
          return { isDark };
        }),
      setPrimaryColor: (color) =>
        set((state) => {
          const colorObj = COLOR_MAPS[color] || COLOR_MAPS.indigo;
          const activeColor = state.isDark ? colorObj.darkPrimary : colorObj.primary;
          document.documentElement.style.setProperty('--primary', activeColor);
          document.documentElement.style.setProperty('--primary-hover', colorObj.hover);
          document.documentElement.style.setProperty('--ring', activeColor);
          return { primaryColor: color };
        }),
    }),
    { name: 'sloonflow-theme' },
  ),
);
