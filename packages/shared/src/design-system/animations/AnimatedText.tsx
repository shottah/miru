/**
 * Miru Design System - AnimatedText Component
 *
 * Text primitive with built-in animation support using react-native-reanimated.
 * Supports entering, exiting animations and animated value transitions.
 */

import React, { memo, forwardRef, useMemo } from "react";
import {
  type TextStyle,
  type StyleProp,
  Platform,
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
  type BaseAnimationBuilder,
  type EntryExitAnimationFunction,
} from "react-native-reanimated";
import { useTheme } from "../theme/useTheme";
import type { SemanticColorKey } from "../tokens/colors";
import type { TextStyleName, FontWeight, FontSize } from "../tokens/typography";

// ============================================================================
// Types
// ============================================================================

/**
 * Preset entering animations for text
 */
export type TextEnteringAnimation =
  | "fade"
  | "fadeUp"
  | "fadeDown"
  | "fadeLeft"
  | "fadeRight"
  | "zoom"
  | "bounce";

/**
 * Preset exiting animations for text
 */
export type TextExitingAnimation =
  | "fade"
  | "fadeUp"
  | "fadeDown"
  | "fadeLeft"
  | "fadeRight"
  | "zoom"
  | "bounce";

/**
 * AnimatedText component props
 */
export interface AnimatedTextProps {
  /** Pre-composed text style variant */
  variant?: TextStyleName;
  /** Font size (overrides variant) */
  size?: FontSize;
  /** Font weight (overrides variant) */
  weight?: FontWeight;
  /** Text color (semantic color key) */
  color?: SemanticColorKey;
  /** Text alignment */
  align?: "left" | "center" | "right" | "auto" | "justify";
  /** Text transform */
  textTransform?: "none" | "capitalize" | "uppercase" | "lowercase";
  /** Text decoration */
  textDecorationLine?: "none" | "underline" | "line-through" | "underline line-through";
  /** Line height multiplier */
  lineHeight?: number;
  /** Letter spacing */
  letterSpacing?: number;
  /** Text opacity */
  opacity?: number;
  /** Number of lines before truncating */
  numberOfLines?: number;
  /** Whether text is selectable */
  selectable?: boolean;

  // Animation props
  /** Entering animation preset or custom animation */
  entering?: TextEnteringAnimation | BaseAnimationBuilder | EntryExitAnimationFunction;
  /** Exiting animation preset or custom animation */
  exiting?: TextExitingAnimation | BaseAnimationBuilder | EntryExitAnimationFunction;
  /** Delay for entering animation (ms) */
  enteringDelay?: number;
  /** Duration for entering animation (ms) */
  enteringDuration?: number;
  /** Delay for exiting animation (ms) */
  exitingDelay?: number;
  /** Duration for exiting animation (ms) */
  exitingDuration?: number;

  // Styles
  style?: StyleProp<AnimatedStyle<TextStyle>>;
  animatedStyle?: AnimatedStyle<TextStyle>;

  // Children
  children?: React.ReactNode;

  // Accessibility
  testID?: string;
  accessibilityRole?: "none" | "button" | "link" | "text" | "header";
  accessibilityLabel?: string;
}

// ============================================================================
// Animation Mappers
// ============================================================================

/**
 * Map preset entering animation to reanimated animation
 */
function getTextEnteringAnimation(
  preset: TextEnteringAnimation,
  delay: number = 0,
  duration: number = 250
): any {
  const animations: Record<TextEnteringAnimation, any> = {
    fade: FadeIn,
    fadeUp: FadeInUp,
    fadeDown: FadeInDown,
    fadeLeft: FadeInLeft,
    fadeRight: FadeInRight,
    zoom: ZoomIn,
    bounce: BounceIn,
  };

  let animation = animations[preset];

  if (delay > 0) {
    animation = animation.delay(delay);
  }

  if (duration !== 250) {
    animation = animation.duration(duration);
  }

  return animation;
}

/**
 * Map preset exiting animation to reanimated animation
 */
function getTextExitingAnimation(
  preset: TextExitingAnimation,
  delay: number = 0,
  duration: number = 150
): any {
  const animations: Record<TextExitingAnimation, any> = {
    fade: FadeOut,
    fadeUp: FadeOutUp,
    fadeDown: FadeOutDown,
    fadeLeft: FadeOutLeft,
    fadeRight: FadeOutRight,
    zoom: ZoomOut,
    bounce: BounceOut,
  };

  let animation = animations[preset];

  if (delay > 0) {
    animation = animation.delay(delay);
  }

  if (duration !== 150) {
    animation = animation.duration(duration);
  }

  return animation;
}

// ============================================================================
// Component
// ============================================================================

/**
 * AnimatedText - Text with built-in animations
 *
 * @example
 * ```tsx
 * // Basic animated text
 * <AnimatedText entering="fadeUp" variant="heading1">
 *   Welcome!
 * </AnimatedText>
 *
 * // With entering and exiting
 * {showMessage && (
 *   <AnimatedText
 *     entering="zoom"
 *     exiting="fade"
 *     variant="body"
 *   >
 *     {message}
 *   </AnimatedText>
 * )}
 *
 * // Staggered text animation
 * {words.map((word, index) => (
 *   <AnimatedText
 *     key={index}
 *     entering="fadeUp"
 *     enteringDelay={index * 100}
 *     variant="body"
 *   >
 *     {word}
 *   </AnimatedText>
 * ))}
 *
 * // Custom animation
 * <AnimatedText
 *   entering={FadeIn.springify().damping(10)}
 *   variant="heading2"
 *   color="primary"
 * >
 *   Bouncy text!
 * </AnimatedText>
 * ```
 */
