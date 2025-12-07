import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Appearance, ColorSchemeName } from 'react-native';

import { zustandStorage } from '@/lib/storage';

export type ThemePreference = 'system' | 'light' | 'dark';

interface ThemeState {
  // Persisted state
  themePreference: ThemePreference;

  // Non-persisted (transient) state
  systemColorScheme: ColorSchemeName;

  // Actions
  setThemePreference: (preference: ThemePreference) => void;
  setSystemColorScheme: (scheme: ColorSchemeName) => void;

  // Derived getters
  getColorScheme: () => 'light' | 'dark';
  getIsDark: () => boolean;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      themePreference: 'system',
      systemColorScheme: Appearance.getColorScheme(),

      setThemePreference: (preference) => set({ themePreference: preference }),
      setSystemColorScheme: (scheme) => set({ systemColorScheme: scheme }),

      getColorScheme: () => {
        const { themePreference, systemColorScheme } = get();
        if (themePreference === 'system') {
          return systemColorScheme === 'dark' ? 'dark' : 'light';
        }
        return themePreference;
      },

      getIsDark: () => get().getColorScheme() === 'dark',
    }),
    {
      name: 'theme',
      storage: createJSONStorage(() => zustandStorage),
      partialize: (state) => ({
        themePreference: state.themePreference,
      }),
    }
  )
);

// Subscribe to system appearance changes
Appearance.addChangeListener(({ colorScheme }) => {
  useThemeStore.getState().setSystemColorScheme(colorScheme);
});
