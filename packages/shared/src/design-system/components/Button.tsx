/**
 * Miru Design System - Button Component
 *
 * Primary button component with variants, sizes, and playful animations.
 * Includes haptic feedback and bouncy spring animations.
 */

import React, { memo, useMemo } from "react";
import { ActivityIndicator, type ViewStyle, type TextStyle } from "react-native";
import { Box } from "../primitives/Box";
import { Text } from "../primitives/Text";
import { Icon, type IconName } from "./Icon";
import { Pressable } from "./Pressable";
import { useTheme } from "../theme/useTheme";
import type { SemanticColorKey } from "../tokens/colors";
import { springs } from "../tokens/animation";

// ============================================================================
// Types
// ============================================================================

/**
 * Button variant options
 */
export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "destructive"
  | "link";

/**
 * Button size options
 */
export type ButtonSize = "sm" | "md" | "lg";

/**
 * Button component props
 */
export interface ButtonProps {
  /** Visual variant */
  variant?: ButtonVariant;
  /** Size of the button */
  size?: ButtonSize;
  /** Button label text */
  label: string;
  /** Optional icon */
  icon?: IconName;
  /** Icon position */
  iconPosition?: "left" | "right";
  /** Disabled state */
  disabled?: boolean;
  /** Loading state */
  loading?: boolean;
  /** Press handler */
  onPress: () => void;
  /** Full width button */
  fullWidth?: boolean;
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
  gap: number;
  borderRadius: number;
}

const SIZE_CONFIGS: Record<ButtonSize, SizeConfig> = {
  sm: {
    height: 36,
    paddingX: 12,
    fontSize: 14,
    iconSize: 16,
    gap: 6,
    borderRadius: 8,
  },
  md: {
    height: 44,
    paddingX: 16,
    fontSize: 15,
    iconSize: 18,
    gap: 8,
    borderRadius: 12,
  },
  lg: {
    height: 52,
    paddingX: 24,
    fontSize: 17,
    iconSize: 20,
    gap: 10,
    borderRadius: 14,
  },
};

// ============================================================================
// Variant Configurations
// ============================================================================

interface VariantConfig {
  backgroundColor: SemanticColorKey | "transparent";
  textColor: SemanticColorKey;
  borderColor?: SemanticColorKey;
  borderWidth?: number;
  pressedBackgroundColor?: SemanticColorKey;
}

function getVariantConfig(
  variant: ButtonVariant,
  disabled: boolean
): VariantConfig {
  if (disabled) {
    return {
      backgroundColor: "buttonDisabled",
      textColor: "buttonTextDisabled",
    };
  }

  switch (variant) {
    case "primary":
      return {
        backgroundColor: "buttonPrimary",
        textColor: "textOnPrimary",
        pressedBackgroundColor: "buttonPrimaryPressed",
      };
    case "secondary":
      return {
        backgroundColor: "buttonSecondary",
        textColor: "textOnSecondary",
        pressedBackgroundColor: "buttonSecondaryPressed",
      };
    case "ghost":
      return {
        backgroundColor: "transparent",
        textColor: "primary",
        borderColor: "border",
        borderWidth: 1,
      };
    case "destructive":
      return {
        backgroundColor: "error",
        textColor: "textOnPrimary",
        pressedBackgroundColor: "errorDark",
      };
    case "link":
      return {
        backgroundColor: "transparent",
        textColor: "primary",
      };
    default:
      return {
        backgroundColor: "buttonPrimary",
        textColor: "textOnPrimary",
      };
  }
}

// ============================================================================
// Component
// ============================================================================

/**
 * Button component with variants, sizes, and animations
 *
 * @example
 * ```tsx
 * // Primary button
 * <Button
 *   label="Get Started"
 *   onPress={handleGetStarted}
 * />
 *
 * // Secondary button with icon
 * <Button
 *   variant="secondary"
 *   label="Add to List"
 *   icon="plus"
 *   onPress={handleAdd}
 * />
 *
 * // Loading state
 * <Button
 *   label="Saving..."
 *   loading
 *   onPress={handleSave}
 * />
 *
 * // Full width destructive
 * <Button
 *   variant="destructive"
 *   label="Delete Account"
 *   icon="trash"
 *   fullWidth
 *   onPress={handleDelete}
 * />
 *
 * // Ghost button
 * <Button
 *   variant="ghost"
 *   label="Cancel"
 *   onPress={handleCancel}
 * />
 *
 * // Link style button
 * <Button
 *   variant="link"
 *   label="Learn more"
 *   onPress={handleLearnMore}
 * />
 * ```
 */
export const Button = memo(function Button({
  variant = "primary",
  size = "md",
  label,
  icon,
  iconPosition = "left",
  disabled = false,
  loading = false,
  onPress,
  fullWidth = false,
  testID,
}: ButtonProps) {
  const { colors } = useTheme();
  const sizeConfig = SIZE_CONFIGS[size];
  const variantConfig = getVariantConfig(variant, disabled || loading);

  // Compute container style
  const containerStyle = useMemo<ViewStyle>(() => {
    const style: ViewStyle = {
      height: sizeConfig.height,
      paddingHorizontal: variant === "link" ? 0 : sizeConfig.paddingX,
      borderRadius: sizeConfig.borderRadius,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: sizeConfig.gap,
    };

    if (fullWidth) {
      style.width = "100%";
    }
    // Note: We don't set alignSelf here to allow parent containers to control alignment

    // Background color
    if (variantConfig.backgroundColor !== "transparent") {
      style.backgroundColor = colors[variantConfig.backgroundColor];
    }

    // Border
    if (variantConfig.borderWidth && variantConfig.borderColor) {
      style.borderWidth = variantConfig.borderWidth;
      style.borderColor = colors[variantConfig.borderColor];
    }

    return style;
  }, [
    sizeConfig,
    variant,
    fullWidth,
    variantConfig,
    colors,
  ]);

  // Compute text style
  const textStyle = useMemo<TextStyle>(() => {
    const style: TextStyle = {
      fontSize: sizeConfig.fontSize,
      fontWeight: "600",
      color: colors[variantConfig.textColor],
    };

    // Underline for link variant
    if (variant === "link") {
      style.textDecorationLine = "underline";
    }

    return style;
  }, [sizeConfig, variantConfig, variant, colors]);

  // Loading indicator color
  const loadingColor = colors[variantConfig.textColor];

  // Determine haptic feedback type based on variant
  const hapticType = variant === "destructive" ? "heavy" : "light";

  // Render icon component
  const renderIcon = () => {
    if (loading) {
      return <ActivityIndicator size="small" color={loadingColor} />;
    }

    if (!icon) return null;

    return (
      <Icon
        name={icon}
        size={sizeConfig.iconSize}
        rawColor={colors[variantConfig.textColor]}
      />
    );
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      hapticFeedback={hapticType}
      scaleOnPress
      pressedScale={0.97}
      animationConfig={springs.bouncy}
      testID={testID}
      style={containerStyle}
    >
      {/* Icon on left */}
      {iconPosition === "left" && renderIcon()}

      {/* Label */}
      {!loading && <Text style={textStyle}>{label}</Text>}

      {/* Show loading text if loading */}
      {loading && <Text style={textStyle}>{label}</Text>}

      {/* Icon on right */}
      {iconPosition === "right" && !loading && icon && (
        <Icon
          name={icon}
          size={sizeConfig.iconSize}
          rawColor={colors[variantConfig.textColor]}
        />
      )}
    </Pressable>
  );
});

Button.displayName = "Button";
