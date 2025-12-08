/**
 * Miru Design System - useShake Hook
 *
 * Creates a shake animation for error states, attention-grabbing,
 * or rejection feedback. Supports horizontal and vertical shake.
 */

import { useCallback } from "react";
import {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  withSpring,
  type AnimatedStyle,
} from "react-native-reanimated";
import { type ViewStyle } from "react-native";
import { reanimatedTimings, reanimatedSprings } from "./constants";

// ============================================================================
// Types
// ============================================================================

export type ShakeDirection = "horizontal" | "vertical";

export interface UseShakeOptions {
  /** Direction of shake */
  direction?: ShakeDirection;
  /** Intensity of shake in pixels */
  intensity?: number;
  /** Duration of shake cycle in ms */
  duration?: number;
  /** Number of shakes */
  shakes?: number;
}

export interface UseShakeReturn {
  /** Animated style to apply to the component */
  animatedStyle: AnimatedStyle<ViewStyle>;
  /** Trigger the shake animation */
  shake: () => void;
  /** Trigger shake with custom intensity */
  shakeWith: (intensity: number) => void;
  /** Reset position */
  reset: () => void;
}

// ============================================================================
// Hook
// ============================================================================

/**
 * useShake - Creates a shake animation
 *
 * @example
 * ```tsx
 * // Basic shake for error
 * function ErrorInput() {
 *   const { animatedStyle, shake } = useShake();
 *
 *   const handleError = () => {
 *     shake();
 *     // Also show error message
 *   };
 *
 *   return (
 *     <Animated.View style={animatedStyle}>
 *       <TextInput />
 *     </Animated.View>
 *   );
 * }
 *
 * // Vertical shake
 * const { animatedStyle, shake } = useShake({
 *   direction: 'vertical',
 *   intensity: 8,
 * });
 *
 * // Strong shake for rejection
 * const { animatedStyle, shake } = useShake({
 *   intensity: 15,
 *   shakes: 5,
 *   duration: 80,
 * });
 * ```
 */
export function useShake(options: UseShakeOptions = {}): UseShakeReturn {
  const {
    direction = "horizontal",
    intensity = 10,
    duration = 50,
    shakes = 4,
  } = options;

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  // Animated style based on direction
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
    ],
  }));

  // Create shake sequence
  const createShakeSequence = useCallback(
    (shakeIntensity: number) => {
      const animations = [];
      const timingConfig = { duration };

      for (let i = 0; i < shakes; i++) {
        // Alternate between positive and negative
        const sign = i % 2 === 0 ? 1 : -1;
        // Decrease intensity over time for natural feel
        const dampedIntensity = shakeIntensity * (1 - i / (shakes * 2));

        animations.push(withTiming(sign * dampedIntensity, timingConfig));
      }

      // Return to center with spring for natural settle
      animations.push(withSpring(0, reanimatedSprings.snappy));

      return withSequence(...animations);
    },
    [duration, shakes]
  );

  // Trigger shake
  const shake = useCallback(() => {
    const shakeAnimation = createShakeSequence(intensity);

    if (direction === "horizontal") {
      translateX.value = shakeAnimation;
    } else {
      translateY.value = shakeAnimation;
    }
  }, [direction, intensity, createShakeSequence, translateX, translateY]);

  // Shake with custom intensity
  const shakeWith = useCallback(
    (customIntensity: number) => {
      const shakeAnimation = createShakeSequence(customIntensity);

      if (direction === "horizontal") {
        translateX.value = shakeAnimation;
      } else {
        translateY.value = shakeAnimation;
      }
    },
    [direction, createShakeSequence, translateX, translateY]
  );

  // Reset position
  const reset = useCallback(() => {
    translateX.value = withTiming(0, reanimatedTimings.fast);
    translateY.value = withTiming(0, reanimatedTimings.fast);
  }, [translateX, translateY]);

  return {
    animatedStyle,
    shake,
    shakeWith,
    reset,
  };
}

// ============================================================================
// Convenience Hooks
// ============================================================================

/**
 * useErrorShake - Standard error shake (horizontal, medium intensity)
 */
export function useErrorShake(): UseShakeReturn {
  return useShake({
    direction: "horizontal",
    intensity: 10,
    shakes: 4,
  });
}

/**
 * useStrongShake - Intense shake for strong rejection
 */
export function useStrongShake(): UseShakeReturn {
  return useShake({
    direction: "horizontal",
    intensity: 15,
    shakes: 6,
    duration: 40,
  });
}

/**
 * useSubtleShake - Gentle shake for minor attention
 */
export function useSubtleShake(): UseShakeReturn {
  return useShake({
    direction: "horizontal",
    intensity: 5,
    shakes: 3,
    duration: 60,
  });
}

/**
 * useVibrateShake - Rapid vibration effect
 */
export function useVibrateShake(): UseShakeReturn {
  return useShake({
    direction: "horizontal",
    intensity: 3,
    shakes: 8,
    duration: 25,
  });
}

/**
 * useNodShake - Vertical "no" shake
 */
export function useNodShake(): UseShakeReturn {
  return useShake({
    direction: "vertical",
    intensity: 8,
    shakes: 3,
  });
}
