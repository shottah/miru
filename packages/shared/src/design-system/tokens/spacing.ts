/**
 * Miru Design System - Spacing Tokens
 *
 * 4px base spacing system with semantic aliases
 * for React Native + Web cross-platform support.
 */

// ============================================================================
// Spacing Scale
// ============================================================================

/**
 * Base spacing unit in pixels
 */
export const SPACING_BASE = 4;

/**
 * Core spacing scale based on 4px increments
 */
export const spacing = {
  /** 0px */
  none: 0,
  /** 4px - Micro spacing, icons */
  xs: 4,
  /** 8px - Small gaps, compact layouts */
  sm: 8,
  /** 12px - Medium small gaps */
  md: 12,
  /** 16px - Default spacing */
  lg: 16,
  /** 20px - Comfortable spacing */
  xl: 20,
  /** 24px - Section spacing */
  "2xl": 24,
  /** 32px - Large section spacing */
  "3xl": 32,
  /** 40px - Extra large spacing */
  "4xl": 40,
  /** 48px - Huge spacing */
  "5xl": 48,
  /** 64px - Maximum spacing */
  "6xl": 64,
} as const;

export type SpacingToken = keyof typeof spacing;
export type SpacingValue = (typeof spacing)[SpacingToken];

// ============================================================================
// Negative Spacing (for Bleed component)
// ============================================================================

/**
 * Negative spacing values for bleed/overflow layouts
 */
export const negativeSpacing = {
  /** -4px */
  "-xs": -4,
  /** -8px */
  "-sm": -8,
  /** -12px */
  "-md": -12,
  /** -16px */
  "-lg": -16,
  /** -20px */
  "-xl": -20,
  /** -24px */
  "-2xl": -24,
  /** -32px */
  "-3xl": -32,
  /** -40px */
  "-4xl": -40,
  /** -48px */
  "-5xl": -48,
  /** -64px */
  "-6xl": -64,
} as const;

export type NegativeSpacingToken = keyof typeof negativeSpacing;

// ============================================================================
// Semantic Spacing Aliases
// ============================================================================

/**
 * Semantic spacing aliases for common UI patterns
 */
export const semanticSpacing = {
  // Screen-level spacing
  /** Horizontal padding for screen content (16px) */
  screenPadding: spacing.lg,
  /** Horizontal padding for screen content on larger screens (24px) */
  screenPaddingLarge: spacing["2xl"],
  /** Vertical safe area padding (48px) */
  screenSafeTop: spacing["5xl"],
  /** Bottom safe area / tab bar clearance (64px) */
  screenSafeBottom: spacing["6xl"],

  // Card spacing
  /** Internal padding for cards (16px) */
  cardPadding: spacing.lg,
  /** Compact card padding (12px) */
  cardPaddingCompact: spacing.md,
  /** Large card padding (24px) */
  cardPaddingLarge: spacing["2xl"],
  /** Gap between stacked cards (12px) */
  cardGap: spacing.md,

  // List spacing
  /** Gap between list items (8px) */
  listItemGap: spacing.sm,
  /** Vertical padding for list items (12px) */
  listItemPadding: spacing.md,
  /** Horizontal padding for list items (16px) */
  listItemPaddingHorizontal: spacing.lg,

  // Grid spacing
  /** Gap in grid layouts (12px) */
  gridGap: spacing.md,
  /** Large grid gap (16px) */
  gridGapLarge: spacing.lg,
  /** Compact grid gap (8px) */
  gridGapCompact: spacing.sm,

  // Form spacing
  /** Gap between form fields (16px) */
  formFieldGap: spacing.lg,
  /** Gap between form field and label (8px) */
  formLabelGap: spacing.sm,
  /** Gap between form field and helper text (4px) */
  formHelperGap: spacing.xs,
  /** Internal padding for input fields (12px) */
  inputPadding: spacing.md,
  /** Horizontal padding for input fields (16px) */
  inputPaddingHorizontal: spacing.lg,

  // Button spacing
  /** Internal horizontal padding for buttons (16px) */
  buttonPaddingX: spacing.lg,
  /** Internal vertical padding for buttons (12px) */
  buttonPaddingY: spacing.md,
  /** Large button padding X (24px) */
  buttonPaddingXLarge: spacing["2xl"],
  /** Large button padding Y (16px) */
  buttonPaddingYLarge: spacing.lg,
  /** Small button padding X (12px) */
  buttonPaddingXSmall: spacing.md,
  /** Small button padding Y (8px) */
  buttonPaddingYSmall: spacing.sm,
  /** Gap between button icon and text (8px) */
  buttonIconGap: spacing.sm,

  // Section spacing
  /** Gap between sections (32px) */
  sectionGap: spacing["3xl"],
  /** Small section gap (24px) */
  sectionGapSmall: spacing["2xl"],
  /** Large section gap (48px) */
  sectionGapLarge: spacing["5xl"],

  // Modal/Sheet spacing
  /** Padding inside modals (24px) */
  modalPadding: spacing["2xl"],
  /** Padding inside bottom sheets (20px) */
  sheetPadding: spacing.xl,
  /** Gap between modal header and content (16px) */
  modalHeaderGap: spacing.lg,

  // Navigation spacing
  /** Tab bar icon to label gap (4px) */
  tabBarIconGap: spacing.xs,
  /** Header horizontal padding (16px) */
  headerPadding: spacing.lg,
  /** Navigation item horizontal padding (12px) */
  navItemPadding: spacing.md,

  // Icon spacing
  /** Gap between inline icon and text (8px) */
  iconTextGap: spacing.sm,
  /** Small icon gap (4px) */
  iconTextGapSmall: spacing.xs,

  // Badge/Chip spacing
  /** Internal padding for badges (4px vertical, 8px horizontal) */
  badgePaddingY: spacing.xs,
  badgePaddingX: spacing.sm,
  /** Gap between badge elements (4px) */
  badgeGap: spacing.xs,

  // Avatar spacing
  /** Gap between stacked avatars (-8px overlap) */
  avatarStackOverlap: negativeSpacing["-sm"],
  /** Gap between avatar and text (12px) */
  avatarTextGap: spacing.md,

  // Divider spacing
  /** Vertical margin around dividers (16px) */
  dividerMargin: spacing.lg,
  /** Compact divider margin (8px) */
  dividerMarginCompact: spacing.sm,
} as const;

