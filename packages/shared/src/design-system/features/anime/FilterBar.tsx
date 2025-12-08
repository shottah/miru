/**
 * Miru Design System - FilterBar Component
 *
 * Horizontal scrolling bar of filter chips for anime filtering.
 */

import React, { memo, useCallback, useMemo } from "react";
import { ScrollView, type ViewStyle } from "react-native";
import { Box } from "../../primitives/Box";
import { Chip } from "../../components/Chip";
import type { IconName } from "../../components/Icon";

// ============================================================================
// Types
// ============================================================================

/**
 * Filter item definition
 */
export interface FilterItem {
  /** Unique identifier */
  id: string;
  /** Display label */
  label: string;
  /** Optional icon */
  icon?: IconName;
  /** Filter category (for grouping) */
  category?: string;
}

/**
 * FilterBar component props
 */
export interface FilterBarProps {
  /** Available filters */
  filters: FilterItem[];
  /** Currently selected filter IDs */
  selectedFilters: string[];
  /** Selection change handler */
  onFilterChange: (selectedIds: string[]) => void;
  /** Whether multiple filters can be selected */
  multiSelect?: boolean;
  /** Whether to show all filters or enable scroll */
  scrollEnabled?: boolean;
  /** Size of the chips */
  chipSize?: "sm" | "md" | "lg";
  /** Test ID for testing */
  testID?: string;
}

// ============================================================================
// Component
// ============================================================================

/**
 * FilterBar - Horizontal filter chips bar
 *
 * @example
 * ```tsx
 * // Basic filter bar
 * <FilterBar
 *   filters={[
 *     { id: 'action', label: 'Action' },
 *     { id: 'comedy', label: 'Comedy' },
 *     { id: 'drama', label: 'Drama' },
 *     { id: 'fantasy', label: 'Fantasy' },
 *   ]}
 *   selectedFilters={selectedGenres}
 *   onFilterChange={setSelectedGenres}
 * />
 *
 * // Single select mode
 * <FilterBar
 *   filters={sortOptions}
 *   selectedFilters={[selectedSort]}
 *   onFilterChange={(ids) => setSelectedSort(ids[0])}
 *   multiSelect={false}
 * />
 *
 * // With icons
 * <FilterBar
 *   filters={[
 *     { id: 'liked', label: 'Liked', icon: 'heart.fill' },
 *     { id: 'watched', label: 'Watched', icon: 'eye.fill' },
 *     { id: 'watchlist', label: 'Watchlist', icon: 'bookmark.fill' },
 *   ]}
 *   selectedFilters={selectedFilters}
 *   onFilterChange={setSelectedFilters}
 * />
 *
 * // Small chips
 * <FilterBar
 *   filters={filters}
 *   selectedFilters={selected}
 *   onFilterChange={setSelected}
 *   chipSize="sm"
 * />
 * ```
 */
export const FilterBar = memo(function FilterBar({
  filters,
  selectedFilters,
  onFilterChange,
  multiSelect = true,
  scrollEnabled = true,
  chipSize = "md",
  testID,
}: FilterBarProps) {
  // Handle filter toggle
  const handleFilterPress = useCallback(
    (filterId: string) => {
      const isSelected = selectedFilters.includes(filterId);

      if (multiSelect) {
        if (isSelected) {
          // Remove from selection
          onFilterChange(selectedFilters.filter((id) => id !== filterId));
        } else {
          // Add to selection
          onFilterChange([...selectedFilters, filterId]);
        }
      } else {
        // Single select mode
        if (isSelected) {
          // Deselect
          onFilterChange([]);
        } else {
          // Select only this one
          onFilterChange([filterId]);
        }
      }
    },
    [selectedFilters, onFilterChange, multiSelect]
  );

  // Container style
  const containerStyle = useMemo<ViewStyle>(() => ({
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  }), []);

  // Scroll view content container style
  const contentContainerStyle = useMemo<ViewStyle>(() => ({
    paddingHorizontal: 16,
    gap: 8,
    flexDirection: "row",
    alignItems: "center",
  }), []);

  // Render chips
  const renderChips = () =>
    filters.map((filter) => {
      const isSelected = selectedFilters.includes(filter.id);

      return (
        <Chip
          key={filter.id}
          label={filter.label}
          icon={filter.icon}
          selected={isSelected}
          size={chipSize}
          onPress={() => handleFilterPress(filter.id)}
          testID={testID ? `${testID}-chip-${filter.id}` : undefined}
        />
      );
    });

  // Scrollable mode
  if (scrollEnabled) {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={contentContainerStyle}
        testID={testID}
      >
        {renderChips()}
      </ScrollView>
    );
  }

  // Non-scrollable (wrap) mode
  return (
    <Box
      flexDirection="row"
      flexWrap="wrap"
      gap="sm"
      testID={testID}
    >
      {renderChips()}
    </Box>
  );
});

FilterBar.displayName = "FilterBar";

// ============================================================================
// Convenience Components
// ============================================================================

/**
 * GenreFilterBar - Pre-configured for genre filtering
 */
export const GenreFilterBar = memo(function GenreFilterBar({
  genres,
  selectedGenres,
  onGenreChange,
  testID,
}: {
  genres: Array<{ id: string; name: string }>;
  selectedGenres: string[];
  onGenreChange: (genres: string[]) => void;
  testID?: string;
}) {
  const filters = useMemo(
    () => genres.map((genre) => ({ id: genre.id, label: genre.name })),
    [genres]
  );

  return (
    <FilterBar
      filters={filters}
      selectedFilters={selectedGenres}
      onFilterChange={onGenreChange}
      multiSelect
      testID={testID}
    />
  );
});
GenreFilterBar.displayName = "GenreFilterBar";

/**
 * StatusFilterBar - Pre-configured for anime status filtering
 */
export const StatusFilterBar = memo(function StatusFilterBar({
  selectedStatus,
  onStatusChange,
  testID,
}: {
  selectedStatus: string[];
  onStatusChange: (status: string[]) => void;
  testID?: string;
}) {
  const filters: FilterItem[] = useMemo(
    () => [
      { id: "RELEASING", label: "Airing" },
      { id: "FINISHED", label: "Finished" },
      { id: "NOT_YET_RELEASED", label: "Upcoming" },
      { id: "CANCELLED", label: "Cancelled" },
    ],
    []
  );

  return (
    <FilterBar
      filters={filters}
      selectedFilters={selectedStatus}
      onFilterChange={onStatusChange}
      multiSelect
      testID={testID}
    />
  );
});
StatusFilterBar.displayName = "StatusFilterBar";
