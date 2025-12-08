/**
 * Miru Design System - RankBadge Component
 *
 * Gold/silver/bronze badge for ranking display.
 * Special styling for top 3 positions.
 */

import React, { memo, useMemo } from "react";
import { type ViewStyle, type TextStyle } from "react-native";
import { Box } from "../../primitives/Box";
import { Text } from "../../primitives/Text";
import { Icon } from "../../components/Icon";
import { useTheme } from "../../theme/useTheme";

// ============================================================================
// Types
// ============================================================================

/**
 * Badge size options
 */
export type RankBadgeSize = "sm" | "md" | "lg";

/**
 * RankBadge component props
 */
export interface RankBadgeProps {
  /** Rank position (1-based) */
  rank: number;
  /** Size of the badge */
  size?: RankBadgeSize;
  /** Whether to show the icon for top 3 */
  showIcon?: boolean;
  /** Test ID for testing */
  testID?: string;
}

// ============================================================================
// Size Configurations
// ============================================================================

interface SizeConfig {
  width: number;
  height: number;
  fontSize: number;
  iconSize: number;
  borderRadius: number;
}

const SIZE_CONFIGS: Record<RankBadgeSize, SizeConfig> = {
  sm: {
    width: 24,
    height: 24,
    fontSize: 11,
    iconSize: 10,
    borderRadius: 6,
  },
  md: {
    width: 32,
    height: 32,
    fontSize: 14,
    iconSize: 14,
    borderRadius: 8,
  },
  lg: {
    width: 44,
    height: 44,
    fontSize: 18,
    iconSize: 18,
    borderRadius: 12,
  },
};

// ============================================================================
// Rank Colors
// ============================================================================

interface RankColors {
  background: string;
  text: string;
  icon: string;
}

const RANK_COLORS: Record<number | "default", RankColors> = {
  1: {
    background: "#FFD700", // Gold
    text: "#7B6000",
    icon: "#7B6000",
  },
  2: {
    background: "#C0C0C0", // Silver
    text: "#4A4A4A",
    icon: "#4A4A4A",
  },
  3: {
    background: "#CD7F32", // Bronze
    text: "#5C3A1A",
    icon: "#5C3A1A",
  },
  default: {
    background: "#E0E0E0",
    text: "#616161",
    icon: "#616161",
  },
};

/**
 * Get colors for a rank
 */
function getRankColors(rank: number): RankColors {
  if (rank >= 1 && rank <= 3) {
    return RANK_COLORS[rank];
  }
  return RANK_COLORS.default;
}

/**
 * Check if rank is top 3
 */
function isTopThree(rank: number): boolean {
  return rank >= 1 && rank <= 3;
}

// ============================================================================
// Component
// ============================================================================

/**
 * RankBadge - Gold/silver/bronze ranking badge
 *
 * @example
 * ```tsx
 * // Top 3 with medal styling
 * <RankBadge rank={1} /> // Gold
 * <RankBadge rank={2} /> // Silver
 * <RankBadge rank={3} /> // Bronze
 *
 * // Regular rank
 * <RankBadge rank={4} />
 * <RankBadge rank={10} />
 *
 * // Different sizes
 * <RankBadge rank={1} size="sm" />
 * <RankBadge rank={1} size="md" />
 * <RankBadge rank={1} size="lg" />
 *
 * // With icon
 * <RankBadge rank={1} showIcon />
 *
 * // In a list
 * {items.map((item, index) => (
 *   <HStack key={item.id} alignY="center" space="md">
 *     <RankBadge rank={index + 1} />
 *     <Text>{item.title}</Text>
 *   </HStack>
 * ))}
 * ```
 */
export const RankBadge = memo(function RankBadge({
  rank,
  size = "md",
  showIcon = false,
  testID,
}: RankBadgeProps) {
  const sizeConfig = SIZE_CONFIGS[size];
  const rankColors = getRankColors(rank);
  const isTop = isTopThree(rank);

  // Container style
  const containerStyle = useMemo<ViewStyle>(() => ({
    width: sizeConfig.width,
    height: sizeConfig.height,
    borderRadius: sizeConfig.borderRadius,
    backgroundColor: rankColors.background,
    alignItems: "center",
    justifyContent: "center",
    ...(isTop && {
      // Add subtle shadow for top 3
      shadowColor: rankColors.background,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 3,
    }),
  }), [sizeConfig, rankColors, isTop]);

  // Text style
  const textStyle = useMemo<TextStyle>(() => ({
    fontSize: sizeConfig.fontSize,
    fontWeight: "700",
    color: rankColors.text,
  }), [sizeConfig, rankColors]);

  // Show trophy icon for top 3 if showIcon is true
  if (showIcon && isTop) {
    return (
      <Box style={containerStyle} testID={testID}>
        <Icon
          name="trophy.fill"
          size={sizeConfig.iconSize}
          rawColor={rankColors.icon}
        />
      </Box>
    );
  }

  return (
    <Box style={containerStyle} testID={testID}>
      <Text style={textStyle}>{rank}</Text>
    </Box>
  );
});

RankBadge.displayName = "RankBadge";

// ============================================================================
// Convenience Components
// ============================================================================

/**
 * GoldBadge - First place badge
 */
export const GoldBadge = memo(function GoldBadge({
  size = "md",
  showIcon = false,
  testID,
}: Omit<RankBadgeProps, "rank">) {
  return <RankBadge rank={1} size={size} showIcon={showIcon} testID={testID} />;
});
GoldBadge.displayName = "GoldBadge";

/**
 * SilverBadge - Second place badge
 */
export const SilverBadge = memo(function SilverBadge({
  size = "md",
  showIcon = false,
  testID,
}: Omit<RankBadgeProps, "rank">) {
  return <RankBadge rank={2} size={size} showIcon={showIcon} testID={testID} />;
});
SilverBadge.displayName = "SilverBadge";

/**
 * BronzeBadge - Third place badge
 */
export const BronzeBadge = memo(function BronzeBadge({
  size = "md",
  showIcon = false,
  testID,
}: Omit<RankBadgeProps, "rank">) {
  return <RankBadge rank={3} size={size} showIcon={showIcon} testID={testID} />;
});
BronzeBadge.displayName = "BronzeBadge";
