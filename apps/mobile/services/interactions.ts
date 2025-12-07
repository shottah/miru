import type {
  AnimeInteractionStatus,
  ToggleInteractionResponse,
  LibraryResponse,
} from '@miru/shared';

import api from './api';

/**
 * Get the current user's interaction status for an anime
 * Requires authentication
 */
export async function getAnimeInteractions(
  animeId: number
): Promise<AnimeInteractionStatus> {
  return api.get<AnimeInteractionStatus>(`/api/anime/${animeId}/interactions`);
}

/**
 * Toggle like status for an anime
 * Requires authentication
 */
export async function toggleLike(
  animeId: number
): Promise<ToggleInteractionResponse> {
  return api.post<ToggleInteractionResponse>(`/api/anime/${animeId}/like`);
}

/**
 * Toggle watched status for an anime
 * Requires authentication
 */
export async function toggleWatched(
  animeId: number
): Promise<ToggleInteractionResponse> {
  return api.post<ToggleInteractionResponse>(`/api/anime/${animeId}/watched`);
}

/**
 * Toggle watchlist status for an anime
 * Requires authentication
 */
export async function toggleWatchlist(
  animeId: number
): Promise<ToggleInteractionResponse> {
  return api.post<ToggleInteractionResponse>(`/api/anime/${animeId}/watchlist`);
}

/**
 * Get list of anime IDs the user has liked
 * Requires authentication
 */
export async function getUserLikedAnime(
  limit = 20,
  offset = 0
): Promise<{ anime_ids: number[]; limit: number; offset: number }> {
  return api.get(`/api/user/liked?limit=${limit}&offset=${offset}`);
}

/**
 * Get list of anime IDs the user has watched
 * Requires authentication
 */
export async function getUserWatchedAnime(
  limit = 20,
  offset = 0
): Promise<{ anime_ids: number[]; limit: number; offset: number }> {
  return api.get(`/api/user/watched?limit=${limit}&offset=${offset}`);
}

/**
 * Get list of anime IDs in the user's watchlist
 * Requires authentication
 */
export async function getUserWatchlist(
  limit = 20,
  offset = 0
): Promise<{ anime_ids: number[]; limit: number; offset: number }> {
  return api.get(`/api/user/watchlist?limit=${limit}&offset=${offset}`);
}

/**
 * Get the user's library (all anime with any interaction)
 * Returns full anime details with interaction flags
 * Requires authentication
 */
export async function getUserLibrary(): Promise<LibraryResponse> {
  return api.get<LibraryResponse>('/api/user/library');
}