export const AnimatedText = memo(
  forwardRef<Animated.Text, AnimatedTextProps>(function AnimatedText(
    {
      variant = "body",
      size,
      weight,
      color = "text",
      align,
      textTransform,
      textDecorationLine,
      lineHeight,
      letterSpacing,
      opacity,
      numberOfLines,
      selectable = false,

      // Animation
      entering,
      exiting,
      enteringDelay = 0,
      enteringDuration = 250,
      exitingDelay = 0,
      exitingDuration = 150,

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
    const { colors, textStyles } = useTheme();

    // Compute text style
    const computedStyle = useMemo<TextStyle>(() => {
      // Get the base style from the variant
      const platform = Platform.OS === "ios" ? "ios" : Platform.OS === "android" ? "android" : "web";
      const baseStyle = textStyles[variant][platform];

      const styles: TextStyle = {
        fontSize: baseStyle.fontSize,
        fontWeight: baseStyle.fontWeight as TextStyle["fontWeight"],
        lineHeight: baseStyle.lineHeight,
        letterSpacing: baseStyle.letterSpacing,
        fontFamily: baseStyle.fontFamily,
      };

      // Override with explicit size
      if (size !== undefined) {
        const fontSizes = {
          xs: 11,
          sm: 13,
          md: 15,
          base: 16,
          lg: 18,
          xl: 20,
          "2xl": 24,
          "3xl": 30,
          "4xl": 36,
          "5xl": 48,
        };
        styles.fontSize = fontSizes[size];
      }

      // Override with explicit weight
      if (weight !== undefined) {
        const fontWeights = {
          normal: "400" as const,
          medium: "500" as const,
          semibold: "600" as const,
          bold: "700" as const,
          extrabold: "800" as const,
        };
        styles.fontWeight = fontWeights[weight];
      }

      // Apply color
      if (color !== undefined) {
        styles.color = colors[color];
      }

      // Apply alignment
      if (align !== undefined) {
        styles.textAlign = align;
      }

      // Apply text transform
      if (textTransform !== undefined) {
        styles.textTransform = textTransform;
      }

      // Apply text decoration
      if (textDecorationLine !== undefined) {
        styles.textDecorationLine = textDecorationLine;
      }

      // Override line height
      if (lineHeight !== undefined) {
        styles.lineHeight = lineHeight;
      }

      // Override letter spacing
      if (letterSpacing !== undefined) {
        styles.letterSpacing = letterSpacing;
      }

      // Apply opacity
      if (opacity !== undefined) {
        styles.opacity = opacity;
      }

      return styles;
    }, [
      variant,
      size,
      weight,
      color,
      align,
      textTransform,
      textDecorationLine,
      lineHeight,
      letterSpacing,
      opacity,
      colors,
      textStyles,
    ]);

    // Resolve entering animation
    const resolvedEntering = useMemo(() => {
      if (!entering) return undefined;

      if (typeof entering === "string") {
        return getTextEnteringAnimation(entering, enteringDelay, enteringDuration);
      }

      return entering;
    }, [entering, enteringDelay, enteringDuration]);

    // Resolve exiting animation
    const resolvedExiting = useMemo(() => {
      if (!exiting) return undefined;

      if (typeof exiting === "string") {
        return getTextExitingAnimation(exiting, exitingDelay, exitingDuration);
      }

      return exiting;
    }, [exiting, exitingDelay, exitingDuration]);

    return (
      <Animated.Text
        ref={ref}
        style={[computedStyle, style, animatedStyle]}
        entering={resolvedEntering}
        exiting={resolvedExiting}
        numberOfLines={numberOfLines}
        selectable={selectable}
        testID={testID}
        accessibilityRole={accessibilityRole}
        accessibilityLabel={accessibilityLabel}
      >
        {children}
      </Animated.Text>
    );
  })
);

AnimatedText.displayName = "AnimatedText";

// ============================================================================
// Convenience Components
// ============================================================================

/**
 * AnimatedHeading - Animated H1 text
 */
export const AnimatedH1 = memo(
  forwardRef<Animated.Text, Omit<AnimatedTextProps, "variant">>(function AnimatedH1(props, ref) {
    return <AnimatedText ref={ref} variant="heading1" {...props} />;
  })
);
AnimatedH1.displayName = "AnimatedH1";

/**
 * AnimatedHeading2 - Animated H2 text
 */
export const AnimatedH2 = memo(
  forwardRef<Animated.Text, Omit<AnimatedTextProps, "variant">>(function AnimatedH2(props, ref) {
    return <AnimatedText ref={ref} variant="heading2" {...props} />;
  })
);
AnimatedH2.displayName = "AnimatedH2";

/**
 * AnimatedBody - Animated body text
 */
export const AnimatedBody = memo(
  forwardRef<Animated.Text, Omit<AnimatedTextProps, "variant">>(function AnimatedBody(props, ref) {
    return <AnimatedText ref={ref} variant="body" {...props} />;
  })
);
AnimatedBody.displayName = "AnimatedBody";

/**
 * AnimatedCaption - Animated caption text
 */
export const AnimatedCaption = memo(
  forwardRef<Animated.Text, Omit<AnimatedTextProps, "variant">>(function AnimatedCaption(props, ref) {
    return <AnimatedText ref={ref} variant="caption" color="textSecondary" {...props} />;
  })
);
AnimatedCaption.displayName = "AnimatedCaption";
