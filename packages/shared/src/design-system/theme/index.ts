/**
 * Miru Design System - Theme Exports
 *
 * Barrel export for the theme system including provider, hooks, and types.
 */

// ============================================================================
// Theme Definitions
// ============================================================================

export {
  // Theme objects
  lightTheme,
  darkTheme,
  themes,
  // Helper functions
  getTheme,
  getThemeColor,
  getThemeSpacing,
  getThemeRadius,
  getThemeShadow,
  getThemeTextStyle,
  // Types
  type ColorMode,
  type Theme,
} from "./themes";

// ============================================================================
// Theme Context
// ============================================================================

export {
  // Context
  ThemeContext,
  // Helper
  createThemeContextValue,
  // Types
  type ThemeContextValue,
} from "./ThemeContext";

// ============================================================================
// Theme Provider
// ============================================================================

export { ThemeProvider, type ThemeProviderProps } from "./ThemeProvider";

// ============================================================================
// Hooks
// ============================================================================

export { useTheme } from "./useTheme";
export { useColorMode, type UseColorModeResult } from "./useColorMode";
export { useThemeColor, useThemeColors } from "./useThemeColor";

// ============================================================================
// Re-exported Token Types
// ============================================================================

export type {
  SemanticColorKey,
  SpacingToken,
  RadiusToken,
  ShadowSize,
  TextStyleName,
} from "./themes";
