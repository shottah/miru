/**
 * Miru Design System - Border Radius Tokens
 *
 * Rounded corner scale with component-specific aliases
 * for React Native + Web cross-platform support.
 */

// ============================================================================
// Border Radius Scale
// ============================================================================

/**
 * Core border radius scale in pixels
 */
export const radii = {
  /** 0px - Sharp corners */
  none: 0,
  /** 4px - Subtle rounding */
  xs: 4,
  /** 8px - Light rounding */
  sm: 8,
  /** 12px - Medium rounding */
  md: 12,
  /** 16px - Default rounding */
  lg: 16,
  /** 20px - Large rounding */
  xl: 20,
  /** 24px - Extra large rounding */
  "2xl": 24,
  /** 32px - Very large rounding */
  "3xl": 32,
  /** 9999px - Fully rounded (pill shape) */
  full: 9999,
} as const;

export type RadiusToken = keyof typeof radii;
export type RadiusValue = (typeof radii)[RadiusToken];

// ============================================================================
// Component-Specific Radius Aliases
// ============================================================================

/**
 * Semantic radius aliases for specific UI components
 */
export const componentRadii = {
  // Buttons
  /** Button default radius (12px) */
  button: radii.md,
  /** Small button radius (8px) */
  buttonSmall: radii.sm,
  /** Large button radius (16px) */
  buttonLarge: radii.lg,
  /** Pill button radius (full) */
  buttonPill: radii.full,

  // Cards
  /** Card default radius (16px) */
  card: radii.lg,
  /** Small card radius (12px) */
  cardSmall: radii.md,
  /** Large card radius (24px) */
  cardLarge: radii["2xl"],
  /** Featured card radius (32px) */
  cardFeatured: radii["3xl"],

  // Inputs
  /** Input field radius (12px) */
  input: radii.md,
  /** Search bar radius (full - pill shape) */
  searchBar: radii.full,
  /** Textarea radius (12px) */
  textarea: radii.md,

  // Images
  /** Thumbnail image radius (8px) */
  thumbnail: radii.sm,
  /** Cover image radius (12px) */
  cover: radii.md,
  /** Banner image radius (16px) */
  banner: radii.lg,
  /** Poster image radius (12px) */
  poster: radii.md,

  // Avatar
  /** Small avatar radius (8px) */
  avatarSmall: radii.sm,
  /** Medium avatar radius (12px) */
  avatarMedium: radii.md,
  /** Large avatar radius (16px) */
  avatarLarge: radii.lg,
  /** Circular avatar radius (full) */
  avatarCircle: radii.full,

  // Badges & Chips
  /** Badge radius (4px) */
  badge: radii.xs,
  /** Chip radius (full - pill shape) */
  chip: radii.full,
  /** Tag radius (8px) */
  tag: radii.sm,

  // Modals & Sheets
  /** Modal radius (24px) */
  modal: radii["2xl"],
  /** Bottom sheet radius (24px top corners) */
  sheet: radii["2xl"],
  /** Dialog radius (20px) */
  dialog: radii.xl,
  /** Popover radius (12px) */
  popover: radii.md,
  /** Tooltip radius (8px) */
  tooltip: radii.sm,

  // Navigation
  /** Tab bar radius (0 - usually flush) */
  tabBar: radii.none,
  /** Navigation bar radius (0 - usually flush) */
  navbar: radii.none,
  /** Floating action button radius (full) */
  fab: radii.full,

  // Progress & Indicators
  /** Progress bar radius (full) */
  progressBar: radii.full,
  /** Skeleton radius (8px) */
  skeleton: radii.sm,
  /** Rating star container radius (4px) */
  ratingContainer: radii.xs,

  // Interactive Elements
  /** Toggle/Switch radius (full) */
  toggle: radii.full,
  /** Checkbox radius (4px) */
  checkbox: radii.xs,
  /** Radio button radius (full) */
  radio: radii.full,
  /** Slider thumb radius (full) */
  sliderThumb: radii.full,
  /** Slider track radius (full) */
  sliderTrack: radii.full,

  // Media
  /** Video player radius (12px) */
  video: radii.md,
  /** Anime card radius (16px) */
  animeCard: radii.lg,
  /** Episode card radius (12px) */
  episodeCard: radii.md,

  // Lists
  /** List item radius (12px) */
  listItem: radii.md,
  /** List section header radius (8px) */
  listSection: radii.sm,

  // Overlays
  /** Overlay backdrop radius (0) */
  overlay: radii.none,
  /** Toast notification radius (12px) */
  toast: radii.md,
  /** Snackbar radius (8px) */
  snackbar: radii.sm,
} as const;

