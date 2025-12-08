/**
 * Miru Design System - SortPill Component
 *
 * Sort toggle pill that cycles through off -> asc -> desc -> off.
 * Uses the Pill component with direction arrows.
 */

import React, { memo, useCallback, useMemo } from "react";
import { Pill, type PillDirection, type PillSize } from "../../components/Pill";
import type { SemanticColorKey } from "../../tokens/colors";

// ============================================================================
// Types
// ============================================================================

/**
 * Sort direction state
 */
export type SortDirection = "asc" | "desc" | "off";

/**
 * SortPill component props
 */
export interface SortPillProps {
  /** Display label */
  label: string;
  /** Current sort direction */
  direction: SortDirection;
  /** Press handler - typically cycles direction */
  onPress: () => void;
  /** Color when active */
  color?: SemanticColorKey;
  /** Size of the pill */
  size?: PillSize;
  /** Test ID for testing */
  testID?: string;
}

// ============================================================================
// Component
// ============================================================================

/**
 * SortPill - Sort toggle that cycles through directions
 *
 * @example
 * ```tsx
 * // Basic usage
 * const [direction, setDirection] = useState<SortDirection>('off');
 *
 * <SortPill
 *   label="Rating"
 *   direction={direction}
 *   onPress={() => cycleDirection()}
 * />
 *
 * // With color
 * <SortPill
 *   label="Score"
 *   direction="desc"
 *   onPress={handlePress}
 *   color="warning"
 * />
 *
 * // Controlled with cycle helper
 * const [sort, setSort] = useState<SortDirection>('off');
 *
 * const cycleSort = () => {
 *   setSort(prev => {
 *     if (prev === 'off') return 'asc';
 *     if (prev === 'asc') return 'desc';
 *     return 'off';
 *   });
 * };
 *
 * <SortPill
 *   label="Title"
 *   direction={sort}
 *   onPress={cycleSort}
 * />
 * ```
 */
export const SortPill = memo(function SortPill({
  label,
  direction,
  onPress,
  color,
  size = "md",
  testID,
}: SortPillProps) {
  // Convert SortDirection to PillDirection
  const pillDirection: PillDirection = direction;

  return (
    <Pill
      label={label}
      direction={pillDirection}
      onPress={onPress}
      color={color}
      size={size}
      testID={testID}
    />
  );
});

SortPill.displayName = "SortPill";

// ============================================================================
// Helper Hook
// ============================================================================

/**
 * Hook to manage sort direction cycling
 */
export function useSortDirection(initialDirection: SortDirection = "off") {
  const [direction, setDirection] = React.useState(initialDirection);

  const cycle = useCallback(() => {
    setDirection((prev) => {
      if (prev === "off") return "asc";
      if (prev === "asc") return "desc";
      return "off";
    });
  }, []);

  const reset = useCallback(() => {
    setDirection("off");
  }, []);

  const setAsc = useCallback(() => {
    setDirection("asc");
  }, []);

  const setDesc = useCallback(() => {
    setDirection("desc");
  }, []);

  return {
    direction,
    cycle,
    reset,
    setAsc,
    setDesc,
    setDirection,
    isActive: direction !== "off",
    isAsc: direction === "asc",
    isDesc: direction === "desc",
  };
}

/**
 * Get the next direction in the cycle
 */
export function getNextSortDirection(current: SortDirection): SortDirection {
  if (current === "off") return "asc";
  if (current === "asc") return "desc";
  return "off";
}
