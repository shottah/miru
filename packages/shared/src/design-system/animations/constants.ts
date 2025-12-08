/**
 * Miru Design System - Animation Constants
 *
 * Re-exports animation tokens for convenient use with react-native-reanimated.
 * These constants are designed for direct use with animation hooks and components.
 */

// ============================================================================
// Re-export Animation Tokens
// ============================================================================

export {
  // Durations
  durations,
  getDuration,
  type DurationToken,
  type DurationValue,

  // Easings
  easings,
  easingsCss,
  getEasing,
  getEasingCss,
  type BezierCurve,
  type EasingToken,

  // Springs
  springs,
  getSpring,
  createSpringConfig,
  type SpringConfig,
  type SpringToken,

  // Animation Presets
  animationPresets,
  getAnimationPreset,
  type AnimationPreset,
  type AnimationPresetToken,

  // Utilities
  createTransition,
  getStaggerDelay,
  createStaggerConfig,
} from "../tokens/animation";

// ============================================================================
// Reanimated-Ready Spring Configs
// ============================================================================

/**
 * Spring configurations optimized for react-native-reanimated's withSpring
 * These can be spread directly into withSpring calls
 */
export const reanimatedSprings = {
  /** Snappy - Quick, responsive with minimal bounce */
  snappy: {
    mass: 1,
    damping: 20,
    stiffness: 300,
  },

  /** Default - Balanced spring for general use */
  default: {
    mass: 1,
    damping: 15,
    stiffness: 200,
  },

  /** Bouncy - Noticeable bounce effect */
  bouncy: {
    mass: 1,
    damping: 10,
    stiffness: 200,
  },

  /** Wobbly - Playful, exaggerated bounce */
  wobbly: {
    mass: 1,
    damping: 8,
    stiffness: 180,
  },

  /** Playful - Miru signature spring (fun, engaging) */
  playful: {
    mass: 0.8,
    damping: 12,
    stiffness: 250,
  },

  /** Gentle - Soft, subtle motion */
  gentle: {
    mass: 1,
    damping: 20,
    stiffness: 150,
  },

  /** Stiff - Very quick, minimal oscillation */
  stiff: {
    mass: 1,
    damping: 25,
    stiffness: 400,
  },

  /** Slow - Deliberate, dramatic motion */
  slow: {
    mass: 1.2,
    damping: 18,
    stiffness: 100,
  },
} as const;

export type ReanimatedSpringToken = keyof typeof reanimatedSprings;

// ============================================================================
// Reanimated Timing Configs
// ============================================================================

import { Easing } from "react-native-reanimated";

/**
 * Timing configurations for react-native-reanimated's withTiming
 */
export const reanimatedTimings = {
  /** Quick feedback (150ms) */
  fast: {
    duration: 150,
    easing: Easing.out(Easing.ease),
  },

  /** Standard transitions (250ms) */
  normal: {
    duration: 250,
    easing: Easing.inOut(Easing.ease),
  },

  /** Deliberate transitions (350ms) */
  moderate: {
    duration: 350,
    easing: Easing.inOut(Easing.ease),
  },

  /** Slow, emphasized (500ms) */
  slow: {
    duration: 500,
    easing: Easing.inOut(Easing.ease),
  },

  /** Enter animation */
  enter: {
    duration: 250,
    easing: Easing.out(Easing.ease),
  },

  /** Exit animation */
  exit: {
    duration: 150,
    easing: Easing.in(Easing.ease),
  },

  /** Playful enter (Miru signature) */
  playfulEnter: {
    duration: 350,
    easing: Easing.bezier(0.175, 0.885, 0.32, 1.275),
  },

  /** Bounce effect */
  bounce: {
    duration: 350,
    easing: Easing.bezier(0.34, 1.56, 0.64, 1),
  },
} as const;

export type ReanimatedTimingToken = keyof typeof reanimatedTimings;

// ============================================================================
// Layout Animation Presets
// ============================================================================

/**
 * Presets for layout animations using FadingTransition and similar
 */
export const layoutAnimationPresets = {
  /** Quick layout change */
  fast: {
    duration: 150,
  },

  /** Standard layout transition */
  normal: {
    duration: 250,
  },

  /** Slower, more noticeable layout change */
  slow: {
    duration: 350,
  },
} as const;

// ============================================================================
// Stagger Presets
// ============================================================================

/**
 * Presets for staggered animations (list items, grids, etc.)
 */
export const staggerPresets = {
  /** Very fast stagger (30ms between items) */
  fast: {
    delay: 30,
    baseDelay: 0,
  },

  /** Normal stagger (50ms between items) */
  normal: {
    delay: 50,
    baseDelay: 0,
  },

  /** Slow stagger (80ms between items) */
  slow: {
    delay: 80,
    baseDelay: 0,
  },

  /** Cascade effect (100ms between items, starting after 100ms) */
  cascade: {
    delay: 100,
    baseDelay: 100,
  },
} as const;

export type StaggerPreset = keyof typeof staggerPresets;

/**
 * Calculate stagger delay for an item at a given index
 */
export function getStaggerDelayForIndex(
  index: number,
  preset: StaggerPreset = "normal"
): number {
  const { delay, baseDelay } = staggerPresets[preset];
  return baseDelay + index * delay;
}
