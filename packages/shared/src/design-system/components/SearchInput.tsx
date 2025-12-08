/**
 * Miru Design System - SearchInput Component
 *
 * Search-specific input with built-in search icon and clear button.
 */

import React, { memo, useState, useMemo, useCallback, forwardRef } from "react";
import {
  TextInput as RNTextInput,
  type TextInputProps as RNTextInputProps,
  type ViewStyle,
  type TextStyle,
  type NativeSyntheticEvent,
  type TextInputFocusEventData,
  type TextInputSubmitEditingEventData,
} from "react-native";
import { Box } from "../primitives/Box";
import { Icon } from "./Icon";
import { IconButton } from "./IconButton";
import { useTheme } from "../theme/useTheme";

// ============================================================================
// Types
// ============================================================================

/**
 * SearchInput size options
 */
export type SearchInputSize = "sm" | "md" | "lg";

/**
 * SearchInput component props
 */
export interface SearchInputProps
  extends Omit<
    RNTextInputProps,
    "style" | "placeholderTextColor" | "onSubmitEditing"
  > {
  /** Current value */
  value: string;
  /** Change handler */
  onChangeText: (text: string) => void;
  /** Placeholder text */
  placeholder?: string;
  /** Clear button handler */
  onClear?: () => void;
  /** Submit handler */
  onSubmit?: (text: string) => void;
  /** Size of the input */
  size?: SearchInputSize;
  /** Whether to auto-focus on mount */
  autoFocus?: boolean;
  /** Test ID for testing */
  testID?: string;
}

// ============================================================================
// Size Configurations
// ============================================================================

interface SizeConfig {
  height: number;
  paddingX: number;
  fontSize: number;
  iconSize: number;
  clearButtonSize: "sm" | "md";
  gap: number;
}

const SIZE_CONFIGS: Record<SearchInputSize, SizeConfig> = {
  sm: {
    height: 36,
    paddingX: 10,
    fontSize: 14,
    iconSize: 16,
    clearButtonSize: "sm",
    gap: 8,
  },
  md: {
    height: 44,
    paddingX: 14,
    fontSize: 15,
    iconSize: 18,
    clearButtonSize: "sm",
    gap: 10,
  },
  lg: {
    height: 52,
    paddingX: 16,
    fontSize: 16,
    iconSize: 20,
    clearButtonSize: "md",
    gap: 12,
  },
};

// ============================================================================
// Component
// ============================================================================

/**
 * Search input component with built-in search icon and clear button
 *
 * @example
 * ```tsx
 * // Basic search input
 * <SearchInput
 *   value={searchQuery}
 *   onChangeText={setSearchQuery}
 *   placeholder="Search anime..."
 * />
 *
 * // With clear and submit handlers
 * <SearchInput
 *   value={query}
 *   onChangeText={setQuery}
 *   onClear={() => setQuery('')}
 *   onSubmit={handleSearch}
 *   placeholder="Search..."
 * />
 *
 * // Auto-focused search
 * <SearchInput
 *   value={searchText}
 *   onChangeText={setSearchText}
 *   placeholder="Type to search"
 *   autoFocus
 * />
 *
 * // Large search input
 * <SearchInput
 *   size="lg"
 *   value={query}
 *   onChangeText={setQuery}
 *   placeholder="What are you looking for?"
 * />
 * ```
 */
export const SearchInput = memo(
  forwardRef<RNTextInput, SearchInputProps>(function SearchInput(
    {
      value,
      onChangeText,
      placeholder = "Search...",
      onClear,
      onSubmit,
      size = "md",
      autoFocus = false,
      testID,
      ...rest
    },
    ref
  ) {
    const { colors } = useTheme();
    const sizeConfig = SIZE_CONFIGS[size];
    const [isFocused, setIsFocused] = useState(false);

    // Show clear button when there's text
    const showClearButton = value.length > 0;

    // Border color based on focus state
    const borderColor = useMemo(() => {
      if (isFocused) return colors.inputBorderFocus;
      return colors.inputBorder;
    }, [isFocused, colors]);

    // Container style - pill shape
    const containerStyle = useMemo<ViewStyle>(() => ({
      height: sizeConfig.height,
      paddingLeft: sizeConfig.paddingX,
      paddingRight: showClearButton ? 4 : sizeConfig.paddingX, // Less padding when clear button
      borderRadius: sizeConfig.height / 2, // Pill shape
      flexDirection: "row",
      alignItems: "center",
      gap: sizeConfig.gap,
      backgroundColor: colors.inputBackground,
      borderWidth: 1,
      borderColor,
    }), [sizeConfig, showClearButton, colors, borderColor]);

    // Input style
    const inputStyle = useMemo<TextStyle>(() => ({
      flex: 1,
      fontSize: sizeConfig.fontSize,
      color: colors.text,
      padding: 0,
    }), [sizeConfig, colors]);

    // Icon color
    const iconColor = useMemo(() => {
      if (isFocused) return colors.primary;
      return colors.iconSecondary;
    }, [isFocused, colors]);

    // Handle focus
    const handleFocus = useCallback(
      (e: NativeSyntheticEvent<TextInputFocusEventData>) => {
        setIsFocused(true);
        (rest.onFocus as ((e: NativeSyntheticEvent<TextInputFocusEventData>) => void) | undefined)?.(e);
      },
      [rest.onFocus]
    );

    // Handle blur
    const handleBlur = useCallback(
      (e: NativeSyntheticEvent<TextInputFocusEventData>) => {
        setIsFocused(false);
        (rest.onBlur as ((e: NativeSyntheticEvent<TextInputFocusEventData>) => void) | undefined)?.(e);
      },
      [rest.onBlur]
    );

    // Handle submit
    const handleSubmit = useCallback(
      (e: NativeSyntheticEvent<TextInputSubmitEditingEventData>) => {
        onSubmit?.(value);
      },
      [onSubmit, value]
    );

    // Handle clear
    const handleClear = useCallback(() => {
      onChangeText("");
      onClear?.();
    }, [onChangeText, onClear]);

    return (
      <Box style={containerStyle}>
        {/* Search icon */}
        <Icon
          name="magnifyingglass"
          size={sizeConfig.iconSize}
          rawColor={iconColor}
        />

        {/* Text input */}
        <RNTextInput
          ref={ref}
          style={inputStyle}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.inputPlaceholder}
          onFocus={handleFocus as any}
          onBlur={handleBlur as any}
          onSubmitEditing={handleSubmit}
          autoFocus={autoFocus}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
          testID={testID}
          {...rest}
        />

        {/* Clear button */}
        {showClearButton && (
          <IconButton
            icon="xmark.circle.fill"
            variant="transparent"
            size={sizeConfig.clearButtonSize}
            onPress={handleClear}
            accessibilityLabel="Clear search"
          />
        )}
      </Box>
    );
  })
);

SearchInput.displayName = "SearchInput";
