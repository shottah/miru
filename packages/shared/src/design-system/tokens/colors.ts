/**
 * Miru Design System - Color Tokens
 *
 * Anime-inspired "Vibrant Playful" color palette with semantic mappings
 * for React Native + Web cross-platform support.
 */

// ============================================================================
// Color Types
// ============================================================================

/**
 * A color value (hex string or rgba)
 */
export type ColorValue = string;

/**
 * Tonal variation scale (50-900)
 */
export interface TonalScale {
  50: ColorValue;
  100: ColorValue;
  200: ColorValue;
  300: ColorValue;
  400: ColorValue;
  500: ColorValue;
  600: ColorValue;
  700: ColorValue;
  800: ColorValue;
  900: ColorValue;
}

/**
 * Color token identifier
 */
export type ColorToken = keyof typeof palette | keyof typeof semanticColors.light;

/**
 * Semantic color key for theme-aware colors
 */
export type SemanticColorKey = keyof typeof semanticColors.light;

// ============================================================================
// Core Color Palette
// ============================================================================

/**
 * Primary: Miru Purple - The signature color representing discovery and wonder
 */
export const purple: TonalScale = {
  50: "#F5F0FF",
  100: "#EBE0FF",
  200: "#D6C2FF",
  300: "#C2A3FF",
  400: "#AD85FF",
  500: "#9B66FF", // Primary
  600: "#7C52CC",
  700: "#5D3D99",
  800: "#3E2966",
  900: "#1F1433",
};

/**
 * Secondary: Sakura Pink - Soft, warm accent for interactions and highlights
 */
export const sakura: TonalScale = {
  50: "#FFF0F5",
  100: "#FFE0EB",
  200: "#FFC2D7",
  300: "#FFA3C3",
  400: "#FF85AF",
  500: "#FF6BA3", // Secondary
  600: "#CC5582",
  700: "#994062",
  800: "#662A41",
  900: "#331521",
};

/**
 * Tertiary: Ocean Blue - Cool, calming accent for information and navigation
 */
export const ocean: TonalScale = {
  50: "#E6F5FF",
  100: "#CCEBFF",
  200: "#99D6FF",
  300: "#66C2FF",
  400: "#33AAFF", // Tertiary
  500: "#0099FF",
  600: "#007ACC",
  700: "#005C99",
  800: "#003D66",
  900: "#001F33",
};

/**
 * Accent: Neon Cyan - Cyberpunk-inspired highlights for special elements
 */
export const cyan: TonalScale = {
  50: "#E0FFFF",
  100: "#B3FFFF",
  200: "#80FFFF",
  300: "#4DFFFF",
  400: "#1AFFFF",
  500: "#00FFFF", // Neon Cyan
  600: "#00CCCC",
  700: "#009999",
  800: "#006666",
  900: "#003333",
};

/**
 * Accent: Sunset Orange - Energetic warmth for calls-to-action
 */
export const sunset: TonalScale = {
  50: "#FFF5EB",
  100: "#FFEBD6",
  200: "#FFD6AD",
  300: "#FFC285",
  400: "#FFAD5C",
  500: "#FF8C24", // Sunset Orange
  600: "#CC701D",
  700: "#995416",
  800: "#66380E",
  900: "#331C07",
};

/**
 * Success: Matcha Green - Natural, balanced success states
 */
export const matcha: TonalScale = {
  50: "#E8F5E9",
  100: "#C8E6C9",
  200: "#A5D6A7",
  300: "#81C784",
  400: "#66BB6A",
  500: "#4CAF50", // Matcha Green
  600: "#43A047",
  700: "#388E3C",
  800: "#2E7D32",
  900: "#1B5E20",
};

/**
 * Error: Ruby Red - Bold, clear error states
 */
export const ruby: TonalScale = {
  50: "#FFEBEE",
  100: "#FFCDD2",
  200: "#EF9A9A",
  300: "#E57373",
  400: "#EF5350",
  500: "#F44336", // Ruby Red
  600: "#E53935",
  700: "#D32F2F",
  800: "#C62828",
  900: "#B71C1C",
};

/**
 * Neutral: Slate grays for text and backgrounds
 */
export const neutral: TonalScale = {
  50: "#FAFAFA",
  100: "#F5F5F5",
  200: "#EEEEEE",
  300: "#E0E0E0",
  400: "#BDBDBD",
  500: "#9E9E9E",
  600: "#757575",
  700: "#616161",
  800: "#424242",
  900: "#212121",
};

// ============================================================================
// Rating Colors
// ============================================================================

