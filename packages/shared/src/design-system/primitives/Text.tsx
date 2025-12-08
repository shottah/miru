/**
 * Miru Design System - Text Primitive
 *
 * Typography primitive component with theme-aware styling.
 * Supports text style variants, custom sizing, and semantic colors.
 */

import React, { useMemo, forwardRef, memo } from "react";
import {
  Text as RNText,
  Platform,
  type TextProps as RNTextProps,
  type TextStyle,
  type StyleProp,
} from "react-native";
import { useTheme } from "../theme/useTheme";
import type { SemanticColorKey } from "../tokens/colors";
import type { TextStyleName, FontWeight, FontSize } from "../tokens/typography";

// ============================================================================
// Types
// ============================================================================

/**
 * Text alignment options
 */
export type TextAlign = "left" | "center" | "right" | "auto" | "justify";

/**
 * Text transform options
 */
export type TextTransform = "none" | "capitalize" | "uppercase" | "lowercase";

/**
 * Text decoration options
 */
export type TextDecorationLine = "none" | "underline" | "line-through" | "underline line-through";

/**
 * Text component props
 */
export interface TextProps extends Omit<RNTextProps, "style"> {
  /** Pre-composed text style variant */
  variant?: TextStyleName;

  /** Font size (overrides variant) */
  size?: FontSize;

  /** Font weight (overrides variant) */
  weight?: FontWeight;

  /** Text color (semantic color key) */
  color?: SemanticColorKey;

  /** Text alignment */
  align?: TextAlign;

  /** Text transform */
  textTransform?: TextTransform;

  /** Text decoration */
  textDecorationLine?: TextDecorationLine;

  /** Line height multiplier (overrides variant) */
  lineHeight?: number;

  /** Letter spacing (overrides variant) */
  letterSpacing?: number;

  /** Text opacity */
  opacity?: number;

  /** Whether text is selectable (web) */
  selectable?: boolean;

  /** Additional styles to merge */
  style?: StyleProp<TextStyle>;

  /** Children elements */
  children?: React.ReactNode;
}

// ============================================================================
// Component
// ============================================================================

/**
 * Text primitive component - for all typography needs
 *
 * @example
 * ```tsx
 * // Using a preset variant
 * <Text variant="heading1">Page Title</Text>
 *
 * // Using semantic color
 * <Text variant="body" color="textSecondary">
 *   Secondary text content
 * </Text>
 *
 * // Custom sizing with overrides
 * <Text variant="body" size="lg" weight="bold">
 *   Emphasized text
 * </Text>
 *
 * // Text alignment
 * <Text variant="caption" align="center" color="textTertiary">
 *   Centered caption
 * </Text>
 * ```
 */
export const Text = memo(
  forwardRef<RNText, TextProps>(function Text(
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
      selectable = false,
      style,
      children,
      ...rest
    },
    ref
  ) {
    const { colors, textStyles } = useTheme();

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

    return (
      <RNText
        ref={ref}
        style={[computedStyle, style]}
        selectable={selectable}
        {...rest}
      >
        {children}
      </RNText>
    );
  })
);

Text.displayName = "Text";

// ============================================================================
// Convenience Components
// ============================================================================

/**
 * Heading 1 text component
 */
export const H1 = memo(
  forwardRef<RNText, Omit<TextProps, "variant">>(function H1(props, ref) {
    return <Text ref={ref} variant="heading1" {...props} />;
  })
);
H1.displayName = "H1";

/**
 * Heading 2 text component
 */
export const H2 = memo(
  forwardRef<RNText, Omit<TextProps, "variant">>(function H2(props, ref) {
    return <Text ref={ref} variant="heading2" {...props} />;
  })
);
H2.displayName = "H2";

/**
 * Heading 3 text component
 */
export const H3 = memo(
  forwardRef<RNText, Omit<TextProps, "variant">>(function H3(props, ref) {
    return <Text ref={ref} variant="heading3" {...props} />;
  })
);
H3.displayName = "H3";

/**
 * Heading 4 text component
 */
export const H4 = memo(
  forwardRef<RNText, Omit<TextProps, "variant">>(function H4(props, ref) {
    return <Text ref={ref} variant="heading4" {...props} />;
  })
);
H4.displayName = "H4";

/**
 * Heading 5 text component
 */
export const H5 = memo(
  forwardRef<RNText, Omit<TextProps, "variant">>(function H5(props, ref) {
    return <Text ref={ref} variant="heading5" {...props} />;
  })
);
H5.displayName = "H5";

/**
 * Body text component
 */
export const Body = memo(
  forwardRef<RNText, Omit<TextProps, "variant">>(function Body(props, ref) {
    return <Text ref={ref} variant="body" {...props} />;
  })
);
Body.displayName = "Body";

/**
 * Caption text component
 */
export const Caption = memo(
  forwardRef<RNText, Omit<TextProps, "variant">>(function Caption(props, ref) {
    return <Text ref={ref} variant="caption" color="textSecondary" {...props} />;
  })
);
Caption.displayName = "Caption";

/**
 * Label text component
 */
export const Label = memo(
  forwardRef<RNText, Omit<TextProps, "variant">>(function Label(props, ref) {
    return <Text ref={ref} variant="label" {...props} />;
  })
);
Label.displayName = "Label";
