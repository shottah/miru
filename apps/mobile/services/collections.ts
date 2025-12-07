import type {
  CollectionTemplate,
  CollectionResponse,
  CollectionListResponse,
  TemplateListResponse,
} from '@miru/shared';

import api from './api';

/**
 * Collections API service
 * Handles collection templates and user collections
 */
export const collectionsService = {
  // ============================================================================
  // Templates
  // ============================================================================

  /**
   * List all available collection templates
   */
  listTemplates(): Promise<TemplateListResponse> {
    return api.get<TemplateListResponse>('/api/collections/templates');
  },

  /**
   * Get a specific template by key
   */
  getTemplate(key: string): Promise<CollectionTemplate> {
    return api.get<CollectionTemplate>(`/api/collections/templates/${key}`);
  },

  // ============================================================================
  // Current User Collections
  // ============================================================================

  /**
   * List the current user's collections
   * Requires authentication
   */
  listMyCollections(): Promise<CollectionListResponse> {
    return api.get<CollectionListResponse>('/api/user/collections');
  },

  /**
   * Get a specific collection for the current user with its items
   * Requires authentication
   */
  getMyCollection(key: string): Promise<CollectionResponse> {
    return api.get<CollectionResponse>(`/api/user/collections/${key}`);
  },

  /**
   * Set/update the items in a collection
   * Creates the collection if it doesn't exist
   * Requires authentication
   * @param key - The collection key (template key)
   * @param animeIds - Array of anime IDs (order matters for ranked collections)
   */
  setCollectionItems(key: string, animeIds: number[]): Promise<CollectionResponse> {
    return api.put<CollectionResponse>(`/api/user/collections/${key}`, {
      anime_ids: animeIds,
    });
  },

  /**
   * Delete a user's collection
   * Requires authentication
   */
  deleteCollection(key: string): Promise<void> {
    return api.delete<void>(`/api/user/collections/${key}`);
  },

  // ============================================================================
  // Other User Collections
  // ============================================================================

  /**
   * List another user's collections
   * @param userId - The user's ID
   */
  listUserCollections(userId: string): Promise<CollectionListResponse> {
    return api.get<CollectionListResponse>(`/api/users/${userId}/collections`);
  },

  /**
   * Get a specific collection from another user with its items
   * @param userId - The user's ID
   * @param key - The collection key
   */
  getUserCollection(userId: string, key: string): Promise<CollectionResponse> {
    return api.get<CollectionResponse>(`/api/users/${userId}/collections/${key}`);
  },
};

export default collectionsService;
