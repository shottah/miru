/**
 * Miru Design System - Inline Primitive
 *
 * Inline flow layout component for wrapping items like chips, tags, or badges.
 * Items flow horizontally and wrap to new lines as needed.
 */

import React, { memo, forwardRef } from "react";
import { View, type ViewProps, type StyleProp, type ViewStyle } from "react-native";
import { Box, type BoxProps } from "./Box";
import type { SpacingToken } from "../tokens/spacing";

// ============================================================================
// Types
// ============================================================================

/**
 * Horizontal alignment options for Inline
 */
export type InlineAlign = "left" | "center" | "right";

/**
 * Vertical alignment options for Inline items
 */
export type InlineAlignY = "top" | "center" | "bottom";

/**
 * Inline component props
 */
export interface InlineProps extends Omit<BoxProps, "flexDirection" | "flexWrap" | "alignItems" | "justifyContent"> {
  /** Spacing between items (both horizontal and vertical) */
  space?: SpacingToken;
  /** Horizontal spacing between items (overrides space) */
  spaceX?: SpacingToken;
  /** Vertical spacing between wrapped rows (overrides space) */
  spaceY?: SpacingToken;
  /** Horizontal alignment of items */
  align?: InlineAlign;
  /** Vertical alignment of items within a row */
  alignY?: InlineAlignY;
  /** Whether to collapse spacing when there's only one item */
  collapseSpace?: boolean;
  /** Children elements */
  children?: React.ReactNode;
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Convert InlineAlign to flex justifyContent
 */
function alignToFlexJustify(align: InlineAlign): BoxProps["justifyContent"] {
  switch (align) {
    case "left":
      return "flex-start";
    case "center":
      return "center";
    case "right":
      return "flex-end";
    default:
      return "flex-start";
  }
}

/**
 * Convert InlineAlignY to flex alignItems
 */
function alignYToFlexAlign(alignY: InlineAlignY): BoxProps["alignItems"] {
  switch (alignY) {
    case "top":
      return "flex-start";
    case "center":
      return "center";
    case "bottom":
      return "flex-end";
    default:
      return "center";
  }
}

// ============================================================================
// Component
// ============================================================================

/**
 * Inline component - flowing horizontal layout with wrapping
 *
 * @example
 * ```tsx
 * // Basic inline layout for tags
 * <Inline space="sm">
 *   <Tag>Action</Tag>
 *   <Tag>Adventure</Tag>
 *   <Tag>Fantasy</Tag>
 *   <Tag>Shonen</Tag>
 * </Inline>
 *
 * // Centered alignment
 * <Inline space="md" align="center">
 *   <Badge>New</Badge>
 *   <Badge>Featured</Badge>
 * </Inline>
 *
 * // Different horizontal and vertical spacing
 * <Inline spaceX="md" spaceY="sm">
 *   <Chip>Filter 1</Chip>
 *   <Chip>Filter 2</Chip>
 *   <Chip>Filter 3</Chip>
 *   <Chip>Filter 4</Chip>
 *   <Chip>Filter 5</Chip>
 * </Inline>
 *
 * // With background and padding
 * <Inline space="xs" padding="md" background="surfaceSecondary" borderRadius="lg">
 *   <Icon name="star" />
 *   <Text>4.5</Text>
 *   <Text color="textSecondary">(123 reviews)</Text>
 * </Inline>
 * ```
 */
export const Inline = memo(
  forwardRef<View, InlineProps>(function Inline(
    {
      space,
      spaceX,
      spaceY,
      align = "left",
      alignY = "center",
      children,
      ...boxProps
    },
    ref
  ) {
    const justifyContent = alignToFlexJustify(align);
    const alignItems = alignYToFlexAlign(alignY);

    // Use specific spacing if provided, otherwise fall back to space
    const columnGap = spaceX ?? space;
    const rowGap = spaceY ?? space;

    return (
      <Box
        ref={ref}
        flexDirection="row"
        flexWrap="wrap"
        alignItems={alignItems}
        justifyContent={justifyContent}
        columnGap={columnGap}
        rowGap={rowGap}
        {...boxProps}
      >
        {children}
      </Box>
    );
  })
);

Inline.displayName = "Inline";

// ============================================================================
// Convenience Components
// ============================================================================

/**
 * TagList - Inline layout optimized for tags
 */
export const TagList = memo(
  forwardRef<View, Omit<InlineProps, "space">>(function TagList(props, ref) {
    return <Inline ref={ref} space="sm" {...props} />;
  })
);

TagList.displayName = "TagList";

/**
 * ChipGroup - Inline layout optimized for chips
 */
export const ChipGroup = memo(
  forwardRef<View, Omit<InlineProps, "space">>(function ChipGroup(props, ref) {
    return <Inline ref={ref} space="sm" {...props} />;
  })
);

ChipGroup.displayName = "ChipGroup";

/**
 * BadgeRow - Inline layout optimized for badges
 */
export const BadgeRow = memo(
  forwardRef<View, Omit<InlineProps, "space">>(function BadgeRow(props, ref) {
    return <Inline ref={ref} space="xs" alignY="center" {...props} />;
  })
);

BadgeRow.displayName = "BadgeRow";
