import { useState, useEffect, useCallback, useRef } from 'react';

import type { AnimeInteractionStatus } from '@miru/shared';

import { useAuth } from '@/hooks/use-auth';
import {
  getAnimeInteractions,
  toggleLike,
  toggleWatched,
  toggleWatchlist,
} from '@/services/interactions';

export interface UseAnimeInteractionsResult {
  interactions: AnimeInteractionStatus | null;
  isLoading: boolean;
  error: string | null;
  toggleLike: () => Promise<void>;
  toggleWatched: () => Promise<void>;
  toggleWatchlist: () => Promise<void>;
}

export function useAnimeInteractions(animeId: number): UseAnimeInteractionsResult {
  const { isAuthenticated } = useAuth();

  const [interactions, setInteractions] = useState<AnimeInteractionStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Track pending operations to prevent duplicate requests
  const pendingOperation = useRef<string | null>(null);

  // Fetch interaction status on mount (if authenticated and valid animeId)
  useEffect(() => {
    // Don't fetch if not authenticated or invalid animeId
    if (!isAuthenticated || !animeId || animeId <= 0) {
      setInteractions(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    let isMounted = true;

    async function fetchInteractions() {
      setIsLoading(true);
      setError(null);

      try {
        const status = await getAnimeInteractions(animeId);
        if (isMounted) {
          setInteractions(status);
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Failed to load interactions');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    fetchInteractions();

    return () => {
      isMounted = false;
    };
  }, [animeId, isAuthenticated]);

  // Generic toggle handler with optimistic updates
  const handleToggle = useCallback(
    async (
      type: 'like' | 'watched' | 'watchlist',
      toggleFn: (id: number) => Promise<{ anime_id: number; type: string; value: boolean }>,
      statusKey: 'is_liked' | 'is_watched' | 'is_watchlisted'
    ) => {
      // Prevent duplicate requests
      if (pendingOperation.current === type) {
        return;
      }

      if (!isAuthenticated) {
        setError('Please sign in to use this feature');
        return;
      }

      if (!animeId || animeId <= 0) {
        return;
      }

      // Store previous state for rollback
      const previousInteractions = interactions;

      // Optimistic update
      setInteractions((prev) => {
        if (!prev) {
          return {
            anime_id: animeId,
            is_liked: statusKey === 'is_liked',
            is_watched: statusKey === 'is_watched',
            is_watchlisted: statusKey === 'is_watchlisted',
          };
        }
        return {
          ...prev,
          [statusKey]: !prev[statusKey],
        };
      });

      setError(null);
      pendingOperation.current = type;

      try {
        const response = await toggleFn(animeId);

        // Update with server response (in case it differs)
        setInteractions((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            [statusKey]: response.value,
          };
        });
      } catch (err) {
        // Rollback on error
        console.error('Toggle interaction error:', err);
        setInteractions(previousInteractions);
        setError(err instanceof Error ? err.message : 'Failed to update');
      } finally {
        pendingOperation.current = null;
      }
    },
    [animeId, isAuthenticated, interactions]
  );

  const handleToggleLike = useCallback(async () => {
    await handleToggle('like', toggleLike, 'is_liked');
  }, [handleToggle]);

  const handleToggleWatched = useCallback(async () => {
    await handleToggle('watched', toggleWatched, 'is_watched');
  }, [handleToggle]);

  const handleToggleWatchlist = useCallback(async () => {
    await handleToggle('watchlist', toggleWatchlist, 'is_watchlisted');
  }, [handleToggle]);

  return {
    interactions,
    isLoading,
    error,
    toggleLike: handleToggleLike,
    toggleWatched: handleToggleWatched,
    toggleWatchlist: handleToggleWatchlist,
  };
}
