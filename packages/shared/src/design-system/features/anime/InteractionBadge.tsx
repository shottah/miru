/**
 * Miru Design System - InteractionBadge Component
 *
 * Displays user interaction status icons (liked, watched, watchlisted).
 * Supports compact and full display modes.
 */

import React, { memo, useMemo } from "react";
import { type ViewStyle } from "react-native";
import { Box } from "../../primitives/Box";
import { Icon, type IconName } from "../../components/Icon";
import { interactions as interactionColors } from "../../tokens/colors";
import { useTheme } from "../../theme/useTheme";

// ============================================================================
// Types
// ============================================================================

/**
 * User interaction state
 */
export interface UserInteractions {
  /** Whether the anime is liked/favorited */
  isLiked?: boolean;
  /** Whether the anime has been watched */
  isWatched?: boolean;
  /** Whether the anime is in the watchlist */
  isWatchlisted?: boolean;
}

/**
 * Display mode for the badge
 */
export type InteractionBadgeMode = "compact" | "full";

/**
 * Badge size options
 */
export type InteractionBadgeSize = "sm" | "md" | "lg";

/**
 * InteractionBadge component props
 */
export interface InteractionBadgeProps {
  /** User interaction states */
  interactions: UserInteractions;
  /** Display mode */
  mode?: InteractionBadgeMode;
  /** Size of the icons */
  size?: InteractionBadgeSize;
  /** Only show active (true) interactions */
  onlyActive?: boolean;
  /** Test ID for testing */
  testID?: string;
}

// ============================================================================
// Size Configurations
// ============================================================================

interface SizeConfig {
  iconSize: number;
  gap: number;
  padding: number;
}

const SIZE_CONFIGS: Record<InteractionBadgeSize, SizeConfig> = {
  sm: {
    iconSize: 12,
    gap: 4,
    padding: 4,
  },
  md: {
    iconSize: 16,
    gap: 6,
    padding: 6,
  },
  lg: {
    iconSize: 20,
    gap: 8,
    padding: 8,
  },
};

// ============================================================================
// Interaction Configs
// ============================================================================

interface InteractionConfig {
  key: keyof UserInteractions;
  activeIcon: IconName;
  inactiveIcon: IconName;
  activeColor: string;
  label: string;
}

const INTERACTION_CONFIGS: InteractionConfig[] = [
  {
    key: "isLiked",
    activeIcon: "heart.fill",
    inactiveIcon: "heart",
    activeColor: interactionColors.heart,
    label: "Liked",
  },
  {
    key: "isWatched",
    activeIcon: "eye.fill",
    inactiveIcon: "eye",
    activeColor: interactionColors.eye,
    label: "Watched",
  },
  {
    key: "isWatchlisted",
    activeIcon: "bookmark.fill",
    inactiveIcon: "bookmark",
    activeColor: interactionColors.bookmark,
    label: "Watchlisted",
  },
];

// ============================================================================
// Component
// ============================================================================

/**
 * InteractionBadge - Display user interaction status icons
 *
 * @example
 * ```tsx
 * // Basic usage with interactions object
 * <InteractionBadge
 *   interactions={{
 *     isLiked: true,
 *     isWatched: false,
 *     isWatchlisted: true,
 *   }}
 * />
 *
 * // Compact mode (smaller, less spacing)
 * <InteractionBadge
 *   interactions={interactions}
 *   mode="compact"
 *   size="sm"
 * />
 *
 * // Only show active interactions
 * <InteractionBadge
 *   interactions={interactions}
 *   onlyActive
 * />
 *
 * // Full mode with all icons visible
 * <InteractionBadge
 *   interactions={interactions}
 *   mode="full"
 *   onlyActive={false}
 * />
 * ```
 */
export const InteractionBadge = memo(function InteractionBadge({
  interactions,
  mode = "compact",
  size = "md",
  onlyActive = true,
  testID,
}: InteractionBadgeProps) {
  const { colors } = useTheme();
  const sizeConfig = SIZE_CONFIGS[size];

  // Get visible interactions
  const visibleInteractions = useMemo(() => {
    if (onlyActive) {
      return INTERACTION_CONFIGS.filter((config) => interactions[config.key]);
    }
    return INTERACTION_CONFIGS;
  }, [interactions, onlyActive]);

  // Container style
  const containerStyle = useMemo<ViewStyle>(() => {
    const baseStyle: ViewStyle = {
      flexDirection: "row",
      alignItems: "center",
      gap: sizeConfig.gap,
    };

    if (mode === "full") {
      baseStyle.backgroundColor = colors.surfaceSecondary;
      baseStyle.padding = sizeConfig.padding;
      baseStyle.borderRadius = sizeConfig.padding + sizeConfig.iconSize / 2;
    }

    return baseStyle;
  }, [mode, sizeConfig, colors]);

  // Don't render if no active interactions and onlyActive is true
  if (onlyActive && visibleInteractions.length === 0) {
    return null;
  }

  return (
    <Box style={containerStyle} testID={testID}>
      {visibleInteractions.map((config) => {
        const isActive = interactions[config.key];
        const icon = isActive ? config.activeIcon : config.inactiveIcon;
        const color = isActive ? config.activeColor : colors.iconTertiary;

        return (
          <Icon
            key={config.key}
            name={icon}
            size={sizeConfig.iconSize}
            rawColor={color}
          />
        );
      })}
    </Box>
  );
});

InteractionBadge.displayName = "InteractionBadge";

// ============================================================================
// Convenience Components
// ============================================================================

/**
 * LikedBadge - Single liked indicator
 */
export const LikedBadge = memo(function LikedBadge({
  isLiked,
  size = "md",
}: {
  isLiked: boolean;
  size?: InteractionBadgeSize;
}) {
  const sizeConfig = SIZE_CONFIGS[size];

  if (!isLiked) return null;

  return (
    <Icon
      name="heart.fill"
      size={sizeConfig.iconSize}
      rawColor={interactionColors.heart}
    />
  );
});
LikedBadge.displayName = "LikedBadge";

/**
 * WatchedBadge - Single watched indicator
 */
export const WatchedBadge = memo(function WatchedBadge({
  isWatched,
  size = "md",
}: {
  isWatched: boolean;
  size?: InteractionBadgeSize;
}) {
  const sizeConfig = SIZE_CONFIGS[size];

  if (!isWatched) return null;

  return (
    <Icon
      name="eye.fill"
      size={sizeConfig.iconSize}
      rawColor={interactionColors.eye}
    />
  );
});
WatchedBadge.displayName = "WatchedBadge";

/**
 * WatchlistBadge - Single watchlist indicator
 */
export const WatchlistBadge = memo(function WatchlistBadge({
  isWatchlisted,
  size = "md",
}: {
  isWatchlisted: boolean;
  size?: InteractionBadgeSize;
}) {
  const sizeConfig = SIZE_CONFIGS[size];

  if (!isWatchlisted) return null;

  return (
    <Icon
      name="bookmark.fill"
      size={sizeConfig.iconSize}
      rawColor={interactionColors.bookmark}
    />
  );
});
WatchlistBadge.displayName = "WatchlistBadge";
