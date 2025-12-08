/**
 * Miru Design System - Chip Component
 *
 * Selectable chip for filters, categories, and toggle groups.
 * Includes haptic feedback and animated selection states.
 */

import React, { memo, useMemo } from "react";
import { type ViewStyle, type TextStyle } from "react-native";
import { Text } from "../primitives/Text";
import { Icon, type IconName } from "./Icon";
import { Pressable } from "./Pressable";
import { useTheme } from "../theme/useTheme";
import { springs } from "../tokens/animation";

// ============================================================================
// Types
// ============================================================================

/**
 * Chip size options
 */
export type ChipSize = "sm" | "md" | "lg";

/**
 * Chip component props
 */
export interface ChipProps {
  /** Label text */
  label: string;
  /** Whether the chip is selected */
  selected?: boolean;
  /** Press handler */
  onPress?: () => void;
  /** Disabled state */
  disabled?: boolean;
  /** Optional icon */
  icon?: IconName;
  /** Size of the chip */
  size?: ChipSize;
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

const SIZE_CONFIGS: Record<ChipSize, SizeConfig> = {
  sm: {
    height: 28,
    paddingX: 10,
    fontSize: 12,
    iconSize: 14,
    gap: 4,
    borderRadius: 14, // Half of height for pill
  },
  md: {
    height: 36,
    paddingX: 14,
    fontSize: 14,
    iconSize: 16,
    gap: 6,
    borderRadius: 18, // Half of height for pill
  },
  lg: {
    height: 44,
    paddingX: 18,
    fontSize: 15,
    iconSize: 18,
    gap: 8,
    borderRadius: 22, // Half of height for pill
  },
};

// ============================================================================
// Component
// ============================================================================

/**
 * Selectable chip component for filters and toggles
 *
 * @example
 * ```tsx
 * // Basic chip
 * <Chip label="Action" onPress={handlePress} />
 *
 * // Selected chip
 * <Chip label="Comedy" selected onPress={handleToggle} />
 *
 * // Chip with icon
 * <Chip
 *   label="Favorites"
 *   icon="heart.fill"
 *   selected={isFavorite}
 *   onPress={toggleFavorite}
 * />
 *
 * // Disabled chip
 * <Chip label="Coming Soon" disabled />
 *
 * // Chip group example
 * <HStack space="sm">
 *   {genres.map(genre => (
 *     <Chip
 *       key={genre.id}
 *       label={genre.name}
 *       selected={selectedGenres.includes(genre.id)}
 *       onPress={() => toggleGenre(genre.id)}
 *     />
 *   ))}
 * </HStack>
 * ```
 */
export const Chip = memo(function Chip({
  label,
  selected = false,
  onPress,
  disabled = false,
  icon,
  size = "md",
  testID,
}: ChipProps) {
  const { colors } = useTheme();
  const sizeConfig = SIZE_CONFIGS[size];

  // Determine colors based on state
  const backgroundColor = useMemo(() => {
    if (disabled) {
      return colors.buttonDisabled;
    }
    if (selected) {
      return colors.primary;
    }
    return colors.surfaceSecondary;
  }, [disabled, selected, colors]);

  const textColor = useMemo(() => {
    if (disabled) {
      return colors.buttonTextDisabled;
    }
    if (selected) {
      return colors.textOnPrimary;
    }
    return colors.text;
  }, [disabled, selected, colors]);

  const borderColor = useMemo(() => {
    if (disabled) {
      return colors.border;
    }
    if (selected) {
      return colors.primary;
    }
    return colors.border;
  }, [disabled, selected, colors]);

  // Container style
  const containerStyle = useMemo<ViewStyle>(() => ({
    height: sizeConfig.height,
    paddingHorizontal: sizeConfig.paddingX,
    borderRadius: sizeConfig.borderRadius,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: sizeConfig.gap,
    backgroundColor,
    borderWidth: 1,
    borderColor,
  }), [sizeConfig, backgroundColor, borderColor]);

  // Text style
  const labelStyle = useMemo<TextStyle>(() => ({
    fontSize: sizeConfig.fontSize,
    fontWeight: selected ? "600" : "500",
    color: textColor,
  }), [sizeConfig, selected, textColor]);

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || !onPress}
      hapticFeedback="light"
      scaleOnPress
      pressedScale={0.95}
      animationConfig={springs.bouncy}
      testID={testID}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected, disabled }}
      style={containerStyle}
    >
      {icon && (
        <Icon
          name={icon}
          size={sizeConfig.iconSize}
          rawColor={textColor}
        />
      )}
      <Text style={labelStyle}>{label}</Text>
    </Pressable>
  );
});

Chip.displayName = "Chip";
