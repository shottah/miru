/**
 * Miru Design System - Shadow Tokens
 *
 * Platform-specific shadow definitions with accent glow effects
 * for React Native + Web cross-platform support.
 */

import { purple, sakura, cyan, ocean, sunset } from "./colors";

// ============================================================================
// Types
// ============================================================================

/**
 * iOS shadow style (React Native)
 */
export interface IOSShadow {
  shadowColor: string;
  shadowOffset: { width: number; height: number };
  shadowOpacity: number;
  shadowRadius: number;
}

/**
 * Android shadow style (React Native)
 */
export interface AndroidShadow {
  elevation: number;
  shadowColor?: string;
}

/**
 * Web shadow style (CSS box-shadow)
 */
export interface WebShadow {
  boxShadow: string;
}

/**
 * Combined cross-platform shadow
 */
export interface PlatformShadow {
  ios: IOSShadow;
  android: AndroidShadow;
  web: WebShadow;
}

/**
 * Shadow size tokens
 */
export type ShadowSize = "sm" | "md" | "lg" | "xl" | "2xl";

/**
 * Accent shadow colors
 */
export type AccentShadowColor = "purple" | "sakura" | "cyan" | "ocean" | "sunset";

// ============================================================================
// Light Mode Shadows
// ============================================================================

/**
 * Light mode shadow definitions
 */
export const lightShadows: Record<ShadowSize, PlatformShadow> = {
  sm: {
    ios: {
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
    },
    android: {
      elevation: 2,
      shadowColor: "#000000",
    },
    web: {
      boxShadow: "0px 1px 2px rgba(0, 0, 0, 0.05)",
    },
  },
  md: {
    ios: {
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
    },
    android: {
      elevation: 4,
      shadowColor: "#000000",
    },
    web: {
      boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.06), 0px 4px 6px rgba(0, 0, 0, 0.04)",
    },
  },
  lg: {
    ios: {
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
    },
    android: {
      elevation: 8,
      shadowColor: "#000000",
    },
    web: {
      boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.06), 0px 8px 16px rgba(0, 0, 0, 0.06)",
    },
  },
  xl: {
    ios: {
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.12,
      shadowRadius: 16,
    },
    android: {
      elevation: 12,
      shadowColor: "#000000",
    },
    web: {
      boxShadow: "0px 8px 16px rgba(0, 0, 0, 0.08), 0px 16px 32px rgba(0, 0, 0, 0.08)",
    },
  },
  "2xl": {
    ios: {
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.15,
      shadowRadius: 24,
    },
    android: {
      elevation: 16,
      shadowColor: "#000000",
    },
    web: {
      boxShadow: "0px 12px 24px rgba(0, 0, 0, 0.1), 0px 24px 48px rgba(0, 0, 0, 0.1)",
    },
  },
};

// ============================================================================
// Dark Mode Shadows
// ============================================================================

/**
 * Dark mode shadow definitions
 * Shadows are more subtle in dark mode with slightly different offsets
 */
export const darkShadows: Record<ShadowSize, PlatformShadow> = {
  sm: {
    ios: {
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.3,
      shadowRadius: 2,
    },
    android: {
      elevation: 2,
      shadowColor: "#000000",
    },
    web: {
      boxShadow: "0px 1px 2px rgba(0, 0, 0, 0.4)",
    },
  },
  md: {
    ios: {
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.4,
      shadowRadius: 4,
    },
    android: {
      elevation: 4,
      shadowColor: "#000000",
    },
    web: {
      boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.35), 0px 4px 6px rgba(0, 0, 0, 0.25)",
    },
  },
  lg: {
    ios: {
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.5,
      shadowRadius: 8,
    },
    android: {
      elevation: 8,
      shadowColor: "#000000",
    },
    web: {
      boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.4), 0px 8px 16px rgba(0, 0, 0, 0.3)",
    },
  },
  xl: {
    ios: {
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.6,
      shadowRadius: 16,
    },
    android: {
      elevation: 12,
      shadowColor: "#000000",
    },
    web: {
      boxShadow: "0px 8px 16px rgba(0, 0, 0, 0.45), 0px 16px 32px rgba(0, 0, 0, 0.35)",
    },
  },
  "2xl": {
    ios: {
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.7,
      shadowRadius: 24,
    },
    android: {
      elevation: 16,
      shadowColor: "#000000",
    },
    web: {
      boxShadow: "0px 12px 24px rgba(0, 0, 0, 0.5), 0px 24px 48px rgba(0, 0, 0, 0.4)",
    },
  },
};

