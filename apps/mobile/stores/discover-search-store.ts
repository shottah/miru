import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

import { zustandStorage } from '@/lib/storage';
import type {
  AnimeMedia,
  AnimeFilterOptions,
  MediaSeason,
  MediaStatus,
} from '@miru/shared';

export interface AnimeFilters {
  genre?: string;
  year?: number;
  season?: MediaSeason;
  status?: MediaStatus;
}

interface DiscoverSearchState {
  // Persisted state
  query: string;
  filters: AnimeFilters;

  // Non-persisted (transient) state
  debouncedQuery: string;
  results: AnimeMedia[];
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  hasMore: boolean;
  currentPage: number;
  filterOptions: AnimeFilterOptions | null;

  // Actions
  setQuery: (query: string) => void;
  setDebouncedQuery: (query: string) => void;
  setFilters: (filters: AnimeFilters) => void;
  setResults: (results: AnimeMedia[]) => void;
  appendResults: (results: AnimeMedia[]) => void;
  setLoading: (isLoading: boolean) => void;
  setLoadingMore: (isLoadingMore: boolean) => void;
  setError: (error: string | null) => void;
  setHasMore: (hasMore: boolean) => void;
  setCurrentPage: (page: number) => void;
  setFilterOptions: (options: AnimeFilterOptions | null) => void;
  reset: () => void;
}

const initialState = {
  query: '',
  debouncedQuery: '',
  filters: {} as AnimeFilters,
  results: [] as AnimeMedia[],
  isLoading: false,
  isLoadingMore: false,
  error: null as string | null,
  hasMore: false,
  currentPage: 1,
  filterOptions: null as AnimeFilterOptions | null,
};

export const useDiscoverSearchStore = create<DiscoverSearchState>()(
  persist(
    (set) => ({
      ...initialState,

      // Actions
      setQuery: (query) => set({ query }),
      setDebouncedQuery: (debouncedQuery) => set({ debouncedQuery }),
      setFilters: (filters) => set({ filters }),
      setResults: (results) => set({ results }),
      appendResults: (results) =>
        set((state) => ({
          results: [...state.results, ...results],
        })),
      setLoading: (isLoading) => set({ isLoading }),
      setLoadingMore: (isLoadingMore) => set({ isLoadingMore }),
      setError: (error) => set({ error }),
      setHasMore: (hasMore) => set({ hasMore }),
      setCurrentPage: (currentPage) => set({ currentPage }),
      setFilterOptions: (filterOptions) => set({ filterOptions }),
      reset: () =>
        set({
          query: '',
          debouncedQuery: '',
          filters: {},
          results: [],
          error: null,
          hasMore: false,
          currentPage: 1,
        }),
    }),
    {
      name: 'discover-search',
      storage: createJSONStorage(() => zustandStorage),
      // Only persist query and filters, not results or transient state
      partialize: (state) => ({
        query: state.query,
        filters: state.filters,
      }),
    }
  )
);
