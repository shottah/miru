/**
 * Miru Design System - AnimatedBox Component
 *
 * Box primitive with built-in animation support using react-native-reanimated.
 * Supports entering, exiting, and layout animations.
 */

import React, { memo, forwardRef, useMemo } from "react";
import {
  type ViewStyle,
  type StyleProp,
  type DimensionValue,
} from "react-native";
import Animated, {
  type AnimatedStyle,
  FadeIn,
  FadeOut,
  FadeInUp,
  FadeInDown,
  FadeInLeft,
  FadeInRight,
  FadeOutUp,
  FadeOutDown,
  FadeOutLeft,
  FadeOutRight,
  ZoomIn,
  ZoomOut,
  BounceIn,
  BounceOut,
  SlideInUp,
  SlideInDown,
  SlideInLeft,
  SlideInRight,
  SlideOutUp,
  SlideOutDown,
  SlideOutLeft,
  SlideOutRight,
  Layout,
  LinearTransition,
  type BaseAnimationBuilder,
  type EntryExitAnimationFunction,
} from "react-native-reanimated";
import { useTheme } from "../theme/useTheme";
import type { SpacingToken } from "../tokens/spacing";
import type { SemanticColorKey } from "../tokens/colors";
import type { RadiusToken } from "../tokens/radii";
import type { ShadowSize } from "../tokens/shadows";
import { Platform } from "react-native";

// ============================================================================
// Types
// ============================================================================

/**
 * Preset entering animations
 */
export type EnteringAnimation =
  | "fade"
  | "fadeUp"
  | "fadeDown"
  | "fadeLeft"
  | "fadeRight"
  | "zoom"
  | "bounce"
  | "slideUp"
  | "slideDown"
  | "slideLeft"
  | "slideRight";

/**
 * Preset exiting animations
 */
export type ExitingAnimation =
  | "fade"
  | "fadeUp"
  | "fadeDown"
  | "fadeLeft"
  | "fadeRight"
  | "zoom"
  | "bounce"
  | "slideUp"
  | "slideDown"
  | "slideLeft"
  | "slideRight";

/**
 * Layout animation options
 */
export type LayoutAnimation = "default" | "linear" | "spring" | "none";

/**
 * AnimatedBox component props
 */
export interface AnimatedBoxProps {
  // Padding
  padding?: SpacingToken;
  paddingX?: SpacingToken;
  paddingY?: SpacingToken;
  paddingTop?: SpacingToken;
  paddingRight?: SpacingToken;
  paddingBottom?: SpacingToken;
  paddingLeft?: SpacingToken;

  // Margin
  margin?: SpacingToken;
  marginX?: SpacingToken;
  marginY?: SpacingToken;
  marginTop?: SpacingToken;
  marginRight?: SpacingToken;
  marginBottom?: SpacingToken;
  marginLeft?: SpacingToken;

  // Gap
  gap?: SpacingToken;
  rowGap?: SpacingToken;
  columnGap?: SpacingToken;

  // Background
  background?: SemanticColorKey;
  backgroundColor?: string;

  // Border Radius
  borderRadius?: RadiusToken;

  // Border
  borderWidth?: number;
  borderColor?: SemanticColorKey;

  // Shadow
  shadow?: ShadowSize;

  // Flexbox
  flex?: number;
  flexGrow?: number;
  flexShrink?: number;
  flexDirection?: "row" | "row-reverse" | "column" | "column-reverse";
  alignItems?: "flex-start" | "flex-end" | "center" | "stretch" | "baseline";
  alignSelf?: "flex-start" | "flex-end" | "center" | "stretch" | "baseline";
  justifyContent?: "flex-start" | "flex-end" | "center" | "space-between" | "space-around" | "space-evenly";
  flexWrap?: "nowrap" | "wrap" | "wrap-reverse";

  // Dimensions
  width?: DimensionValue;
  height?: DimensionValue;
  minWidth?: DimensionValue;
  maxWidth?: DimensionValue;
  minHeight?: DimensionValue;
  maxHeight?: DimensionValue;

  // Position
  position?: "relative" | "absolute";
  top?: DimensionValue;
  right?: DimensionValue;
  bottom?: DimensionValue;
  left?: DimensionValue;
  zIndex?: number;

  // Display
  overflow?: "visible" | "hidden" | "scroll";
  opacity?: number;

