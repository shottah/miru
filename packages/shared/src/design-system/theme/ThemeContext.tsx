/**
 * Miru Design System - Theme Context
 *
 * React context for providing theme values throughout the component tree.
 * Designed to work with external state management (like Zustand) for color mode.
 */

import { createContext } from "react";
import type { Theme, ColorMode } from "./themes";
import { lightTheme, darkTheme, getTheme } from "./themes";
import type { SemanticColorKey } from "../tokens/colors";
import type { SpacingToken } from "../tokens/spacing";
import type { RadiusToken } from "../tokens/radii";
import type { ShadowSize, PlatformShadow } from "../tokens/shadows";
import type { TextStyleName, PlatformTextStyle } from "../tokens/typography";

// ============================================================================
// Context Value Types
// ============================================================================

/**
 * Theme context value interface
 * Provides access to all theme values and helper functions
 */
export interface ThemeContextValue {
  /** The current color mode */
  colorMode: ColorMode;
  /** Whether dark mode is active */
  isDark: boolean;
  /** The complete theme object */
  theme: Theme;
  /** Semantic colors resolved for current theme */
  colors: Theme["colors"];
  /** Spacing scale */
  spacing: Theme["spacing"];
  /** Border radius scale */
  radii: Theme["radii"];
  /** Shadow definitions for current theme */
  shadows: Theme["shadows"];
  /** Typography text styles */
  textStyles: Theme["textStyles"];
  /** Get a specific color value */
  getColor: (key: SemanticColorKey) => string;
  /** Get a specific spacing value */
  getSpacing: (key: SpacingToken) => number;
  /** Get a specific radius value */
  getRadius: (key: RadiusToken) => number;
  /** Get a specific shadow */
  getShadow: (size: ShadowSize) => PlatformShadow;
  /** Get a specific text style */
  getTextStyle: (name: TextStyleName) => PlatformTextStyle;
}

// ============================================================================
// Theme Creation Helper
// ============================================================================

/**
 * Create a complete theme context value from a color mode
 */
export function createThemeContextValue(colorMode: ColorMode): ThemeContextValue {
  const theme = getTheme(colorMode);
  const isDark = colorMode === "dark";

  return {
    colorMode,
    isDark,
    theme,
    colors: theme.colors,
    spacing: theme.spacing,
    radii: theme.radii,
    shadows: theme.shadows,
    textStyles: theme.textStyles,
    getColor: (key: SemanticColorKey) => theme.colors[key],
    getSpacing: (key: SpacingToken) => theme.spacing[key],
    getRadius: (key: RadiusToken) => theme.radii[key],
    getShadow: (size: ShadowSize) => theme.shadows[size],
    getTextStyle: (name: TextStyleName) => theme.textStyles[name],
  };
}

// ============================================================================
// Default Context Value
// ============================================================================

/**
 * Default theme context value (light theme)
 * Used when no ThemeProvider is present
 */
const defaultContextValue: ThemeContextValue = createThemeContextValue("light");

// ============================================================================
// Theme Context
// ============================================================================

/**
 * React context for theme values
 */
export const ThemeContext = createContext<ThemeContextValue>(defaultContextValue);

/**
 * Display name for React DevTools
 */
ThemeContext.displayName = "MiruThemeContext";

// ============================================================================
// Type Re-exports
// ============================================================================

export type {
  Theme,
  ColorMode,
  SemanticColorKey,
  SpacingToken,
  RadiusToken,
  ShadowSize,
  PlatformShadow,
  TextStyleName,
  PlatformTextStyle,
};
