/**
 * Miru Design System - Avatar Component
 *
 * User avatar with image support and fallback initials.
 */

import React, { memo, useMemo, useState, useCallback } from "react";
import {
  Image,
  type ImageSourcePropType,
  type ViewStyle,
  type TextStyle,
  type ImageStyle,
} from "react-native";
import { Box } from "../primitives/Box";
import { Text } from "../primitives/Text";
import { useTheme } from "../theme/useTheme";

// ============================================================================
// Types
// ============================================================================

/**
 * Avatar size options
 */
export type AvatarSize = "sm" | "md" | "lg" | "xl" | number;

/**
 * Avatar shape options
 */
export type AvatarShape = "circle" | "square";

/**
 * Avatar component props
 */
export interface AvatarProps {
  /** Image source (local or remote URL) */
  source?: ImageSourcePropType | string;
  /** Fallback initials to display when no image */
  fallback?: string;
  /** Size of the avatar */
  size?: AvatarSize;
  /** Shape of the avatar */
  shape?: AvatarShape;
  /** Alt text for accessibility */
  alt?: string;
  /** Test ID for testing */
  testID?: string;
}

// ============================================================================
// Size Configurations
// ============================================================================

interface SizeConfig {
  containerSize: number;
  fontSize: number;
  borderRadius: number;
}

const SIZE_PRESETS: Record<Exclude<AvatarSize, number>, SizeConfig> = {
  sm: {
    containerSize: 32,
    fontSize: 12,
    borderRadius: 8,
  },
  md: {
    containerSize: 40,
    fontSize: 14,
    borderRadius: 10,
  },
  lg: {
    containerSize: 56,
    fontSize: 18,
    borderRadius: 14,
  },
  xl: {
    containerSize: 80,
    fontSize: 24,
    borderRadius: 20,
  },
};

/**
 * Get size config from preset or custom number
 */
