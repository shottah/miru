import { useState, useCallback, useEffect, useRef, useMemo } from 'react';

import type { CollectionTemplate, UserCollection, CollectionItem, AnimeMedia } from '@miru/shared';

import { collectionsService } from '@/services/collections';
import { useAuth } from '@/hooks/use-auth';
import { useLibrary } from '@/hooks/use-library';

export interface UseCollectionOptions {
  templateKey: string;
  userId?: string; // If provided, fetch this user's collection (read-only)
}

export interface UseCollectionResult {
  // Data
  template: CollectionTemplate | null;
  collection: UserCollection | null;
  items: CollectionItem[];

  // For viewing other users
  isOwnCollection: boolean;

  // Slots-based state (array of N slots, null = empty)
  slots: (number | null)[];
  filledSlotCount: number;

  // Computed
  hasCollection: boolean; // Whether collection exists
  canSave: boolean; // filledSlotCount >= 1
  isRanked: boolean; // template.ordering === 'ranked'

  // Helper to get anime data for a slot
  getSlotAnime: (slotIndex: number) => AnimeMedia | null;

  // Actions (only work for own collection)
  setSlot: (slotIndex: number, animeId: number | null) => void;
  swapSlots: (fromIndex: number, toIndex: number) => void;
  clearAllSlots: () => void;
  save: () => Promise<boolean>; // Returns true on success
  deleteCollection: () => Promise<boolean>;

  // Legacy compatibility - get selected IDs in order (filters out nulls)
  selectedAnimeIds: number[];

  // Loading states
  isLoading: boolean;
  isSaving: boolean;
  isDeleting: boolean;
  error: string | null;

  // Refresh
  refresh: () => Promise<void>;
}

/**
 * Main hook for collection state management
 * Uses a slots-based approach for editing collections
 */
