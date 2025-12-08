/**
 * Miru Design System - useThemeColor Hook
 *
 * Hook for accessing individual semantic colors from the theme.
 */

import { useContext, useMemo } from "react";
import { ThemeContext, type SemanticColorKey } from "./ThemeContext";

/**
 * Hook to get a single resolved color value from the theme
 *
 * Takes a semantic color key and returns the resolved color string
 * for the current color mode.
 *
 * @param colorKey - The semantic color key to resolve
 * @returns The resolved color string (hex or rgba)
 *
 * @example
 * ```tsx
 * function PrimaryButton() {
 *   const backgroundColor = useThemeColor('buttonPrimary');
 *   const textColor = useThemeColor('textOnPrimary');
 *
 *   return (
 *     <Pressable style={{ backgroundColor }}>
 *       <Text style={{ color: textColor }}>Press Me</Text>
 *     </Pressable>
 *   );
 * }
 * ```
 *
 * @example
 * ```tsx
 * // Using in a styled component pattern
 * function Card({ children }) {
 *   const surface = useThemeColor('surface');
 *   const border = useThemeColor('border');
 *
 *   return (
 *     <View style={{
 *       backgroundColor: surface,
 *       borderColor: border,
 *       borderWidth: 1,
 *     }}>
 *       {children}
 *     </View>
 *   );
 * }
 * ```
 */
export function useThemeColor(colorKey: SemanticColorKey): string {
  const { colors } = useContext(ThemeContext);
  return colors[colorKey];
}

/**
 * Hook to get multiple resolved color values from the theme
 *
 * Takes an array of semantic color keys and returns an object
 * with the resolved color values.
 *
 * @param colorKeys - Array of semantic color keys to resolve
 * @returns Object mapping keys to resolved color strings
 *
 * @example
 * ```tsx
 * function ListItem() {
 *   const colors = useThemeColors(['surface', 'text', 'textSecondary', 'border']);
 *
 *   return (
 *     <View style={{
 *       backgroundColor: colors.surface,
 *       borderColor: colors.border,
 *     }}>
 *       <Text style={{ color: colors.text }}>Title</Text>
 *       <Text style={{ color: colors.textSecondary }}>Subtitle</Text>
 *     </View>
 *   );
 * }
 * ```
 */
export function useThemeColors<K extends SemanticColorKey>(
  colorKeys: K[]
): Record<K, string> {
  const { colors } = useContext(ThemeContext);

  return useMemo(() => {
    const result = {} as Record<K, string>;
    for (const key of colorKeys) {
      result[key] = colors[key];
    }
    return result;
  }, [colors, ...colorKeys]);
}

/**
 * Type export for consumers
 */
export type { SemanticColorKey };