function getSizeConfig(size: AvatarSize): SizeConfig {
  if (typeof size === "number") {
    return {
      containerSize: size,
      fontSize: Math.round(size * 0.35),
      borderRadius: Math.round(size * 0.25),
    };
  }
  return SIZE_PRESETS[size];
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get initials from a name string
 */
function getInitials(name: string, maxLength: number = 2): string {
  if (!name) return "";

  const words = name.trim().split(/\s+/);

  if (words.length === 1) {
    return words[0].substring(0, maxLength).toUpperCase();
  }

  return words
    .slice(0, maxLength)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

/**
 * Generate a consistent background color from a string
 */
function getColorFromString(str: string): string {
  // Miru brand colors for avatars
  const colors = [
    "#9B66FF", // Purple
    "#FF6BA3", // Sakura
    "#33AAFF", // Ocean
    "#00FFFF", // Cyan
    "#FF8C24", // Sunset
    "#4CAF50", // Matcha
  ];

  // Simple hash function
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }

  const index = Math.abs(hash) % colors.length;
  return colors[index];
}

// ============================================================================
// Component
// ============================================================================

/**
 * Avatar component with image and fallback support
 *
 * @example
 * ```tsx
 * // With image URL
 * <Avatar
 *   source="https://example.com/avatar.jpg"
 *   size="lg"
 * />
 *
 * // With local image
 * <Avatar
 *   source={require('./avatar.png')}
 *   size="md"
 * />
 *
 * // With fallback initials
 * <Avatar
 *   fallback="John Doe"
 *   size="lg"
 * />
 *
 * // Just initials (no image)
 * <Avatar
 *   fallback="JD"
 *   size="xl"
 *   shape="square"
 * />
 *
 * // Custom size
 * <Avatar
 *   source={avatarUrl}
 *   size={64}
 *   shape="circle"
 * />
 *
 * // Square avatar
 * <Avatar
 *   source={avatarUrl}
 *   size="md"
 *   shape="square"
 * />
 * ```
 */
export const Avatar = memo(function Avatar({
  source,
  fallback,
  size = "md",
  shape = "circle",
  alt,
  testID,
}: AvatarProps) {
  const { colors } = useTheme();
  const sizeConfig = getSizeConfig(size);
  const [imageError, setImageError] = useState(false);

  // Determine if we should show fallback
  const showFallback = !source || imageError;

  // Get initials from fallback
  const initials = useMemo(() => {
    if (!fallback) return "";
    return getInitials(fallback);
  }, [fallback]);

  // Get background color for fallback
  const fallbackBackgroundColor = useMemo(() => {
    if (!fallback) return colors.surfaceSecondary;
    return getColorFromString(fallback);
  }, [fallback, colors]);

  // Container style
  const containerStyle = useMemo<ViewStyle>(() => {
    const borderRadius =
      shape === "circle"
        ? sizeConfig.containerSize / 2
        : sizeConfig.borderRadius;

    return {
      width: sizeConfig.containerSize,
      height: sizeConfig.containerSize,
      borderRadius,
      backgroundColor: showFallback
        ? fallbackBackgroundColor
        : colors.surfaceSecondary,
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
    };
  }, [
    shape,
    sizeConfig,
    showFallback,
    fallbackBackgroundColor,
    colors,
  ]);

  // Image style
  const imageStyle = useMemo<ImageStyle>(() => ({
    width: "100%",
    height: "100%",
  }), []);

  // Initials text style
  const initialsStyle = useMemo<TextStyle>(() => ({
    fontSize: sizeConfig.fontSize,
    fontWeight: "600",
    color: "#FFFFFF",
  }), [sizeConfig]);

  // Handle image error
  const handleImageError = useCallback(() => {
    setImageError(true);
  }, []);

  // Resolve image source
  const resolvedSource = useMemo<ImageSourcePropType | undefined>(() => {
    if (!source) return undefined;

    if (typeof source === "string") {
      return { uri: source };
    }

    return source;
  }, [source]);

  return (
    <Box
      style={containerStyle}
      testID={testID}
      accessibilityRole="image"
      accessibilityLabel={alt || fallback || "Avatar"}
    >
      {showFallback ? (
        // Fallback initials
        initials ? (
          <Text style={initialsStyle}>{initials}</Text>
        ) : null
      ) : (
        // Image
        <Image
          source={resolvedSource!}
          style={imageStyle}
          onError={handleImageError}
          resizeMode="cover"
        />
      )}
    </Box>
  );
});

Avatar.displayName = "Avatar";

// ============================================================================
// Avatar Group Component
// ============================================================================

/**
 * Avatar group props
 */
export interface AvatarGroupProps {
  /** Array of avatar sources or fallbacks */
  avatars: Array<{ source?: string; fallback?: string }>;
  /** Maximum avatars to show */
  max?: number;
  /** Size of avatars */
  size?: AvatarSize;
  /** Overlap amount in pixels (negative for overlap) */
  overlap?: number;
}

/**
 * Avatar group for showing multiple avatars with overlap
 *
 * @example
 * ```tsx
 * <AvatarGroup
 *   avatars={[
 *     { source: 'https://example.com/1.jpg' },
 *     { source: 'https://example.com/2.jpg' },
 *     { fallback: 'John Doe' },
 *     { fallback: 'Jane Smith' },
 *   ]}
 *   max={3}
 *   size="md"
 * />
 * ```
 */
export const AvatarGroup = memo(function AvatarGroup({
  avatars,
  max = 4,
  size = "md",
  overlap = -8,
}: AvatarGroupProps) {
  const { colors } = useTheme();
  const sizeConfig = getSizeConfig(size);

  const visibleAvatars = avatars.slice(0, max);
  const remainingCount = avatars.length - max;

  return (
    <Box flexDirection="row" alignItems="center">
      {visibleAvatars.map((avatar, index) => (
        <Box
          key={index}
          style={{
            marginLeft: index === 0 ? 0 : overlap,
            zIndex: visibleAvatars.length - index,
            borderWidth: 2,
            borderColor: colors.surface,
            borderRadius: sizeConfig.containerSize / 2 + 2,
          }}
        >
          <Avatar
            source={avatar.source}
            fallback={avatar.fallback}
            size={size}
          />
        </Box>
      ))}

      {/* Overflow indicator */}
      {remainingCount > 0 && (
        <Box
          style={{
            marginLeft: overlap,
            width: sizeConfig.containerSize,
            height: sizeConfig.containerSize,
            borderRadius: sizeConfig.containerSize / 2,
            backgroundColor: colors.surfaceSecondary,
            borderWidth: 2,
            borderColor: colors.surface,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text
            style={{
              fontSize: sizeConfig.fontSize * 0.8,
              fontWeight: "600",
              color: colors.textSecondary,
            }}
          >
            +{remainingCount}
          </Text>
        </Box>
      )}
    </Box>
  );
});

AvatarGroup.displayName = "AvatarGroup";
