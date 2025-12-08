/**
 * Miru Design System - TextInput Component
 *
 * Text input field with variants, sizes, labels, and error states.
 */

import React, { memo, useState, useMemo, useCallback, forwardRef } from "react";
import {
  TextInput as RNTextInput,
  type TextInputProps as RNTextInputProps,
  type ViewStyle,
  type TextStyle,
  type NativeSyntheticEvent,
  type TextInputFocusEventData,
} from "react-native";
import { Box } from "../primitives/Box";
import { Text } from "../primitives/Text";
import { Icon, type IconName } from "./Icon";
import { useTheme } from "../theme/useTheme";

// ============================================================================
// Types
// ============================================================================

/**
 * TextInput variant options
 */
export type TextInputVariant = "outlined" | "filled";

/**
 * TextInput size options
 */
export type TextInputSize = "sm" | "md" | "lg";

/**
 * TextInput component props
 */
export interface TextInputProps
  extends Omit<RNTextInputProps, "style" | "placeholderTextColor"> {
  /** Visual variant */
  variant?: TextInputVariant;
  /** Size of the input */
  size?: TextInputSize;
  /** Label text above input */
  label?: string;
  /** Error message below input */
  error?: string;
  /** Helper text below input */
  helperText?: string;
  /** Leading icon */
  icon?: IconName;
  /** Trailing icon */
  trailingIcon?: IconName;
  /** Trailing icon press handler */
  onTrailingIconPress?: () => void;
  /** Whether the input is disabled */
  disabled?: boolean;
  /** Test ID for testing */
  testID?: string;
}

// ============================================================================
// Size Configurations
// ============================================================================

interface SizeConfig {
  height: number;
  paddingX: number;
  fontSize: number;
  iconSize: number;
  labelFontSize: number;
  borderRadius: number;
  gap: number;
}

const SIZE_CONFIGS: Record<TextInputSize, SizeConfig> = {
  sm: {
    height: 40,
    paddingX: 12,
    fontSize: 14,
    iconSize: 16,
    labelFontSize: 12,
    borderRadius: 8,
    gap: 8,
  },
  md: {
    height: 48,
    paddingX: 16,
    fontSize: 15,
    iconSize: 18,
    labelFontSize: 13,
    borderRadius: 12,
    gap: 10,
  },
  lg: {
    height: 56,
    paddingX: 20,
    fontSize: 16,
    iconSize: 20,
    labelFontSize: 14,
    borderRadius: 14,
    gap: 12,
  },
};

// ============================================================================
// Component
// ============================================================================

/**
 * Text input component with variants and states
 *
 * @example
 * ```tsx
 * // Basic outlined input
 * <TextInput
 *   placeholder="Enter email"
 *   value={email}
 *   onChangeText={setEmail}
 * />
 *
 * // Filled variant with label
 * <TextInput
 *   variant="filled"
 *   label="Username"
 *   placeholder="Enter username"
 *   value={username}
 *   onChangeText={setUsername}
 * />
 *
 * // With icon
 * <TextInput
 *   icon="envelope.fill"
 *   placeholder="Email address"
 *   keyboardType="email-address"
 *   value={email}
 *   onChangeText={setEmail}
 * />
 *
 * // Password input with toggle
 * <TextInput
 *   icon="lock.fill"
 *   trailingIcon={showPassword ? "eye.slash.fill" : "eye.fill"}
 *   onTrailingIconPress={togglePassword}
 *   secureTextEntry={!showPassword}
 *   placeholder="Password"
 *   value={password}
 *   onChangeText={setPassword}
 * />
 *
 * // With error state
 * <TextInput
 *   label="Email"
 *   placeholder="Enter email"
 *   value={email}
 *   onChangeText={setEmail}
 *   error={emailError}
 * />
 *
 * // Disabled state
 * <TextInput
 *   label="Read only"
 *   value="Cannot edit"
 *   disabled
 * />
 * ```
 */
