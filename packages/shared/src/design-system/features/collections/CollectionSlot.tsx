/**
 * Miru Design System - CollectionSlot Component
 *
 * Ranked slot in a collection. Shows rank badge, anime poster, or empty state.
 */

import React, { memo, useMemo, useCallback } from "react";
import {
  Image,
  type ViewStyle,
  type ImageStyle,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { Box } from "../../primitives/Box";
import { Text } from "../../primitives/Text";
import { Icon } from "../../components/Icon";
import { Pressable } from "../../components/Pressable";
import { RankBadge } from "./RankBadge";
import { useTheme } from "../../theme/useTheme";
import { reanimatedSprings } from "../../animations/constants";

// ============================================================================
// Types
// ============================================================================

/**
 * Anime data for slot
 */
export interface SlotAnime {
  /** Unique identifier */
  id: number | string;
  /** Anime title */
  title: string;
  /** Cover image URL */
  coverImage?: string;
}

/**
 * Slot size options
 */
export type CollectionSlotSize = "sm" | "md" | "lg";

/**
 * CollectionSlot component props
 */
export interface CollectionSlotProps {
  /** Rank position (1-based) */
  rank: number;
  /** Anime data (null for empty slot) */
  anime?: SlotAnime | null;
  /** Press handler */
  onPress?: (rank: number, anime?: SlotAnime | null) => void;
  /** Whether the slot is empty */
  isEmpty?: boolean;
  /** Size of the slot */
  size?: CollectionSlotSize;
  /** Whether slot is being edited/reordered */
  isEditing?: boolean;
  /** Test ID for testing */
  testID?: string;
}

// ============================================================================
// Size Configurations
// ============================================================================

interface SizeConfig {
  width: number;
  height: number;
  borderRadius: number;
  rankBadgeSize: "sm" | "md" | "lg";
  titleFontSize: number;
  iconSize: number;
}

const SIZE_CONFIGS: Record<CollectionSlotSize, SizeConfig> = {
  sm: {
    width: 80,
    height: 120,
    borderRadius: 8,
    rankBadgeSize: "sm",
    titleFontSize: 10,
    iconSize: 20,
  },
  md: {
    width: 100,
    height: 150,
    borderRadius: 12,
    rankBadgeSize: "sm",
    titleFontSize: 11,
    iconSize: 28,
  },
  lg: {
    width: 140,
    height: 200,
    borderRadius: 16,
    rankBadgeSize: "md",
    titleFontSize: 13,
    iconSize: 36,
  },
};

// ============================================================================
// Component
// ============================================================================

/**
 * CollectionSlot - Ranked slot in a collection
 *
 * @example
 * ```tsx
 * // Filled slot
 * <CollectionSlot
 *   rank={1}
 *   anime={{
 *     id: 1,
 *     title: "Attack on Titan",
 *     coverImage: "https://...",
 *   }}
 *   onPress={handlePress}
 * />
 *
 * // Empty slot
 * <CollectionSlot
 *   rank={3}
 *   isEmpty
 *   onPress={handleAddAnime}
 * />
 *
 * // Collection grid
 * {Array.from({ length: 10 }).map((_, index) => (
 *   <CollectionSlot
 *     key={index}
 *     rank={index + 1}
 *     anime={collection[index]}
 *     onPress={handleSlotPress}
 *   />
 * ))}
 *
 * // Edit mode
 * <CollectionSlot
 *   rank={1}
 *   anime={topAnime}
 *   isEditing
 *   onPress={handleReorder}
 * />
 * ```
 */
export const CollectionSlot = memo(function CollectionSlot({
  rank,
  anime,
  onPress,
  isEmpty = !anime,
  size = "md",
  isEditing = false,
  testID,
}: CollectionSlotProps) {
  const { colors } = useTheme();
  const sizeConfig = SIZE_CONFIGS[size];

  // Animation for press effect
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  // Press handlers
  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.95, reanimatedSprings.bouncy);
  }, [scale]);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, reanimatedSprings.playful);
  }, [scale]);

  const handlePress = useCallback(() => {
    onPress?.(rank, anime);
  }, [onPress, rank, anime]);

  // Container style
  const containerStyle = useMemo<ViewStyle>(() => ({
    width: sizeConfig.width,
    height: sizeConfig.height,
    borderRadius: sizeConfig.borderRadius,
    overflow: "hidden",
    backgroundColor: isEmpty ? colors.surfaceSecondary : colors.surface,
    borderWidth: isEmpty ? 2 : 0,
    borderColor: colors.border,
    borderStyle: isEmpty ? "dashed" : "solid",
  }), [sizeConfig, isEmpty, colors]);

  // Image style
  const imageStyle = useMemo<ImageStyle>(() => ({
    width: "100%",
    height: "100%",
    position: "absolute",
  }), []);

  // Rank badge position
  const rankBadgeStyle = useMemo<ViewStyle>(() => ({
    position: "absolute",
    top: 4,
    left: 4,
  }), []);

  // Empty state style
  const emptyStyle = useMemo<ViewStyle>(() => ({
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  }), []);

  // Edit overlay style
  const editOverlayStyle = useMemo<ViewStyle>(() => ({
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    alignItems: "center",
    justifyContent: "center",
  }), []);

  // Render content based on state
  const renderContent = () => {
    // Empty state
    if (isEmpty) {
      return (
        <Box style={emptyStyle}>
          <Icon
            name="plus"
            size={sizeConfig.iconSize}
            color="textTertiary"
          />
          <Text
            variant="caption"
            color="textTertiary"
            align="center"
          >
            Add #{rank}
          </Text>
        </Box>
      );
    }

    // Filled state
    return (
      <>
        {/* Anime Image */}
        {anime?.coverImage ? (
          <Image
            source={{ uri: anime.coverImage }}
            style={imageStyle}
            resizeMode="cover"
          />
        ) : (
          <Box
            flex={1}
            background="surfaceTertiary"
            alignItems="center"
            justifyContent="center"
          >
            <Text color="textTertiary" variant="caption">No Image</Text>
          </Box>
        )}

        {/* Rank Badge */}
        <Box style={rankBadgeStyle}>
          <RankBadge rank={rank} size={sizeConfig.rankBadgeSize} />
        </Box>

        {/* Edit Overlay */}
        {isEditing && (
          <Box style={editOverlayStyle}>
            <Icon
              name="line.3.horizontal"
              size={sizeConfig.iconSize}
              rawColor="#FFFFFF"
            />
          </Box>
        )}
      </>
    );
  };

  const content = (
    <Box style={containerStyle}>
      {renderContent()}
    </Box>
  );

  // If no press handler, return static slot
  if (!onPress) {
    return (
      <Box testID={testID}>
        {content}
      </Box>
    );
  }

  // Return interactive slot with animation
  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        hapticFeedback="light"
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={
          isEmpty
            ? `Add anime to position ${rank}`
            : `${anime?.title} at position ${rank}`
        }
      >
        {content}
      </Pressable>
    </Animated.View>
  );
});

CollectionSlot.displayName = "CollectionSlot";
