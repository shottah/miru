/**
 * Miru Design System - Icon Component
 *
 * Cross-platform icon component that uses SF Symbols on iOS
 * and Material Icons on Android/Web.
 */

import React, { memo } from "react";
import { Platform, type StyleProp, type ViewStyle, type TextStyle } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SymbolView, type SymbolWeight, type SymbolViewProps } from "expo-symbols";
import { useTheme } from "../theme/useTheme";
import type { SemanticColorKey } from "../tokens/colors";

// ============================================================================
// SF Symbol to Material Icons Mapping
// ============================================================================

/**
 * Mapping from SF Symbol names to Material Icons names
 * SF Symbols are used on iOS, Material Icons on Android/Web
 */
const SF_TO_MATERIAL_MAPPING = {
  // Navigation
  "house.fill": "home",
  "chevron.left": "chevron-left",
  "chevron.right": "chevron-right",
  "chevron.up": "expand-less",
  "chevron.down": "expand-more",
  "arrow.left": "arrow-back",
  "arrow.right": "arrow-forward",
  "arrow.up": "arrow-upward",
  "arrow.down": "arrow-downward",

  // Actions
  "magnifyingglass": "search",
  "xmark": "close",
  "xmark.circle.fill": "cancel",
  "checkmark": "check",
  "checkmark.circle.fill": "check-circle",
  "plus": "add",
  "minus": "remove",
  "pencil": "edit",
  "trash": "delete",
  "trash.fill": "delete",
  "square.and.arrow.up": "share",
  "doc.on.doc.fill": "content-copy",

  // User & Social
  "person.fill": "person",
  "person.crop.circle": "account-circle",
  "person.badge.plus": "person-add",
  "person.2.fill": "people",
  "person.crop.circle.badge.xmark": "person-remove",

  // Media & Content
  "books.vertical.fill": "library-books",
  "books.vertical": "library-books",
  "book.fill": "menu-book",
  "photo": "photo",
  "photo.fill": "photo",
  "play.fill": "play-arrow",
  "pause.fill": "pause",
  "stop.fill": "stop",
  "forward.fill": "fast-forward",
  "backward.fill": "fast-rewind",

  // UI Elements
  "line.3.horizontal": "menu",
  "line.3.horizontal.decrease": "sort",
  "line.3.horizontal.decrease.circle.fill": "filter-list",
  "slider.horizontal.3": "tune",
  "gearshape.fill": "settings",
  "bell.fill": "notifications",
  "bell": "notifications-none",

  // Status & Interaction
  "heart.fill": "favorite",
  "heart": "favorite-border",
  "star.fill": "star",
  "star": "star-border",
  "eye.fill": "visibility",
  "eye": "visibility",
  "eye.slash.fill": "visibility-off",
  "bookmark.fill": "bookmark",
  "bookmark": "bookmark-border",
  "flag.fill": "flag",

  // Security & Authentication
  "lock.fill": "lock",
  "lock": "lock-outline",
  "lock.open.fill": "lock-open",
  "key.fill": "vpn-key",
  "faceid": "face",
  "touchid": "fingerprint",
  "rectangle.portrait.and.arrow.right": "logout",

  // Communication
  "paperplane.fill": "send",
  "envelope.fill": "email",
  "bubble.left.fill": "chat-bubble",
  "phone.fill": "phone",

  // Time & Calendar
  "clock": "access-time",
  "clock.fill": "schedule",
  "calendar": "calendar-today",

  // Location
  "location.fill": "location-on",
  "map.fill": "map",

  // Theme / Appearance
  "moon.fill": "dark-mode",
  "sun.max.fill": "light-mode",

  // Camera
  "camera.fill": "camera-alt",

  // Refresh/Reload
  "arrow.clockwise": "refresh",

  // Misc
  "paintbrush.fill": "brush",
  "qrcode": "qr-code",
  "qrcode.viewfinder": "qr-code-scanner",
  "trophy.fill": "emoji-events",
  "info.circle.fill": "info",
  "info.circle": "info-outline",
  "exclamationmark.triangle.fill": "warning",
  "exclamationmark.circle.fill": "error",
  "questionmark.circle.fill": "help",
  "bolt.fill": "flash-on",
  "wifi": "wifi",
  "wifi.slash": "wifi-off",
  "globe": "language",
  "link": "link",
  "ellipsis": "more-horiz",
  "ellipsis.vertical": "more-vert",

  // Code & Development
  "chevron.left.forwardslash.chevron.right": "code",
  "terminal.fill": "terminal",

  // File & Document
  "folder.fill": "folder",
  "doc.fill": "description",
  "doc.text.fill": "article",
  "arrow.down.doc.fill": "download",
  "arrow.up.doc.fill": "upload",
} as const;

