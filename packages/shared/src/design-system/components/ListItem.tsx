/**
 * Miru Design System - ListItem Component
 *
 * List row item for settings, menus, and similar patterns.
 * Supports icons, descriptions, and custom right elements.
 */

import React, { memo, useMemo } from "react";
import { type ViewStyle, type TextStyle } from "react-native";
import { Box } from "../primitives/Box";
import { HStack } from "../primitives/Stack";
import { Text } from "../primitives/Text";
import { Separator } from "../primitives/Separator";
import { Icon, type IconName } from "./Icon";
import { Pressable, type HapticFeedbackType } from "./Pressable";
import { useTheme } from "../theme/useTheme";
import { springs } from "../tokens/animation";

// ============================================================================
// Types
// ============================================================================

/**
 * ListItem component props
 */
export interface ListItemProps {
  /** Primary label text */
  label: string;
  /** Secondary description text */
  description?: string;
  /** Leading icon */
  icon?: IconName;
  /** Custom right element */
  rightElement?: React.ReactNode;
  /** Press handler */
  onPress?: () => void;
  /** Whether to show separator below */
  showSeparator?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** Show chevron indicator */
  showChevron?: boolean;
  /** Destructive style (red text) */
  destructive?: boolean;
  /** Test ID for testing */
  testID?: string;
}

// ============================================================================
// Component
// ============================================================================

/**
 * List item component for settings rows and menus
 *
 * @example
 * ```tsx
 * // Basic list item
 * <ListItem
 *   label="Profile"
 *   icon="person.fill"
 *   onPress={handleProfile}
 * />
 *
 * // With description
 * <ListItem
 *   label="Notifications"
 *   description="Manage your notification preferences"
 *   icon="bell.fill"
 *   onPress={handleNotifications}
 * />
 *
 * // With custom right element (Switch)
 * <ListItem
 *   label="Dark Mode"
 *   icon="paintbrush.fill"
 *   rightElement={
 *     <Switch value={darkMode} onValueChange={setDarkMode} />
 *   }
 * />
 *
 * // With chevron (navigation indicator)
 * <ListItem
 *   label="Account Settings"
 *   showChevron
 *   onPress={handleAccountSettings}
 * />
 *
 * // Destructive item
 * <ListItem
 *   label="Delete Account"
 *   icon="trash"
 *   destructive
 *   onPress={handleDelete}
 * />
 *
 * // Disabled item
 * <ListItem
 *   label="Coming Soon"
 *   description="This feature is not available yet"
 *   disabled
 * />
 *
 * // With separator
 * <ListItem
 *   label="Option 1"
 *   showSeparator
 *   onPress={handleOption1}
 * />
 * ```
 */
export const ListItem = memo(function ListItem({
  label,
  description,
  icon,
  rightElement,
  onPress,
  showSeparator = false,
  disabled = false,
  showChevron = false,
  destructive = false,
  testID,
}: ListItemProps) {
  const { colors, spacing } = useTheme();

  // Determine text colors
  const labelColor = useMemo(() => {
    if (disabled) return colors.buttonTextDisabled;
    if (destructive) return colors.error;
    return colors.text;
  }, [disabled, destructive, colors]);

  const descriptionColor = useMemo(() => {
    if (disabled) return colors.buttonTextDisabled;
    return colors.textSecondary;
  }, [disabled, colors]);

  const iconColor = useMemo(() => {
    if (disabled) return colors.iconTertiary;
    if (destructive) return colors.error;
    return colors.icon;
  }, [disabled, destructive, colors]);

  // Container style
  const containerStyle = useMemo<ViewStyle>(() => ({
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: "transparent",
  }), [spacing]);

  // Label style
  const labelStyle = useMemo<TextStyle>(() => ({
    fontSize: 16,
    fontWeight: "500",
    color: labelColor,
  }), [labelColor]);

  // Description style
  const descriptionStyle = useMemo<TextStyle>(() => ({
    fontSize: 13,
    color: descriptionColor,
    marginTop: 2,
  }), [descriptionColor]);

  // Render content
  const renderContent = () => (
    <>
      <HStack space="md" alignY="center" style={{ flex: 1 }}>
        {/* Leading icon */}
        {icon && (
          <Box
            width={28}
            height={28}
            alignItems="center"
            justifyContent="center"
          >
            <Icon
              name={icon}
              size="md"
              rawColor={iconColor}
            />
          </Box>
        )}

        {/* Text content */}
        <Box style={{ flex: 1 }}>
          <Text style={labelStyle}>{label}</Text>
          {description && (
            <Text style={descriptionStyle} numberOfLines={2}>
              {description}
            </Text>
          )}
        </Box>
      </HStack>

      {/* Right element or chevron */}
      {rightElement || (showChevron && (
        <Icon
          name="chevron.right"
          size="sm"
          color={disabled ? "iconTertiary" : "iconSecondary"}
        />
      ))}
    </>
  );

  // Wrapper component based on interactivity
  const WrapperComponent = onPress ? Pressable : Box;
  const wrapperProps = onPress
    ? {
        onPress,
        disabled,
        hapticFeedback: (destructive ? "heavy" : "light") as HapticFeedbackType,
        opacityOnPress: true,
        pressedOpacity: 0.7,
        animationConfig: springs.snappy,
        testID,
        accessibilityRole: "button" as const,
        style: containerStyle,
      }
    : {
        style: containerStyle,
        testID,
      };

  return (
    <Box>
      <WrapperComponent {...wrapperProps}>
        <HStack alignY="center" justify="space-between">
          {renderContent()}
        </HStack>
      </WrapperComponent>

      {/* Separator */}
      {showSeparator && (
        <Box paddingLeft={icon ? "5xl" : "lg"}>
          <Separator direction="horizontal" color="divider" />
        </Box>
      )}
    </Box>
  );
});

ListItem.displayName = "ListItem";