export function useCollection(options: UseCollectionOptions): UseCollectionResult {
  const { templateKey, userId } = options;
  const { isAuthenticated } = useAuth();
  const hasInitializedRef = useRef(false);

  // Get library data for anime lookup
  const { items: libraryItems } = useLibrary();

  // Determine if this is the current user's collection
  const isOwnCollection = !userId;

  // Data state
  const [template, setTemplate] = useState<CollectionTemplate | null>(null);
  const [collection, setCollection] = useState<UserCollection | null>(null);
  const [items, setItems] = useState<CollectionItem[]>([]);

  // Slots-based state: array of N slots where index = position (0-based), value = animeId or null
  const [slots, setSlots] = useState<(number | null)[]>([]);

  // Loading states
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Computed values
  const hasCollection = collection !== null;
  const isRanked = template?.ordering === 'ranked';
  const filledSlotCount = useMemo(() => slots.filter((id) => id !== null).length, [slots]);
  const canSave = filledSlotCount >= 1;

  // Get selected anime IDs in order (filters out nulls) - for API compatibility
  const selectedAnimeIds = useMemo(
    () => slots.filter((id): id is number => id !== null),
    [slots]
  );

  // Build anime lookup map from library
  const animeMap = useMemo(
    () => new Map(libraryItems.map((item) => [item.anime.id, item.anime])),
    [libraryItems]
  );

  // Helper to get anime data for a slot
  const getSlotAnime = useCallback(
    (slotIndex: number): AnimeMedia | null => {
      const animeId = slots[slotIndex];
      if (animeId === null || animeId === undefined) return null;
      return animeMap.get(animeId) ?? null;
    },
    [slots, animeMap]
  );

  // Initialize slots array when template is loaded
  useEffect(() => {
    if (template && slots.length !== template.max_size) {
      setSlots(new Array(template.max_size).fill(null));
    }
  }, [template, slots.length]);

  // Fetch template
  const fetchTemplate = useCallback(async () => {
    try {
      const templateData = await collectionsService.getTemplate(templateKey);
      setTemplate(templateData);
      return templateData;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load collection template';
      setError(message);
      return null;
    }
  }, [templateKey]);

  // Fetch collection (own or other user's)
  const fetchCollection = useCallback(async (loadedTemplate?: CollectionTemplate | null) => {
    try {
      const response = isOwnCollection
        ? await collectionsService.getMyCollection(templateKey)
        : await collectionsService.getUserCollection(userId!, templateKey);

      setCollection(response.collection);
      setItems(response.items);

      // Initialize slots from existing items (for editing)
      if (isOwnCollection && response.items.length > 0) {
        const maxSize = loadedTemplate?.max_size ?? template?.max_size ?? 5;
        const newSlots: (number | null)[] = new Array(maxSize).fill(null);

        // Sort by rank if ranked, otherwise use the order returned
        const sortedItems = isRanked
          ? [...response.items].sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0))
          : response.items;

        // Place items in their slots based on rank (1-indexed) or order
        sortedItems.forEach((item, index) => {
          const slotIndex = (item.rank ?? index + 1) - 1; // Convert 1-indexed rank to 0-indexed slot
          if (slotIndex >= 0 && slotIndex < maxSize) {
            newSlots[slotIndex] = item.anime_id;
          }
        });

        setSlots(newSlots);
      }

      return response;
    } catch (err: unknown) {
      // 404 means collection doesn't exist yet, which is fine
      if (err && typeof err === 'object' && 'status' in err && err.status === 404) {
        setCollection(null);
        setItems([]);
        // Keep slots initialized but empty
        return null;
      }

      const message =
        err instanceof Error ? err.message : 'Failed to load collection';
      setError(message);
      return null;
    }
  }, [templateKey, userId, isOwnCollection, isRanked, template]);

  // Initial fetch on mount
  useEffect(() => {
    if (hasInitializedRef.current) return;
    hasInitializedRef.current = true;

    const initialize = async () => {
      // For own collection, require authentication
      if (isOwnCollection && !isAuthenticated) {
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        // Fetch template first so we know the max_size for slots
        const loadedTemplate = await fetchTemplate();
        await fetchCollection(loadedTemplate);
      } finally {
        setIsLoading(false);
      }
    };

    initialize();
  }, [isOwnCollection, isAuthenticated, fetchTemplate, fetchCollection]);

  // Set a specific slot to an anime ID (or null to clear)
  const setSlot = useCallback(
    (slotIndex: number, animeId: number | null) => {
      if (!isOwnCollection) return;

      setSlots((prev) => {
        if (slotIndex < 0 || slotIndex >= prev.length) return prev;

        // If setting to an anime that's already in another slot, clear that slot first
        const newSlots = [...prev];
        if (animeId !== null) {
          const existingIndex = newSlots.indexOf(animeId);
          if (existingIndex !== -1 && existingIndex !== slotIndex) {
            newSlots[existingIndex] = null;
          }
        }

        newSlots[slotIndex] = animeId;
        return newSlots;
      });
    },
    [isOwnCollection]
  );

  // Swap two slots
  const swapSlots = useCallback(
    (fromIndex: number, toIndex: number) => {
      if (!isOwnCollection) return;

      setSlots((prev) => {
        if (fromIndex < 0 || fromIndex >= prev.length) return prev;
        if (toIndex < 0 || toIndex >= prev.length) return prev;
        if (fromIndex === toIndex) return prev;

        const newSlots = [...prev];
        const temp = newSlots[fromIndex];
        newSlots[fromIndex] = newSlots[toIndex];
        newSlots[toIndex] = temp;
        return newSlots;
      });
    },
    [isOwnCollection]
  );

  // Clear all slots
  const clearAllSlots = useCallback(() => {
    if (!isOwnCollection || !template) return;
    setSlots(new Array(template.max_size).fill(null));
  }, [isOwnCollection, template]);

  // Save collection
  const save = useCallback(async (): Promise<boolean> => {
    if (!isOwnCollection || !canSave) return false;

    setIsSaving(true);
    setError(null);

    try {
      const response = await collectionsService.setCollectionItems(
        templateKey,
        selectedAnimeIds
      );
      setCollection(response.collection);
      setItems(response.items);
      return true;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to save collection';
      setError(message);
      return false;
    } finally {
      setIsSaving(false);
    }
  }, [isOwnCollection, canSave, templateKey, selectedAnimeIds]);

  // Delete collection
  const deleteCollection = useCallback(async (): Promise<boolean> => {
    if (!isOwnCollection || !hasCollection) return false;

    setIsDeleting(true);
    setError(null);

    try {
      await collectionsService.deleteCollection(templateKey);
      setCollection(null);
      setItems([]);
      // Clear all slots
      if (template) {
        setSlots(new Array(template.max_size).fill(null));
      }
      return true;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to delete collection';
      setError(message);
      return false;
    } finally {
      setIsDeleting(false);
    }
  }, [isOwnCollection, hasCollection, templateKey, template]);

  // Refresh function
  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      await Promise.all([fetchTemplate(), fetchCollection()]);
    } finally {
      setIsLoading(false);
    }
  }, [fetchTemplate, fetchCollection]);

  return {
    // Data
    template,
    collection,
    items,

    // Viewing
    isOwnCollection,

    // Slots-based state
    slots,
    filledSlotCount,

    // Helper
    getSlotAnime,

    // Computed
    hasCollection,
    canSave,
    isRanked,

    // Actions
    setSlot,
    swapSlots,
    clearAllSlots,
    save,
    deleteCollection,

    // Legacy compatibility
    selectedAnimeIds,

    // Loading states
    isLoading,
    isSaving,
    isDeleting,
    error,

    // Refresh
    refresh,
  };
}
