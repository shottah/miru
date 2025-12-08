/**
 * Miru Design System - Card Component
 *
 * Container component with elevation variants and optional interactivity.
 * Includes scale animation on press for interactive cards.
 */

import React, { memo, useMemo } from "react";
import { type ViewStyle, type StyleProp } from "react-native";
import { Box, type BoxProps } from "../primitives/Box";
import { Pressable } from "./Pressable";
import { useTheme } from "../theme/useTheme";
import type { SpacingToken } from "../tokens/spacing";
import type { RadiusToken } from "../tokens/radii";
import type { ShadowSize } from "../tokens/shadows";
import { springs } from "../tokens/animation";

// ============================================================================
// Types
// ============================================================================

/**
 * Card variant options
 */
export type CardVariant = "elevated" | "outlined" | "filled";

/**
 * Card component props
 */
export interface CardProps {
  /** Visual variant */
  variant?: CardVariant;
  /** Padding inside the card */
  padding?: SpacingToken;
  /** Border radius */
  borderRadius?: RadiusToken;
  /** Press handler (makes card interactive) */
  onPress?: () => void;
  /** Disabled state */
  disabled?: boolean;
  /** Children elements */
  children?: React.ReactNode;
  /** Additional styles */
  style?: StyleProp<ViewStyle>;
  /** Test ID for testing */
  testID?: string;
}

// ============================================================================
// Variant Configurations
// ============================================================================

interface VariantConfig {
  shadow?: ShadowSize;
  borderWidth?: number;
  useSecondaryBackground?: boolean;
}

const VARIANT_CONFIGS: Record<CardVariant, VariantConfig> = {
  elevated: {
    shadow: "md",
    borderWidth: 0,
    useSecondaryBackground: false,
  },
  outlined: {
    shadow: undefined,
    borderWidth: 1,
    useSecondaryBackground: false,
  },
  filled: {
    shadow: undefined,
    borderWidth: 0,
    useSecondaryBackground: true,
  },
};

// ============================================================================
// Component
// ============================================================================

/**
 * Card container component with variants and optional interactivity
 *
 * @example
 * ```tsx
 * // Elevated card (default)
 * <Card padding="lg">
 *   <Text>Card content</Text>
 * </Card>
 *
 * // Outlined card
 * <Card variant="outlined" padding="md">
 *   <Text>Outlined card</Text>
 * </Card>
 *
 * // Filled card
 * <Card variant="filled" padding="lg">
 *   <Text>Filled background</Text>
 * </Card>
 *
 * // Interactive card
 * <Card
 *   variant="elevated"
 *   padding="lg"
 *   onPress={handleCardPress}
 * >
 *   <HStack space="md">
 *     <Avatar />
 *     <VStack>
 *       <Text variant="heading4">Title</Text>
 *       <Text variant="body">Description</Text>
 *     </VStack>
 *   </HStack>
 * </Card>
 *
 * // Custom radius and padding
 * <Card
 *   variant="outlined"
 *   padding="xl"
 *   borderRadius="2xl"
 * >
 *   <Text>Custom styling</Text>
 * </Card>
 * ```
 */
export const Card = memo(function Card({
  variant = "elevated",
  padding = "lg",
  borderRadius = "lg",
  onPress,
  disabled = false,
  children,
  style,
  testID,
}: CardProps) {
  const { colors, radii, shadows } = useTheme();
  const variantConfig = VARIANT_CONFIGS[variant];

  // Compute card style
  const cardStyle = useMemo<ViewStyle>(() => {
    const baseStyle: ViewStyle = {
      borderRadius: radii[borderRadius],
      backgroundColor: variantConfig.useSecondaryBackground
        ? colors.surfaceSecondary
        : colors.surface,
      overflow: "hidden",
    };

    // Border
    if (variantConfig.borderWidth) {
      baseStyle.borderWidth = variantConfig.borderWidth;
      baseStyle.borderColor = colors.border;
    }

    // Shadow (only for elevated variant)
    if (variantConfig.shadow) {
      const shadowStyle = shadows[variantConfig.shadow];
      // Apply platform-appropriate shadow
      Object.assign(baseStyle, shadowStyle.ios || shadowStyle.android || shadowStyle.web);
    }

    return baseStyle;
  }, [variant, borderRadius, colors, radii, shadows, variantConfig]);

  // If interactive, wrap in Pressable
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        disabled={disabled}
        hapticFeedback="light"
        scaleOnPress
        pressedScale={0.98}
        animationConfig={springs.snappy}
        testID={testID}
        accessibilityRole="button"
        style={[cardStyle, style]}
      >
        <Box padding={padding}>
          {children}
        </Box>
      </Pressable>
    );
  }

  // Non-interactive card
  return (
    <Box
      padding={padding}
      style={[cardStyle, style]}
      testID={testID}
    >
      {children}
    </Box>
  );
});

Card.displayName = "Card";

// ============================================================================
// Convenience Components
// ============================================================================

/**
 * Pre-configured elevated card
 */
export const ElevatedCard = memo(function ElevatedCard(
  props: Omit<CardProps, "variant">
) {
  return <Card variant="elevated" {...props} />;
});
ElevatedCard.displayName = "ElevatedCard";

/**
 * Pre-configured outlined card
 */
export const OutlinedCard = memo(function OutlinedCard(
  props: Omit<CardProps, "variant">
) {
  return <Card variant="outlined" {...props} />;
});
OutlinedCard.displayName = "OutlinedCard";

/**
 * Pre-configured filled card
 */
export const FilledCard = memo(function FilledCard(
  props: Omit<CardProps, "variant">
) {
  return <Card variant="filled" {...props} />;
});
FilledCard.displayName = "FilledCard";