// ============================================================================
// Accent Glow Shadows
// ============================================================================

/**
 * Accent color definitions for glows
 */
const accentColors: Record<AccentShadowColor, string> = {
  purple: purple[500],
  sakura: sakura[500],
  cyan: cyan[500],
  ocean: ocean[400],
  sunset: sunset[500],
};

/**
 * Convert hex to RGB values
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 0, g: 0, b: 0 };
}

/**
 * Create an accent glow shadow (for special emphasis)
 */
function createAccentGlow(
  color: AccentShadowColor,
  size: ShadowSize
): PlatformShadow {
  const hexColor = accentColors[color];
  const rgb = hexToRgb(hexColor);

  const configs: Record<ShadowSize, { blur: number; spread: number; opacity: number }> = {
    sm: { blur: 8, spread: 0, opacity: 0.3 },
    md: { blur: 16, spread: 2, opacity: 0.35 },
    lg: { blur: 24, spread: 4, opacity: 0.4 },
    xl: { blur: 32, spread: 6, opacity: 0.45 },
    "2xl": { blur: 48, spread: 8, opacity: 0.5 },
  };

  const config = configs[size];

  return {
    ios: {
      shadowColor: hexColor,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: config.opacity,
      shadowRadius: config.blur / 2,
    },
    android: {
      elevation: Math.floor(config.blur / 4),
      shadowColor: hexColor,
    },
    web: {
      boxShadow: `0px 0px ${config.blur}px ${config.spread}px rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${config.opacity})`,
    },
  };
}

/**
 * Pre-generated accent glow shadows for each color
 */
export const accentGlows: Record<AccentShadowColor, Record<ShadowSize, PlatformShadow>> = {
  purple: {
    sm: createAccentGlow("purple", "sm"),
    md: createAccentGlow("purple", "md"),
    lg: createAccentGlow("purple", "lg"),
    xl: createAccentGlow("purple", "xl"),
    "2xl": createAccentGlow("purple", "2xl"),
  },
  sakura: {
    sm: createAccentGlow("sakura", "sm"),
    md: createAccentGlow("sakura", "md"),
    lg: createAccentGlow("sakura", "lg"),
    xl: createAccentGlow("sakura", "xl"),
    "2xl": createAccentGlow("sakura", "2xl"),
  },
  cyan: {
    sm: createAccentGlow("cyan", "sm"),
    md: createAccentGlow("cyan", "md"),
    lg: createAccentGlow("cyan", "lg"),
    xl: createAccentGlow("cyan", "xl"),
    "2xl": createAccentGlow("cyan", "2xl"),
  },
  ocean: {
    sm: createAccentGlow("ocean", "sm"),
    md: createAccentGlow("ocean", "md"),
    lg: createAccentGlow("ocean", "lg"),
    xl: createAccentGlow("ocean", "xl"),
    "2xl": createAccentGlow("ocean", "2xl"),
  },
  sunset: {
    sm: createAccentGlow("sunset", "sm"),
    md: createAccentGlow("sunset", "md"),
    lg: createAccentGlow("sunset", "lg"),
    xl: createAccentGlow("sunset", "xl"),
    "2xl": createAccentGlow("sunset", "2xl"),
  },
};

// ============================================================================
// Combined Shadows Export
// ============================================================================

