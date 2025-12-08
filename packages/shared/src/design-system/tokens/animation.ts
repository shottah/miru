/**
 * Miru Design System - Animation Tokens
 *
 * Duration, easing, and spring configuration tokens
 * for React Native + Web cross-platform support.
 *
 * Spring configs are designed for use with react-native-reanimated.
 */

// ============================================================================
// Duration Tokens
// ============================================================================

/**
 * Animation duration values in milliseconds
 */
export const durations = {
  /** 0ms - No animation (instant) */
  instant: 0,
  /** 150ms - Quick micro-interactions */
  fast: 150,
  /** 250ms - Standard transitions */
  normal: 250,
  /** 350ms - Deliberate transitions */
  moderate: 350,
  /** 500ms - Slow, emphasized animations */
  slow: 500,
  /** 700ms - Very slow, dramatic animations */
  slower: 700,
  /** 1000ms - Longest animations (loading, etc.) */
  slowest: 1000,
} as const;

export type DurationToken = keyof typeof durations;
export type DurationValue = (typeof durations)[DurationToken];

// ============================================================================
// Bezier Easing Curves
// ============================================================================

/**
 * Cubic bezier easing curves
 * Format: [x1, y1, x2, y2]
 */
export type BezierCurve = readonly [number, number, number, number];

/**
 * Easing curve definitions
 */
export const easings = {
  /** Linear - Constant speed */
  linear: [0, 0, 1, 1] as const,

  /** Standard ease - Subtle acceleration and deceleration */
  ease: [0.25, 0.1, 0.25, 1] as const,

  /** Ease In - Starts slow, accelerates */
  easeIn: [0.42, 0, 1, 1] as const,

  /** Ease Out - Starts fast, decelerates (most common) */
  easeOut: [0, 0, 0.58, 1] as const,

  /** Ease In Out - Symmetric acceleration/deceleration */
  easeInOut: [0.42, 0, 0.58, 1] as const,

  /** Bounce - Slight overshoot and settle */
  bounce: [0.34, 1.56, 0.64, 1] as const,

  /** Bouncy - More pronounced overshoot */
  bouncy: [0.68, -0.55, 0.265, 1.55] as const,

  /** Playful - Fun, exaggerated motion (Miru signature) */
  playful: [0.175, 0.885, 0.32, 1.275] as const,

  /** Elastic - Springy overshoot effect */
  elastic: [0.68, -0.6, 0.32, 1.6] as const,

  /** Snappy - Quick start with soft landing */
  snappy: [0.4, 0, 0.2, 1] as const,

  /** Smooth - Very gentle, relaxed motion */
  smooth: [0.4, 0, 0.6, 1] as const,

  /** Sharp - Quick, precise motion */
  sharp: [0.4, 0, 0.1, 1] as const,

  /** Anticipate - Slight pullback before motion */
  anticipate: [0.36, 0, 0.66, -0.56] as const,
} as const;

export type EasingToken = keyof typeof easings;

/**
 * CSS cubic-bezier string format for easings
 */
export const easingsCss: Record<EasingToken, string> = {
  linear: "cubic-bezier(0, 0, 1, 1)",
  ease: "cubic-bezier(0.25, 0.1, 0.25, 1)",
  easeIn: "cubic-bezier(0.42, 0, 1, 1)",
  easeOut: "cubic-bezier(0, 0, 0.58, 1)",
  easeInOut: "cubic-bezier(0.42, 0, 0.58, 1)",
  bounce: "cubic-bezier(0.34, 1.56, 0.64, 1)",
  bouncy: "cubic-bezier(0.68, -0.55, 0.265, 1.55)",
  playful: "cubic-bezier(0.175, 0.885, 0.32, 1.275)",
  elastic: "cubic-bezier(0.68, -0.6, 0.32, 1.6)",
  snappy: "cubic-bezier(0.4, 0, 0.2, 1)",
  smooth: "cubic-bezier(0.4, 0, 0.6, 1)",
  sharp: "cubic-bezier(0.4, 0, 0.1, 1)",
  anticipate: "cubic-bezier(0.36, 0, 0.66, -0.56)",
};

