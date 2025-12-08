/**
 * Miru Design System - Columns Primitives
 *
 * Horizontal columns layout components for multi-column layouts.
 * Provides flexible column widths with fraction-based sizing.
 */

import React, {
  memo,
  forwardRef,
  Children,
  isValidElement,
  cloneElement,
  createContext,
  useContext,
} from "react";
import { View, type ViewProps, type StyleProp, type ViewStyle } from "react-native";
import { Box, type BoxProps } from "./Box";
import type { SpacingToken } from "../tokens/spacing";

// ============================================================================
// Types
// ============================================================================

/**
 * Column width options
 * - 'content': Size to content
 * - Fractions: Proportional widths
 * - number: Explicit flex value
 */
export type ColumnWidth =
  | "content"
  | "1/2"
  | "1/3"
  | "2/3"
  | "1/4"
  | "3/4"
  | "1/5"
  | "2/5"
  | "3/5"
  | "4/5"
  | number;

/**
 * Vertical alignment options for Columns
 */
export type ColumnsAlignY = "top" | "center" | "bottom" | "stretch";

/**
 * Columns component props
 */
export interface ColumnsProps extends Omit<BoxProps, "flexDirection" | "alignItems"> {
  /** Spacing between columns */
  space?: SpacingToken;
  /** Vertical alignment of columns */
  alignY?: ColumnsAlignY;
  /** Whether columns should collapse to stack on narrow viewports (future) */
  collapseBelow?: number;
  /** Whether to reverse column order */
  reverse?: boolean;
  /** Children (should be Column components) */
  children?: React.ReactNode;
}

/**
 * Column component props
 */
export interface ColumnProps extends Omit<BoxProps, "flex" | "flexGrow" | "flexShrink" | "width"> {
  /** Width of the column */
  width?: ColumnWidth;
  /** Children elements */
  children?: React.ReactNode;
}

// ============================================================================
// Context
// ============================================================================

interface ColumnsContextValue {
  space?: SpacingToken;
}

const ColumnsContext = createContext<ColumnsContextValue>({});

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Convert ColumnsAlignY to flex alignItems
 */
function alignYToFlexAlign(alignY: ColumnsAlignY): BoxProps["alignItems"] {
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
      return "stretch";
  }
}

/**
 * Convert ColumnWidth to flex values
 */
function getColumnFlex(width: ColumnWidth): { flex?: number; flexGrow?: number; flexShrink?: number } {
  if (width === "content") {
    return { flexShrink: 0 };
  }

  if (typeof width === "number") {
    return { flex: width };
  }

  // Convert fraction to flex value
  const fractionMap: Record<string, number> = {
    "1/2": 1,
    "1/3": 1,
    "2/3": 2,
    "1/4": 1,
    "3/4": 3,
    "1/5": 1,
    "2/5": 2,
    "3/5": 3,
    "4/5": 4,
  };

  return { flex: fractionMap[width] ?? 1 };
}

// ============================================================================
// Column Component
// ============================================================================

/**
 * Column component - individual column within Columns layout
 *
 * @example
 * ```tsx
 * <Columns space="md">
 *   <Column width="1/3">
 *     <Text>Narrow</Text>
 *   </Column>
 *   <Column width="2/3">
 *     <Text>Wide</Text>
 *   </Column>
 * </Columns>
 * ```
 */
export const Column = memo(
  forwardRef<View, ColumnProps>(function Column(
    { width = 1, children, ...boxProps },
    ref
  ) {
    const flexProps = getColumnFlex(width);

    return (
      <Box ref={ref} {...flexProps} {...boxProps}>
        {children}
      </Box>
    );
  })
);

Column.displayName = "Column";

// ============================================================================
// Columns Component
// ============================================================================

