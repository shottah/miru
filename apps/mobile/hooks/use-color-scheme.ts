import { useThemeStore } from '@/stores/theme-store';

/**
 * Returns the current color scheme ('light' or 'dark').
 * Respects the user's theme preference stored in Zustand.
 */
export function useColorScheme(): 'light' | 'dark' {
  const themePreference = useThemeStore((state) => state.themePreference);
  const systemColorScheme = useThemeStore((state) => state.systemColorScheme);

  if (themePreference === 'system') {
    return systemColorScheme === 'dark' ? 'dark' : 'light';
  }
  return themePreference;
}
