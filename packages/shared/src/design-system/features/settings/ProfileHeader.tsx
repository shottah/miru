/**
 * Miru Design System - ProfileHeader Component
 *
 * User profile display with avatar, email, and member info.
 */

import React, { memo, useMemo } from "react";
import { type ViewStyle } from "react-native";
import { Box } from "../../primitives/Box";
import { VStack, HStack } from "../../primitives/Stack";
import { Text } from "../../primitives/Text";
import { Avatar, type AvatarSize } from "../../components/Avatar";
import { useTheme } from "../../theme/useTheme";

// ============================================================================
// Types
// ============================================================================

/**
 * ProfileHeader layout options
 */
export type ProfileHeaderLayout = "horizontal" | "vertical";

/**
 * ProfileHeader component props
 */
export interface ProfileHeaderProps {
  /** User email address */
  email: string;
  /** Avatar image URL */
  avatar?: string;
  /** Display name (optional, falls back to email) */
  displayName?: string;
  /** Member since date */
  memberSince?: string | Date;
  /** Layout orientation */
  layout?: ProfileHeaderLayout;
  /** Avatar size */
  avatarSize?: AvatarSize;
  /** Press handler */
  onPress?: () => void;
  /** Test ID for testing */
  testID?: string;
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Format member since date
 */
function formatMemberSince(date: string | Date): string {
  const dateObj = typeof date === "string" ? new Date(date) : date;

  return `Member since ${dateObj.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  })}`;
}

/**
 * Get initials from email
 */
function getInitialsFromEmail(email: string): string {
  const localPart = email.split("@")[0];

  // Try to extract name parts
  if (localPart.includes(".")) {
    const parts = localPart.split(".");
    return parts
      .slice(0, 2)
      .map((p) => p[0])
      .join("")
      .toUpperCase();
  }

  // Just use first two characters
  return localPart.substring(0, 2).toUpperCase();
}

// ============================================================================
// Component
// ============================================================================

/**
 * ProfileHeader - User profile display
 *
 * @example
 * ```tsx
 * // Basic usage
 * <ProfileHeader
 *   email="user@example.com"
 *   avatar="https://..."
 *   memberSince="2023-01-15"
 * />
 *
 * // With display name
 * <ProfileHeader
 *   email="user@example.com"
 *   displayName="John Doe"
 *   avatar="https://..."
 * />
 *
 * // Vertical layout (centered)
 * <ProfileHeader
 *   email="user@example.com"
 *   avatar="https://..."
 *   layout="vertical"
 *   avatarSize="xl"
 * />
 *
 * // No avatar (uses initials)
 * <ProfileHeader
 *   email="user@example.com"
 *   memberSince={new Date()}
 * />
 *
 * // Clickable
 * <ProfileHeader
 *   email="user@example.com"
 *   onPress={goToProfileDetails}
 * />
 * ```
 */
export const ProfileHeader = memo(function ProfileHeader({
  email,
  avatar,
  displayName,
  memberSince,
  layout = "horizontal",
  avatarSize = "lg",
  onPress,
  testID,
}: ProfileHeaderProps) {
  const { colors, spacing } = useTheme();

  // Get display values
  const name = displayName || email;
  const initials = getInitialsFromEmail(email);
  const formattedMemberSince = memberSince ? formatMemberSince(memberSince) : null;

  // Container style based on layout
  const containerStyle = useMemo<ViewStyle>(() => {
    const baseStyle: ViewStyle = {
      padding: spacing.lg,
    };

    if (layout === "vertical") {
      baseStyle.alignItems = "center";
    }

    return baseStyle;
  }, [layout, spacing]);

  // Render horizontal layout
  if (layout === "horizontal") {
    return (
      <Box style={containerStyle} testID={testID}>
        <HStack space="md" alignY="center">
          {/* Avatar */}
          <Avatar
            source={avatar}
            fallback={initials}
            size={avatarSize}
          />

          {/* User Info */}
          <VStack space="xs">
            <Text variant="heading4" numberOfLines={1}>
              {name}
            </Text>

            {displayName && (
              <Text variant="caption" color="textSecondary" numberOfLines={1}>
                {email}
              </Text>
            )}

            {formattedMemberSince && (
              <Text variant="caption" color="textTertiary">
                {formattedMemberSince}
              </Text>
            )}
          </VStack>
        </HStack>
      </Box>
    );
  }

  // Render vertical layout
  return (
    <Box style={containerStyle} testID={testID}>
      <VStack space="md" align="center">
        {/* Avatar */}
        <Avatar
          source={avatar}
          fallback={initials}
          size={avatarSize}
        />

        {/* User Info */}
        <VStack space="xs" align="center">
          <Text variant="heading3" align="center" numberOfLines={1}>
            {name}
          </Text>

          {displayName && (
            <Text variant="body" color="textSecondary" align="center" numberOfLines={1}>
              {email}
            </Text>
          )}

          {formattedMemberSince && (
            <Text variant="caption" color="textTertiary" align="center">
              {formattedMemberSince}
            </Text>
          )}
        </VStack>
      </VStack>
    </Box>
  );
});

ProfileHeader.displayName = "ProfileHeader";
