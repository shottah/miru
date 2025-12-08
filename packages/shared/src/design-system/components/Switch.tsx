/**
 * Miru Design System - Switch Component
 *
 * Toggle switch with haptic feedback and native appearance on iOS/Android.
 */

import React, { memo, useCallback } from "react";
import {
  Switch as RNSwitch,
  Platform,
  type SwitchProps as RNSwitchProps,
} from "react-native";
import * as Haptics from "expo-haptics";
import { useTheme } from "../theme/useTheme";

// ============================================================================
// Types
// ============================================================================

/**
 * Switch size options
 */
export type SwitchSize = "sm" | "md" | "lg";

/**
 * Switch component props
 */
export interface SwitchProps
  extends Omit<
    RNSwitchProps,
    | "trackColor"
    | "thumbColor"
    | "ios_backgroundColor"
    | "onValueChange"
  > {
  /** Current value */
  value: boolean;
  /** Value change handler */
  onValueChange: (value: boolean) => void;
  /** Disabled state */
  disabled?: boolean;
  /** Size (affects scale on native) */
  size?: SwitchSize;
  /** Test ID for testing */
  testID?: string;
}

// ============================================================================
// Size Scale
// ============================================================================

const SIZE_SCALE: Record<SwitchSize, number> = {
  sm: 0.8,
  md: 1,
  lg: 1.2,
};

// ============================================================================
// Component
// ============================================================================

/**
 * Toggle switch component with native appearance and haptic feedback
 *
 * @example
 * ```tsx
 * // Basic switch
 * <Switch
 *   value={isEnabled}
 *   onValueChange={setIsEnabled}
 * />
 *
 * // In a settings row
 * <HStack justify="space-between" alignY="center">
 *   <Text>Notifications</Text>
 *   <Switch
 *     value={notifications}
 *     onValueChange={setNotifications}
 *   />
 * </HStack>
 *
 * // Disabled switch
 * <Switch
 *   value={isOn}
 *   onValueChange={setIsOn}
 *   disabled
 * />
 *
 * // Small switch
 * <Switch
 *   size="sm"
 *   value={compact}
 *   onValueChange={setCompact}
 * />
 * ```
 */
export const Switch = memo(function Switch({
  value,
  onValueChange,
  disabled = false,
  size = "md",
  testID,
  ...rest
}: SwitchProps) {
  const { colors } = useTheme();

  // Trigger haptic on toggle
  const handleValueChange = useCallback(
    async (newValue: boolean) => {
      if (!disabled && Platform.OS !== "web") {
        try {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        } catch {
          // Haptics may not be available
        }
      }
      onValueChange(newValue);
    },
    [disabled, onValueChange]
  );

  // Track colors
  const trackColor = {
    false: disabled ? colors.buttonDisabled : colors.border,
    true: disabled ? colors.buttonDisabled : colors.primary,
  };

  // Thumb color
  const thumbColor = Platform.select({
    ios: undefined, // iOS uses native white thumb
    android: disabled ? colors.textTertiary : "#FFFFFF",
    default: "#FFFFFF",
  });

  // iOS background color (inactive track)
  const iosBackgroundColor = disabled ? colors.buttonDisabled : colors.border;

  // Scale transform for size
  const scale = SIZE_SCALE[size];
  const transform = scale !== 1 ? [{ scale }] : undefined;

  return (
    <RNSwitch
      value={value}
      onValueChange={handleValueChange}
      disabled={disabled}
      trackColor={trackColor}
      thumbColor={thumbColor}
      ios_backgroundColor={iosBackgroundColor}
      style={transform ? { transform } : undefined}
      testID={testID}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled }}
      {...rest}
    />
  );
});

Switch.displayName = "Switch";