/**
 * Rating colors for score visualization (1-5 or percentage-based)
 */
export const rating = {
  excellent: "#22c55e", // 80-100%
  good: "#84cc16", // 60-79%
  average: "#eab308", // 40-59%
  belowAverage: "#f97316", // 20-39%
  poor: "#ef4444", // 0-19%
} as const;

/**
 * Get rating color based on score (0-100)
 */
export function getRatingColor(score: number): ColorValue {
  if (score >= 80) return rating.excellent;
  if (score >= 60) return rating.good;
  if (score >= 40) return rating.average;
  if (score >= 20) return rating.belowAverage;
  return rating.poor;
}

// ============================================================================
// Interaction Colors
// ============================================================================

/**
 * Colors for user interaction indicators
 */
export const interactions = {
  heart: "#FF6B6B", // Like/favorite
  eye: "#4ECDC4", // Watched/seen
  bookmark: "#FFE66D", // Saved/watchlist
} as const;

// ============================================================================
// Full Palette Export
// ============================================================================

export const palette = {
  purple,
  sakura,
  ocean,
  cyan,
  sunset,
  matcha,
  ruby,
  neutral,
  rating,
  interactions,

  // Utility colors
  white: "#FFFFFF",
  black: "#000000",
  transparent: "transparent",
} as const;

// ============================================================================
// Semantic Colors (Theme-aware)
// ============================================================================