export type SemanticSpacingToken = keyof typeof semanticSpacing;

// ============================================================================
// Inset Spacing (Padding shorthand)
// ============================================================================

/**
 * Common inset patterns for padding
 */
export const insets = {
  /** No padding */
  none: { top: 0, right: 0, bottom: 0, left: 0 },

  /** 4px all around */
  xs: { top: spacing.xs, right: spacing.xs, bottom: spacing.xs, left: spacing.xs },

  /** 8px all around */
  sm: { top: spacing.sm, right: spacing.sm, bottom: spacing.sm, left: spacing.sm },

  /** 12px all around */
  md: { top: spacing.md, right: spacing.md, bottom: spacing.md, left: spacing.md },

  /** 16px all around */
  lg: { top: spacing.lg, right: spacing.lg, bottom: spacing.lg, left: spacing.lg },

  /** 20px all around */
  xl: { top: spacing.xl, right: spacing.xl, bottom: spacing.xl, left: spacing.xl },

  /** 24px all around */
  "2xl": { top: spacing["2xl"], right: spacing["2xl"], bottom: spacing["2xl"], left: spacing["2xl"] },

  /** Screen content inset (16px horizontal) */
  screen: { top: 0, right: spacing.lg, bottom: 0, left: spacing.lg },

  /** Card inset (16px all around) */
  card: { top: spacing.lg, right: spacing.lg, bottom: spacing.lg, left: spacing.lg },

  /** Compact card inset (12px all around) */
  cardCompact: { top: spacing.md, right: spacing.md, bottom: spacing.md, left: spacing.md },

  /** Modal inset (24px all around) */
  modal: { top: spacing["2xl"], right: spacing["2xl"], bottom: spacing["2xl"], left: spacing["2xl"] },

  /** Button inset (12px vertical, 16px horizontal) */
  button: { top: spacing.md, right: spacing.lg, bottom: spacing.md, left: spacing.lg },

  /** Input inset (12px vertical, 16px horizontal) */
  input: { top: spacing.md, right: spacing.lg, bottom: spacing.md, left: spacing.lg },
} as const;

export type InsetToken = keyof typeof insets;
export type Inset = { top: number; right: number; bottom: number; left: number };

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get spacing value from token
 */
export function getSpacing(token: SpacingToken): number {
  return spacing[token];
}

/**
 * Get negative spacing value from token
 */
export function getNegativeSpacing(token: NegativeSpacingToken): number {
  return negativeSpacing[token];
}

/**
 * Get semantic spacing value from token
 */
export function getSemanticSpacing(token: SemanticSpacingToken): number {
  return semanticSpacing[token];
}

/**
 * Get inset object from token
 */
export function getInset(token: InsetToken): Inset {
  return insets[token];
}

/**
 * Create custom spacing multiplier
 */
export function createSpacing(multiplier: number): number {
  return SPACING_BASE * multiplier;
}

/**
 * Create a gap array for flex layouts [row-gap, column-gap]
 */
export function createGap(
  rowGap: SpacingToken,
  columnGap?: SpacingToken
): [number, number] {
  return [spacing[rowGap], spacing[columnGap ?? rowGap]];
}

/**
 * Create margin/padding object from tokens
 */
export function createInset(config: {
  top?: SpacingToken;
  right?: SpacingToken;
  bottom?: SpacingToken;
  left?: SpacingToken;
  vertical?: SpacingToken;
  horizontal?: SpacingToken;
  all?: SpacingToken;
}): Inset {
  const { top, right, bottom, left, vertical, horizontal, all } = config;

  return {
    top: spacing[top ?? vertical ?? all ?? "none"],
    right: spacing[right ?? horizontal ?? all ?? "none"],
    bottom: spacing[bottom ?? vertical ?? all ?? "none"],
    left: spacing[left ?? horizontal ?? all ?? "none"],
  };
}

// ============================================================================
// Type Exports
// ============================================================================

export type Spacing = {
  spacing: typeof spacing;
  negativeSpacing: typeof negativeSpacing;
  semanticSpacing: typeof semanticSpacing;
  insets: typeof insets;
};
