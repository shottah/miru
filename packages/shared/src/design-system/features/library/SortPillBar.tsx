/**
 * Miru Design System - SortPillBar Component
 *
 * Bar of sort pills for managing multiple sort options.
 * Only one sort can be active at a time.
 */

import React, { memo, useCallback, useMemo } from "react";
import { ScrollView, type ViewStyle } from "react-native";
import { Inline } from "../../primitives/Inline";
import { SortPill, type SortDirection } from "./SortPill";
import type { PillSize } from "../../components/Pill";
import type { SemanticColorKey } from "../../tokens/colors";

// ============================================================================
// Types
// ============================================================================

/**
 * Sort pill definition
 */
export interface SortPillItem {
  /** Unique identifier */
  id: string;
  /** Display label */
  label: string;
  /** Color when active (optional) */
  color?: SemanticColorKey;
}

/**
 * Current sort state
 */
export interface SortState {
  /** Active sort pill ID (null if none) */
  id: string | null;
  /** Sort direction */
  direction: SortDirection;
}

/**
 * SortPillBar component props
 */
export interface SortPillBarProps {
  /** Available sort options */
  pills: SortPillItem[];
  /** Current sort state */
  sortState: SortState;
  /** Sort change handler */
  onChange: (state: SortState) => void;
  /** Size of the pills */
  size?: PillSize;
  /** Whether to enable horizontal scrolling */
  scrollEnabled?: boolean;
  /** Test ID for testing */
  testID?: string;
}

// ============================================================================
// Component
// ============================================================================

/**
 * SortPillBar - Bar of sort pills
 *
 * @example
 * ```tsx
 * // Basic usage
 * const [sortState, setSortState] = useState<SortState>({
 *   id: null,
 *   direction: 'off',
 * });
 *
 * <SortPillBar
 *   pills={[
 *     { id: 'rating', label: 'Rating', color: 'warning' },
 *     { id: 'title', label: 'Title' },
 *     { id: 'date', label: 'Date Added' },
 *   ]}
 *   sortState={sortState}
 *   onChange={setSortState}
 * />
 *
 * // With custom sorting logic
 * const handleSortChange = (state: SortState) => {
 *   setSortState(state);
 *   if (state.id && state.direction !== 'off') {
 *     fetchSortedData(state.id, state.direction);
 *   }
 * };
 *
 * <SortPillBar
 *   pills={sortOptions}
 *   sortState={sortState}
 *   onChange={handleSortChange}
 * />
 *
 * // Small pills
 * <SortPillBar
 *   pills={pills}
 *   sortState={sortState}
 *   onChange={setSortState}
 *   size="sm"
 * />
 * ```
 */
export const SortPillBar = memo(function SortPillBar({
  pills,
  sortState,
  onChange,
  size = "md",
  scrollEnabled = true,
  testID,
}: SortPillBarProps) {
  // Handle pill press
  const handlePillPress = useCallback(
    (pillId: string) => {
      if (sortState.id === pillId) {
        // Same pill - cycle direction
        if (sortState.direction === "off") {
          onChange({ id: pillId, direction: "asc" });
        } else if (sortState.direction === "asc") {
          onChange({ id: pillId, direction: "desc" });
        } else {
          // desc -> off (deactivate)
          onChange({ id: null, direction: "off" });
        }
      } else {
        // Different pill - activate with asc
        onChange({ id: pillId, direction: "asc" });
      }
    },
    [sortState, onChange]
  );

  // Get direction for a specific pill
  const getPillDirection = useCallback(
    (pillId: string): SortDirection => {
      if (sortState.id === pillId) {
        return sortState.direction;
      }
      return "off";
    },
    [sortState]
  );

  // Scroll view content container style
  const contentContainerStyle = useMemo<ViewStyle>(() => ({
    paddingHorizontal: 16,
    gap: 8,
    flexDirection: "row",
    alignItems: "center",
  }), []);

  // Render pills
  const renderPills = () =>
    pills.map((pill) => (
      <SortPill
        key={pill.id}
        label={pill.label}
        direction={getPillDirection(pill.id)}
        onPress={() => handlePillPress(pill.id)}
        color={pill.color}
        size={size}
        testID={testID ? `${testID}-pill-${pill.id}` : undefined}
      />
    ));

  // Scrollable mode
  if (scrollEnabled) {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={contentContainerStyle}
        testID={testID}
      >
        {renderPills()}
      </ScrollView>
    );
  }

  // Non-scrollable (inline) mode
  return (
    <Inline space="sm" testID={testID}>
      {renderPills()}
    </Inline>
  );
});

SortPillBar.displayName = "SortPillBar";

// ============================================================================
// Helper Hook
// ============================================================================

/**
 * Hook to manage sort pill bar state
 */
export function useSortPillBar(initialState?: SortState) {
  const [sortState, setSortState] = React.useState<SortState>(
    initialState ?? { id: null, direction: "off" }
  );

  const reset = useCallback(() => {
    setSortState({ id: null, direction: "off" });
  }, []);

  const setSort = useCallback((id: string, direction: SortDirection) => {
    setSortState({ id, direction });
  }, []);

  return {
    sortState,
    setSortState,
    reset,
    setSort,
    isActive: sortState.id !== null && sortState.direction !== "off",
    activeId: sortState.id,
    direction: sortState.direction,
  };
}
