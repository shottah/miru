/**
 * Miru Design System - useEntrance Hook
 *
 * Entrance animations for elements appearing on screen.
 * Supports fade, slide, scale, and combinations with delay support.
 */

import { useEffect, useRef, useCallback } from "react";
import {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  type WithSpringConfig,
  type AnimatedStyle,
  runOnJS,
} from "react-native-reanimated";
import { type ViewStyle } from "react-native";
import {
  reanimatedSprings,
  reanimatedTimings,
  type ReanimatedSpringToken,
  getStaggerDelayForIndex,
  type StaggerPreset,
} from "./constants";

// ============================================================================
// Types
// ============================================================================

export type EntranceType =
  | "fade"
  | "slideUp"
  | "slideDown"
  | "slideLeft"
  | "slideRight"
  | "scale"
  | "fadeSlideUp"
  | "fadeSlideDown"
  | "fadeScale";

export interface UseEntranceOptions {
  /** Type of entrance animation */
  type?: EntranceType;
  /** Delay before animation starts (ms) */
  delay?: number;
  /** Duration for timing-based animations (ms) */
  duration?: number;
  /** Spring preset for spring-based animations */
  springConfig?: ReanimatedSpringToken | WithSpringConfig;
  /** Use spring instead of timing */
  useSpring?: boolean;
  /** Slide distance in pixels */
  slideDistance?: number;
  /** Initial scale for scale animations */
  initialScale?: number;
  /** Whether to animate on mount */
  autoPlay?: boolean;
  /** Callback when animation completes */
  onComplete?: () => void;
}

export interface UseEntranceReturn {
  /** Animated style to apply to the component */
  animatedStyle: AnimatedStyle<ViewStyle>;
  /** Start the entrance animation */
  enter: () => void;
  /** Exit (reverse) animation */
  exit: () => void;
  /** Reset to initial (hidden) state */
  reset: () => void;
  /** Whether element is currently visible */
  isVisible: boolean;
}

// ============================================================================
// Hook
// ============================================================================

/**
 * useEntrance - Creates entrance animations for elements
 *
 * @example
 * ```tsx
 * // Basic fade in
 * function FadeInCard() {
 *   const { animatedStyle } = useEntrance({ type: 'fade' });
 *
 *   return (
 *     <Animated.View style={animatedStyle}>
 *       <Card>...</Card>
 *     </Animated.View>
 *   );
 * }
 *
 * // Slide up with delay
 * const { animatedStyle } = useEntrance({
 *   type: 'slideUp',
 *   delay: 200,
 * });
 *
 * // Staggered list items
 * function ListItem({ index }) {
 *   const { animatedStyle } = useEntrance({
 *     type: 'fadeSlideUp',
 *     delay: index * 50,
 *   });
 *
 *   return <Animated.View style={animatedStyle}>...</Animated.View>;
 * }
 *
 * // Controlled entrance
 * function Modal({ isOpen }) {
 *   const { animatedStyle, enter, exit } = useEntrance({
 *     type: 'fadeScale',
 *     autoPlay: false,
 *   });
 *
 *   useEffect(() => {
 *     if (isOpen) enter();
 *     else exit();
 *   }, [isOpen]);
 *
 *   return <Animated.View style={animatedStyle}>...</Animated.View>;
 * }
 * ```
 */
