/**
 * Miru Design System - SettingsSection Component
 *
 * Settings group container with optional title.
 */

import React, { memo, useMemo } from "react";
import { type ViewStyle } from "react-native";
import { Box } from "../../primitives/Box";
import { Text } from "../../primitives/Text";
import { useTheme } from "../../theme/useTheme";

// ============================================================================
// Types
// ============================================================================

/**
 * SettingsSection component props
 */
export interface SettingsSectionProps {
  /** Section title (optional) */
  title?: string;
  /** Section footer text (optional) */
  footer?: string;
  /** Children settings rows */
  children: React.ReactNode;
  /** Test ID for testing */
  testID?: string;
}

// ============================================================================
// Component
// ============================================================================

/**
 * SettingsSection - Settings group container
 *
 * @example
 * ```tsx
 * // Section without title
 * <SettingsSection>
 *   <SettingsRow label="Profile" icon="person.fill" />
 *   <SettingsRow label="Account" icon="gearshape.fill" />
 * </SettingsSection>
 *
 * // Section with title
 * <SettingsSection title="Appearance">
 *   <SettingsRow
 *     label="Dark Mode"
 *     rightElement={<Switch value={isDark} onValueChange={setIsDark} />}
 *   />
 *   <SettingsRow
 *     label="Theme Color"
 *     onPress={openThemePicker}
 *     showChevron
 *   />
 * </SettingsSection>
 *
 * // Section with footer
 * <SettingsSection
 *   title="Privacy"
 *   footer="We never share your data with third parties."
 * >
 *   <SettingsRow label="Data Collection" />
 *   <SettingsRow label="Analytics" />
 * </SettingsSection>
 *
 * // Multiple sections
 * <>
 *   <SettingsSection title="General">
 *     <SettingsRow label="Language" />
 *     <SettingsRow label="Region" />
 *   </SettingsSection>
 *
 *   <SettingsSection title="Notifications">
 *     <SettingsRow label="Push Notifications" />
 *     <SettingsRow label="Email Notifications" />
 *   </SettingsSection>
 * </>
 * ```
 */
export const SettingsSection = memo(function SettingsSection({
  title,
  footer,
  children,
  testID,
}: SettingsSectionProps) {
  const { colors, spacing } = useTheme();

  // Container style
  const containerStyle = useMemo<ViewStyle>(() => ({
    marginBottom: spacing.lg,
  }), [spacing]);

  // Content container style
  const contentContainerStyle = useMemo<ViewStyle>(() => ({
    backgroundColor: colors.surface,
    borderRadius: 12,
    overflow: "hidden",
  }), [colors]);

  return (
    <Box style={containerStyle} testID={testID}>
      {/* Section Title */}
      {title && (
        <Box paddingX="lg" paddingBottom="sm">
          <Text
            variant="caption"
            color="textSecondary"
            textTransform="uppercase"
          >
            {title}
          </Text>
        </Box>
      )}

      {/* Section Content */}
      <Box style={contentContainerStyle}>
        {children}
      </Box>

      {/* Section Footer */}
      {footer && (
        <Box paddingX="lg" paddingTop="sm">
          <Text
            variant="caption"
            color="textTertiary"
          >
            {footer}
          </Text>
        </Box>
      )}
    </Box>
  );
});

SettingsSection.displayName = "SettingsSection";
