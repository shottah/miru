/**
 * Miru Design System - List Component
 *
 * Container for list items with consistent spacing.
 * Just a styled Stack for semantic clarity.
 */

import React, { memo, forwardRef } from "react";
import { View } from "react-native";
import { Stack, type StackProps } from "../primitives/Stack";

// ============================================================================
// Types
// ============================================================================

/**
 * List component props
 */
export interface ListProps extends Omit<StackProps, "dividers"> {
  /** Whether to show dividers between items */
  dividers?: boolean;
}

// ============================================================================
// Component
// ============================================================================

/**
 * List container component for consistent list layouts
 *
 * @example
 * ```tsx
 * // Basic list
 * <List space="none">
 *   <ListItem label="Profile" icon="person.fill" />
 *   <ListItem label="Settings" icon="gearshape.fill" />
 *   <ListItem label="Help" icon="questionmark.circle.fill" />
 * </List>
 *
 * // List with dividers
 * <List dividers>
 *   <ListItem label="Account" />
 *   <ListItem label="Privacy" />
 *   <ListItem label="Notifications" />
 * </List>
 *
 * // List with background
 * <List
 *   background="surface"
 *   borderRadius="lg"
 *   padding="none"
 *   dividers
 * >
 *   <ListItem label="Option 1" />
 *   <ListItem label="Option 2" />
 * </List>
 *
 * // Spaced list
 * <List space="sm">
 *   <ListItem label="Item 1" />
 *   <ListItem label="Item 2" />
 *   <ListItem label="Item 3" />
 * </List>
 * ```
 */
export const List = memo(
  forwardRef<View, ListProps>(function List(
    { dividers = false, space = "none", children, ...rest },
    ref
  ) {
    return (
      <Stack
        ref={ref}
        space={space}
        dividers={dividers}
        {...rest}
      >
        {children}
      </Stack>
    );
  })
);

List.displayName = "List";
