/**
 * Miru Design System - Typography Tokens
 *
 * Platform-aware typography system with pre-composed text styles
 * for React Native + Web cross-platform support.
 */

// ============================================================================
// Platform Detection
// ============================================================================

/**
 * Platform type for typography selection
 */
export type Platform = "ios" | "android" | "web";

/**
 * Detect current platform (can be overridden at runtime)
 */
export function detectPlatform(): Platform {
  // Check for React Native Platform module pattern
  if (typeof navigator !== "undefined") {
    const userAgent = navigator.userAgent || "";
    if (/iPhone|iPad|iPod/.test(userAgent)) return "ios";
    if (/Android/.test(userAgent)) return "android";
  }
  return "web";
}

// ============================================================================
// Font Families
// ============================================================================

/**
 * Font family definitions per platform
 * SF Pro Rounded is preferred for the playful aesthetic
 */
export const fontFamilies = {
  ios: {
    regular: "SF Pro Rounded",
    medium: "SF Pro Rounded",
    semibold: "SF Pro Rounded",
    bold: "SF Pro Rounded",
    display: "SF Pro Rounded",
    mono: "SF Mono",
  },
  android: {
    regular: "Roboto",
    medium: "Roboto",
    semibold: "Roboto",
    bold: "Roboto",
    display: "Roboto",
    mono: "Roboto Mono",
  },
  web: {
    regular:
      '"SF Pro Rounded", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    medium:
      '"SF Pro Rounded", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    semibold:
      '"SF Pro Rounded", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    bold: '"SF Pro Rounded", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    display:
      '"SF Pro Rounded", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    mono: '"SF Mono", "Fira Code", "Fira Mono", Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
  },
} as const;

/**
 * Get font family for the current platform
 */
export function getFontFamily(
  variant: keyof (typeof fontFamilies)["ios"],
  platform?: Platform
): string {
  const p = platform ?? detectPlatform();
  return fontFamilies[p][variant];
}

// ============================================================================
// Font Sizes
// ============================================================================

/**
 * Font size scale in pixels
 * Based on a slightly condensed scale optimized for mobile readability
 */
export const fontSizes = {
  /** 11px - Tiny labels, badges */
  xs: 11,
  /** 13px - Small text, captions */
  sm: 13,
  /** 15px - Secondary body text */
  md: 15,
  /** 16px - Primary body text */
  base: 16,
  /** 18px - Large body text, small headings */
  lg: 18,
  /** 20px - Subheadings */
  xl: 20,
  /** 24px - Section headings */
  "2xl": 24,
  /** 30px - Page headings */
  "3xl": 30,
  /** 36px - Large headings */
  "4xl": 36,
  /** 48px - Hero text, display */
  "5xl": 48,
} as const;

export type FontSize = keyof typeof fontSizes;

// ============================================================================
// Font Weights
// ============================================================================

/**
 * Font weight scale
 * Note: React Native uses string values, web can use numeric
 */
export const fontWeights = {
  /** 400 - Regular text */
  normal: "400",
  /** 500 - Medium emphasis */
  medium: "500",
  /** 600 - Semi-bold emphasis */
  semibold: "600",
  /** 700 - Bold emphasis */
  bold: "700",
  /** 800 - Extra bold, display text */
  extrabold: "800",
} as const;

export type FontWeight = keyof typeof fontWeights;

/**
 * Numeric font weights for web
 */
export const fontWeightsNumeric = {
  normal: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
  extrabold: 800,
} as const;

// ============================================================================
// Line Heights
// ============================================================================

/**
 * Line height multipliers
 */
export const lineHeights = {
  /** 1.0 - Tight, single line elements */
  none: 1,
  /** 1.25 - Compact text blocks */
  tight: 1.25,
  /** 1.375 - Slightly condensed */
  snug: 1.375,
  /** 1.5 - Default body text */
  normal: 1.5,
  /** 1.625 - Comfortable reading */
  relaxed: 1.625,
  /** 2.0 - Very loose, for large display text */
  loose: 2,
} as const;

export type LineHeight = keyof typeof lineHeights;

/**
 * Calculate line height in pixels
 */