export type ComponentRadiusToken = keyof typeof componentRadii;

// ============================================================================
// Corner-Specific Radius
// ============================================================================

/**
 * Individual corner radius interface
 */
export interface CornerRadii {
  topLeft: number;
  topRight: number;
  bottomLeft: number;
  bottomRight: number;
}

/**
 * Pre-defined corner radius combinations
 */
export const cornerRadii = {
  /** All corners with same radius */
  all: (radius: RadiusToken): CornerRadii => ({
    topLeft: radii[radius],
    topRight: radii[radius],
    bottomLeft: radii[radius],
    bottomRight: radii[radius],
  }),

  /** Top corners only (for bottom sheets) */
  top: (radius: RadiusToken): CornerRadii => ({
    topLeft: radii[radius],
    topRight: radii[radius],
    bottomLeft: 0,
    bottomRight: 0,
  }),

  /** Bottom corners only */
  bottom: (radius: RadiusToken): CornerRadii => ({
    topLeft: 0,
    topRight: 0,
    bottomLeft: radii[radius],
    bottomRight: radii[radius],
  }),

  /** Left corners only */
  left: (radius: RadiusToken): CornerRadii => ({
    topLeft: radii[radius],
    topRight: 0,
    bottomLeft: radii[radius],
    bottomRight: 0,
  }),

  /** Right corners only */
  right: (radius: RadiusToken): CornerRadii => ({
    topLeft: 0,
    topRight: radii[radius],
    bottomLeft: 0,
    bottomRight: radii[radius],
  }),

  /** No corners */
  none: (): CornerRadii => ({
    topLeft: 0,
    topRight: 0,
    bottomLeft: 0,
    bottomRight: 0,
  }),
} as const;

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get radius value from token
 */
export function getRadius(token: RadiusToken): number {
  return radii[token];
}

/**
 * Get component-specific radius value
 */
export function getComponentRadius(token: ComponentRadiusToken): number {
  return componentRadii[token];
}

/**
 * Create corner radius object for React Native
 * Returns an object with borderTopLeftRadius, etc.
 */
export function createCornerRadius(
  token: RadiusToken | CornerRadii
): {
  borderTopLeftRadius: number;
  borderTopRightRadius: number;
  borderBottomLeftRadius: number;
  borderBottomRightRadius: number;
} {
  if (typeof token === "string") {
    const value = radii[token];
    return {
      borderTopLeftRadius: value,
      borderTopRightRadius: value,
      borderBottomLeftRadius: value,
      borderBottomRightRadius: value,
    };
  }

  return {
    borderTopLeftRadius: token.topLeft,
    borderTopRightRadius: token.topRight,
    borderBottomLeftRadius: token.bottomLeft,
    borderBottomRightRadius: token.bottomRight,
  };
}

/**
 * Create a border radius style object for React Native
 */
export function createBorderRadius(token: RadiusToken): { borderRadius: number } {
  return { borderRadius: radii[token] };
}

/**
 * Check if a radius creates a circular/pill shape
 */
export function isFullRadius(token: RadiusToken): boolean {
  return token === "full";
}

/**
 * Calculate radius based on element height for perfect pills
 * @param height - The height of the element
 * @returns The radius value (half of height)
 */
export function calculatePillRadius(height: number): number {
  return height / 2;
}

// ============================================================================
// Type Exports
// ============================================================================

export type Radii = {
  radii: typeof radii;
  componentRadii: typeof componentRadii;
  cornerRadii: typeof cornerRadii;
};
