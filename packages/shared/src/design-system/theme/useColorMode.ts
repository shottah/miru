/**
 * Miru Design System - useColorMode Hook
 *
 * Hook for accessing just the color mode information from theme context.
 */

import { useContext } from "react";
import { ThemeContext, type ColorMode } from "./ThemeContext";

/**
 * Return type for useColorMode hook
 */
export interface UseColorModeResult {
  /** The current color mode ('light' | 'dark') */
  colorMode: ColorMode;
  /** Whether the current mode is dark */
  isDark: boolean;
  /** Whether the current mode is light */
  isLight: boolean;
}

/**
 * Hook to access color mode information
 *
 * Returns the current color mode and boolean flags for easy conditionals.
 * This is a lighter alternative to useTheme when you only need mode info.
 *
 * @returns UseColorModeResult - Color mode and boolean flags
 *
 * @example
 * ```tsx
 * function ThemedIcon() {
 *   const { isDark, colorMode } = useColorMode();
 *
 *   return (
 *     <Icon
 *       name="moon"
 *       color={isDark ? '#FFFFFF' : '#000000'}
 *       accessibilityLabel={`Currently in ${colorMode} mode`}
 *     />
 *   );
 * }
 * ```
 *
 * @example
 * ```tsx
 * // Conditional styling based on mode
 * function StatusBar() {
 *   const { isDark } = useColorMode();
 *
 *   return (
 *     <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
 *   );
 * }
 * ```
 *
 * @example
 * ```tsx
 * // Using isLight for explicit light mode checks
 * function Background() {
 *   const { isLight } = useColorMode();
 *
 *   return (
 *     <View style={{
 *       backgroundColor: isLight ? '#FAFAFA' : '#0A0A0F',
 *     }} />
 *   );
 * }
 * ```
 */
export function useColorMode(): UseColorModeResult {
  const { colorMode, isDark } = useContext(ThemeContext);

  return {
    colorMode,
    isDark,
    isLight: !isDark,
  };
}

/**
 * Type export for consumers
 */
export type { ColorMode };