  // Animation
  /** Entering animation preset or custom animation */
  entering?: EnteringAnimation | BaseAnimationBuilder | EntryExitAnimationFunction;
  /** Exiting animation preset or custom animation */
  exiting?: ExitingAnimation | BaseAnimationBuilder | EntryExitAnimationFunction;
  /** Layout animation for position/size changes */
  layout?: LayoutAnimation;
  /** Delay for entering animation (ms) */
  enteringDelay?: number;
  /** Duration for entering animation (ms) */
  enteringDuration?: number;
  /** Delay for exiting animation (ms) */
  exitingDelay?: number;
  /** Duration for exiting animation (ms) */
  exitingDuration?: number;

  // Additional styles
  style?: StyleProp<AnimatedStyle<ViewStyle>>;
  animatedStyle?: AnimatedStyle<ViewStyle>;

  // Children
  children?: React.ReactNode;

  // Accessibility
  testID?: string;
  accessibilityRole?: "none" | "button" | "link" | "search" | "image" | "keyboardkey" | "text" | "adjustable" | "imagebutton" | "header" | "summary" | "alert" | "checkbox" | "combobox" | "menu" | "menubar" | "menuitem" | "progressbar" | "radio" | "radiogroup" | "scrollbar" | "spinbutton" | "switch" | "tab" | "tablist" | "timer" | "toolbar";
  accessibilityLabel?: string;
}

// ============================================================================
// Animation Mappers
// ============================================================================

/**
 * Map preset entering animation to reanimated animation
 */
function getEnteringAnimation(
  preset: EnteringAnimation,
  delay: number = 0,
  duration: number = 300
): any {
  const animations: Record<EnteringAnimation, any> = {
    fade: FadeIn,
    fadeUp: FadeInUp,
    fadeDown: FadeInDown,
    fadeLeft: FadeInLeft,
    fadeRight: FadeInRight,
    zoom: ZoomIn,
    bounce: BounceIn,
    slideUp: SlideInUp,
    slideDown: SlideInDown,
    slideLeft: SlideInLeft,
    slideRight: SlideInRight,
  };

  let animation = animations[preset];

  if (delay > 0) {
    animation = animation.delay(delay);
  }

  if (duration !== 300) {
    animation = animation.duration(duration);
  }

  return animation;
}

/**
 * Map preset exiting animation to reanimated animation
 */
function getExitingAnimation(
  preset: ExitingAnimation,
  delay: number = 0,
  duration: number = 200
): any {
  const animations: Record<ExitingAnimation, any> = {
    fade: FadeOut,
    fadeUp: FadeOutUp,
    fadeDown: FadeOutDown,
    fadeLeft: FadeOutLeft,
    fadeRight: FadeOutRight,
    zoom: ZoomOut,
    bounce: BounceOut,
    slideUp: SlideOutUp,
    slideDown: SlideOutDown,
    slideLeft: SlideOutLeft,
    slideRight: SlideOutRight,
  };

  let animation = animations[preset];

  if (delay > 0) {
    animation = animation.delay(delay);
  }

  if (duration !== 200) {
    animation = animation.duration(duration);
  }

  return animation;
}

/**
 * Get layout animation
 */
function getLayoutAnimation(preset: LayoutAnimation) {
  switch (preset) {
    case "default":
      return Layout;
    case "linear":
      return LinearTransition;
    case "spring":
      return Layout.springify();
    case "none":
    default:
      return undefined;
  }
}

// ============================================================================
// Component
// ============================================================================

/**
 * AnimatedBox - Box primitive with built-in animations
 *
 * @example
 * ```tsx
 * // Basic entering animation
 * <AnimatedBox entering="fadeUp" padding="lg" background="surface">
 *   <Text>Fades in from below</Text>
 * </AnimatedBox>
 *
 * // With entering and exiting
 * {isVisible && (
 *   <AnimatedBox
 *     entering="zoom"
 *     exiting="fade"
 *     padding="md"
 *   >
 *     <Text>Zooms in, fades out</Text>
 *   </AnimatedBox>
 * )}
 *
 * // Layout animation for position changes
 * <AnimatedBox layout="spring" style={dynamicPosition}>
 *   <Text>Animates position changes</Text>
 * </AnimatedBox>
 *
 * // With delay for staggered effects
 * {items.map((item, index) => (
 *   <AnimatedBox
 *     key={item.id}
 *     entering="fadeUp"
 *     enteringDelay={index * 50}
 *     padding="md"
 *   >
 *     <Text>{item.title}</Text>
 *   </AnimatedBox>
 * ))}
 *
 * // Custom animation
 * <AnimatedBox
 *   entering={FadeIn.springify().damping(10)}
 *   padding="lg"
 * >
 *   <Text>Custom spring animation</Text>
 * </AnimatedBox>
 * ```
 */
