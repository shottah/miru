/**
 * Miru Design System - SearchBar Component
 *
 * Anime search input with optional filter button.
 * Thin wrapper around SearchInput themed for anime search.
 */

import React, { memo, forwardRef } from "react";
import { TextInput as RNTextInput } from "react-native";
import { Box } from "../../primitives/Box";
import { HStack } from "../../primitives/Stack";
import { SearchInput, type SearchInputSize } from "../../components/SearchInput";
import { IconButton } from "../../components/IconButton";

// ============================================================================
// Types
// ============================================================================

/**
 * SearchBar component props
 */
export interface SearchBarProps {
  /** Current search value */
  value: string;
  /** Change handler */
  onChangeText: (text: string) => void;
  /** Placeholder text */
  placeholder?: string;
  /** Clear handler */
  onClear?: () => void;
  /** Submit handler */
  onSubmit?: (text: string) => void;
  /** Whether to show filter button */
  showFilterButton?: boolean;
  /** Filter button press handler */
  onFilterPress?: () => void;
  /** Whether filters are active */
  hasActiveFilters?: boolean;
  /** Size of the search bar */
  size?: SearchInputSize;
  /** Whether to auto-focus */
  autoFocus?: boolean;
  /** Test ID for testing */
  testID?: string;
}

// ============================================================================
// Component
// ============================================================================

/**
 * SearchBar - Anime search input with optional filter button
 *
 * @example
 * ```tsx
 * // Basic search bar
 * <SearchBar
 *   value={query}
 *   onChangeText={setQuery}
 *   placeholder="Search anime..."
 * />
 *
 * // With filter button
 * <SearchBar
 *   value={query}
 *   onChangeText={setQuery}
 *   showFilterButton
 *   onFilterPress={openFilters}
 *   hasActiveFilters={hasFilters}
 * />
 *
 * // Auto-focused search
 * <SearchBar
 *   value={query}
 *   onChangeText={setQuery}
 *   autoFocus
 *   onSubmit={handleSearch}
 * />
 *
 * // Large search bar
 * <SearchBar
 *   value={query}
 *   onChangeText={setQuery}
 *   size="lg"
 *   placeholder="What are you looking for?"
 * />
 * ```
 */
export const SearchBar = memo(
  forwardRef<RNTextInput, SearchBarProps>(function SearchBar(
    {
      value,
      onChangeText,
      placeholder = "Search anime...",
      onClear,
      onSubmit,
      showFilterButton = false,
      onFilterPress,
      hasActiveFilters = false,
      size = "md",
      autoFocus = false,
      testID,
    },
    ref
  ) {
    // Determine filter button size based on search bar size
    const filterButtonSize = size === "lg" ? "md" : "sm";

    return (
      <HStack space="sm" alignY="center">
        {/* Search Input */}
        <Box flex={1}>
          <SearchInput
            ref={ref}
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            onClear={onClear}
            onSubmit={onSubmit}
            size={size}
            autoFocus={autoFocus}
            testID={testID}
          />
        </Box>

        {/* Filter Button */}
        {showFilterButton && onFilterPress && (
          <IconButton
            icon="line.3.horizontal.decrease.circle.fill"
            variant={hasActiveFilters ? "primary" : "secondary"}
            size={filterButtonSize}
            onPress={onFilterPress}
            accessibilityLabel={
              hasActiveFilters
                ? "Filters active, tap to modify"
                : "Open filters"
            }
            testID={testID ? `${testID}-filter-button` : undefined}
          />
        )}
      </HStack>
    );
  })
);

SearchBar.displayName = "SearchBar";