// ============================================================================
// Spring Configurations (react-native-reanimated)
// ============================================================================

/**
 * Spring configuration for react-native-reanimated
 * Using mass, damping, stiffness model
 */
export interface SpringConfig {
  /** Mass of the spring (affects momentum) */
  mass: number;
  /** Damping coefficient (higher = less oscillation) */
  damping: number;
  /** Stiffness of the spring (higher = faster) */
  stiffness: number;
  /** Overshoot clamping (prevent oscillation past target) */
  overshootClamping?: boolean;
  /** Velocity at rest threshold */
  restDisplacementThreshold?: number;
  /** Speed at rest threshold */
  restSpeedThreshold?: number;
}

/**
 * Pre-configured spring animations
 */
export const springs: Record<string, SpringConfig> = {
  /** Snappy - Quick, responsive with minimal bounce */
  snappy: {
    mass: 1,
    damping: 20,
    stiffness: 300,
    overshootClamping: false,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 0.01,
  },

  /** Default - Balanced spring for general use */
  default: {
    mass: 1,
    damping: 15,
    stiffness: 200,
    overshootClamping: false,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 0.01,
  },

  /** Bouncy - Noticeable bounce effect */
  bouncy: {
    mass: 1,
    damping: 10,
    stiffness: 200,
    overshootClamping: false,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 0.01,
  },

  /** Wobbly - Playful, exaggerated bounce */
  wobbly: {
    mass: 1,
    damping: 8,
    stiffness: 180,
    overshootClamping: false,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 0.01,
  },

  /** Playful - Miru signature spring (fun, engaging) */
  playful: {
    mass: 0.8,
    damping: 12,
    stiffness: 250,
    overshootClamping: false,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 0.01,
  },

  /** Gentle - Soft, subtle motion */
  gentle: {
    mass: 1,
    damping: 20,
    stiffness: 150,
    overshootClamping: false,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 0.01,
  },

  /** Stiff - Very quick, minimal oscillation */
  stiff: {
    mass: 1,
    damping: 25,
    stiffness: 400,
    overshootClamping: true,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 0.01,
  },

  /** Slow - Deliberate, dramatic motion */
  slow: {
    mass: 1.2,
    damping: 18,
    stiffness: 100,
    overshootClamping: false,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 0.01,
  },

  /** Molasses - Very slow, heavy feeling */
  molasses: {
    mass: 1.5,
    damping: 20,
    stiffness: 80,
    overshootClamping: false,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 0.01,
  },
} as const;

export type SpringToken = keyof typeof springs;

// ============================================================================
// Animation Presets
// ============================================================================

/**
 * Common animation preset combining duration and easing
 */
export interface AnimationPreset {
  duration: number;
  easing: BezierCurve;
  easingCss: string;
}

/**
 * Pre-defined animation presets for common use cases
 */
