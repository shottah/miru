import { useCallback, useEffect, useRef, useMemo } from 'react';

import type { LibraryItem, SortPillState, SortPillKey } from '@miru/shared';

import { getUserLibrary } from '@/services/interactions';
import { useLibraryStore } from '@/stores/library-store';
import { useAuth } from '@/hooks/use-auth';

export interface UseLibraryResult {
  items: LibraryItem[];
  sortedItems: LibraryItem[];
  isLoading: boolean;
  error: string | null;
  sortState: SortPillState[];
  cyclePill: (key: SortPillKey) => void;
  clearAllSorts: () => void;
  refresh: () => Promise<void>;
}

/**
 * Get comparator function for a single sort pill
 */
function getComparator(
  pill: SortPillState
): (a: LibraryItem, b: LibraryItem) => number {
  const direction = pill.direction === 'asc' ? 1 : -1;

  switch (pill.key) {
    case 'recent':
      return (a, b) => {
        const aTime = new Date(a.interactions.updated_at).getTime();
        const bTime = new Date(b.interactions.updated_at).getTime();
        return (aTime - bTime) * direction;
      };

    case 'alphabetical':
      return (a, b) => {
        const aTitle = a.anime.title.english || a.anime.title.romaji || '';
        const bTitle = b.anime.title.english || b.anime.title.romaji || '';
        return aTitle.localeCompare(bTitle) * direction;
      };

    case 'rating':
      return (a, b) => {
        const aScore = a.anime.averageScore ?? 0;
        const bScore = b.anime.averageScore ?? 0;
        return (aScore - bScore) * direction;
      };

    default:
      return () => 0;
  }
}

/**
 * Sort library items based on multiple sort pills with priority
 */
function sortItems(items: LibraryItem[], sortState: SortPillState[]): LibraryItem[] {
  // Get active pills sorted by priority
  const activePills = sortState
    .filter((p) => p.direction !== 'off' && p.priority !== undefined)
    .sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0));

  // If no active sorts, return items in original order
  if (activePills.length === 0) {
    return items;
  }

  // Build chained comparators
  const comparators = activePills.map(getComparator);

  return [...items].sort((a, b) => {
    for (const comparator of comparators) {
      const result = comparator(a, b);
      if (result !== 0) return result;
    }
    return 0;
  });
}

export function useLibrary(): UseLibraryResult {
  const { isAuthenticated } = useAuth();
  const hasInitializedRef = useRef(false);

  // Get state and actions from the store
  const items = useLibraryStore((state) => state.items);
  const isLoading = useLibraryStore((state) => state.isLoading);
  const error = useLibraryStore((state) => state.error);
  const sortState = useLibraryStore((state) => state.sortState);

  const setItems = useLibraryStore((state) => state.setItems);
  const setLoading = useLibraryStore((state) => state.setLoading);
  const setError = useLibraryStore((state) => state.setError);
  const cyclePill = useLibraryStore((state) => state.cyclePill);
  const clearAllSorts = useLibraryStore((state) => state.clearAllSorts);
  const setLastFetchedAt = useLibraryStore((state) => state.setLastFetchedAt);

  // Memoize sorted items
  const sortedItems = useMemo(() => sortItems(items, sortState), [items, sortState]);

  // Fetch library data
  const fetchLibrary = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await getUserLibrary();
      setItems(response.items);
      setLastFetchedAt(Date.now());
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load library';
      setError(message);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, setItems, setLoading, setError, setLastFetchedAt]);

  // Initial fetch on mount (only once when authenticated)
  useEffect(() => {
    if (hasInitializedRef.current || !isAuthenticated) return;
    hasInitializedRef.current = true;

    fetchLibrary();
  }, [isAuthenticated, fetchLibrary]);

  // Refresh function
  const refresh = useCallback(async () => {
    await fetchLibrary();
  }, [fetchLibrary]);

  return {
    items,
    sortedItems,
    isLoading,
    error,
    sortState,
    cyclePill,
    clearAllSorts,
    refresh,
  };
}
