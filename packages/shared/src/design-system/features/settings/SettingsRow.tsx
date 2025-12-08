/**
 * Miru Design System - SettingsRow Component
 *
 * Settings list item - thin wrapper around ListItem for settings context.
 */

import React, { memo } from "react";
import { ListItem, type ListItemProps } from "../../components/ListItem";

// ============================================================================
// Types
// ============================================================================

/**
 * SettingsRow component props
 */
export interface SettingsRowProps {
  /** Primary label text */
  label: string;
  /** Secondary description text */
  description?: string;
  /** Leading icon (SF Symbol name) */
  icon?: ListItemProps["icon"];
  /** Custom right element (Switch, Badge, etc.) */
  rightElement?: React.ReactNode;
  /** Press handler */
  onPress?: () => void;
  /** Whether to show separator below */
  showSeparator?: boolean;
  /** Show chevron indicator */
  showChevron?: boolean;
  /** Destructive style (red text) */
  destructive?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** Test ID for testing */
  testID?: string;
}

// ============================================================================
// Component
// ============================================================================

/**
 * SettingsRow - Settings list item
 *
 * @example
 * ```tsx
 * // Basic settings row
 * <SettingsRow
 *   label="Profile"
 *   icon="person.fill"
 *   onPress={goToProfile}
 *   showChevron
 * />
 *
 * // With description
 * <SettingsRow
 *   label="Notifications"
 *   description="Manage notification preferences"
 *   icon="bell.fill"
 *   onPress={goToNotifications}
 *   showChevron
 * />
 *
 * // With Switch
 * <SettingsRow
 *   label="Dark Mode"
 *   icon="paintbrush.fill"
 *   rightElement={<Switch value={isDark} onValueChange={setIsDark} />}
 * />
 *
 * // Destructive action
 * <SettingsRow
 *   label="Delete Account"
 *   icon="trash.fill"
 *   destructive
 *   onPress={handleDeleteAccount}
 * />
 *
 * // With separator
 * <SettingsRow
 *   label="Privacy"
 *   icon="lock.fill"
 *   showSeparator
 *   onPress={goToPrivacy}
 *   showChevron
 * />
 * ```
 */
export const SettingsRow = memo(function SettingsRow({
  label,
  description,
  icon,
  rightElement,
  onPress,
  showSeparator = false,
  showChevron = false,
  destructive = false,
  disabled = false,
  testID,
}: SettingsRowProps) {
  return (
    <ListItem
      label={label}
      description={description}
      icon={icon}
      rightElement={rightElement}
      onPress={onPress}
      showSeparator={showSeparator}
      showChevron={showChevron}
      destructive={destructive}
      disabled={disabled}
      testID={testID}
    />
  );
});

SettingsRow.displayName = "SettingsRow";