export function getLineHeight(
  fontSize: number,
  lineHeight: LineHeight
): number {
  return Math.round(fontSize * lineHeights[lineHeight]);
}

// ============================================================================
// Letter Spacing
// ============================================================================

/**
 * Letter spacing values in pixels
 */
export const letterSpacing = {
  /** -0.5px - Tight headlines */
  tighter: -0.5,
  /** -0.25px - Slightly tight */
  tight: -0.25,
  /** 0px - Normal */
  normal: 0,
  /** 0.25px - Slightly wide */
  wide: 0.25,
  /** 0.5px - Wide, for small caps */
  wider: 0.5,
  /** 1px - Very wide, for labels */
  widest: 1,
} as const;

export type LetterSpacing = keyof typeof letterSpacing;

// ============================================================================
// Pre-composed Text Styles
// ============================================================================

/**
 * Base text style structure
 */
export interface TextStyle {
  fontSize: number;
  fontWeight: string;
  lineHeight: number;
  letterSpacing: number;
  fontFamily?: string;
}

/**
 * Text style with platform-specific font family
 */
export interface PlatformTextStyle extends TextStyle {
  ios: TextStyle & { fontFamily: string };
  android: TextStyle & { fontFamily: string };
  web: TextStyle & { fontFamily: string };
}

/**
 * Create a platform-aware text style
 */
function createTextStyle(config: {
  fontSize: FontSize;
  fontWeight: FontWeight;
  lineHeight: LineHeight;
  letterSpacing: LetterSpacing;
  fontVariant?: keyof (typeof fontFamilies)["ios"];
}): PlatformTextStyle {
  const {
    fontSize,
    fontWeight,
    lineHeight,
    letterSpacing: ls,
    fontVariant = "regular",
  } = config;

  const size = fontSizes[fontSize];
  const weight = fontWeights[fontWeight];
  const height = getLineHeight(size, lineHeight);
  const spacing = letterSpacing[ls];

  const base: TextStyle = {
    fontSize: size,
    fontWeight: weight,
    lineHeight: height,
    letterSpacing: spacing,
  };

  return {
    ...base,
    ios: { ...base, fontFamily: fontFamilies.ios[fontVariant] },
    android: { ...base, fontFamily: fontFamilies.android[fontVariant] },
    web: { ...base, fontFamily: fontFamilies.web[fontVariant] },
  };
}

/**
 * Pre-composed text styles for common use cases
 */
