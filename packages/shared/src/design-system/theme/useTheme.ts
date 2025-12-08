/**
 * Miru Design System - useTheme Hook
 *
 * Hook for consuming the complete theme object from context.
 */

import { useContext } from "react";
import { ThemeContext, type ThemeContextValue } from "./ThemeContext";

/**
 * Hook to access the full theme context
 *
 * Returns the complete theme context value including colors, spacing,
 * radii, shadows, and helper functions.
 *
 * @returns ThemeContextValue - The complete theme context
 *
 * @example
 * ```tsx
 * function Card() {
 *   const { colors, spacing, radii, getShadow } = useTheme();
 *
 *   return (
 *     <View
 *       style={{
 *         backgroundColor: colors.surface,
 *         padding: spacing.lg,
 *         borderRadius: radii.lg,
 *         ...getShadow('md').ios,
 *       }}
 *     >
 *       <Text style={{ color: colors.text }}>Card Content</Text>
 *     </View>
 *   );
 * }
 * ```
 *
 * @example
 * ```tsx
 * // Access specific values
 * function MyComponent() {
 *   const { colorMode, isDark, getColor, getSpacing } = useTheme();
 *
 *   return (
 *     <View style={{
 *       backgroundColor: getColor('background'),
 *       padding: getSpacing('lg'),
 *     }}>
 *       <Text>{isDark ? 'Dark Mode' : 'Light Mode'}</Text>
 *     </View>
 *   );
 * }
 * ```
 */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);

  if (__DEV__ && context === undefined) {
    console.warn(
      "[Miru Design System] useTheme must be used within a ThemeProvider. " +
        "Using default light theme."
    );
  }

  return context;
}

/**
 * Type export for consumers
 */
export type { ThemeContextValue };
