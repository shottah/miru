/**
 * Miru Design System - Box Primitive
 *
 * Base layout primitive component that provides a foundation for building UI.
 * All other layout components compose this primitive.
 */

import React, { useMemo, forwardRef, memo } from "react";
import {
  View,
  Platform,
  type ViewProps,
  type ViewStyle,
  type StyleProp,
  type DimensionValue,
} from "react-native";
import { useTheme } from "../theme/useTheme";
import type { SpacingToken } from "../tokens/spacing";
import type { SemanticColorKey } from "../tokens/colors";
import type { RadiusToken } from "../tokens/radii";
import type { ShadowSize } from "../tokens/shadows";

// ============================================================================
// Types
// ============================================================================

/**
 * Flex alignment options
 */
export type FlexAlign =
  | "flex-start"
  | "flex-end"
  | "center"
  | "stretch"
  | "baseline";

/**
 * Flex justify options
 */
export type FlexJustify =
  | "flex-start"
  | "flex-end"
  | "center"
  | "space-between"
  | "space-around"
  | "space-evenly";

/**
 * Flex direction options
 */
export type FlexDirection = "row" | "row-reverse" | "column" | "column-reverse";

/**
 * Flex wrap options
 */
export type FlexWrap = "nowrap" | "wrap" | "wrap-reverse";

/**
 * Position type
 */
export type PositionType = "relative" | "absolute";

/**
 * Overflow type
 */
export type OverflowType = "visible" | "hidden" | "scroll";

/**
 * Box component props
 */
export interface BoxProps extends Omit<ViewProps, "style"> {
  // Padding
  /** Padding on all sides */
  padding?: SpacingToken;
  /** Horizontal padding (left and right) */
  paddingX?: SpacingToken;
  /** Vertical padding (top and bottom) */
  paddingY?: SpacingToken;
  /** Top padding */
  paddingTop?: SpacingToken;
  /** Right padding */
  paddingRight?: SpacingToken;
  /** Bottom padding */
  paddingBottom?: SpacingToken;
  /** Left padding */
  paddingLeft?: SpacingToken;

  // Margin
  /** Margin on all sides */
  margin?: SpacingToken;
  /** Horizontal margin (left and right) */
  marginX?: SpacingToken;
  /** Vertical margin (top and bottom) */
  marginY?: SpacingToken;
  /** Top margin */
  marginTop?: SpacingToken;
  /** Right margin */
  marginRight?: SpacingToken;
  /** Bottom margin */
  marginBottom?: SpacingToken;
  /** Left margin */
  marginLeft?: SpacingToken;

  // Gap
  /** Gap between flex children */
  gap?: SpacingToken;
  /** Row gap for flex wrap layouts */
  rowGap?: SpacingToken;
  /** Column gap for flex wrap layouts */
  columnGap?: SpacingToken;

  // Background
  /** Background color (semantic color key) */
  background?: SemanticColorKey;
  /** Background color (raw value, use sparingly) */
  backgroundColor?: string;

  // Border Radius
  /** Border radius on all corners */
  borderRadius?: RadiusToken;
  /** Top-left border radius */
  borderTopLeftRadius?: RadiusToken;
  /** Top-right border radius */
  borderTopRightRadius?: RadiusToken;
  /** Bottom-left border radius */
  borderBottomLeftRadius?: RadiusToken;
  /** Bottom-right border radius */
  borderBottomRightRadius?: RadiusToken;

  // Border
  /** Border width on all sides */
  borderWidth?: number;
  /** Border color (semantic color key) */
  borderColor?: SemanticColorKey;

  // Shadow
  /** Shadow size preset */
  shadow?: ShadowSize;

  // Flexbox
  /** Flex value */
  flex?: number;
  /** Flex grow value */
  flexGrow?: number;
  /** Flex shrink value */
  flexShrink?: number;
  /** Flex basis value */
  flexBasis?: number | string;
  /** Flex direction */
  flexDirection?: FlexDirection;
  /** Align items on cross axis */
  alignItems?: FlexAlign;
  /** Align self */
  alignSelf?: FlexAlign;
  /** Justify content on main axis */
  justifyContent?: FlexJustify;
  /** Flex wrap behavior */
  flexWrap?: FlexWrap;