export const animationPresets = {
  /** Instant state change */
  instant: {
    duration: durations.instant,
    easing: easings.linear,
    easingCss: easingsCss.linear,
  },

  /** Quick feedback (hover, focus) */
  quickFeedback: {
    duration: durations.fast,
    easing: easings.easeOut,
    easingCss: easingsCss.easeOut,
  },

  /** Standard transition (most common) */
  standard: {
    duration: durations.normal,
    easing: easings.easeInOut,
    easingCss: easingsCss.easeInOut,
  },

  /** Enter animation (fade in, slide in) */
  enter: {
    duration: durations.normal,
    easing: easings.easeOut,
    easingCss: easingsCss.easeOut,
  },

  /** Exit animation (fade out, slide out) */
  exit: {
    duration: durations.fast,
    easing: easings.easeIn,
    easingCss: easingsCss.easeIn,
  },

  /** Playful enter (Miru signature) */
  playfulEnter: {
    duration: durations.moderate,
    easing: easings.playful,
    easingCss: easingsCss.playful,
  },

  /** Bouncy interaction */
  bounceIn: {
    duration: durations.moderate,
    easing: easings.bounce,
    easingCss: easingsCss.bounce,
  },

  /** Page transition */
  pageTransition: {
    duration: durations.moderate,
    easing: easings.easeInOut,
    easingCss: easingsCss.easeInOut,
  },

  /** Modal/sheet opening */
  modalOpen: {
    duration: durations.moderate,
    easing: easings.easeOut,
    easingCss: easingsCss.easeOut,
  },

  /** Modal/sheet closing */
  modalClose: {
    duration: durations.normal,
    easing: easings.easeIn,
    easingCss: easingsCss.easeIn,
  },

  /** Emphasis/attention */
  emphasis: {
    duration: durations.slow,
    easing: easings.elastic,
    easingCss: easingsCss.elastic,
  },

  /** Loading/skeleton pulse */
  pulse: {
    duration: durations.slowest,
    easing: easings.easeInOut,
    easingCss: easingsCss.easeInOut,
  },
} as const;

export type AnimationPresetToken = keyof typeof animationPresets;

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get duration value from token
 */
export function getDuration(token: DurationToken): number {
  return durations[token];
}

/**
 * Get easing curve from token
 */
export function getEasing(token: EasingToken): BezierCurve {
  return easings[token];
}

/**
 * Get CSS easing string from token
 */
export function getEasingCss(token: EasingToken): string {
  return easingsCss[token];
}

/**
 * Get spring config from token
 */
export function getSpring(token: SpringToken): SpringConfig {
  return springs[token];
}

/**
 * Get animation preset from token
 */
export function getAnimationPreset(token: AnimationPresetToken): AnimationPreset {
  return animationPresets[token];
}

/**
 * Create a CSS transition string
 */
export function createTransition(
  properties: string | string[],
  duration: DurationToken = "normal",
  easing: EasingToken = "easeInOut",
  delay: number = 0
): string {
  const props = Array.isArray(properties) ? properties : [properties];
  const durationMs = durations[duration];
  const easingValue = easingsCss[easing];
  const delayStr = delay > 0 ? ` ${delay}ms` : "";

  return props.map((prop) => `${prop} ${durationMs}ms ${easingValue}${delayStr}`).join(", ");
}

/**
 * Create a custom spring config
 */
export function createSpringConfig(config: Partial<SpringConfig>): SpringConfig {
  return {
    mass: 1,
    damping: 15,
    stiffness: 200,
    overshootClamping: false,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 0.01,
    ...config,
  };
}

/**
 * Get keyframe timing for staggered animations
 * @param index - Item index in the list
 * @param baseDelay - Base delay in ms
 * @param staggerDelay - Delay between each item in ms
 */
export function getStaggerDelay(
  index: number,
  baseDelay: number = 0,
  staggerDelay: number = 50
): number {
  return baseDelay + index * staggerDelay;
}

/**
 * Create a staggered animation config
 */
export function createStaggerConfig(config: {
  count: number;
  baseDelay?: number;
  staggerDelay?: number;
  duration?: DurationToken;
  easing?: EasingToken;
}): Array<{ delay: number; duration: number; easing: BezierCurve }> {
  const {
    count,
    baseDelay = 0,
    staggerDelay = 50,
    duration = "normal",
    easing = "easeOut",
  } = config;

  return Array.from({ length: count }, (_, i) => ({
    delay: getStaggerDelay(i, baseDelay, staggerDelay),
    duration: durations[duration],
    easing: easings[easing],
  }));
}

// ============================================================================
// Type Exports
// ============================================================================

export type Animation = {
  durations: typeof durations;
  easings: typeof easings;
  easingsCss: typeof easingsCss;
  springs: typeof springs;
  animationPresets: typeof animationPresets;
};
