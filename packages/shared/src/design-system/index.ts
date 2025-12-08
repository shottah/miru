/**
 * Miru Design System
 *
 * A cross-platform design system for React Native + Web.
 * Provides theming, tokens, primitives, components, animations,
 * and feature-specific components for building consistent UI.
 *
 * @example
 * ```tsx
 * import {
 *   // Theme
 *   ThemeProvider,
 *   useTheme,
 *   useColorMode,
 *   useThemeColor,
 *
 *   // Primitives
 *   Box,
 *   Text,
 *   Stack,
 *   Columns,
 *   Column,
 *   Inline,
 *   Separator,
 *   Inset,
 *
 *   // Components
 *   Button,
 *   Card,
 *   Badge,
 *   Chip,
 *   SearchInput,
 *
 *   // Animations
 *   AnimatedBox,
 *   AnimatedText,
 *   useBounce,
 *   usePulse,
 *   useShake,
 *   useEntrance,
 *
 *   // Features
 *   AnimeCard,
 *   StarRatingBadge,
 *   SettingsRow,
 *   SortPillBar,
 *   CollectionSlot,
 *
 *   // Tokens
 *   spacing,
 *   radii,
 *   semanticColors,
 * } from '@miru/shared/design-system';
 * ```
 */

// ============================================================================
// Tokens
// ============================================================================

// Export tokens, but handle naming conflicts
export {
  // Colors
  palette,
  rating,
  interactions,
  semanticColors,
  getSemanticColor,
  getRatingColor,
  withOpacity,
  getTonalColor,
  type SemanticColorKey,
  // Typography
  fontFamilies,
  fontSizes,
  fontWeights,
  lineHeights,
  textStyles,
  getTextStyle,
  type FontSize,
  type FontWeight,
  type LineHeight,
  type TextStyleName,
  // Spacing
  spacing,
  negativeSpacing,
  semanticSpacing,
  insets,
  getSpacing,
  type SpacingToken,
  type NegativeSpacingToken,
  type SemanticSpacingToken,
  // Radii
  radii,
  componentRadii,
  cornerRadii,
  getRadius,
  type RadiusToken,
  type ComponentRadiusToken,
  // Shadows
  shadows,
  accentGlows,
  getShadow,
  createCustomShadow,
  type ShadowSize,
  type AccentShadowColor,
  // Animation
  durations,
  easings,
  springs,
  animationPresets,
  createTransition,
  getStaggerDelay,
  type DurationToken,
  type EasingToken,
  type SpringToken,
} from "./tokens";

// ============================================================================
// Theme System
// ============================================================================

export {
  // Themes
  lightTheme,
  darkTheme,
  themes,
  getTheme,
  getThemeColor,
  getThemeSpacing,
  getThemeRadius,
  getThemeShadow,
  getThemeTextStyle,
  type Theme,
  // Context
  ThemeContext,
  createThemeContextValue,
  type ThemeContextValue,
  // Provider
  ThemeProvider,
  type ThemeProviderProps,
  // Hooks
  useTheme,
  useColorMode,
  useThemeColor,
  useThemeColors,
  type UseColorModeResult,
} from "./theme";

// ============================================================================
// Primitive Components
// ============================================================================

export {
  Box,
  Text,
  H1,
  H2,
  H3,
  H4,
  H5,
  Body,
  Caption,
  Label,
  Stack,
  HStack,
  VStack,
  Columns,
  Column,
  TwoColumnLayout,
  ThreeColumnLayout,
  SidebarLayout,
  Inline,
  TagList,
  ChipGroup,
  BadgeRow,
  Separator,
  Divider,
  VerticalDivider,
  Inset,
  ScreenInset,
  CardInset,
  CompactInset,
  ModalInset,
  type BoxProps,
  type TextProps,
  type StackProps,
  type ColumnsProps,
  type ColumnProps,
  type InlineProps,
  type SeparatorProps,
  type InsetProps,
} from "./primitives";

// ============================================================================
// Composite Components
// ============================================================================

export * from "./components";

// ============================================================================
// Animation Utilities
// ============================================================================

export * from "./animations";

// ============================================================================
// Feature Components
// ============================================================================

export * from "./features";