  // Dimensions
  /** Width */
  width?: DimensionValue;
  /** Height */
  height?: DimensionValue;
  /** Minimum width */
  minWidth?: DimensionValue;
  /** Maximum width */
  maxWidth?: DimensionValue;
  /** Minimum height */
  minHeight?: DimensionValue;
  /** Maximum height */
  maxHeight?: DimensionValue;

  // Position
  /** Position type */
  position?: PositionType;
  /** Top position */
  top?: DimensionValue;
  /** Right position */
  right?: DimensionValue;
  /** Bottom position */
  bottom?: DimensionValue;
  /** Left position */
  left?: DimensionValue;
  /** Z-index for stacking */
  zIndex?: number;

  // Display
  /** Overflow behavior */
  overflow?: OverflowType;
  /** Opacity */
  opacity?: number;

  // Additional styles (escape hatch)
  /** Additional styles to merge */
  style?: StyleProp<ViewStyle>;

  /** Children elements */
  children?: React.ReactNode;
}

// ============================================================================
// Component
// ============================================================================

/**
 * Box primitive component - the foundation for all layout components
 *
 * @example
 * ```tsx
 * // Basic padding and background
 * <Box padding="lg" background="surface">
 *   <Text>Content</Text>
 * </Box>
 *
 * // Flex layout
 * <Box flexDirection="row" alignItems="center" gap="sm">
 *   <Icon name="star" />
 *   <Text>Label</Text>
 * </Box>
 *
 * // Card-like styling
 * <Box
 *   padding="lg"
 *   background="surface"
 *   borderRadius="lg"
 *   shadow="md"
 * >
 *   <Text>Card Content</Text>
 * </Box>
 * ```
 */
