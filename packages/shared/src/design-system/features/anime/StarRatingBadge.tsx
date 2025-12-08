/**
 * Miru Design System - StarRatingBadge Component
 *
 * Color-coded score display badge with optional star icon.
 * Colors change based on score range using rating color tokens.
 */

import React, { memo, useMemo, useEffect, useRef } from "react";
import { type ViewStyle, type TextStyle } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { Box } from "../../primitives/Box";
import { Text } from "../../primitives/Text";
import { Icon } from "../../components/Icon";
import { getRatingColor } from "../../tokens/colors";
import { reanimatedSprings } from "../../animations/constants";

// ============================================================================
// Types
// ============================================================================

/**
 * Score format options
 */
export type ScoreFormat = "percentage" | "decimal" | "fraction" | "raw";

/**
 * Badge size options
 */
export type StarRatingBadgeSize = "sm" | "md" | "lg";

/**
 * StarRatingBadge component props
 */
export interface StarRatingBadgeProps {
  /** Score value (0-100) */
  score: number;
  /** Size of the badge */
  size?: StarRatingBadgeSize;
  /** Whether to show the star icon */
  showIcon?: boolean;
  /** Whether to show the score value */
  showValue?: boolean;
  /** Score format */
  format?: ScoreFormat;
  /** Enable pulse animation when value changes */
  animateOnChange?: boolean;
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
  minWidth: number;
}

const SIZE_CONFIGS: Record<StarRatingBadgeSize, SizeConfig> = {
  sm: {
    height: 20,
    paddingX: 6,
    fontSize: 11,
    iconSize: 10,
    gap: 3,
    borderRadius: 10,
    minWidth: 32,
  },
  md: {
    height: 24,
    paddingX: 8,
    fontSize: 12,
    iconSize: 12,
    gap: 4,
    borderRadius: 12,
    minWidth: 40,
  },
  lg: {
    height: 32,
    paddingX: 10,
    fontSize: 14,
    iconSize: 14,
    gap: 5,
    borderRadius: 16,
    minWidth: 48,
  },
};

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Format score for display
 */
function formatScore(score: number, format: ScoreFormat): string {
  switch (format) {
    case "percentage":
      return `${Math.round(score)}%`;
    case "decimal":
      return (score / 10).toFixed(1);
    case "fraction":
      return `${Math.round(score)}/100`;
    case "raw":
    default:
      return String(Math.round(score));
  }
}

/**
 * Get background color with opacity for rating
 */
function getRatingBackgroundColor(score: number): string {
  const color = getRatingColor(score);
  // Add opacity for background
  return `${color}20`; // ~12% opacity
}

// ============================================================================
// Component
// ============================================================================

/**
 * StarRatingBadge - Color-coded score display
 *
 * @example
 * ```tsx
 * // Basic usage
 * <StarRatingBadge score={85} />
 *
 * // With icon and percentage format
 * <StarRatingBadge score={72} showIcon format="percentage" />
 *
 * // Large badge without icon
 * <StarRatingBadge score={95} size="lg" showIcon={false} />
 *
 * // Decimal format (like MAL)
 * <StarRatingBadge score={84} format="decimal" />
 *
 * // Animated on change
 * <StarRatingBadge score={score} animateOnChange />
 * ```
 */
export const StarRatingBadge = memo(function StarRatingBadge({
  score,
  size = "md",
  showIcon = true,
  showValue = true,
  format = "raw",
  animateOnChange = false,
  testID,
}: StarRatingBadgeProps) {
  const sizeConfig = SIZE_CONFIGS[size];
  const previousScore = useRef(score);

  // Animation value for pulse effect
  const animationScale = useSharedValue(1);

  // Get colors based on score
  const ratingColor = useMemo(() => getRatingColor(score), [score]);
  const backgroundColor = useMemo(() => getRatingBackgroundColor(score), [score]);

  // Format the score
  const displayScore = useMemo(() => formatScore(score, format), [score, format]);

  // Pulse animation when value changes
  useEffect(() => {
    if (animateOnChange && previousScore.current !== score) {
      previousScore.current = score;

      // Trigger pulse
      animationScale.value = withSpring(1.15, reanimatedSprings.bouncy, () => {
        animationScale.value = withSpring(1, reanimatedSprings.snappy);
      });
    }
  }, [score, animateOnChange, animationScale]);

  // Animated style for pulse
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: animationScale.value }],
  }));

  // Container style
  const containerStyle = useMemo<ViewStyle>(() => ({
    height: sizeConfig.height,
    minWidth: sizeConfig.minWidth,
    paddingHorizontal: sizeConfig.paddingX,
    borderRadius: sizeConfig.borderRadius,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: sizeConfig.gap,
    backgroundColor,
  }), [sizeConfig, backgroundColor]);

  // Text style
  const textStyle = useMemo<TextStyle>(() => ({
    fontSize: sizeConfig.fontSize,
    fontWeight: "700",
    color: ratingColor,
  }), [sizeConfig, ratingColor]);

  const content = (
    <Box style={containerStyle} testID={testID}>
      {showIcon && (
        <Icon
          name="star.fill"
          size={sizeConfig.iconSize}
          rawColor={ratingColor}
        />
      )}
      {showValue && <Text style={textStyle}>{displayScore}</Text>}
    </Box>
  );

  // Wrap in animated view if animation is enabled
  if (animateOnChange) {
    return (
      <Animated.View style={animatedStyle}>
        {content}
      </Animated.View>
    );
  }

  return content;
});

StarRatingBadge.displayName = "StarRatingBadge";
