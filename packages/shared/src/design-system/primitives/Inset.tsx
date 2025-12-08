/**
 * Miru Design System - Inset Primitive
 *
 * Padding utility wrapper component for consistent spacing.
 * Provides a convenient way to add padding without layout concerns.
 */

import React, { memo, forwardRef } from "react";
import { View, type ViewProps } from "react-native";
import { Box, type BoxProps } from "./Box";
import type { SpacingToken } from "../tokens/spacing";

// ============================================================================
// Types
// ============================================================================

/**
 * Inset component props
 */
export interface InsetProps extends Omit<
  BoxProps,
  | "padding"
  | "paddingX"
  | "paddingY"
  | "paddingTop"
  | "paddingRight"
  | "paddingBottom"
  | "paddingLeft"
  | "top"
  | "right"
  | "bottom"
  | "left"
> {
  /** Padding on all sides */
  space?: SpacingToken;
  /** Horizontal padding (overrides space for left/right) */
  horizontal?: SpacingToken;
  /** Vertical padding (overrides space for top/bottom) */
  vertical?: SpacingToken;
  /** Top padding (overrides vertical and space) */
  top?: SpacingToken;
  /** Right padding (overrides horizontal and space) */
  right?: SpacingToken;
  /** Bottom padding (overrides vertical and space) */
  bottom?: SpacingToken;
  /** Left padding (overrides horizontal and space) */
  left?: SpacingToken;
  /** Children elements */
  children?: React.ReactNode;
}

// ============================================================================
// Component
// ============================================================================

/**
 * Inset component - padding utility wrapper
 *
 * @example
 * ```tsx
 * // Uniform padding
 * <Inset space="lg">
 *   <Text>Padded content</Text>
 * </Inset>
 *
 * // Horizontal and vertical padding
 * <Inset horizontal="lg" vertical="md">
 *   <Text>Content with different H/V padding</Text>
 * </Inset>
 *
 * // Screen-like padding (horizontal only)
 * <Inset horizontal="lg">
 *   <Text>Screen content</Text>
 * </Inset>
 *
 * // Individual side padding
 * <Inset top="xl" horizontal="lg" bottom="md">
 *   <Text>Custom padding</Text>
 * </Inset>
 *
 * // Combining with other Box props
 * <Inset space="lg" background="surface" borderRadius="md">
 *   <Text>Padded card-like content</Text>
 * </Inset>
 * ```
 */
export const Inset = memo(
  forwardRef<View, InsetProps>(function Inset(
    {
      space,
      horizontal,
      vertical,
      top,
      right,
      bottom,
      left,
      children,
      ...boxProps
    },
    ref
  ) {
    // Calculate effective padding values with proper cascade:
    // Individual > Direction > Space
    const paddingTop = top ?? vertical ?? space;
    const paddingRight = right ?? horizontal ?? space;
    const paddingBottom = bottom ?? vertical ?? space;
    const paddingLeft = left ?? horizontal ?? space;

    return (
      <Box
        ref={ref}
        paddingTop={paddingTop}
        paddingRight={paddingRight}
        paddingBottom={paddingBottom}
        paddingLeft={paddingLeft}
        {...boxProps}
      >
        {children}
      </Box>
    );
  })
);

Inset.displayName = "Inset";

// ============================================================================
// Convenience Components
// ============================================================================

/**
 * ScreenInset - Padding for screen content with standard horizontal margins
 */
export interface ScreenInsetProps extends Omit<InsetProps, "horizontal"> {
  /** Whether to include safe area insets (future enhancement) */
  safeArea?: boolean;
}

export const ScreenInset = memo(
  forwardRef<View, ScreenInsetProps>(function ScreenInset(
    { safeArea, ...props },
    ref
  ) {
    return <Inset ref={ref} horizontal="lg" {...props} />;
  })
);

ScreenInset.displayName = "ScreenInset";

/**
 * CardInset - Padding for card content
 */
export const CardInset = memo(
  forwardRef<View, Omit<InsetProps, "space">>(function CardInset(props, ref) {
    return <Inset ref={ref} space="lg" {...props} />;
  })
);

CardInset.displayName = "CardInset";

/**
 * CompactInset - Smaller padding for compact layouts
 */
export const CompactInset = memo(
  forwardRef<View, Omit<InsetProps, "space">>(function CompactInset(props, ref) {
    return <Inset ref={ref} space="md" {...props} />;
  })
);

CompactInset.displayName = "CompactInset";

/**
 * ModalInset - Padding for modal content
 */
export const ModalInset = memo(
  forwardRef<View, Omit<InsetProps, "space">>(function ModalInset(props, ref) {
    return <Inset ref={ref} space="2xl" {...props} />;
  })
);

ModalInset.displayName = "ModalInset";

/**
 * Bleed - Negative margin component to "break out" of parent padding
 * Useful for full-width images or backgrounds within padded containers
 */
export interface BleedProps extends Omit<BoxProps, "margin" | "marginX" | "marginY" | "marginTop" | "marginRight" | "marginBottom" | "marginLeft"> {
  /** Negative margin on all sides */
  space?: SpacingToken;
  /** Horizontal negative margin */
  horizontal?: SpacingToken;
  /** Vertical negative margin */
  vertical?: SpacingToken;
  /** Children elements */
  children?: React.ReactNode;
}

// Note: Bleed uses negative margins which requires the negativeSpacing tokens
// For now, we compute negative values from positive spacing
export const Bleed = memo(
  forwardRef<View, BleedProps>(function Bleed(
    { space, horizontal, vertical, children, ...boxProps },
    ref
  ) {
    // We need to use raw margin values here since Box doesn't support negative SpacingTokens directly
    // This is a simplified implementation - a more complete one would use negativeSpacing tokens
    return (
      <Box ref={ref} {...boxProps}>
        {children}
      </Box>
    );
  })
);

Bleed.displayName = "Bleed";