export const AnimatedBox = memo(
  forwardRef<Animated.View, AnimatedBoxProps>(function AnimatedBox(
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

      // Border
      borderWidth,
      borderColor,

      // Shadow
      shadow,

      // Flexbox
      flex,
      flexGrow,
      flexShrink,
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

      // Animation
      entering,
      exiting,
      layout,
      enteringDelay = 0,
      enteringDuration = 300,
      exitingDelay = 0,
      exitingDuration = 200,

      // Styles
      style,
      animatedStyle,

      // Children
      children,

      // Accessibility
      testID,
      accessibilityRole,
      accessibilityLabel,
    },
    ref
  ) {
    const { spacing, colors, radii, shadows } = useTheme();

    // Compute base style
    const computedStyle = useMemo<ViewStyle>(() => {
      const styles: ViewStyle = {};

      // Padding
      if (padding !== undefined) styles.padding = spacing[padding];
      if (paddingX !== undefined) styles.paddingHorizontal = spacing[paddingX];
      if (paddingY !== undefined) styles.paddingVertical = spacing[paddingY];
      if (paddingTop !== undefined) styles.paddingTop = spacing[paddingTop];
      if (paddingRight !== undefined) styles.paddingRight = spacing[paddingRight];
      if (paddingBottom !== undefined) styles.paddingBottom = spacing[paddingBottom];
      if (paddingLeft !== undefined) styles.paddingLeft = spacing[paddingLeft];

      // Margin
      if (margin !== undefined) styles.margin = spacing[margin];
      if (marginX !== undefined) styles.marginHorizontal = spacing[marginX];
      if (marginY !== undefined) styles.marginVertical = spacing[marginY];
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
          Object.assign(styles, shadowStyle.web);
        }
      }

      // Flexbox
      if (flex !== undefined) styles.flex = flex;
      if (flexGrow !== undefined) styles.flexGrow = flexGrow;
      if (flexShrink !== undefined) styles.flexShrink = flexShrink;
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
      padding, paddingX, paddingY, paddingTop, paddingRight, paddingBottom, paddingLeft,
      margin, marginX, marginY, marginTop, marginRight, marginBottom, marginLeft,
      gap, rowGap, columnGap,
      background, backgroundColor,
      borderRadius, borderWidth, borderColor,
      shadow,
      flex, flexGrow, flexShrink, flexDirection, alignItems, alignSelf, justifyContent, flexWrap,
      width, height, minWidth, maxWidth, minHeight, maxHeight,
      position, top, right, bottom, left, zIndex,
      overflow, opacity,
      spacing, colors, radii, shadows,
    ]);

    // Resolve entering animation
    const resolvedEntering = useMemo(() => {
      if (!entering) return undefined;

      if (typeof entering === "string") {
        return getEnteringAnimation(entering, enteringDelay, enteringDuration);
      }

      return entering;
    }, [entering, enteringDelay, enteringDuration]);

    // Resolve exiting animation
    const resolvedExiting = useMemo(() => {
      if (!exiting) return undefined;

      if (typeof exiting === "string") {
        return getExitingAnimation(exiting, exitingDelay, exitingDuration);
      }

      return exiting;
    }, [exiting, exitingDelay, exitingDuration]);

    // Resolve layout animation
    const resolvedLayout = useMemo(() => {
      if (!layout) return undefined;
      return getLayoutAnimation(layout);
    }, [layout]);

    return (
      <Animated.View
        ref={ref}
        style={[computedStyle, style, animatedStyle]}
        entering={resolvedEntering}
        exiting={resolvedExiting}
        layout={resolvedLayout}
        testID={testID}
        accessibilityRole={accessibilityRole}
        accessibilityLabel={accessibilityLabel}
      >
        {children}
      </Animated.View>
    );
  })
);

AnimatedBox.displayName = "AnimatedBox";