/**
 * Type for all supported icon names (SF Symbol format)
 */
export type IconName = keyof typeof SF_TO_MATERIAL_MAPPING;

/**
 * Size presets for icons
 */
export type IconSizePreset = "sm" | "md" | "lg" | "xl";

/**
 * Icon size values in pixels
 */
const ICON_SIZES: Record<IconSizePreset, number> = {
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
};

// ============================================================================
// Component Types
// ============================================================================

export interface IconProps {
  /** Icon name (SF Symbol format) */
  name: IconName;
  /** Size - either a preset or a number in pixels */
  size?: IconSizePreset | number;
  /** Color - semantic color key from theme */
  color?: SemanticColorKey;
  /** Raw color value (use sparingly, prefer semantic colors) */
  rawColor?: string;
  /** SF Symbol weight (iOS only) */
  weight?: SymbolWeight;
  /** Additional styles (ViewStyle for SymbolView on iOS, TextStyle for MaterialIcons on Android/Web) */
  style?: StyleProp<ViewStyle> | StyleProp<TextStyle>;
  /** Test ID for testing */
  testID?: string;
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get numeric size from preset or number
 */
function getIconSize(size: IconSizePreset | number): number {
  if (typeof size === "number") {
    return size;
  }
  return ICON_SIZES[size];
}

/**
 * Get Material Icons name from SF Symbol name
 */
function getMaterialIconName(
  sfSymbolName: IconName
): React.ComponentProps<typeof MaterialIcons>["name"] {
  return SF_TO_MATERIAL_MAPPING[sfSymbolName] as React.ComponentProps<
    typeof MaterialIcons
  >["name"];
}

// ============================================================================
// Component
// ============================================================================

/**
 * Cross-platform icon component
 *
 * Uses SF Symbols on iOS for native feel, and Material Icons on Android/Web.
 * Icon names are in SF Symbol format and automatically mapped.
 *
 * @example
 * ```tsx
 * // Using semantic color
 * <Icon name="heart.fill" size="md" color="primary" />
 *
 * // Using size preset
 * <Icon name="magnifyingglass" size="lg" color="icon" />
 *
 * // Using custom size
 * <Icon name="star.fill" size={28} color="warning" />
 *
 * // With raw color (use sparingly)
 * <Icon name="checkmark" size="md" rawColor="#00FF00" />
 * ```
 */
export const Icon = memo(function Icon({
  name,
  size = "md",
  color = "icon",
  rawColor,
  weight = "regular",
  style,
  testID,
}: IconProps) {
  const { colors } = useTheme();

  const numericSize = getIconSize(size);
  const resolvedColor = rawColor ?? colors[color];

  // Use SF Symbols on iOS for native feel
  if (Platform.OS === "ios") {
    return (
      <SymbolView
        name={name as SymbolViewProps["name"]}
        size={numericSize}
        tintColor={resolvedColor}
        weight={weight}
        style={style as StyleProp<ViewStyle>}
        testID={testID}
      />
    );
  }

  // Use Material Icons on Android and Web
  const materialName = getMaterialIconName(name);

  return (
    <MaterialIcons
      name={materialName}
      size={numericSize}
      color={resolvedColor}
      style={style as StyleProp<TextStyle>}
      testID={testID}
    />
  );
});

Icon.displayName = "Icon";

// ============================================================================
// Exports
// ============================================================================

export { SF_TO_MATERIAL_MAPPING, ICON_SIZES };
