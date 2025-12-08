/**
 * Miru Design System - Separator Primitive
 *
 * Divider line component for visual separation of content.
 * Supports horizontal and vertical orientations.
 */

import React, { memo, forwardRef, useMemo } from "react";
import { View, type ViewProps, type ViewStyle, type StyleProp } from "react-native";
import { useTheme } from "../theme/useTheme";
import type { SemanticColorKey } from "../tokens/colors";
import type { SpacingToken } from "../tokens/spacing";

// ============================================================================
// Types
// ============================================================================

/**
 * Separator direction
 */
export type SeparatorDirection = "horizontal" | "vertical";

/**
 * Separator component props
 */
export interface SeparatorProps extends Omit<ViewProps, "style"> {
  /** Direction of the separator */
  direction?: SeparatorDirection;
  /** Color of the separator (semantic color key) */
  color?: SemanticColorKey;
  /** Thickness of the separator in pixels */
  thickness?: number;
  /** Length of the separator (percentage or number) */
  length?: number | string;
  /** Spacing before the separator */
  spaceBefore?: SpacingToken;
  /** Spacing after the separator */
  spaceAfter?: SpacingToken;
  /** Additional styles */
  style?: StyleProp<ViewStyle>;
}

// ============================================================================
// Component
// ============================================================================

/**
 * Separator component - visual divider line
 *
 * @example
 * ```tsx
 * // Basic horizontal separator
 * <Stack space="md">
 *   <Text>Above</Text>
 *   <Separator />
 *   <Text>Below</Text>
 * </Stack>
 *
 * // Vertical separator in a row
 * <HStack space="md" alignY="stretch">
 *   <Text>Left</Text>
 *   <Separator direction="vertical" />
 *   <Text>Right</Text>
 * </HStack>
 *
 * // Custom color and thickness
 * <Separator color="primary" thickness={2} />
 *
 * // With spacing
 * <Separator spaceBefore="lg" spaceAfter="lg" />
 * ```
 */
export const Separator = memo(
  forwardRef<View, SeparatorProps>(function Separator(
    {
      direction = "horizontal",
      color = "divider",
      thickness = 1,
      length,
      spaceBefore,
      spaceAfter,
      style,
      ...rest
    },
    ref
  ) {
    const { colors, spacing } = useTheme();

    const computedStyle = useMemo<ViewStyle>(() => {
      const styles: ViewStyle = {
        backgroundColor: colors[color],
      };

      if (direction === "horizontal") {
        styles.height = thickness;
        styles.width = (length ?? "100%") as ViewStyle["width"];
        styles.alignSelf = "stretch";

        if (spaceBefore !== undefined) {
          styles.marginTop = spacing[spaceBefore];
        }
        if (spaceAfter !== undefined) {
          styles.marginBottom = spacing[spaceAfter];
        }
      } else {
        styles.width = thickness;
        styles.height = (length ?? "100%") as ViewStyle["height"];
        styles.alignSelf = "stretch";

        if (spaceBefore !== undefined) {
          styles.marginLeft = spacing[spaceBefore];
        }
        if (spaceAfter !== undefined) {
          styles.marginRight = spacing[spaceAfter];
        }
      }

      return styles;
    }, [direction, color, thickness, length, spaceBefore, spaceAfter, colors, spacing]);

    return <View ref={ref} style={[computedStyle, style]} {...rest} />;
  })
);

Separator.displayName = "Separator";

// ============================================================================
// Convenience Components
// ============================================================================

/**
 * Horizontal divider - alias for horizontal Separator
 */
export const Divider = memo(
  forwardRef<View, Omit<SeparatorProps, "direction">>(function Divider(props, ref) {
    return <Separator ref={ref} direction="horizontal" {...props} />;
  })
);
Divider.displayName = "Divider";

/**
 * Vertical divider - alias for vertical Separator
 */
export const VerticalDivider = memo(
  forwardRef<View, Omit<SeparatorProps, "direction">>(function VerticalDivider(
    props,
    ref
  ) {
    return <Separator ref={ref} direction="vertical" {...props} />;
  })
);
VerticalDivider.displayName = "VerticalDivider";
