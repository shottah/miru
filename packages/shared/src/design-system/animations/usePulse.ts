/**
 * Miru Design System - usePulse Hook
 *
 * Creates a continuous pulsing animation for opacity or scale.
 * Perfect for loading states, attention indicators, or breathing effects.
 */

import { useCallback, useEffect, useRef } from "react";
import {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  cancelAnimation,
  type AnimatedStyle,
} from "react-native-reanimated";
import { type ViewStyle } from "react-native";
import { reanimatedTimings } from "./constants";

// ============================================================================
// Types
// ============================================================================

export type PulseType = "opacity" | "scale" | "both";

export interface UsePulseOptions {
  /** Type of pulse animation */
  type?: PulseType;
  /** Minimum value (opacity: 0-1, scale: any) */
  minValue?: number;
  /** Maximum value (opacity: 0-1, scale: any) */
  maxValue?: number;
  /** Duration of one pulse cycle in ms */
  duration?: number;
  /** Whether to start automatically */
  autoStart?: boolean;
  /** Number of repetitions (-1 for infinite) */
  repetitions?: number;
}

export interface UsePulseReturn {
  /** Animated style to apply to the component */
  animatedStyle: AnimatedStyle<ViewStyle>;
  /** Start the pulse animation */
  start: () => void;
  /** Stop the pulse animation */
  stop: () => void;
  /** Toggle pulse animation */
  toggle: () => void;
  /** Whether animation is currently running */
  isRunning: boolean;
}

// ============================================================================
// Hook
// ============================================================================

/**
 * usePulse - Creates a continuous pulsing animation
 *
 * @example
 * ```tsx
 * // Basic opacity pulse
 * function PulsingIndicator() {
 *   const { animatedStyle } = usePulse({ autoStart: true });
 *
 *   return (
 *     <Animated.View style={[styles.dot, animatedStyle]} />
 *   );
 * }
 *
 * // Scale pulse for emphasis
 * const { animatedStyle, start, stop } = usePulse({
 *   type: 'scale',
 *   minValue: 1,
 *   maxValue: 1.2,
 *   duration: 800,
 * });
 *
 * // Controllable pulse
 * function NotificationBadge({ hasNew }) {
 *   const { animatedStyle, start, stop } = usePulse({
 *     type: 'both',
 *     autoStart: false,
 *   });
 *
 *   useEffect(() => {
 *     if (hasNew) start();
 *     else stop();
 *   }, [hasNew]);
 *
 *   return <Animated.View style={animatedStyle}>...</Animated.View>;
 * }
 * ```
 */
export function usePulse(options: UsePulseOptions = {}): UsePulseReturn {
  const {
    type = "opacity",
    minValue = type === "opacity" ? 0.4 : 0.95,
    maxValue = type === "opacity" ? 1 : 1.05,
    duration = 1000,
    autoStart = false,
    repetitions = -1, // Infinite by default
  } = options;

  const opacity = useSharedValue(maxValue);
  const scale = useSharedValue(1);
  const isRunningRef = useRef(false);

  // Animated style based on type
  const animatedStyle = useAnimatedStyle(() => {
    const style: ViewStyle = {};

    if (type === "opacity" || type === "both") {
      style.opacity = opacity.value;
    }

    if (type === "scale" || type === "both") {
      style.transform = [{ scale: scale.value }];
    }

    return style;
  });

  // Start animation
  const start = useCallback(() => {
    isRunningRef.current = true;

    const halfDuration = duration / 2;
    const timingConfig = { duration: halfDuration };

    if (type === "opacity" || type === "both") {
      opacity.value = withRepeat(
        withSequence(
          withTiming(minValue, timingConfig),
          withTiming(maxValue, timingConfig)
        ),
        repetitions,
        false
      );
    }

    if (type === "scale" || type === "both") {
      scale.value = withRepeat(
        withSequence(
          withTiming(minValue, timingConfig),
          withTiming(maxValue, timingConfig)
        ),
        repetitions,
        false
      );
    }
  }, [type, minValue, maxValue, duration, repetitions, opacity, scale]);

  // Stop animation
  const stop = useCallback(() => {
    isRunningRef.current = false;

    if (type === "opacity" || type === "both") {
      cancelAnimation(opacity);
      opacity.value = withTiming(type === "opacity" ? maxValue : 1, reanimatedTimings.fast);
    }

    if (type === "scale" || type === "both") {
      cancelAnimation(scale);
      scale.value = withTiming(1, reanimatedTimings.fast);
    }
  }, [type, maxValue, opacity, scale]);

  // Toggle animation
  const toggle = useCallback(() => {
    if (isRunningRef.current) {
      stop();
    } else {
      start();
    }
  }, [start, stop]);

  // Auto-start if enabled
  useEffect(() => {
    if (autoStart) {
      start();
    }

    return () => {
      // Cleanup on unmount
      cancelAnimation(opacity);
      cancelAnimation(scale);
    };
  }, [autoStart, start, opacity, scale]);

  return {
    animatedStyle,
    start,
    stop,
    toggle,
    get isRunning() {
      return isRunningRef.current;
    },
  };
}

// ============================================================================
// Convenience Hooks
// ============================================================================

/**
 * useBreathingPulse - Gentle breathing effect (slow, subtle)
 */
export function useBreathingPulse(autoStart: boolean = true): UsePulseReturn {
  return usePulse({
    type: "opacity",
    minValue: 0.6,
    maxValue: 1,
    duration: 2000,
    autoStart,
  });
}

/**
 * useHeartbeatPulse - Quick double-pulse like a heartbeat
 */
export function useHeartbeatPulse(autoStart: boolean = true): UsePulseReturn {
  return usePulse({
    type: "scale",
    minValue: 1,
    maxValue: 1.15,
    duration: 600,
    autoStart,
  });
}

/**
 * useLoadingPulse - Standard loading indicator pulse
 */
export function useLoadingPulse(autoStart: boolean = true): UsePulseReturn {
  return usePulse({
    type: "opacity",
    minValue: 0.3,
    maxValue: 1,
    duration: 1000,
    autoStart,
  });
}

/**
 * useAttentionPulse - Eye-catching pulse for notifications
 */
export function useAttentionPulse(autoStart: boolean = true): UsePulseReturn {
  return usePulse({
    type: "both",
    minValue: 0.8,
    maxValue: 1.1,
    duration: 800,
    autoStart,
  });
}
