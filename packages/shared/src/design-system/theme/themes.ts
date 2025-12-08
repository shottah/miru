/**
 * Miru Design System - Theme Definitions
 *
 * Light and dark theme objects using semantic colors from tokens.
 * These themes provide the resolved color values for each color mode.
 */

import { semanticColors, type SemanticColorKey } from "../tokens/colors";
import { spacing, type SpacingToken } from "../tokens/spacing";
import { radii, type RadiusToken } from "../tokens/radii";
import { lightShadows, darkShadows, type ShadowSize } from "../tokens/shadows";
import { textStyles, type TextStyleName } from "../tokens/typography";

// ============================================================================
// Color Mode Types
// ============================================================================

/**
 * Available color modes
 */
export type ColorMode = "light" | "dark";

// ============================================================================
// Theme Structure Types
// ============================================================================

/**
 * Semantic color keys (union of all possible color keys)
 */
type SemanticColorKeys = keyof typeof semanticColors.light;

/**
 * Semantic color values for a theme - uses string type for flexibility between light/dark
 */
export type ThemeColors = { readonly [K in SemanticColorKeys]: string };

/**
 * Complete theme object structure
 */
export interface Theme {
  /** The color mode of this theme */
  colorMode: ColorMode;
  /** Semantic color values resolved for this theme */
  colors: ThemeColors;
  /** Spacing scale values */
  spacing: typeof spacing;
  /** Border radius scale values */
  radii: typeof radii;
  /** Shadow definitions for this theme */
  shadows: typeof lightShadows | typeof darkShadows;
  /** Typography text styles */
  textStyles: typeof textStyles;
}

// ============================================================================
// Light Theme
// ============================================================================

/**
 * Light theme definition
 */
export const lightTheme: Theme = {
  colorMode: "light",
  colors: semanticColors.light,
  spacing,
  radii,
  shadows: lightShadows,
  textStyles,
};

// ============================================================================
// Dark Theme
// ============================================================================

/**
 * Dark theme definition
 */
export const darkTheme: Theme = {
  colorMode: "dark",
  colors: semanticColors.dark,
  spacing,
  radii,
  shadows: darkShadows,
  textStyles,
};

// ============================================================================
// Theme Map
// ============================================================================

/**
 * Map of color modes to theme objects
 */
export const themes: Record<ColorMode, Theme> = {
  light: lightTheme,
  dark: darkTheme,
};

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get a theme by color mode
 */
export function getTheme(colorMode: ColorMode): Theme {
  return themes[colorMode];
}

/**
 * Get a semantic color value for a specific color mode
 */
export function getThemeColor(
  colorKey: SemanticColorKey,
  colorMode: ColorMode
): string {
  return themes[colorMode].colors[colorKey];
}

/**
 * Get a spacing value
 */
export function getThemeSpacing(spacingKey: SpacingToken): number {
  return spacing[spacingKey];
}

/**
 * Get a radius value
 */
export function getThemeRadius(radiusKey: RadiusToken): number {
  return radii[radiusKey];
}

/**
 * Get a shadow for a specific color mode
 */
export function getThemeShadow(shadowSize: ShadowSize, colorMode: ColorMode) {
  return themes[colorMode].shadows[shadowSize];
}

/**
 * Get a text style
 */
export function getThemeTextStyle(styleName: TextStyleName) {
  return textStyles[styleName];
}

// ============================================================================
// Type Exports
// ============================================================================

export type { SemanticColorKey, SpacingToken, RadiusToken, ShadowSize, TextStyleName };
