/**
 * Miru Design System - useBounce Hook
 *
 * Triggers a bouncy scale animation. Perfect for button presses,
 * icon taps, or any element that needs playful feedback.
 */

import { useCallback } from "react";
import {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  type WithSpringConfig,
} from "react-native-reanimated";
import { reanimatedSprings, type ReanimatedSpringToken } from "./constants";

// ============================================================================
// Types
// ============================================================================

export interface UseBounceOptions {
  /** Initial scale value (default: 1) */
  initialScale?: number;
  /** Scale to bounce to (default: 0.9) */
  bounceScale?: number;
  /** Spring preset or custom config */
  springConfig?: ReanimatedSpringToken | WithSpringConfig;
}

export interface UseBounceReturn {
  /** Animated style to apply to the component */
  animatedStyle: ReturnType<typeof useAnimatedStyle>;
  /** Trigger the bounce animation */
  bounce: () => void;
  /** Trigger bounce to specific scale */
  bounceTo: (scale: number) => void;
  /** Reset to initial scale */
  reset: () => void;
  /** Current scale shared value (for advanced use) */
  scale: ReturnType<typeof useSharedValue<number>>;
}

// ============================================================================
// Hook
// ============================================================================

/**
 * useBounce - Creates a bouncy scale animation
 *
 * @example
 * ```tsx
 * // Basic usage
 * function BounceButton() {
 *   const { animatedStyle, bounce } = useBounce();
 *
 *   return (
 *     <Animated.View style={animatedStyle}>
 *       <Pressable onPressIn={bounce}>
 *         <Text>Tap me!</Text>
 *       </Pressable>
 *     </Animated.View>
 *   );
 * }
 *
 * // Custom bounce scale
 * const { animatedStyle, bounce } = useBounce({
 *   bounceScale: 0.85,
 *   springConfig: 'wobbly',
 * });
 *
 * // With custom spring config
 * const { animatedStyle, bounce } = useBounce({
 *   springConfig: { mass: 0.5, damping: 8, stiffness: 200 },
 * });
 * ```
 */
export function useBounce(options: UseBounceOptions = {}): UseBounceReturn {
  const {
    initialScale = 1,
    bounceScale = 0.9,
    springConfig = "bouncy",
  } = options;

  const scale = useSharedValue(initialScale);

  // Resolve spring configuration
  const resolvedSpringConfig: WithSpringConfig =
    typeof springConfig === "string"
      ? reanimatedSprings[springConfig]
      : springConfig;

  // Animated style
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  // Trigger bounce animation
  const bounce = useCallback(() => {
    // Quick scale down with slightly stiffer spring
    const quickDownConfig = {
      ...resolvedSpringConfig,
      stiffness: ((resolvedSpringConfig as any).stiffness ?? 200) * 1.5,
    } as WithSpringConfig;
    scale.value = withSpring(bounceScale, quickDownConfig);

    // Then bounce back
    setTimeout(() => {
      scale.value = withSpring(initialScale, resolvedSpringConfig);
    }, 50);
  }, [scale, bounceScale, initialScale, resolvedSpringConfig]);

  // Bounce to specific scale
  const bounceTo = useCallback(
    (targetScale: number) => {
      scale.value = withSpring(targetScale, resolvedSpringConfig);
    },
    [scale, resolvedSpringConfig]
  );

  // Reset to initial
  const reset = useCallback(() => {
    scale.value = withSpring(initialScale, resolvedSpringConfig);
  }, [scale, initialScale, resolvedSpringConfig]);

  return {
    animatedStyle,
    bounce,
    bounceTo,
    reset,
    scale,
  };
}

// ============================================================================
// Convenience Hooks
// ============================================================================

/**
 * usePlayfulBounce - Bounce with Miru's signature playful spring
 */
export function usePlayfulBounce(
  bounceScale: number = 0.9
): UseBounceReturn {
  return useBounce({
    bounceScale,
    springConfig: "playful",
  });
}

/**
 * useSnappyBounce - Quick, responsive bounce with minimal oscillation
 */
export function useSnappyBounce(
  bounceScale: number = 0.95
): UseBounceReturn {
  return useBounce({
    bounceScale,
    springConfig: "snappy",
  });
}

/**
 * useWobblyBounce - Fun, exaggerated bounce effect
 */
export function useWobblyBounce(
  bounceScale: number = 0.85
): UseBounceReturn {
  return useBounce({
    bounceScale,
    springConfig: "wobbly",
  });
}
