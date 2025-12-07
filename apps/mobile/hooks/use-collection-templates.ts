import { useState, useCallback, useEffect, useRef } from 'react';

import type { CollectionTemplate } from '@miru/shared';

import { collectionsService } from '@/services/collections';

export interface UseCollectionTemplatesResult {
  templates: CollectionTemplate[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

/**
 * Hook to fetch and manage collection templates
 * Templates are system-defined collection types (e.g., "Top 10 Anime", "Favorites")
 */
export function useCollectionTemplates(): UseCollectionTemplatesResult {
  const [templates, setTemplates] = useState<CollectionTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasInitializedRef = useRef(false);

  const fetchTemplates = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await collectionsService.listTemplates();
      // Filter to only active templates
      const activeTemplates = response.templates.filter((t) => t.is_active);
      setTemplates(activeTemplates);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load collection templates';
      setError(message);
      setTemplates([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial fetch on mount
  useEffect(() => {
    if (hasInitializedRef.current) return;
    hasInitializedRef.current = true;

    fetchTemplates();
  }, [fetchTemplates]);

  const refresh = useCallback(async () => {
    await fetchTemplates();
  }, [fetchTemplates]);

  return {
    templates,
    isLoading,
    error,
    refresh,
  };
}
