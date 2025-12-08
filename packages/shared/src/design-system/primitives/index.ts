/**
 * Miru Design System - Primitive Components Exports
 *
 * Barrel export for all primitive components.
 * These components form the foundation of the design system.
 */

// ============================================================================
// Box Primitive
// ============================================================================

export {
  Box,
  type BoxProps,
  type FlexAlign,
  type FlexJustify,
  type FlexDirection,
  type FlexWrap,
  type PositionType,
  type OverflowType,
} from "./Box";

// ============================================================================
// Text Primitive
// ============================================================================

export {
  Text,
  H1,
  H2,
  H3,
  H4,
  H5,
  Body,
  Caption,
  Label,
  type TextProps,
  type TextAlign,
  type TextTransform,
  type TextDecorationLine,
} from "./Text";

// ============================================================================
// Stack Primitives
// ============================================================================

export {
  Stack,
  HStack,
  VStack,
  type StackProps,
  type StackAlign,
  type HStackProps,
} from "./Stack";

// ============================================================================
// Columns Primitives
// ============================================================================

export {
  Columns,
  Column,
  TwoColumnLayout,
  ThreeColumnLayout,
  SidebarLayout,
  type ColumnsProps,
  type ColumnProps,
  type ColumnWidth,
  type ColumnsAlignY,
  type TwoColumnLayoutProps,
  type ThreeColumnLayoutProps,
  type SidebarLayoutProps,
} from "./Columns";

// ============================================================================
// Inline Primitive
// ============================================================================

export {
  Inline,
  TagList,
  ChipGroup,
  BadgeRow,
  type InlineProps,
  type InlineAlign,
  type InlineAlignY,
} from "./Inline";

// ============================================================================
// Separator Primitive
// ============================================================================

export {
  Separator,
  Divider,
  VerticalDivider,
  type SeparatorProps,
  type SeparatorDirection,
} from "./Separator";

// ============================================================================
// Inset Primitive
// ============================================================================

export {
  Inset,
  ScreenInset,
  CardInset,
  CompactInset,
  ModalInset,
  Bleed,
  type InsetProps,
  type ScreenInsetProps,
  type BleedProps,
} from "./Inset";
