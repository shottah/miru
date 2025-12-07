import type {
  AnimeMedia,
  AnimeSearchParams,
  AnimeSearchResponse,
  AnimeFilterOptions,
} from '@miru/shared';

import { getToken } from './auth';

// Environment variables
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080';

/**
 * Build query string from search params
 */
function buildQueryString(params: AnimeSearchParams): string {
  const searchParams = new URLSearchParams();

  if (params.query) {
    searchParams.append('q', params.query);
  }
  if (params.genre) {
    searchParams.append('genre', params.genre);
  }
  if (params.year) {
    searchParams.append('year', params.year.toString());
  }
  if (params.season) {
    searchParams.append('season', params.season);
  }
  if (params.status) {
    searchParams.append('status', params.status);
  }
  if (params.page) {
    searchParams.append('page', params.page.toString());
  }
  if (params.perPage) {
    searchParams.append('perPage', params.perPage.toString());
  }

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : '';
}

/**
 * Get authorization headers if user is authenticated
 */
async function getAuthHeaders(): Promise<HeadersInit> {
  const token = await getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
}

/**
 * Search for anime with optional filters
 */
export async function searchAnime(
  params: AnimeSearchParams
): Promise<AnimeSearchResponse> {
  const queryString = buildQueryString(params);
  const headers = await getAuthHeaders();

  const response = await fetch(`${API_URL}/api/anime/search${queryString}`, {
    method: 'GET',
    headers,
  });

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error('Rate limited. Please try again later.');
    }
    const error = await response.json().catch(() => ({ message: 'Search failed' }));
    throw new Error(error.message || 'Failed to search anime');
  }

  return response.json();
}

/**
 * Get anime details by ID
 */
export async function getAnimeById(id: number): Promise<AnimeMedia> {
  const headers = await getAuthHeaders();

  const response = await fetch(`${API_URL}/api/anime/${id}`, {
    method: 'GET',
    headers,
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Anime not found');
    }
    if (response.status === 429) {
      throw new Error('Rate limited. Please try again later.');
    }
    const error = await response.json().catch(() => ({ message: 'Failed to fetch anime' }));
    throw new Error(error.message || 'Failed to fetch anime details');
  }

  return response.json();
}

/**
 * Get available filter options (genres, years, seasons, statuses)
 */
export async function getFilterOptions(): Promise<AnimeFilterOptions> {
  const headers = await getAuthHeaders();

  const response = await fetch(`${API_URL}/api/anime/filters`, {
    method: 'GET',
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to fetch filters' }));
    throw new Error(error.message || 'Failed to fetch filter options');
  }

  return response.json();
}