/**
 * All shadows organized by theme
 */
export const shadows = {
  light: lightShadows,
  dark: darkShadows,
  glow: accentGlows,
} as const;

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get shadow for a specific platform and size
 */
export function getShadow(
  size: ShadowSize,
  theme: "light" | "dark" = "light",
  platform: "ios" | "android" | "web" = "ios"
): IOSShadow | AndroidShadow | WebShadow {
  const themeShadows = theme === "light" ? lightShadows : darkShadows;
  return themeShadows[size][platform];
}

/**
 * Get iOS shadow styles
 */
export function getIOSShadow(
  size: ShadowSize,
  theme: "light" | "dark" = "light"
): IOSShadow {
  const themeShadows = theme === "light" ? lightShadows : darkShadows;
  return themeShadows[size].ios;
}

/**
 * Get Android shadow styles
 */
export function getAndroidShadow(
  size: ShadowSize,
  theme: "light" | "dark" = "light"
): AndroidShadow {
  const themeShadows = theme === "light" ? lightShadows : darkShadows;
  return themeShadows[size].android;
}

/**
 * Get Web shadow styles
 */
export function getWebShadow(
  size: ShadowSize,
  theme: "light" | "dark" = "light"
): WebShadow {
  const themeShadows = theme === "light" ? lightShadows : darkShadows;
  return themeShadows[size].web;
}

/**
 * Get accent glow shadow for a specific platform
 */
export function getAccentGlow(
  color: AccentShadowColor,
  size: ShadowSize,
  platform: "ios" | "android" | "web" = "ios"
): IOSShadow | AndroidShadow | WebShadow {
  return accentGlows[color][size][platform];
}

/**
 * Create a custom shadow with a specific color
 */
export function createCustomShadow(config: {
  color: string;
  offsetX?: number;
  offsetY?: number;
  blur: number;
  spread?: number;
  opacity?: number;
}): PlatformShadow {
  const {
    color,
    offsetX = 0,
    offsetY = 4,
    blur,
    spread = 0,
    opacity = 0.2,
  } = config;

  const rgb = hexToRgb(color);

  return {
    ios: {
      shadowColor: color,
      shadowOffset: { width: offsetX, height: offsetY },
      shadowOpacity: opacity,
      shadowRadius: blur / 2,
    },
    android: {
      elevation: Math.max(1, Math.floor(blur / 4)),
      shadowColor: color,
    },
    web: {
      boxShadow: `${offsetX}px ${offsetY}px ${blur}px ${spread}px rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${opacity})`,
    },
  };
}

/**
 * Combine multiple shadows (web only - returns combined boxShadow)
 */
export function combineShadows(...webShadows: WebShadow[]): WebShadow {
  return {
    boxShadow: webShadows.map((s) => s.boxShadow).join(", "),
  };
}

/**
 * Create inner shadow (inset) for web
 */
export function createInnerShadow(config: {
  color?: string;
  offsetX?: number;
  offsetY?: number;
  blur?: number;
  spread?: number;
}): WebShadow {
  const {
    color = "#000000",
    offsetX = 0,
    offsetY = 2,
    blur = 4,
    spread = 0,
  } = config;

  const rgb = hexToRgb(color);

  return {
    boxShadow: `inset ${offsetX}px ${offsetY}px ${blur}px ${spread}px rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.1)`,
  };
}

// ============================================================================
// Platform-Select Helper
// ============================================================================

/**
 * Select shadow based on platform (for use with React Native's Platform.select pattern)
 */
export function platformSelectShadow(
  shadow: PlatformShadow,
  platform: "ios" | "android" | "web"
): IOSShadow | AndroidShadow | WebShadow {
  return shadow[platform];
}

// ============================================================================
// Type Exports
// ============================================================================

export type Shadows = {
  light: typeof lightShadows;
  dark: typeof darkShadows;
  glow: typeof accentGlows;
};
