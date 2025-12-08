/**
 * Miru Design System - ThemePicker Component
 *
 * Dark/light mode toggle for settings.
 * Uses Switch component with current mode icon and label.
 */

import React, { memo, useCallback } from "react";
import { Box } from "../../primitives/Box";
import { HStack } from "../../primitives/Stack";
import { Text } from "../../primitives/Text";
import { Icon } from "../../components/Icon";
import { Switch } from "../../components/Switch";
import { useColorMode } from "../../theme/useColorMode";

// ============================================================================
// Types
// ============================================================================

/**
 * ThemePicker component props
 */
export interface ThemePickerProps {
  /** Handler for theme changes - required since theme is controlled externally */
  onThemeChange: (isDark: boolean) => void;
  /** Whether to show the label */
  showLabel?: boolean;
  /** Custom label text */
  label?: string;
  /** Size of the switch */
  switchSize?: "sm" | "md" | "lg";
  /** Test ID for testing */
  testID?: string;
}

// ============================================================================
// Component
// ============================================================================

/**
 * ThemePicker - Dark/light mode toggle
 *
 * @example
 * ```tsx
 * // Basic usage (uses built-in color mode)
 * <ThemePicker />
 *
 * // Without label
 * <ThemePicker showLabel={false} />
 *
 * // Custom label
 * <ThemePicker label="Enable Dark Mode" />
 *
 * // With custom change handler
 * <ThemePicker
 *   onThemeChange={(isDark) => {
 *     // Custom logic
 *     saveThemePreference(isDark);
 *   }}
 * />
 *
 * // In a settings row context
 * <SettingsRow
 *   label="Appearance"
 *   icon="paintbrush.fill"
 *   rightElement={<ThemePicker showLabel={false} />}
 * />
 * ```
 */
export const ThemePicker = memo(function ThemePicker({
  onThemeChange,
  showLabel = true,
  label,
  switchSize = "md",
  testID,
}: ThemePickerProps) {
  const { colorMode } = useColorMode();

  const isDark = colorMode === "dark";

  // Handle toggle
  const handleToggle = useCallback(
    (value: boolean) => {
      onThemeChange(value);
    },
    [onThemeChange]
  );

  // Display label
  const displayLabel = label ?? (isDark ? "Dark Mode" : "Light Mode");

  // Icon based on current mode
  const iconName = isDark ? "moon.fill" : "sun.max.fill";

  // If only switch (no label)
  if (!showLabel) {
    return (
      <Switch
        value={isDark}
        onValueChange={handleToggle}
        size={switchSize}
        testID={testID}
      />
    );
  }

  // Full picker with icon and label
  return (
    <HStack space="md" alignY="center" paddingX="lg" paddingY="md" testID={testID}>
      <Box
        width={28}
        height={28}
        alignItems="center"
        justifyContent="center"
      >
        <Icon
          name={iconName}
          size="md"
          color="icon"
        />
      </Box>
      <Text variant="body" color="text" style={{ flex: 1 }}>
        {displayLabel}
      </Text>
      <Switch
        value={isDark}
        onValueChange={handleToggle}
        size={switchSize}
      />
    </HStack>
  );
});

ThemePicker.displayName = "ThemePicker";

// ============================================================================
// Convenience Components
// ============================================================================

/**
 * ThemeToggle - Compact theme toggle (just switch)
 */
export const ThemeToggle = memo(function ThemeToggle({
  onThemeChange,
  testID,
}: {
  onThemeChange: (isDark: boolean) => void;
  testID?: string;
}) {
  return (
    <ThemePicker
      onThemeChange={onThemeChange}
      showLabel={false}
      testID={testID}
    />
  );
});
ThemeToggle.displayName = "ThemeToggle";

/**
 * DarkModeToggle - Labeled dark mode toggle
 */
export const DarkModeToggle = memo(function DarkModeToggle({
  onThemeChange,
  testID,
}: {
  onThemeChange: (isDark: boolean) => void;
  testID?: string;
}) {
  return (
    <ThemePicker
      onThemeChange={onThemeChange}
      label="Dark Mode"
      testID={testID}
    />
  );
});
DarkModeToggle.displayName = "DarkModeToggle";
