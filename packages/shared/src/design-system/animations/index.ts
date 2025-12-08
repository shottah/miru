/**
 * Miru Design System - Animations Module
 *
 * Animation utilities, hooks, and components for building
 * delightful, playful interactions in the Miru app.
 *
 * @example
 * ```tsx
 * import {
 *   // Constants
 *   reanimatedSprings,
 *   reanimatedTimings,
 *   staggerPresets,
 *
 *   // Hooks
 *   useBounce,
 *   usePulse,
 *   useShake,
 *   useEntrance,
 *
 *   // Components
 *   AnimatedBox,
 *   AnimatedText,
 * } from '@miru/shared/design-system/animations';
 * ```
 */

// ============================================================================
// Animation Constants
// ============================================================================

export {
  // Re-exported from tokens
  durations,
  getDuration,
  easings,
  easingsCss,
  getEasing,
  getEasingCss,
  springs,
  getSpring,
  createSpringConfig,
  animationPresets,
  getAnimationPreset,
  createTransition,
  getStaggerDelay,
  createStaggerConfig,

  // Reanimated-specific configs
  reanimatedSprings,
  reanimatedTimings,
  layoutAnimationPresets,
  staggerPresets,
  getStaggerDelayForIndex,

  // Types
  type DurationToken,
  type DurationValue,
  type BezierCurve,
  type EasingToken,
  type SpringConfig,
  type SpringToken,
  type AnimationPreset,
  type AnimationPresetToken,
  type ReanimatedSpringToken,
  type ReanimatedTimingToken,
  type StaggerPreset,
} from "./constants";

// ============================================================================
// Animation Hooks
// ============================================================================

export {
  useBounce,
  usePlayfulBounce,
  useSnappyBounce,
  useWobblyBounce,
  type UseBounceOptions,
  type UseBounceReturn,
} from "./useBounce";

export {
  usePulse,
  useBreathingPulse,
  useHeartbeatPulse,
  useLoadingPulse,
  useAttentionPulse,
  type PulseType,
  type UsePulseOptions,
  type UsePulseReturn,
} from "./usePulse";

export {
  useShake,
  useErrorShake,
  useStrongShake,
  useSubtleShake,
  useVibrateShake,
  useNodShake,
  type ShakeDirection,
  type UseShakeOptions,
  type UseShakeReturn,
} from "./useShake";

export {
  useEntrance,
  useFadeIn,
  useSlideUp,
  useScaleIn,
  useStaggeredEntrance,
  usePlayfulEntrance,
  type EntranceType,
  type UseEntranceOptions,
  type UseEntranceReturn,
} from "./useEntrance";

// ============================================================================
// Animated Components
// ============================================================================

export {
  AnimatedBox,
  type AnimatedBoxProps,
  type EnteringAnimation,
  type ExitingAnimation,
  type LayoutAnimation,
} from "./AnimatedBox";

export {
  AnimatedText,
  AnimatedH1,
  AnimatedH2,
  AnimatedBody,
  AnimatedCaption,
  type AnimatedTextProps,
  type TextEnteringAnimation,
  type TextExitingAnimation,
} from "./AnimatedText";
