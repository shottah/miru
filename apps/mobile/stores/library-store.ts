import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

import { zustandStorage } from '@/lib/storage';
import type { LibraryItem, SortPillState, SortPillKey, SortDirection } from '@miru/shared';

// Default sort state - all pills off
const DEFAULT_SORT_STATE: SortPillState[] = [
  { key: 'recent', direction: 'off' },
  { key: 'alphabetical', direction: 'off' },
  { key: 'rating', direction: 'off' },
];

interface LibraryState {
  // Persisted state
  sortState: SortPillState[];

  // Non-persisted (transient) state
  items: LibraryItem[];
  isLoading: boolean;
  error: string | null;
  lastFetchedAt: number | null;

  // Actions
  cyclePill: (key: SortPillKey) => void;
  clearAllSorts: () => void;
  setItems: (items: LibraryItem[]) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  setLastFetchedAt: (timestamp: number | null) => void;
  reset: () => void;
}

/**
 * Cycle through sort directions: off -> asc -> desc -> off
 */
function cycleDirection(current: SortDirection): SortDirection {
  switch (current) {
    case 'off':
      return 'asc';
    case 'asc':
      return 'desc';
    case 'desc':
      return 'off';
    default:
      return 'off';
  }
}

/**
 * Reassign priorities to fill gaps after a pill is turned off
 */
function reassignPriorities(state: SortPillState[]): SortPillState[] {
  // Get active pills sorted by current priority
  const activePills = state
    .filter((p) => p.direction !== 'off' && p.priority !== undefined)
    .sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0));

  // Reassign sequential priorities
  const priorityMap = new Map<SortPillKey, number>();
  activePills.forEach((pill, index) => {
    priorityMap.set(pill.key, index + 1);
  });

  // Update state with new priorities
  return state.map((pill) => ({
    ...pill,
    priority: priorityMap.get(pill.key),
  }));
}

const initialState = {
  sortState: DEFAULT_SORT_STATE,
  items: [] as LibraryItem[],
  isLoading: false,
  error: null as string | null,
  lastFetchedAt: null as number | null,
};

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set, get) => ({
      ...initialState,

      // Actions
      cyclePill: (key: SortPillKey) => {
        const { sortState } = get();
        const currentPill = sortState.find((p) => p.key === key);
        if (!currentPill) return;

        const newDirection = cycleDirection(currentPill.direction);
        const wasOff = currentPill.direction === 'off';
        const isNowOff = newDirection === 'off';

        // Calculate next priority for newly activated pill
        const maxPriority = Math.max(
          0,
          ...sortState.filter((p) => p.priority !== undefined).map((p) => p.priority!)
        );

        let newState = sortState.map((pill) => {
          if (pill.key !== key) return pill;

          return {
            ...pill,
            direction: newDirection,
            priority: isNowOff ? undefined : wasOff ? maxPriority + 1 : pill.priority,
          };
        });

        // Reassign priorities if we turned off a pill
        if (isNowOff) {
          newState = reassignPriorities(newState);
        }

        set({ sortState: newState });
      },

      clearAllSorts: () => {
        set({ sortState: DEFAULT_SORT_STATE });
      },

      setItems: (items) => set({ items }),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
      setLastFetchedAt: (lastFetchedAt) => set({ lastFetchedAt }),
      reset: () =>
        set({
          items: [],
          error: null,
          lastFetchedAt: null,
        }),
    }),
    {
      name: 'library',
      storage: createJSONStorage(() => zustandStorage),
      // Only persist sort state, not items or transient state
      partialize: (state) => ({
        sortState: state.sortState,
      }),
    }
  )
);