export const semanticColors = {
  light: {
    // Background colors
    background: neutral[50],
    backgroundSecondary: neutral[100],
    backgroundTertiary: neutral[200],
    backgroundElevated: "#FFFFFF",
    backgroundOverlay: "rgba(0, 0, 0, 0.5)",

    // Surface colors (cards, sheets)
    surface: "#FFFFFF",
    surfaceSecondary: neutral[50],
    surfaceTertiary: neutral[100],

    // Text colors
    text: neutral[900],
    textSecondary: neutral[600],
    textTertiary: neutral[500],
    textQuaternary: neutral[400],
    textInverse: "#FFFFFF",
    textOnPrimary: "#FFFFFF",
    textOnSecondary: "#FFFFFF",

    // Primary brand colors
    primary: purple[500],
    primaryLight: purple[400],
    primaryDark: purple[600],
    primarySubtle: purple[100],

    // Secondary brand colors
    secondary: sakura[500],
    secondaryLight: sakura[400],
    secondaryDark: sakura[600],
    secondarySubtle: sakura[100],

    // Tertiary brand colors
    tertiary: ocean[400],
    tertiaryLight: ocean[300],
    tertiaryDark: ocean[500],
    tertiarySubtle: ocean[100],

    // Accent colors
    accent: cyan[500],
    accentSubtle: cyan[100],
    accentWarm: sunset[500],
    accentWarmSubtle: sunset[100],

    // Semantic states
    success: matcha[500],
    successLight: matcha[400],
    successDark: matcha[600],
    successSubtle: matcha[100],

    warning: sunset[500],
    warningLight: sunset[400],
    warningDark: sunset[600],
    warningSubtle: sunset[100],

    error: ruby[500],
    errorLight: ruby[400],
    errorDark: ruby[600],
    errorSubtle: ruby[100],

    info: ocean[400],
    infoLight: ocean[300],
    infoDark: ocean[500],
    infoSubtle: ocean[100],

    // Border colors
    border: neutral[200],
    borderSecondary: neutral[300],
    borderFocus: purple[500],
    borderError: ruby[500],

    // Interactive element colors
    buttonPrimary: purple[500],
    buttonPrimaryPressed: purple[600],
    buttonSecondary: sakura[500],
    buttonSecondaryPressed: sakura[600],
    buttonDisabled: neutral[300],
    buttonTextDisabled: neutral[500],

    // Input colors
    inputBackground: "#FFFFFF",
    inputBorder: neutral[300],
    inputBorderFocus: purple[500],
    inputPlaceholder: neutral[400],

    // Icon colors
    icon: neutral[700],
    iconSecondary: neutral[500],
    iconTertiary: neutral[400],
    iconOnPrimary: "#FFFFFF",

    // Divider
    divider: neutral[200],

    // Skeleton/loading
    skeleton: neutral[200],
    skeletonHighlight: neutral[100],

    // Tab bar
    tabBarBackground: "#FFFFFF",
    tabBarBorder: neutral[200],
    tabBarActive: purple[500],
    tabBarInactive: neutral[500],

    // Navigation
    headerBackground: "#FFFFFF",
    headerText: neutral[900],
    headerIcon: neutral[700],
  },
  dark: {
    // Background colors
    background: "#0A0A0F",
    backgroundSecondary: "#12121A",
    backgroundTertiary: "#1A1A24",
    backgroundElevated: "#1E1E28",
    backgroundOverlay: "rgba(0, 0, 0, 0.7)",

    // Surface colors (cards, sheets)
    surface: "#16161F",
    surfaceSecondary: "#1C1C26",
    surfaceTertiary: "#22222E",

    // Text colors
    text: "#FFFFFF",
    textSecondary: neutral[300],
    textTertiary: neutral[400],
    textQuaternary: neutral[500],
    textInverse: neutral[900],
    textOnPrimary: "#FFFFFF",
    textOnSecondary: "#FFFFFF",

    // Primary brand colors
    primary: purple[400],
    primaryLight: purple[300],
    primaryDark: purple[500],
    primarySubtle: "rgba(155, 102, 255, 0.15)",

    // Secondary brand colors
    secondary: sakura[400],
    secondaryLight: sakura[300],
    secondaryDark: sakura[500],
    secondarySubtle: "rgba(255, 107, 163, 0.15)",

    // Tertiary brand colors
    tertiary: ocean[400],
    tertiaryLight: ocean[300],
    tertiaryDark: ocean[500],
    tertiarySubtle: "rgba(51, 170, 255, 0.15)",

    // Accent colors
    accent: cyan[400],
    accentSubtle: "rgba(0, 255, 255, 0.15)",
    accentWarm: sunset[400],
    accentWarmSubtle: "rgba(255, 140, 36, 0.15)",

    // Semantic states
    success: matcha[400],
    successLight: matcha[300],
    successDark: matcha[500],
    successSubtle: "rgba(76, 175, 80, 0.15)",

    warning: sunset[400],
    warningLight: sunset[300],
    warningDark: sunset[500],
    warningSubtle: "rgba(255, 140, 36, 0.15)",

    error: ruby[400],
    errorLight: ruby[300],
    errorDark: ruby[500],
    errorSubtle: "rgba(244, 67, 54, 0.15)",

    info: ocean[400],
    infoLight: ocean[300],
    infoDark: ocean[500],
    infoSubtle: "rgba(51, 170, 255, 0.15)",

    // Border colors
    border: "rgba(255, 255, 255, 0.1)",
    borderSecondary: "rgba(255, 255, 255, 0.15)",
    borderFocus: purple[400],
    borderError: ruby[400],

    // Interactive element colors
    buttonPrimary: purple[500],
    buttonPrimaryPressed: purple[400],
    buttonSecondary: sakura[500],
    buttonSecondaryPressed: sakura[400],
    buttonDisabled: neutral[700],
    buttonTextDisabled: neutral[500],

    // Input colors
    inputBackground: "#1A1A24",
    inputBorder: "rgba(255, 255, 255, 0.1)",
    inputBorderFocus: purple[400],
    inputPlaceholder: neutral[500],

    // Icon colors
    icon: neutral[200],
    iconSecondary: neutral[400],
    iconTertiary: neutral[500],
    iconOnPrimary: "#FFFFFF",

    // Divider
    divider: "rgba(255, 255, 255, 0.1)",

    // Skeleton/loading
    skeleton: "#2A2A36",
    skeletonHighlight: "#3A3A46",

    // Tab bar
    tabBarBackground: "#0A0A0F",
    tabBarBorder: "rgba(255, 255, 255, 0.1)",
    tabBarActive: purple[400],
    tabBarInactive: neutral[500],

    // Navigation
    headerBackground: "#0A0A0F",
    headerText: "#FFFFFF",
    headerIcon: neutral[200],
  },
} as const;

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get semantic color for the specified theme
 */
export function getSemanticColor(
  key: SemanticColorKey,
  theme: "light" | "dark" = "light"
): ColorValue {
  return semanticColors[theme][key];
}

/**
 * Add alpha/opacity to a hex color
 */
export function withOpacity(color: ColorValue, opacity: number): ColorValue {
  // Handle rgba colors
  if (color.startsWith("rgba")) {
    return color.replace(/[\d.]+\)$/, `${opacity})`);
  }

  // Handle hex colors
  if (color.startsWith("#")) {
    const hex = color.replace("#", "");
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }

  return color;
}

/**
 * Get a tonal variation of a color scale
 */
export function getTonalColor(
  scale: TonalScale,
  tone: keyof TonalScale
): ColorValue {
  return scale[tone];
}

// ============================================================================
// Theme Type
// ============================================================================

export type Theme = "light" | "dark";
export type SemanticColors = typeof semanticColors.light;
