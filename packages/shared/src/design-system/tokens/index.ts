/**
 * Miru Design System - Token Exports
 *
 * Barrel export for all design system tokens.
 * Import from '@miru/shared/design-system/tokens' or individual files.
 */

// ============================================================================
// Colors
// ============================================================================

export {
  // Color scales
  purple,
  sakura,
  ocean,
  cyan,
  sunset,
  matcha,
  ruby,
  neutral,
  // Special purpose colors
  rating,
  interactions,
  // Full palette
  palette,
  // Semantic colors
  semanticColors,
  // Helper functions
  getRatingColor,
  getSemanticColor,
  withOpacity,
  getTonalColor,
  // Types
  type ColorValue,
  type TonalScale,
  type ColorToken,
  type SemanticColorKey,
  type Theme,
  type SemanticColors,
} from "./colors";

// ============================================================================
// Typography
// ============================================================================

export {
  // Platform detection
  detectPlatform,
  // Font definitions
  fontFamilies,
  getFontFamily,
  // Scales
  fontSizes,
  fontWeights,
  fontWeightsNumeric,
  lineHeights,
  letterSpacing,
  // Pre-composed styles
  textStyles,
  // Helper functions
  getLineHeight,
  getTextStyle,
  createCustomTextStyle,
  // Types
  type Platform,
  type FontSize,
  type FontWeight,
  type LineHeight,
  type LetterSpacing,
  type TextStyle,
  type PlatformTextStyle,
  type TextStyleName,
  type Typography,
} from "./typography";

// ============================================================================
// Spacing
// ============================================================================

export {
  // Base unit
  SPACING_BASE,
  // Scales
  spacing,
  negativeSpacing,
  // Semantic spacing
  semanticSpacing,
  // Insets
  insets,
  // Helper functions
  getSpacing,
  getNegativeSpacing,
  getSemanticSpacing,
  getInset,
  createSpacing,
  createGap,
  createInset,
  // Types
  type SpacingToken,
  type SpacingValue,
  type NegativeSpacingToken,
  type SemanticSpacingToken,
  type InsetToken,
  type Inset,
  type Spacing,
} from "./spacing";

// ============================================================================
// Border Radii
// ============================================================================

export {
  // Scale
  radii,
  // Component-specific
  componentRadii,
  // Corner helpers
  cornerRadii,
  // Helper functions
  getRadius,
  getComponentRadius,
  createCornerRadius,
  createBorderRadius,
  isFullRadius,
  calculatePillRadius,
  // Types
  type RadiusToken,
  type RadiusValue,
  type ComponentRadiusToken,
  type CornerRadii,
  type Radii,
} from "./radii";

// ============================================================================
// Shadows
// ============================================================================

export {
  // Theme shadows
  lightShadows,
  darkShadows,
  // Accent glows
  accentGlows,
  // Combined export
  shadows,
  // Helper functions
  getShadow,
  getIOSShadow,
  getAndroidShadow,
  getWebShadow,
  getAccentGlow,
  createCustomShadow,
  combineShadows,
  createInnerShadow,
  platformSelectShadow,
  // Types
  type IOSShadow,
  type AndroidShadow,
  type WebShadow,
  type PlatformShadow,
  type ShadowSize,
  type AccentShadowColor,
  type Shadows,
} from "./shadows";

// ============================================================================
// Animation
// ============================================================================

export {
  // Durations
  durations,
  // Easings
  easings,
  easingsCss,
  // Spring configs
  springs,
  // Animation presets
  animationPresets,
  // Helper functions
  getDuration,
  getEasing,
  getEasingCss,
  getSpring,
  getAnimationPreset,
  createTransition,
  createSpringConfig,
  getStaggerDelay,
  createStaggerConfig,
  // Types
  type DurationToken,
  type DurationValue,
  type BezierCurve,
  type EasingToken,
  type SpringConfig,
  type SpringToken,
  type AnimationPreset,
  type AnimationPresetToken,
  type Animation,
} from "./animation";

// ============================================================================
// Combined Token Types
// ============================================================================

/**
 * All design tokens combined
 */
export interface DesignTokens {
  colors: {
    palette: typeof import("./colors").palette;
    semantic: typeof import("./colors").semanticColors;
  };
  typography: {
    fontFamilies: typeof import("./typography").fontFamilies;
    fontSizes: typeof import("./typography").fontSizes;
    fontWeights: typeof import("./typography").fontWeights;
    lineHeights: typeof import("./typography").lineHeights;
    letterSpacing: typeof import("./typography").letterSpacing;
    textStyles: typeof import("./typography").textStyles;
  };
  spacing: {
    scale: typeof import("./spacing").spacing;
    negative: typeof import("./spacing").negativeSpacing;
    semantic: typeof import("./spacing").semanticSpacing;
    insets: typeof import("./spacing").insets;
  };
  radii: {
    scale: typeof import("./radii").radii;
    components: typeof import("./radii").componentRadii;
  };
  shadows: {
    light: typeof import("./shadows").lightShadows;
    dark: typeof import("./shadows").darkShadows;
    glow: typeof import("./shadows").accentGlows;
  };
  animation: {
    durations: typeof import("./animation").durations;
    easings: typeof import("./animation").easings;
    springs: typeof import("./animation").springs;
    presets: typeof import("./animation").animationPresets;
  };
}
