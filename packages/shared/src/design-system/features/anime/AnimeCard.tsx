/**
 * Miru Design System - AnimeCard Component
 *
 * Poster card with overlays for anime display.
 * Includes rating badge, interaction badges, and bounce animation on press.
 */

import { memo, useMemo, useCallback } from "react";
import {
  Image,
  type ViewStyle,
  type ImageStyle,
  type TextStyle,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { Box } from "../../primitives/Box";
import { Text } from "../../primitives/Text";
import { Pressable } from "../../components/Pressable";
import { StarRatingBadge } from "./StarRatingBadge";
import { InteractionBadge, type UserInteractions } from "./InteractionBadge";
import { useTheme } from "../../theme/useTheme";
import { reanimatedSprings } from "../../animations/constants";
import { LinearGradient } from "expo-linear-gradient";

// ============================================================================
// Types
// ============================================================================

/**
 * Anime media type (simplified for card display)
 */
export interface AnimeMedia {
  /** Unique identifier */
  id: number | string;
  /** Anime title */
  title: string;
  /** Cover image URL */
  coverImage?: string;
  /** Banner image URL (optional) */
  bannerImage?: string;
  /** Score (0-100) */
  score?: number;
  /** Average score (alternative field name) */
  averageScore?: number;
}

/**
 * Card size options
 */
export type AnimeCardSize = "sm" | "md" | "lg";

/**
 * AnimeCard component props
 */
export interface AnimeCardProps {
  /** Anime data */
  anime: AnimeMedia;
  /** Press handler */
  onPress?: (anime: AnimeMedia) => void;
  /** User interactions */
  interactions?: UserInteractions;
  /** Whether to show the rating badge */
  showRating?: boolean;
  /** Whether to show interaction badges */
  showInteractions?: boolean;
  /** Card size */
  size?: AnimeCardSize;
  /** Custom width (overrides size) */
  width?: number;
  /** Custom height (overrides size) */
  height?: number;
  /** Number of title lines */
  titleLines?: number;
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
  titleFontSize: number;
  titlePaddingX: number;
  titlePaddingY: number;
  badgeSize: "sm" | "md";
  gradientHeight: number;
}

const SIZE_CONFIGS: Record<AnimeCardSize, SizeConfig> = {
  sm: {
    width: 100,
    height: 150,
    borderRadius: 8,
    titleFontSize: 11,
    titlePaddingX: 6,
    titlePaddingY: 6,
    badgeSize: "sm",
    gradientHeight: 60,
  },
  md: {
    width: 140,
    height: 200,
    borderRadius: 12,
    titleFontSize: 13,
    titlePaddingX: 8,
    titlePaddingY: 8,
    badgeSize: "sm",
    gradientHeight: 80,
  },
  lg: {
    width: 180,
    height: 260,
    borderRadius: 16,
    titleFontSize: 14,
    titlePaddingX: 12,
    titlePaddingY: 10,
    badgeSize: "md",
    gradientHeight: 100,
  },
};

// ============================================================================
// Component
// ============================================================================

/**
 * AnimeCard - Poster card with overlays
 *
 * @example
 * ```tsx
 * // Basic usage
 * <AnimeCard
 *   anime={{
 *     id: 1,
 *     title: "Attack on Titan",
 *     coverImage: "https://...",
 *     score: 85,
 *   }}
 *   onPress={handlePress}
 * />
 *
 * // With interactions
 * <AnimeCard
 *   anime={anime}
 *   interactions={{
 *     isLiked: true,
 *     isWatchlisted: true,
 *   }}
 *   showRating
 *   showInteractions
 * />
 *
 * // Custom size
 * <AnimeCard
 *   anime={anime}
 *   size="lg"
 *   titleLines={2}
 * />
 *
 * // Grid layout
 * <FlatList
 *   data={animeList}
 *   numColumns={3}
 *   renderItem={({ item }) => (
 *     <AnimeCard anime={item} size="sm" onPress={handlePress} />
 *   )}
 * />
 * ```
 */
export const AnimeCard = memo(function AnimeCard({
  anime,
  onPress,
  interactions,
  showRating = true,
  showInteractions = true,
  size = "md",
  width: customWidth,
  height: customHeight,
  titleLines = 2,
  testID,
}: AnimeCardProps) {
  const { colors } = useTheme();
  const sizeConfig = SIZE_CONFIGS[size];

  // Use custom dimensions or defaults
  const cardWidth = customWidth ?? sizeConfig.width;
  const cardHeight = customHeight ?? sizeConfig.height;

  // Animation for bounce effect
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  // Get score from anime object
  const score = anime.score ?? anime.averageScore;

  // Press handlers
  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.95, reanimatedSprings.bouncy);
  }, [scale]);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, reanimatedSprings.playful);
  }, [scale]);

  const handlePress = useCallback(() => {
    onPress?.(anime);
  }, [onPress, anime]);

  // Container style
  const containerStyle = useMemo<ViewStyle>(() => ({
    width: cardWidth,
    height: cardHeight,
    borderRadius: sizeConfig.borderRadius,
    overflow: "hidden",
    backgroundColor: colors.surfaceSecondary,
  }), [cardWidth, cardHeight, sizeConfig.borderRadius, colors]);

  // Image style
  const imageStyle = useMemo<ImageStyle>(() => ({
    width: "100%",
    height: "100%",
    position: "absolute",
  }), []);

  // Gradient overlay style
  const gradientContainerStyle = useMemo<ViewStyle>(() => ({
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: sizeConfig.gradientHeight,
  }), [sizeConfig.gradientHeight]);

  // Title container style
  const titleContainerStyle = useMemo<ViewStyle>(() => ({
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: sizeConfig.titlePaddingX,
    paddingBottom: sizeConfig.titlePaddingY,
  }), [sizeConfig]);

  // Title text style
  const titleStyle = useMemo<TextStyle>(() => ({
    fontSize: sizeConfig.titleFontSize,
    fontWeight: "600",
    color: "#FFFFFF",
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  }), [sizeConfig.titleFontSize]);

  // Rating badge position
  const ratingBadgeStyle = useMemo<ViewStyle>(() => ({
    position: "absolute",
    top: 6,
    right: 6,
  }), []);

  // Interactions badge position
  const interactionsBadgeStyle = useMemo<ViewStyle>(() => ({
    position: "absolute",
    top: 6,
    left: 6,
  }), []);

  const cardContent = (
    <Box style={containerStyle}>
      {/* Cover Image */}
      {anime.coverImage ? (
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

      {/* Gradient Overlay */}
      <Box style={gradientContainerStyle}>
        <LinearGradient
          colors={["transparent", "rgba(0, 0, 0, 0.8)"]}
          style={{ flex: 1 }}
        />
      </Box>

      {/* Rating Badge */}
      {showRating && score !== undefined && score > 0 && (
        <Box style={ratingBadgeStyle}>
          <StarRatingBadge
            score={score}
            size={sizeConfig.badgeSize}
            showIcon
          />
        </Box>
      )}

      {/* Interaction Badges */}
      {showInteractions && interactions && (
        <Box style={interactionsBadgeStyle}>
          <InteractionBadge
            interactions={interactions}
            size={sizeConfig.badgeSize}
            mode="compact"
          />
        </Box>
      )}

      {/* Title */}
      <Box style={titleContainerStyle}>
        <Text style={titleStyle} numberOfLines={titleLines}>
          {anime.title}
        </Text>
      </Box>
    </Box>
  );

  // If no press handler, return static card
  if (!onPress) {
    return (
      <Box testID={testID}>
        {cardContent}
      </Box>
    );
  }

  // Return interactive card with bounce animation
  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        hapticFeedback="light"
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={`${anime.title} anime card`}
      >
        {cardContent}
      </Pressable>
    </Animated.View>
  );
});

AnimeCard.displayName = "AnimeCard";