export function useEntrance(options: UseEntranceOptions = {}): UseEntranceReturn {
  const {
    type = "fade",
    delay = 0,
    duration = 250,
    springConfig = "playful",
    useSpring: preferSpring = true,
    slideDistance = 20,
    initialScale = 0.9,
    autoPlay = true,
    onComplete,
  } = options;

  const opacity = useSharedValue(0);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);
  const isVisibleRef = useRef(false);

  // Resolve spring configuration
  const resolvedSpringConfig: WithSpringConfig =
    typeof springConfig === "string"
      ? reanimatedSprings[springConfig]
      : springConfig;

  // Set initial values based on type
  const setInitialValues = useCallback(() => {
    opacity.value = type.includes("fade") ? 0 : 1;

    switch (type) {
      case "slideUp":
      case "fadeSlideUp":
        translateY.value = slideDistance;
        break;
      case "slideDown":
      case "fadeSlideDown":
        translateY.value = -slideDistance;
        break;
      case "slideLeft":
        translateX.value = slideDistance;
        break;
      case "slideRight":
        translateX.value = -slideDistance;
        break;
      case "scale":
      case "fadeScale":
        scale.value = initialScale;
        break;
    }
  }, [type, slideDistance, initialScale, opacity, translateX, translateY, scale]);

  // Animated style
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  // Create animation for a value
  const animate = useCallback(
    (value: ReturnType<typeof useSharedValue<number>>, to: number, withDelayMs: number) => {
      const animation = preferSpring
        ? withSpring(to, resolvedSpringConfig)
        : withTiming(to, { duration });

      value.value = withDelayMs > 0 ? withDelay(withDelayMs, animation) : animation;
    },
    [preferSpring, resolvedSpringConfig, duration]
  );

  // Enter animation
  const enter = useCallback(() => {
    isVisibleRef.current = true;

    // Animate opacity
    if (type.includes("fade") || type === "fade") {
      animate(opacity, 1, delay);
    }

    // Animate position
    switch (type) {
      case "slideUp":
      case "fadeSlideUp":
      case "slideDown":
      case "fadeSlideDown":
        animate(translateY, 0, delay);
        break;
      case "slideLeft":
      case "slideRight":
        animate(translateX, 0, delay);
        break;
      case "scale":
      case "fadeScale":
        animate(scale, 1, delay);
        break;
    }

    // Call onComplete after animation
    if (onComplete) {
      const totalDuration = delay + (preferSpring ? 300 : duration);
      setTimeout(() => {
        if (isVisibleRef.current) {
          onComplete();
        }
      }, totalDuration);
    }
  }, [type, delay, animate, opacity, translateX, translateY, scale, onComplete, preferSpring, duration]);

  // Exit animation
  const exit = useCallback(() => {
    isVisibleRef.current = false;

    // Animate opacity
    if (type.includes("fade") || type === "fade") {
      opacity.value = withTiming(0, reanimatedTimings.exit);
    }

    // Animate position
    switch (type) {
      case "slideUp":
      case "fadeSlideUp":
        translateY.value = withTiming(slideDistance, reanimatedTimings.exit);
        break;
      case "slideDown":
      case "fadeSlideDown":
        translateY.value = withTiming(-slideDistance, reanimatedTimings.exit);
        break;
      case "slideLeft":
        translateX.value = withTiming(slideDistance, reanimatedTimings.exit);
        break;
      case "slideRight":
        translateX.value = withTiming(-slideDistance, reanimatedTimings.exit);
        break;
      case "scale":
      case "fadeScale":
        scale.value = withTiming(initialScale, reanimatedTimings.exit);
        break;
    }
  }, [type, slideDistance, initialScale, opacity, translateX, translateY, scale]);

  // Reset to initial state
  const reset = useCallback(() => {
    isVisibleRef.current = false;
    setInitialValues();
  }, [setInitialValues]);

  // Initialize and auto-play
  useEffect(() => {
    setInitialValues();

    if (autoPlay) {
      // Small delay to ensure initial values are set
      requestAnimationFrame(() => {
        enter();
      });
    }
  }, [setInitialValues, autoPlay, enter]);

  return {
    animatedStyle,
    enter,
    exit,
    reset,
    get isVisible() {
      return isVisibleRef.current;
    },
  };
}

// ============================================================================
// Convenience Hooks
// ============================================================================

/**
 * useFadeIn - Simple fade entrance
 */
export function useFadeIn(delay: number = 0): UseEntranceReturn {
  return useEntrance({
    type: "fade",
    delay,
  });
}

/**
 * useSlideUp - Slide up entrance
 */
export function useSlideUp(delay: number = 0): UseEntranceReturn {
  return useEntrance({
    type: "fadeSlideUp",
    delay,
  });
}

/**
 * useScaleIn - Scale entrance
 */
export function useScaleIn(delay: number = 0): UseEntranceReturn {
  return useEntrance({
    type: "fadeScale",
    delay,
  });
}

/**
 * useStaggeredEntrance - For list items with staggered delay
 */
export function useStaggeredEntrance(
  index: number,
  preset: StaggerPreset = "normal",
  entranceType: EntranceType = "fadeSlideUp"
): UseEntranceReturn {
  const delay = getStaggerDelayForIndex(index, preset);

  return useEntrance({
    type: entranceType,
    delay,
  });
}

/**
 * usePlayfulEntrance - Miru signature entrance with playful bounce
 */
export function usePlayfulEntrance(delay: number = 0): UseEntranceReturn {
  return useEntrance({
    type: "fadeScale",
    delay,
    springConfig: "playful",
    initialScale: 0.85,
  });
}
