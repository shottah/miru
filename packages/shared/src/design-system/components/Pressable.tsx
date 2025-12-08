/**
 * Miru Design System - Pressable Component
 *
 * Enhanced pressable with haptic feedback and animated press states.
 * Foundation for interactive components like Button, Chip, etc.
 */

import React, { memo, useCallback } from "react";
import {
  Pressable as RNPressable,
  Platform,
  type PressableProps as RNPressableProps,
  type ViewStyle,
  type StyleProp,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { springs } from "../tokens/animation";

// ============================================================================
// Types
// ============================================================================

/**
 * Haptic feedback intensity options
 */
export type HapticFeedbackType = "light" | "medium" | "heavy" | "none";

/**
 * Pressable component props
 */
export interface PressableProps extends Omit<RNPressableProps, "style"> {
  /** Haptic feedback type on press */
  hapticFeedback?: HapticFeedbackType;
  /** Enable scale animation on press */
  scaleOnPress?: boolean;
  /** Scale factor when pressed (default: 0.97) */
  pressedScale?: number;
  /** Enable opacity change on press */
  opacityOnPress?: boolean;
  /** Opacity when pressed (default: 0.8) */
  pressedOpacity?: number;
  /** Children elements */
  children?: React.ReactNode;
  /** Style or style function */
  style?: StyleProp<ViewStyle> | ((state: { pressed: boolean }) => StyleProp<ViewStyle>);
  /** Custom animation config */
  animationConfig?: typeof springs.playful;
}

// ============================================================================
// Animated Pressable
// ============================================================================

const AnimatedPressable = Animated.createAnimatedComponent(RNPressable);

// ============================================================================
// Haptic Feedback Helper
// ============================================================================

/**
 * Trigger haptic feedback based on type
 */
async function triggerHaptic(type: HapticFeedbackType): Promise<void> {
  if (type === "none" || Platform.OS === "web") {
    return;
  }

  try {
    switch (type) {
      case "light":
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        break;
      case "medium":
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        break;
      case "heavy":
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        break;
    }
  } catch (error) {
    // Haptics may not be available on all devices
    if (__DEV__) {
      console.warn("[Miru] Haptic feedback not available:", error);
    }
  }
}

// ============================================================================
// Component
// ============================================================================

/**
 * Enhanced Pressable component with haptic feedback and animations
 *
 * @example
 * ```tsx
 * // Basic usage with haptic feedback
 * <Pressable
 *   hapticFeedback="light"
 *   scaleOnPress
 *   onPress={() => console.log('Pressed!')}
 * >
 *   <Text>Press me</Text>
 * </Pressable>
 *
 * // Custom scale and opacity
 * <Pressable
 *   hapticFeedback="medium"
 *   scaleOnPress
 *   pressedScale={0.95}
 *   opacityOnPress
 *   pressedOpacity={0.7}
 *   onPress={handlePress}
 * >
 *   <Card>...</Card>
 * </Pressable>
 *
 * // No animation, just haptics
 * <Pressable hapticFeedback="heavy" onPress={handleImportantAction}>
 *   <Text>Important Action</Text>
 * </Pressable>
 * ```
 */
export const Pressable = memo(function Pressable({
  hapticFeedback = "none",
  scaleOnPress = false,
  pressedScale = 0.97,
  opacityOnPress = false,
  pressedOpacity = 0.8,
  children,
  style,
  onPressIn,
  onPressOut,
  onPress,
  disabled,
  animationConfig = springs.playful,
  ...rest
}: PressableProps) {
  // Animation values
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  // Animated style for scale and opacity
  const animatedStyle = useAnimatedStyle(() => {
    const transforms: ViewStyle = {};

    if (scaleOnPress) {
      transforms.transform = [{ scale: scale.value }];
    }

    if (opacityOnPress) {
      transforms.opacity = opacity.value;
    }

    return transforms;
  });

  // Handle press in
  const handlePressIn = useCallback(
    (event: Parameters<NonNullable<RNPressableProps["onPressIn"]>>[0]) => {
      if (scaleOnPress) {
        scale.value = withSpring(pressedScale, animationConfig);
      }
      if (opacityOnPress) {
        opacity.value = withSpring(pressedOpacity, animationConfig);
      }
      onPressIn?.(event);
    },
    [scaleOnPress, opacityOnPress, pressedScale, pressedOpacity, animationConfig, onPressIn, scale, opacity]
  );

  // Handle press out
  const handlePressOut = useCallback(
    (event: Parameters<NonNullable<RNPressableProps["onPressOut"]>>[0]) => {
      if (scaleOnPress) {
        scale.value = withSpring(1, animationConfig);
      }
      if (opacityOnPress) {
        opacity.value = withSpring(1, animationConfig);
      }
      onPressOut?.(event);
    },
    [scaleOnPress, opacityOnPress, animationConfig, onPressOut, scale, opacity]
  );

  // Handle press with haptic feedback
  const handlePress = useCallback(
    (event: Parameters<NonNullable<RNPressableProps["onPress"]>>[0]) => {
      if (!disabled && hapticFeedback !== "none") {
        triggerHaptic(hapticFeedback);
      }
      onPress?.(event);
    },
    [disabled, hapticFeedback, onPress]
  );

  // Resolve style (handle function style prop)
  const resolveStyle = useCallback(
    (pressed: boolean): StyleProp<ViewStyle> => {
      if (typeof style === "function") {
        return style({ pressed });
      }
      return style;
    },
    [style]
  );

  // If no animations needed, use regular Pressable
  if (!scaleOnPress && !opacityOnPress) {
    return (
      <RNPressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        disabled={disabled}
        style={({ pressed }) => resolveStyle(pressed)}
        {...rest}
      >
        {children}
      </RNPressable>
    );
  }

  // Use animated pressable for animations
  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      disabled={disabled}
      style={[
        typeof style === "function" ? style({ pressed: false }) : style,
        animatedStyle,
      ]}
      {...rest}
    >
      {children}
    </AnimatedPressable>
  );
});

Pressable.displayName = "Pressable";

// ============================================================================
// Utility Hook
// ============================================================================

/**
 * Hook for using haptic feedback independently
 */
export function useHapticFeedback() {
  return {
    light: () => triggerHaptic("light"),
    medium: () => triggerHaptic("medium"),
    heavy: () => triggerHaptic("heavy"),
    trigger: triggerHaptic,
  };
}
