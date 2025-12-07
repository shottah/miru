import { useEffect, useCallback, useRef, useState } from 'react';

import type { UserSearchResult } from '@/types/users';
import { searchUsers } from '@/services/users';
import { sendFriendRequest as sendFriendRequestApi } from '@/services/friends';

const DEBOUNCE_MS = 300;
const DEFAULT_PER_PAGE = 20;

export interface UseUserSearchResult {
  results: UserSearchResult[];
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  query: string;
  hasMore: boolean;
  search: (query: string) => void;
  loadMore: () => void;
  refresh: () => void;
  clear: () => void;
  sendFriendRequest: (userId: string) => Promise<boolean>;
}

export function useUserSearch(): UseUserSearchResult {
  // State
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [results, setResults] = useState<UserSearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [currentOffset, setCurrentOffset] = useState(0);
  const [total, setTotal] = useState(0);

  // Refs for tracking requests
  const abortControllerRef = useRef<AbortController | null>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
  }, [query]);

  // Perform search when debounced query changes
  useEffect(() => {
    const performSearch = async () => {
      // Cancel any pending request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // Don't search if no query
      if (!debouncedQuery.trim()) {
        setResults([]);
        setHasMore(false);
        setError(null);
        setTotal(0);
        setCurrentOffset(0);
        return;
      }

      abortControllerRef.current = new AbortController();

      setIsLoading(true);
      setError(null);
      setCurrentOffset(0);

      try {
        const response = await searchUsers(debouncedQuery, DEFAULT_PER_PAGE, 0);
        setResults(response.users);
        setTotal(response.total);
        setHasMore(response.users.length < response.total);
        setCurrentOffset(response.users.length);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
        setError(err instanceof Error ? err.message : 'Search failed');
        setResults([]);
        setHasMore(false);
      } finally {
        setIsLoading(false);
      }
    };

    performSearch();

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [debouncedQuery]);

  // Load more results
  const loadMore = useCallback(async () => {
    if (isLoadingMore || !hasMore || !debouncedQuery.trim()) {
      return;
    }

    setIsLoadingMore(true);

    try {
      const response = await searchUsers(debouncedQuery, DEFAULT_PER_PAGE, currentOffset);
      setResults((prev) => [...prev, ...response.users]);
      setCurrentOffset((prev) => prev + response.users.length);
      setHasMore(currentOffset + response.users.length < response.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load more');
    } finally {
      setIsLoadingMore(false);
    }
  }, [isLoadingMore, hasMore, debouncedQuery, currentOffset]);

  // Search function (updates query, debounce handles the rest)
  const search = useCallback((newQuery: string) => {
    setQuery(newQuery);
  }, []);

  // Refresh current search
  const refresh = useCallback(() => {
    // Trigger a re-search by resetting the debounced query
    setDebouncedQuery('');
    setTimeout(() => {
      setDebouncedQuery(query);
    }, 0);
  }, [query]);

  // Clear search
  const clear = useCallback(() => {
    setQuery('');
    setDebouncedQuery('');
    setResults([]);
    setHasMore(false);
    setError(null);
    setTotal(0);
    setCurrentOffset(0);
  }, []);

  // Send friend request and update the results
  const sendFriendRequest = useCallback(async (userId: string): Promise<boolean> => {
    try {
      await sendFriendRequestApi(userId);
      // Update the user in results to reflect pending status
      setResults((prev) =>
        prev.map((result) =>
          result.user.id === userId
            ? { ...result, friendship_status: 'pending_sent' as const }
            : result
        )
      );
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send friend request');
      return false;
    }
  }, []);

  return {
    results,
    isLoading,
    isLoadingMore,
    error,
    query,
    hasMore,
    search,
    loadMore,
    refresh,
    clear,
    sendFriendRequest,
  };
}