/**
 * Columns component - horizontal multi-column layout
 *
 * @example
 * ```tsx
 * // Equal width columns
 * <Columns space="md">
 *   <Column>
 *     <Text>Column 1</Text>
 *   </Column>
 *   <Column>
 *     <Text>Column 2</Text>
 *   </Column>
 *   <Column>
 *     <Text>Column 3</Text>
 *   </Column>
 * </Columns>
 *
 * // Fractional widths
 * <Columns space="lg" alignY="center">
 *   <Column width="1/4">
 *     <Avatar />
 *   </Column>
 *   <Column width="3/4">
 *     <Stack space="xs">
 *       <Text variant="heading4">Title</Text>
 *       <Text variant="caption">Description</Text>
 *     </Stack>
 *   </Column>
 * </Columns>
 *
 * // Content-sized column
 * <Columns space="sm">
 *   <Column width="content">
 *     <Icon name="check" />
 *   </Column>
 *   <Column>
 *     <Text>Flexible content</Text>
 *   </Column>
 * </Columns>
 * ```
 */
export const Columns = memo(
  forwardRef<View, ColumnsProps>(function Columns(
    {
      space,
      alignY = "stretch",
      reverse = false,
      children,
      ...boxProps
    },
    ref
  ) {
    const alignItems = alignYToFlexAlign(alignY);
    const flexDirection = reverse ? "row-reverse" : "row";

    return (
      <ColumnsContext.Provider value={{ space }}>
        <Box
          ref={ref}
          flexDirection={flexDirection}
          alignItems={alignItems}
          gap={space}
          {...boxProps}
        >
          {children}
        </Box>
      </ColumnsContext.Provider>
    );
  })
);

Columns.displayName = "Columns";

// ============================================================================
// Convenience Layouts
// ============================================================================

/**
 * Two equal columns layout
 */
export interface TwoColumnLayoutProps extends Omit<ColumnsProps, "children" | "left" | "right"> {
  left: React.ReactNode;
  right: React.ReactNode;
}

export const TwoColumnLayout = memo(
  forwardRef<View, TwoColumnLayoutProps>(function TwoColumnLayout(
    { left, right, ...columnsProps },
    ref
  ) {
    return (
      <Columns ref={ref} {...columnsProps}>
        <Column>{left}</Column>
        <Column>{right}</Column>
      </Columns>
    );
  })
);

TwoColumnLayout.displayName = "TwoColumnLayout";

/**
 * Three equal columns layout
 */
export interface ThreeColumnLayoutProps extends Omit<ColumnsProps, "children" | "left" | "right"> {
  left: React.ReactNode;
  center: React.ReactNode;
  right: React.ReactNode;
}

export const ThreeColumnLayout = memo(
  forwardRef<View, ThreeColumnLayoutProps>(function ThreeColumnLayout(
    { left, center, right, ...columnsProps },
    ref
  ) {
    return (
      <Columns ref={ref} {...columnsProps}>
        <Column>{left}</Column>
        <Column>{center}</Column>
        <Column>{right}</Column>
      </Columns>
    );
  })
);

ThreeColumnLayout.displayName = "ThreeColumnLayout";

/**
 * Sidebar layout (narrow left, wide right)
 */
export interface SidebarLayoutProps extends Omit<ColumnsProps, "children"> {
  sidebar: React.ReactNode;
  main: React.ReactNode;
  /** Sidebar width fraction */
  sidebarWidth?: "1/4" | "1/3" | "1/5";
  /** Whether sidebar is on the right */
  sidebarRight?: boolean;
}

export const SidebarLayout = memo(
  forwardRef<View, SidebarLayoutProps>(function SidebarLayout(
    { sidebar, main, sidebarWidth = "1/4", sidebarRight = false, ...columnsProps },
    ref
  ) {
    const mainWidth = sidebarWidth === "1/4" ? "3/4" : sidebarWidth === "1/3" ? "2/3" : "4/5";

    if (sidebarRight) {
      return (
        <Columns ref={ref} {...columnsProps}>
          <Column width={mainWidth}>{main}</Column>
          <Column width={sidebarWidth}>{sidebar}</Column>
        </Columns>
      );
    }

    return (
      <Columns ref={ref} {...columnsProps}>
        <Column width={sidebarWidth}>{sidebar}</Column>
        <Column width={mainWidth}>{main}</Column>
      </Columns>
    );
  })
);

SidebarLayout.displayName = "SidebarLayout";