export const TextInput = memo(
  forwardRef<RNTextInput, TextInputProps>(function TextInput(
    {
      variant = "outlined",
      size = "md",
      label,
      error,
      helperText,
      icon,
      trailingIcon,
      onTrailingIconPress,
      disabled = false,
      onFocus,
      onBlur,
      testID,
      ...rest
    },
    ref
  ) {
    const { colors } = useTheme();
    const sizeConfig = SIZE_CONFIGS[size];
    const [isFocused, setIsFocused] = useState(false);

    // Determine border color based on state
    const borderColor = useMemo(() => {
      if (error) return colors.borderError;
      if (isFocused) return colors.inputBorderFocus;
      return colors.inputBorder;
    }, [error, isFocused, colors]);

    // Determine background color based on variant
    const backgroundColor = useMemo(() => {
      if (disabled) return colors.buttonDisabled;
      if (variant === "filled") return colors.inputBackground;
      return "transparent";
    }, [variant, disabled, colors]);

    // Container style
    const containerStyle = useMemo<ViewStyle>(() => ({
      height: sizeConfig.height,
      paddingHorizontal: sizeConfig.paddingX,
      borderRadius: sizeConfig.borderRadius,
      flexDirection: "row",
      alignItems: "center",
      gap: sizeConfig.gap,
      backgroundColor,
      borderWidth: variant === "outlined" ? 1 : 0,
      borderColor,
    }), [sizeConfig, variant, backgroundColor, borderColor]);

    // Input style
    const inputStyle = useMemo<TextStyle>(() => ({
      flex: 1,
      fontSize: sizeConfig.fontSize,
      color: disabled ? colors.buttonTextDisabled : colors.text,
      padding: 0, // Reset default padding
    }), [sizeConfig, disabled, colors]);

    // Label style
    const labelStyle = useMemo<TextStyle>(() => ({
      fontSize: sizeConfig.labelFontSize,
      fontWeight: "500",
      color: error ? colors.error : colors.textSecondary,
      marginBottom: 6,
    }), [sizeConfig, error, colors]);

    // Helper/Error text style
    const helperStyle = useMemo<TextStyle>(() => ({
      fontSize: sizeConfig.labelFontSize - 1,
      color: error ? colors.error : colors.textTertiary,
      marginTop: 4,
    }), [sizeConfig, error, colors]);

    // Icon color
    const iconColor = useMemo(() => {
      if (disabled) return colors.buttonTextDisabled;
      if (error) return colors.error;
      if (isFocused) return colors.primary;
      return colors.iconSecondary;
    }, [disabled, error, isFocused, colors]);

    // Handle focus
    const handleFocus = useCallback(
      (e: NativeSyntheticEvent<TextInputFocusEventData>) => {
        setIsFocused(true);
        (onFocus as ((e: NativeSyntheticEvent<TextInputFocusEventData>) => void) | undefined)?.(e);
      },
      [onFocus]
    );

    // Handle blur
    const handleBlur = useCallback(
      (e: NativeSyntheticEvent<TextInputFocusEventData>) => {
        setIsFocused(false);
        (onBlur as ((e: NativeSyntheticEvent<TextInputFocusEventData>) => void) | undefined)?.(e);
      },
      [onBlur]
    );

    return (
      <Box>
        {/* Label */}
        {label && <Text style={labelStyle}>{label}</Text>}

        {/* Input container */}
        <Box style={containerStyle}>
          {/* Leading icon */}
          {icon && (
            <Icon
              name={icon}
              size={sizeConfig.iconSize}
              rawColor={iconColor}
            />
          )}

          {/* Text input */}
          <RNTextInput
            ref={ref}
            style={inputStyle}
            placeholderTextColor={colors.inputPlaceholder}
            editable={!disabled}
            onFocus={handleFocus as any}
            onBlur={handleBlur as any}
            testID={testID}
            {...rest}
          />

          {/* Trailing icon */}
          {trailingIcon && (
            <Box
              onTouchEnd={onTrailingIconPress}
              style={{ padding: 4 }}
            >
              <Icon
                name={trailingIcon}
                size={sizeConfig.iconSize}
                rawColor={iconColor}
              />
            </Box>
          )}
        </Box>

        {/* Error or helper text */}
        {(error || helperText) && (
          <Text style={helperStyle}>{error || helperText}</Text>
        )}
      </Box>
    );
  })
);

TextInput.displayName = "TextInput";