export const Box = memo(
  forwardRef<View, BoxProps>(function Box(
    {
      // Padding
      padding,
      paddingX,
      paddingY,
      paddingTop,
      paddingRight,
      paddingBottom,
      paddingLeft,

      // Margin
      margin,
      marginX,
      marginY,
      marginTop,
      marginRight,
      marginBottom,
      marginLeft,

      // Gap
      gap,
      rowGap,
      columnGap,

      // Background
      background,
      backgroundColor,

      // Border Radius
      borderRadius,
      borderTopLeftRadius,
      borderTopRightRadius,
      borderBottomLeftRadius,
      borderBottomRightRadius,

      // Border
      borderWidth,
      borderColor,

      // Shadow
      shadow,

      // Flexbox
      flex,
      flexGrow,
      flexShrink,
      flexBasis,
      flexDirection,
      alignItems,
      alignSelf,
      justifyContent,
      flexWrap,

      // Dimensions
      width,
      height,
      minWidth,
      maxWidth,
      minHeight,
      maxHeight,

      // Position
      position,
      top,
      right,
      bottom,
      left,
      zIndex,

      // Display
      overflow,
      opacity,

      // Additional
      style,
      children,
      ...rest
    },
    ref
  ) {
    const { spacing, colors, radii, shadows, colorMode } = useTheme();

    const computedStyle = useMemo<ViewStyle>(() => {
      const styles: ViewStyle = {};

      // Padding
      if (padding !== undefined) styles.padding = spacing[padding];
      if (paddingX !== undefined) {
        styles.paddingHorizontal = spacing[paddingX];
      }
      if (paddingY !== undefined) {
        styles.paddingVertical = spacing[paddingY];
      }
      if (paddingTop !== undefined) styles.paddingTop = spacing[paddingTop];
      if (paddingRight !== undefined) styles.paddingRight = spacing[paddingRight];
      if (paddingBottom !== undefined) styles.paddingBottom = spacing[paddingBottom];
      if (paddingLeft !== undefined) styles.paddingLeft = spacing[paddingLeft];

      // Margin
      if (margin !== undefined) styles.margin = spacing[margin];
      if (marginX !== undefined) {
        styles.marginHorizontal = spacing[marginX];
      }
      if (marginY !== undefined) {
        styles.marginVertical = spacing[marginY];
      }
      if (marginTop !== undefined) styles.marginTop = spacing[marginTop];
      if (marginRight !== undefined) styles.marginRight = spacing[marginRight];
      if (marginBottom !== undefined) styles.marginBottom = spacing[marginBottom];
      if (marginLeft !== undefined) styles.marginLeft = spacing[marginLeft];

      // Gap
      if (gap !== undefined) styles.gap = spacing[gap];
      if (rowGap !== undefined) styles.rowGap = spacing[rowGap];
      if (columnGap !== undefined) styles.columnGap = spacing[columnGap];

      // Background
      if (background !== undefined) {
        styles.backgroundColor = colors[background];
      } else if (backgroundColor !== undefined) {
        styles.backgroundColor = backgroundColor;
      }

      // Border Radius
      if (borderRadius !== undefined) {
        styles.borderRadius = radii[borderRadius];
      }
      if (borderTopLeftRadius !== undefined) {
        styles.borderTopLeftRadius = radii[borderTopLeftRadius];
      }
      if (borderTopRightRadius !== undefined) {
        styles.borderTopRightRadius = radii[borderTopRightRadius];
      }
      if (borderBottomLeftRadius !== undefined) {
        styles.borderBottomLeftRadius = radii[borderBottomLeftRadius];
      }
      if (borderBottomRightRadius !== undefined) {
        styles.borderBottomRightRadius = radii[borderBottomRightRadius];
      }

      // Border
      if (borderWidth !== undefined) styles.borderWidth = borderWidth;
      if (borderColor !== undefined) {
        styles.borderColor = colors[borderColor];
      }

      // Shadow
      if (shadow !== undefined) {
        const shadowStyle = shadows[shadow];
        if (Platform.OS === "ios") {
          Object.assign(styles, shadowStyle.ios);
        } else if (Platform.OS === "android") {
          Object.assign(styles, shadowStyle.android);
        } else {
          // Web - boxShadow is handled differently
          Object.assign(styles, shadowStyle.web);
        }
      }

      // Flexbox
      if (flex !== undefined) styles.flex = flex;
      if (flexGrow !== undefined) styles.flexGrow = flexGrow;
      if (flexShrink !== undefined) styles.flexShrink = flexShrink;
      if (flexBasis !== undefined) styles.flexBasis = flexBasis as number;
      if (flexDirection !== undefined) styles.flexDirection = flexDirection;
      if (alignItems !== undefined) styles.alignItems = alignItems;
      if (alignSelf !== undefined) styles.alignSelf = alignSelf;
      if (justifyContent !== undefined) styles.justifyContent = justifyContent;
      if (flexWrap !== undefined) styles.flexWrap = flexWrap;

      // Dimensions
      if (width !== undefined) styles.width = width;
      if (height !== undefined) styles.height = height;
      if (minWidth !== undefined) styles.minWidth = minWidth;
      if (maxWidth !== undefined) styles.maxWidth = maxWidth;
      if (minHeight !== undefined) styles.minHeight = minHeight;
      if (maxHeight !== undefined) styles.maxHeight = maxHeight;

      // Position
      if (position !== undefined) styles.position = position;
      if (top !== undefined) styles.top = top;
      if (right !== undefined) styles.right = right;
      if (bottom !== undefined) styles.bottom = bottom;
      if (left !== undefined) styles.left = left;
      if (zIndex !== undefined) styles.zIndex = zIndex;

      // Display
      if (overflow !== undefined) styles.overflow = overflow;
      if (opacity !== undefined) styles.opacity = opacity;

      return styles;
    }, [
      padding,
      paddingX,
      paddingY,
      paddingTop,
      paddingRight,
      paddingBottom,
      paddingLeft,
      margin,
      marginX,
      marginY,
      marginTop,
      marginRight,
      marginBottom,
      marginLeft,
      gap,
      rowGap,
      columnGap,
      background,
      backgroundColor,
      borderRadius,
      borderTopLeftRadius,
      borderTopRightRadius,
      borderBottomLeftRadius,
      borderBottomRightRadius,
      borderWidth,
      borderColor,
      shadow,
      flex,
      flexGrow,
      flexShrink,
      flexBasis,
      flexDirection,
      alignItems,
      alignSelf,
      justifyContent,
      flexWrap,
      width,
      height,
      minWidth,
      maxWidth,
      minHeight,
      maxHeight,
      position,
      top,
      right,
      bottom,
      left,
      zIndex,
      overflow,
      opacity,
      spacing,
      colors,
      radii,
      shadows,
      colorMode,
    ]);

    return (
      <View ref={ref} style={[computedStyle, style]} {...rest}>
        {children}
      </View>
    );
  })
);

Box.displayName = "Box";
