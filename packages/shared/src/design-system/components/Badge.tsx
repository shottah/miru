/**
 * Miru Design System - Badge Component
 *
 * Status badge with variants for different semantic meanings.
 * Supports text labels, icons, or both.
 */

import React, { memo, useMemo } from "react";
import { type ViewStyle, type TextStyle } from "react-native";
import { Box } from "../primitives/Box";
import { Text } from "../primitives/Text";
import { Icon, type IconName } from "./Icon";
import { useTheme } from "../theme/useTheme";
import type { SemanticColorKey } from "../tokens/colors";

// ============================================================================
// Types
// ============================================================================

/**
 * Badge variant options
 */
export type BadgeVariant =
  | "default"
  | "success"
  | "warning"
  | "error"
  | "info"
  | "accent"
  | "custom";

/**
 * Badge size options
 */
export type BadgeSize = "sm" | "md" | "lg";

/**
 * Badge component props
 */
export interface BadgeProps {
  /** Visual variant */
  variant?: BadgeVariant;
  /** Size of the badge */
  size?: BadgeSize;
  /** Optional text label */
  label?: string;
  /** Optional icon */
  icon?: IconName;
  /** Custom background color (for custom variant) */
  backgroundColor?: string;
  /** Custom text color (for custom variant) */
  textColor?: string;
  /** Test ID for testing */
  testID?: string;
}

// ============================================================================
// Size Configurations
// ============================================================================

interface SizeConfig {
  height: number;
  paddingX: number;
  paddingY: number;
  fontSize: number;
  iconSize: number;
  gap: number;
  borderRadius: number;
  minWidth: number;
}

const SIZE_CONFIGS: Record<BadgeSize, SizeConfig> = {
  sm: {
    height: 20,
    paddingX: 6,
    paddingY: 2,
    fontSize: 11,
    iconSize: 12,
    gap: 3,
    borderRadius: 10, // Pill shape
    minWidth: 20,
  },
  md: {
    height: 24,
    paddingX: 8,
    paddingY: 4,
    fontSize: 12,
    iconSize: 14,
    gap: 4,
    borderRadius: 12, // Pill shape
    minWidth: 24,
  },
  lg: {
    height: 28,
    paddingX: 10,
    paddingY: 4,
    fontSize: 13,
    iconSize: 16,
    gap: 5,
    borderRadius: 14, // Pill shape
    minWidth: 28,
  },
};

// ============================================================================
// Variant Configurations
// ============================================================================

interface VariantConfig {
  backgroundColor: SemanticColorKey;
  textColor: SemanticColorKey;
}

const VARIANT_CONFIGS: Record<Exclude<BadgeVariant, "custom">, VariantConfig> = {
  default: {
    backgroundColor: "surfaceSecondary",
    textColor: "textSecondary",
  },
  success: {
    backgroundColor: "successSubtle",
    textColor: "success",
  },
  warning: {
    backgroundColor: "warningSubtle",
    textColor: "warning",
  },
  error: {
    backgroundColor: "errorSubtle",
    textColor: "error",
  },
  info: {
    backgroundColor: "infoSubtle",
    textColor: "info",
  },
  accent: {
    backgroundColor: "primarySubtle",
    textColor: "primary",
  },
};

// ============================================================================
// Component
// ============================================================================

/**
 * Badge component for status indicators and labels
 *
 * @example
 * ```tsx
 * // Default badge with label
 * <Badge label="New" />
 *
 * // Success badge
 * <Badge variant="success" label="Completed" />
 *
 * // Error badge with icon
 * <Badge variant="error" icon="exclamationmark.circle.fill" label="Error" />
 *
 * // Icon-only badge (circular)
 * <Badge variant="info" icon="info.circle.fill" />
 *
 * // Custom colors
 * <Badge
 *   variant="custom"
 *   backgroundColor="#9B66FF"
 *   textColor="#FFFFFF"
 *   label="Custom"
 * />
 *
 * // Warning badge, large size
 * <Badge variant="warning" size="lg" label="Attention" />
 * ```
 */
export const Badge = memo(function Badge({
  variant = "default",
  size = "md",
  label,
  icon,
  backgroundColor,
  textColor,
  testID,
}: BadgeProps) {
  const { colors } = useTheme();
  const sizeConfig = SIZE_CONFIGS[size];

  // Determine if it's icon-only (circular shape)
  const isIconOnly = icon && !label;

  // Get colors based on variant
  const resolvedBackgroundColor = useMemo(() => {
    if (variant === "custom" && backgroundColor) {
      return backgroundColor;
    }
    if (variant !== "custom") {
      return colors[VARIANT_CONFIGS[variant].backgroundColor];
    }
    return colors.surfaceSecondary;
  }, [variant, backgroundColor, colors]);

  const resolvedTextColor = useMemo(() => {
    if (variant === "custom" && textColor) {
      return textColor;
    }
    if (variant !== "custom") {
      return colors[VARIANT_CONFIGS[variant].textColor];
    }
    return colors.textSecondary;
  }, [variant, textColor, colors]);

  // Container style
  const containerStyle = useMemo<ViewStyle>(() => {
    const style: ViewStyle = {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: resolvedBackgroundColor,
      gap: sizeConfig.gap,
    };

    if (isIconOnly) {
      // Circular shape for icon-only
      style.width = sizeConfig.minWidth;
      style.height = sizeConfig.minWidth;
      style.borderRadius = sizeConfig.minWidth / 2;
    } else {
      // Pill shape for labels
      style.height = sizeConfig.height;
      style.paddingHorizontal = sizeConfig.paddingX;
      style.paddingVertical = sizeConfig.paddingY;
      style.borderRadius = sizeConfig.borderRadius;
    }

    return style;
  }, [sizeConfig, isIconOnly, resolvedBackgroundColor]);

  // Text style
  const labelStyle = useMemo<TextStyle>(() => ({
    fontSize: sizeConfig.fontSize,
    fontWeight: "600",
    color: resolvedTextColor,
    lineHeight: sizeConfig.fontSize * 1.2,
  }), [sizeConfig, resolvedTextColor]);

  return (
    <Box style={containerStyle} testID={testID}>
      {icon && (
        <Icon
          name={icon}
          size={sizeConfig.iconSize}
          rawColor={resolvedTextColor}
        />
      )}
      {label && <Text style={labelStyle}>{label}</Text>}
    </Box>
  );
});

Badge.displayName = "Badge";
