/**
 * Miru Design System - Stack Primitive
 *
 * Vertical stack layout component for spacing children evenly.
 * Composes the Box primitive for consistent styling.
 */

import React, { memo, forwardRef, Children, isValidElement, Fragment } from "react";
import { View, type ViewProps, type StyleProp, type ViewStyle } from "react-native";
import { Box, type BoxProps } from "./Box";
import { Separator } from "./Separator";
import type { SpacingToken } from "../tokens/spacing";

// ============================================================================
// Types
// ============================================================================

/**
 * Horizontal alignment options for Stack children
 */
export type StackAlign = "left" | "center" | "right" | "stretch";

/**
 * Stack component props
 */
export interface StackProps extends Omit<BoxProps, "flexDirection" | "alignItems"> {
  /** Spacing between children */
  space?: SpacingToken;
  /** Horizontal alignment of children */
  align?: StackAlign;
  /** Whether to show dividers between children */
  dividers?: boolean;
  /** Children elements */
  children?: React.ReactNode;
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Convert Stack align prop to flex alignItems
 */
function alignToFlexAlign(align: StackAlign): BoxProps["alignItems"] {
  switch (align) {
    case "left":
      return "flex-start";
    case "center":
      return "center";
    case "right":
      return "flex-end";
    case "stretch":
      return "stretch";
    default:
      return "stretch";
  }
}

/**
 * Flatten children and filter valid elements
 */
function flattenChildren(children: React.ReactNode): React.ReactNode[] {
  const result: React.ReactNode[] = [];

  Children.forEach(children, (child) => {
    if (!isValidElement(child)) {
      if (child !== null && child !== undefined && child !== false && child !== "") {
        result.push(child);
      }
      return;
    }

    // Handle Fragment children
    if (child.type === Fragment) {
      result.push(...flattenChildren((child.props as { children?: React.ReactNode }).children));
      return;
    }

    result.push(child);
  });

  return result;
}

// ============================================================================
// Component
// ============================================================================

/**
 * Stack component - vertical layout with consistent spacing
 *
 * @example
 * ```tsx
 * // Basic vertical stack
 * <Stack space="md">
 *   <Text>First item</Text>
 *   <Text>Second item</Text>
 *   <Text>Third item</Text>
 * </Stack>
 *
 * // Centered alignment
 * <Stack space="lg" align="center">
 *   <Avatar />
 *   <Text>Username</Text>
 *   <Button>Follow</Button>
 * </Stack>
 *
 * // With dividers
 * <Stack space="md" dividers>
 *   <ListItem>Item 1</ListItem>
 *   <ListItem>Item 2</ListItem>
 *   <ListItem>Item 3</ListItem>
 * </Stack>
 *
 * // With background and padding
 * <Stack space="sm" padding="lg" background="surface" borderRadius="lg">
 *   <Text variant="heading4">Settings</Text>
 *   <Text variant="body">Configure your preferences</Text>
 * </Stack>
 * ```
 */
export const Stack = memo(
  forwardRef<View, StackProps>(function Stack(
    { space, align = "stretch", dividers = false, children, ...boxProps },
    ref
  ) {
    const alignItems = alignToFlexAlign(align);
    const validChildren = flattenChildren(children);

    // If dividers are enabled, we need to render children with separators
    if (dividers && validChildren.length > 1) {
      return (
        <Box
          ref={ref}
          flexDirection="column"
          alignItems={alignItems}
          gap={space}
          {...boxProps}
        >
          {validChildren.map((child, index) => (
            <Fragment key={index}>
              {child}
              {index < validChildren.length - 1 && (
                <Separator direction="horizontal" />
              )}
            </Fragment>
          ))}
        </Box>
      );
    }

    return (
      <Box
        ref={ref}
        flexDirection="column"
        alignItems={alignItems}
        gap={space}
        {...boxProps}
      >
        {children}
      </Box>
    );
  })
);

Stack.displayName = "Stack";

// ============================================================================
// HStack Component
// ============================================================================

/**
 * HStack component props (horizontal stack)
 */
export interface HStackProps extends Omit<BoxProps, "flexDirection" | "alignItems"> {
  /** Spacing between children */
  space?: SpacingToken;
  /** Vertical alignment of children */
  alignY?: "top" | "center" | "bottom" | "stretch";
  /** Horizontal alignment/justification of children */
  justify?: BoxProps["justifyContent"];
  /** Children elements */
  children?: React.ReactNode;
}

/**
 * Convert HStack alignY prop to flex alignItems
 */
function alignYToFlexAlign(alignY: HStackProps["alignY"]): BoxProps["alignItems"] {
  switch (alignY) {
    case "top":
      return "flex-start";
    case "center":
      return "center";
    case "bottom":
      return "flex-end";
    case "stretch":
      return "stretch";
    default:
      return "center";
  }
}

/**
 * HStack component - horizontal layout with consistent spacing
 *
 * @example
 * ```tsx
 * // Basic horizontal stack
 * <HStack space="sm">
 *   <Icon name="star" />
 *   <Text>Rating</Text>
 * </HStack>
 *
 * // With alignment
 * <HStack space="md" alignY="center" justify="space-between">
 *   <Text>Label</Text>
 *   <Switch />
 * </HStack>
 * ```
 */
export const HStack = memo(
  forwardRef<View, HStackProps>(function HStack(
    { space, alignY = "center", justify, children, ...boxProps },
    ref
  ) {
    const alignItems = alignYToFlexAlign(alignY);

    return (
      <Box
        ref={ref}
        flexDirection="row"
        alignItems={alignItems}
        justifyContent={justify}
        gap={space}
        {...boxProps}
      >
        {children}
      </Box>
    );
  })
);

HStack.displayName = "HStack";

// ============================================================================
// VStack Component (Alias)
// ============================================================================

/**
 * VStack component - alias for Stack (vertical stack)
 */
export const VStack = Stack;
