/**
 * Miru Design System - Pill Component
 *
 * Pill-shaped element for sort indicators and similar UI patterns.
 * Shows directional state (asc/desc/off) with animated icon.
 */

import React, { memo, useMemo } from "react";
import { type ViewStyle, type TextStyle } from "react-native";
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
 * Sort direction states
 */
export type PillDirection = "asc" | "desc" | "off";

/**
 * Pill size options
 */
export type PillSize = "sm" | "md";

/**
 * Pill component props
 */
export interface PillProps {
  /** Label text */
  label: string;
  /** Color variant */
  color?: SemanticColorKey;
  /** Optional leading icon */
  icon?: IconName;
  /** Sort direction state */
  direction?: PillDirection;
  /** Press handler */
  onPress?: () => void;
  /** Size of the pill */
  size?: PillSize;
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
}

const SIZE_CONFIGS: Record<PillSize, SizeConfig> = {
  sm: {
    height: 24,
    paddingX: 8,
    fontSize: 11,
    iconSize: 12,
    gap: 4,
  },
  md: {
    height: 32,
    paddingX: 12,
    fontSize: 13,
    iconSize: 14,
    gap: 6,
  },
};

// ============================================================================
// Direction Icon Mapping
// ============================================================================

/**
 * Get the appropriate arrow icon for direction
 */
function getDirectionIcon(direction: PillDirection): IconName | null {
  switch (direction) {
    case "asc":
      return "arrow.up";
    case "desc":
      return "arrow.down";
    case "off":
    default:
      return null;
  }
}

// ============================================================================
// Component
// ============================================================================

/**
 * Pill component for sort indicators and compact labels
 *
 * @example
 * ```tsx
 * // Basic pill
 * <Pill label="Rating" />
 *
 * // Pill with icon
 * <Pill label="Score" icon="star.fill" color="warning" />
 *
 * // Sort indicator - ascending
 * <Pill
 *   label="Title"
 *   direction="asc"
 *   onPress={toggleSort}
 * />
 *
 * // Sort indicator - descending
 * <Pill
 *   label="Date"
 *   direction="desc"
 *   onPress={toggleSort}
 * />
 *
 * // Inactive sort
 * <Pill
 *   label="Episodes"
 *   direction="off"
 *   onPress={handleSort}
 * />
 *
 * // Custom color
 * <Pill label="New" color="success" />
 * ```
 */
export const Pill = memo(function Pill({
  label,
  color,
  icon,
  direction = "off",
  onPress,
  size = "md",
  testID,
}: PillProps) {
  const { colors } = useTheme();
  const sizeConfig = SIZE_CONFIGS[size];

  // Determine if active (has direction set)
  const isActive = direction !== "off";

  // Get direction icon
  const directionIcon = getDirectionIcon(direction);

  // Resolve colors
  const backgroundColor = useMemo(() => {
    if (isActive && !color) {
      return colors.primarySubtle;
    }
    if (color) {
      // Use subtle version of the color
      const subtleColorMap: Partial<Record<SemanticColorKey, SemanticColorKey>> = {
        primary: "primarySubtle",
        secondary: "secondarySubtle",
        success: "successSubtle",
        warning: "warningSubtle",
        error: "errorSubtle",
        info: "infoSubtle",
        accent: "accentSubtle",
      };
      const subtleKey = subtleColorMap[color];
      return subtleKey ? colors[subtleKey] : colors.surfaceSecondary;
    }
    return colors.surfaceSecondary;
  }, [isActive, color, colors]);

  const textColor = useMemo(() => {
    if (isActive && !color) {
      return colors.primary;
    }
    if (color) {
      return colors[color];
    }
    return colors.textSecondary;
  }, [isActive, color, colors]);

  // Container style
  const containerStyle = useMemo<ViewStyle>(() => ({
    height: sizeConfig.height,
    paddingHorizontal: sizeConfig.paddingX,
    borderRadius: sizeConfig.height / 2, // Perfect pill
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: sizeConfig.gap,
    backgroundColor,
  }), [sizeConfig, backgroundColor]);

  // Text style
  const labelStyle = useMemo<TextStyle>(() => ({
    fontSize: sizeConfig.fontSize,
    fontWeight: isActive ? "600" : "500",
    color: textColor,
  }), [sizeConfig, isActive, textColor]);

  // Render content
  const renderContent = () => (
    <>
      {icon && (
        <Icon
          name={icon}
          size={sizeConfig.iconSize}
          rawColor={textColor}
        />
      )}
      <Text style={labelStyle}>{label}</Text>
      {directionIcon && (
        <Icon
          name={directionIcon}
          size={sizeConfig.iconSize}
          rawColor={textColor}
        />
      )}
    </>
  );

  // If not pressable, render as simple Box
  if (!onPress) {
    return (
      <Box style={containerStyle} testID={testID}>
        {renderContent()}
      </Box>
    );
  }

  // Render as pressable
  return (
    <Pressable
      onPress={onPress}
      hapticFeedback="light"
      scaleOnPress
      pressedScale={0.95}
      animationConfig={springs.snappy}
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ selected: isActive }}
      style={containerStyle}
    >
      {renderContent()}
    </Pressable>
  );
});

Pill.displayName = "Pill";
