import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ThemeStore {
  isDark: boolean;
  toggle: () => void;
  setDark: (isDark: boolean) => void;
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      isDark: false,
      toggle: () =>
        set((state) => {
          const newValue = !state.isDark;
          document.documentElement.classList.toggle('dark', newValue);
          return { isDark: newValue };
        }),
      setDark: (isDark) =>
        set(() => {
          document.documentElement.classList.toggle('dark', isDark);
          return { isDark };
        }),
    }),
    { name: 'sloonflow-theme' },
  ),
);