export const textStyles = {
  // Display styles (hero text, large headings)
  display: createTextStyle({
    fontSize: "5xl",
    fontWeight: "extrabold",
    lineHeight: "tight",
    letterSpacing: "tighter",
    fontVariant: "display",
  }),

  // Heading styles
  heading1: createTextStyle({
    fontSize: "4xl",
    fontWeight: "bold",
    lineHeight: "tight",
    letterSpacing: "tight",
    fontVariant: "bold",
  }),

  heading2: createTextStyle({
    fontSize: "3xl",
    fontWeight: "bold",
    lineHeight: "tight",
    letterSpacing: "tight",
    fontVariant: "bold",
  }),

  heading3: createTextStyle({
    fontSize: "2xl",
    fontWeight: "semibold",
    lineHeight: "snug",
    letterSpacing: "normal",
    fontVariant: "semibold",
  }),

  heading4: createTextStyle({
    fontSize: "xl",
    fontWeight: "semibold",
    lineHeight: "snug",
    letterSpacing: "normal",
    fontVariant: "semibold",
  }),

  heading5: createTextStyle({
    fontSize: "lg",
    fontWeight: "semibold",
    lineHeight: "snug",
    letterSpacing: "normal",
    fontVariant: "semibold",
  }),

  // Body styles
  bodyLarge: createTextStyle({
    fontSize: "lg",
    fontWeight: "normal",
    lineHeight: "relaxed",
    letterSpacing: "normal",
    fontVariant: "regular",
  }),

  body: createTextStyle({
    fontSize: "base",
    fontWeight: "normal",
    lineHeight: "normal",
    letterSpacing: "normal",
    fontVariant: "regular",
  }),

  bodySmall: createTextStyle({
    fontSize: "md",
    fontWeight: "normal",
    lineHeight: "normal",
    letterSpacing: "normal",
    fontVariant: "regular",
  }),

  // UI element styles
  label: createTextStyle({
    fontSize: "sm",
    fontWeight: "medium",
    lineHeight: "none",
    letterSpacing: "wide",
    fontVariant: "medium",
  }),

  labelLarge: createTextStyle({
    fontSize: "base",
    fontWeight: "medium",
    lineHeight: "none",
    letterSpacing: "normal",
    fontVariant: "medium",
  }),

  caption: createTextStyle({
    fontSize: "sm",
    fontWeight: "normal",
    lineHeight: "normal",
    letterSpacing: "normal",
    fontVariant: "regular",
  }),

  captionSmall: createTextStyle({
    fontSize: "xs",
    fontWeight: "normal",
    lineHeight: "normal",
    letterSpacing: "wide",
    fontVariant: "regular",
  }),

  // Button styles
  buttonLarge: createTextStyle({
    fontSize: "lg",
    fontWeight: "semibold",
    lineHeight: "none",
    letterSpacing: "normal",
    fontVariant: "semibold",
  }),

  button: createTextStyle({
    fontSize: "base",
    fontWeight: "semibold",
    lineHeight: "none",
    letterSpacing: "normal",
    fontVariant: "semibold",
  }),

  buttonSmall: createTextStyle({
    fontSize: "sm",
    fontWeight: "semibold",
    lineHeight: "none",
    letterSpacing: "wide",
    fontVariant: "semibold",
  }),

  // Special styles
  overline: createTextStyle({
    fontSize: "xs",
    fontWeight: "semibold",
    lineHeight: "none",
    letterSpacing: "widest",
    fontVariant: "semibold",
  }),

  quote: createTextStyle({
    fontSize: "lg",
    fontWeight: "normal",
    lineHeight: "relaxed",
    letterSpacing: "normal",
    fontVariant: "regular",
  }),

  code: createTextStyle({
    fontSize: "sm",
    fontWeight: "normal",
    lineHeight: "normal",
    letterSpacing: "normal",
    fontVariant: "mono",
  }),

  // Tab bar
  tabLabel: createTextStyle({
    fontSize: "xs",
    fontWeight: "medium",
    lineHeight: "none",
    letterSpacing: "normal",
    fontVariant: "medium",
  }),

  // Navigation
  navTitle: createTextStyle({
    fontSize: "lg",
    fontWeight: "semibold",
    lineHeight: "none",
    letterSpacing: "normal",
    fontVariant: "semibold",
  }),

  // Badge/chip
  badge: createTextStyle({
    fontSize: "xs",
    fontWeight: "semibold",
    lineHeight: "none",
    letterSpacing: "wide",
    fontVariant: "semibold",
  }),
} as const;

export type TextStyleName = keyof typeof textStyles;

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get a text style for a specific platform
 */
export function getTextStyle(
  styleName: TextStyleName,
  platform?: Platform
): TextStyle & { fontFamily: string } {
  const p = platform ?? detectPlatform();
  return textStyles[styleName][p];
}

/**
 * Create custom text style from tokens
 */
export function createCustomTextStyle(config: {
  fontSize: FontSize;
  fontWeight: FontWeight;
  lineHeight: LineHeight;
  letterSpacing?: LetterSpacing;
  platform?: Platform;
}): TextStyle {
  const {
    fontSize,
    fontWeight,
    lineHeight,
    letterSpacing: ls = "normal",
    platform,
  } = config;

  const p = platform ?? detectPlatform();
  const size = fontSizes[fontSize];

  return {
    fontSize: size,
    fontWeight: fontWeights[fontWeight],
    lineHeight: getLineHeight(size, lineHeight),
    letterSpacing: letterSpacing[ls],
    fontFamily: getFontFamily("regular", p),
  };
}

// ============================================================================
// Typography Types Export
// ============================================================================

export type Typography = {
  fontFamilies: typeof fontFamilies;
  fontSizes: typeof fontSizes;
  fontWeights: typeof fontWeights;
  lineHeights: typeof lineHeights;
  letterSpacing: typeof letterSpacing;
  textStyles: typeof textStyles;
};
