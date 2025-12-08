/**
 * Miru Design System - IconButton Component
 *
 * Circular icon-only button with variants and haptic feedback.
 */

import React, { memo, useMemo } from "react";
import { type ViewStyle, ActivityIndicator } from "react-native";
import { Icon, type IconName } from "./Icon";
import { Pressable } from "./Pressable";
import { useTheme } from "../theme/useTheme";
import type { SemanticColorKey } from "../tokens/colors";
import { springs } from "../tokens/animation";

// ============================================================================
// Types
// ============================================================================

/**
 * IconButton variant options
 */
export type IconButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "destructive"
  | "transparent";

/**
 * IconButton size options
 */
export type IconButtonSize = "sm" | "md" | "lg" | "xl";

/**
 * IconButton component props
 */
export interface IconButtonProps {
  /** Icon to display */
  icon: IconName;
  /** Size of the button */
  size?: IconButtonSize;
  /** Visual variant */
  variant?: IconButtonVariant;
  /** Press handler */
  onPress: () => void;
  /** Disabled state */
  disabled?: boolean;
  /** Loading state */
  loading?: boolean;
  /** Custom icon color (overrides variant) */
  iconColor?: SemanticColorKey;
  /** Test ID for testing */
  testID?: string;
  /** Accessibility label */
  accessibilityLabel?: string;
}

// ============================================================================
// Size Configurations
// ============================================================================

interface SizeConfig {
  containerSize: number;
  iconSize: number;
}

const SIZE_CONFIGS: Record<IconButtonSize, SizeConfig> = {
  sm: {
    containerSize: 32,
    iconSize: 16,
  },
  md: {
    containerSize: 40,
    iconSize: 20,
  },
  lg: {
    containerSize: 48,
    iconSize: 24,
  },
  xl: {
    containerSize: 56,
    iconSize: 28,
  },
};

// ============================================================================
// Variant Configurations
// ============================================================================

interface VariantConfig {
  backgroundColor: SemanticColorKey | "transparent";
  iconColor: SemanticColorKey;
  borderColor?: SemanticColorKey;
  borderWidth?: number;
}

function getVariantConfig(
  variant: IconButtonVariant,
  disabled: boolean
): VariantConfig {
  if (disabled) {
    return {
      backgroundColor: "buttonDisabled",
      iconColor: "buttonTextDisabled",
    };
  }

  switch (variant) {
    case "primary":
      return {
        backgroundColor: "buttonPrimary",
        iconColor: "iconOnPrimary",
      };
    case "secondary":
      return {
        backgroundColor: "buttonSecondary",
        iconColor: "iconOnPrimary",
      };
    case "ghost":
      return {
        backgroundColor: "surfaceSecondary",
        iconColor: "icon",
      };
    case "destructive":
      return {
        backgroundColor: "error",
        iconColor: "iconOnPrimary",
      };
    case "transparent":
      return {
        backgroundColor: "transparent",
        iconColor: "icon",
      };
    default:
      return {
        backgroundColor: "buttonPrimary",
        iconColor: "iconOnPrimary",
      };
  }
}

// ============================================================================
// Component
// ============================================================================

/**
 * Circular icon-only button component
 *
 * @example
 * ```tsx
 * // Primary icon button
 * <IconButton
 *   icon="plus"
 *   onPress={handleAdd}
 * />
 *
 * // Ghost variant
 * <IconButton
 *   icon="magnifyingglass"
 *   variant="ghost"
 *   onPress={handleSearch}
 * />
 *
 * // Large destructive
 * <IconButton
 *   icon="trash"
 *   variant="destructive"
 *   size="lg"
 *   onPress={handleDelete}
 * />
 *
 * // Transparent (for overlays)
 * <IconButton
 *   icon="xmark"
 *   variant="transparent"
 *   onPress={handleClose}
 * />
 *
 * // With custom icon color
 * <IconButton
 *   icon="heart.fill"
 *   variant="transparent"
 *   iconColor="error"
 *   onPress={handleLike}
 * />
 * ```
 */
export const IconButton = memo(function IconButton({
  icon,
  size = "md",
  variant = "primary",
  onPress,
  disabled = false,
  loading = false,
  iconColor,
  testID,
  accessibilityLabel,
}: IconButtonProps) {
  const { colors } = useTheme();
  const sizeConfig = SIZE_CONFIGS[size];
  const variantConfig = getVariantConfig(variant, disabled || loading);

  // Resolved icon color
  const resolvedIconColor = iconColor ?? variantConfig.iconColor;

  // Container style
  const containerStyle = useMemo<ViewStyle>(() => {
    const style: ViewStyle = {
      width: sizeConfig.containerSize,
      height: sizeConfig.containerSize,
      borderRadius: sizeConfig.containerSize / 2, // Circular
      alignItems: "center",
      justifyContent: "center",
    };

    // Background
    if (variantConfig.backgroundColor !== "transparent") {
      style.backgroundColor = colors[variantConfig.backgroundColor];
    }

    // Border
    if (variantConfig.borderWidth && variantConfig.borderColor) {
      style.borderWidth = variantConfig.borderWidth;
      style.borderColor = colors[variantConfig.borderColor];
    }

    return style;
  }, [sizeConfig, variantConfig, colors]);

  // Haptic type based on variant
  const hapticType = variant === "destructive" ? "heavy" : "light";

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      hapticFeedback={hapticType}
      scaleOnPress
      pressedScale={0.92}
      animationConfig={springs.bouncy}
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      style={containerStyle}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={colors[resolvedIconColor]}
        />
      ) : (
        <Icon
          name={icon}
          size={sizeConfig.iconSize}
          color={resolvedIconColor}
        />
      )}
    </Pressable>
  );
});

IconButton.displayName = "IconButton";
