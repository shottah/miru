import { useEffect, useCallback, useRef } from 'react';

import type { AnimeMedia, AnimeSearchParams, AnimeFilterOptions } from '@miru/shared';

import { searchAnime, getFilterOptions } from '@/services/anime';
import {
  useDiscoverSearchStore,
  type AnimeFilters,
} from '@/stores/discover-search-store';

const DEBOUNCE_MS = 300;
const DEFAULT_PER_PAGE = 20;

export type { AnimeFilters };

export interface UseAnimeSearchResult {
  results: AnimeMedia[];
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  query: string;
  filters: AnimeFilters;
  filterOptions: AnimeFilterOptions | null;
  hasMore: boolean;
  search: (query: string) => void;
  setFilters: (filters: AnimeFilters) => void;
  loadMore: () => void;
  refresh: () => void;
}

export function useAnimeSearch(): UseAnimeSearchResult {
  // Get state and actions from the store
  const query = useDiscoverSearchStore((state) => state.query);
  const debouncedQuery = useDiscoverSearchStore((state) => state.debouncedQuery);
  const filters = useDiscoverSearchStore((state) => state.filters);
  const results = useDiscoverSearchStore((state) => state.results);
  const isLoading = useDiscoverSearchStore((state) => state.isLoading);
  const isLoadingMore = useDiscoverSearchStore((state) => state.isLoadingMore);
  const error = useDiscoverSearchStore((state) => state.error);
  const hasMore = useDiscoverSearchStore((state) => state.hasMore);
  const currentPage = useDiscoverSearchStore((state) => state.currentPage);
  const filterOptions = useDiscoverSearchStore((state) => state.filterOptions);

  const setQuery = useDiscoverSearchStore((state) => state.setQuery);
  const setDebouncedQuery = useDiscoverSearchStore((state) => state.setDebouncedQuery);
  const setFilters = useDiscoverSearchStore((state) => state.setFilters);
  const setResults = useDiscoverSearchStore((state) => state.setResults);
  const appendResults = useDiscoverSearchStore((state) => state.appendResults);
  const setLoading = useDiscoverSearchStore((state) => state.setLoading);
  const setLoadingMore = useDiscoverSearchStore((state) => state.setLoadingMore);
  const setError = useDiscoverSearchStore((state) => state.setError);
  const setHasMore = useDiscoverSearchStore((state) => state.setHasMore);
  const setCurrentPage = useDiscoverSearchStore((state) => state.setCurrentPage);
  const setFilterOptions = useDiscoverSearchStore((state) => state.setFilterOptions);

  // Refs for tracking requests
  const abortControllerRef = useRef<AbortController | null>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasInitializedRef = useRef(false);

  // Fetch filter options on mount (only once)
  useEffect(() => {
    if (hasInitializedRef.current) return;
    hasInitializedRef.current = true;

    let isMounted = true;

    async function fetchFilterOptions() {
      try {
        const options = await getFilterOptions();
        if (isMounted) {
          setFilterOptions(options);
        }
      } catch (err) {
        // Silently fail - filter options are optional
        console.warn('Failed to fetch filter options:', err);
      }
    }

    fetchFilterOptions();

    return () => {
      isMounted = false;
    };
  }, [setFilterOptions]);

  // Debounce the search query
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      setDebouncedQuery(query);
    }, DEBOUNCE_MS);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [query, setDebouncedQuery]);

  // Perform search when debounced query or filters change
  useEffect(() => {
    const performSearch = async () => {
      // Cancel any pending request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // Don't search if no query and no filters
      if (!debouncedQuery && !Object.values(filters).some(Boolean)) {
        setResults([]);
        setHasMore(false);
        setError(null);
        return;
      }

      abortControllerRef.current = new AbortController();

      setLoading(true);
      setError(null);
      setCurrentPage(1);

      try {
        const params: AnimeSearchParams = {
          query: debouncedQuery || undefined,
          ...filters,
          page: 1,
          perPage: DEFAULT_PER_PAGE,
        };

        const response = await searchAnime(params);
        setResults(response.media);
        setHasMore(response.pageInfo.hasNextPage);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
        setError(err instanceof Error ? err.message : 'Search failed');
        setResults([]);
        setHasMore(false);
      } finally {
        setLoading(false);
      }
    };

    performSearch();

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [
    debouncedQuery,
    filters,
    setResults,
    setHasMore,
    setError,
    setLoading,
    setCurrentPage,
  ]);

  // Load more results
  const loadMore = useCallback(async () => {
    if (isLoadingMore || !hasMore) {
      return;
    }

    setLoadingMore(true);

    try {
      const nextPage = currentPage + 1;
      const params: AnimeSearchParams = {
        query: debouncedQuery || undefined,
        ...filters,
        page: nextPage,
        perPage: DEFAULT_PER_PAGE,
      };

      const response = await searchAnime(params);
      appendResults(response.media);
      setCurrentPage(nextPage);
      setHasMore(response.pageInfo.hasNextPage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load more');
    } finally {
      setLoadingMore(false);
    }
  }, [
    isLoadingMore,
    hasMore,
    currentPage,
    debouncedQuery,
    filters,
    appendResults,
    setCurrentPage,
    setHasMore,
    setError,
    setLoadingMore,
  ]);

  // Search function (updates query, debounce handles the rest)
  const search = useCallback(
    (newQuery: string) => {
      setQuery(newQuery);
    },
    [setQuery]
  );

  // Update filters
  const updateFilters = useCallback(
    (newFilters: AnimeFilters) => {
      setFilters(newFilters);
    },
    [setFilters]
  );

  // Refresh current search
  const refresh = useCallback(() => {
    // Trigger a re-search by resetting the debounced query
    setDebouncedQuery('');
    setTimeout(() => {
      setDebouncedQuery(query);
    }, 0);
  }, [query, setDebouncedQuery]);

  return {
    results,
    isLoading,
    isLoadingMore,
    error,
    query,
    filters,
    filterOptions,
    hasMore,
    search,
    setFilters: updateFilters,
    loadMore,
    refresh,
  };
}
