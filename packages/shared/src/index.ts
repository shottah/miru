// Shared types and utilities for Miru

// ============================================================================
// Design System (Tokens, Theme, Primitives)
// ============================================================================

export * from "./design-system";

// ============================================================================
// Auth Types
// ============================================================================

/**
 * Supported authentication providers
 */
export type AuthProvider = "google" | "apple";

/**
 * User model returned from authentication
 */
export interface User {
  id: string;
  username?: string;
  email?: string;
  display_name?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

/**
 * Response from the server after successful authentication
 */
export interface AuthResponse {
  token: string;
  user: User;
}

/**
 * Request payload sent to server for token exchange
 */
export interface TokenExchangeRequest {
  id_token: string;
  user?: {
    name?: { firstName?: string; lastName?: string };
    email?: string;
  };
}

// ============================================================================
// Anime Types (AniList API)
// ============================================================================

/**
 * Media status from AniList
 */
export type MediaStatus =
  | "FINISHED"
  | "RELEASING"
  | "NOT_YET_RELEASED"
  | "CANCELLED"
  | "HIATUS";

/**
 * Anime season
 */
export type MediaSeason = "WINTER" | "SPRING" | "SUMMER" | "FALL";

/**
 * Media format types
 */
export type MediaFormat =
  | "TV"
  | "TV_SHORT"
  | "MOVIE"
  | "SPECIAL"
  | "OVA"
  | "ONA"
  | "MUSIC";

/**
 * Localized title variants
 */
export interface MediaTitle {
  romaji?: string;
  english?: string;
  native?: string;
}

/**
 * Cover image variants
 */
export interface MediaCoverImage {
  extraLarge?: string;
  large?: string;
  medium?: string;
  color?: string;
}

/**
 * Anime media object from AniList
 */
export interface AnimeMedia {
  id: number;
  title: MediaTitle;
  description?: string;
  format?: MediaFormat;
  status?: MediaStatus;
  episodes?: number;
  season?: MediaSeason;
  seasonYear?: number;
  averageScore?: number;
  genres?: string[];
  coverImage?: MediaCoverImage;
  bannerImage?: string;
}

/**
 * Search parameters for anime queries
 */
export interface AnimeSearchParams {
  query?: string;
  genre?: string;
  year?: number;
  season?: MediaSeason;
  status?: MediaStatus;
  page?: number;
  perPage?: number;
}

/**
 * Paginated search response
 */
export interface AnimeSearchResponse {
  media: AnimeMedia[];
  pageInfo: {
    total: number;
    currentPage: number;
    lastPage: number;
    hasNextPage: boolean;
  };
}

/**
 * Available filter options
 */
export interface AnimeFilterOptions {
  genres: string[];
  years: number[];
  seasons: MediaSeason[];
  statuses: MediaStatus[];
}

// ============================================================================
// Watchlist Types
// ============================================================================

export interface WatchlistEntry {
  animeId: number;
  userId: string;
  status: WatchStatus;
  episodesWatched: number;
  rating?: number;
  startedAt?: Date;
  completedAt?: Date;
}

export type WatchStatus =
  | "watching"
  | "completed"
  | "on_hold"
  | "dropped"
  | "plan_to_watch";

// ============================================================================
// Anime Interaction Types
// ============================================================================

/**
 * Interaction type for toggle operations
 */
export type InteractionType = "like" | "watched" | "watchlist";

/**
 * User's interaction status for an anime
 */
export interface AnimeInteractionStatus {
  anime_id: number;
  is_liked: boolean;
  is_watched: boolean;
  is_watchlisted: boolean;
}

/**
 * Response from toggling an interaction
 */
export interface ToggleInteractionResponse {
  anime_id: number;
  type: InteractionType;
  value: boolean;
}

// ============================================================================
// Library Types
// ============================================================================

/**
 * Interaction details with timestamps for library display
 */
export interface LibraryInteraction {
  anime_id: number;
  is_liked: boolean;
  is_watched: boolean;
  is_watchlisted: boolean;
  liked_at?: string;
  watched_at?: string;
  watchlisted_at?: string;
  updated_at: string;
}

/**
 * A library item containing anime details and user's interactions
 */
export interface LibraryItem {
  anime: AnimeMedia;
  interactions: LibraryInteraction;
}

/**
 * Response from the library endpoint
 */
export interface LibraryResponse {
  items: LibraryItem[];
  total: number;
}

/**
 * Sort options for the library (deprecated - use SortPillState instead)
 */
export type LibrarySortOption =
  | "recently_added"
  | "alphabetical_asc"
  | "alphabetical_desc"
  | "rating_desc";

// ============================================================================
// Library Sort Pill Types
// ============================================================================

/**
 * Direction for a sort pill
 */
export type SortDirection = "asc" | "desc" | "off";

/**
 * Sort pill key identifier
 */
export type SortPillKey = "recent" | "alphabetical" | "rating";

/**
 * State of a single sort pill
 */
export interface SortPillState {
  key: SortPillKey;
  direction: SortDirection;
  priority?: number; // 1 = primary, 2 = secondary, etc. (only set when active)
}

/**
 * Complete library sort state (array of pill states)
 */
export type LibrarySortState = SortPillState[];

// ============================================================================
// Collection Types
// ============================================================================

/**
 * Collection ordering type
 */
export type CollectionOrdering = "ranked" | "unranked";

/**
 * Collection item type (for future: 'character', 'studio', etc.)
 */
export type CollectionItemType = "anime";

/**
 * Collection template (system-defined collection type)
 */
export interface CollectionTemplate {
  id: string;
  key: string;
  name: string;
  description?: string;
  max_size: number;
  ordering: CollectionOrdering;
  item_type: CollectionItemType;
  is_active: boolean;
  created_at: string;
}

/**
 * A user's collection instance
 */
export interface UserCollection {
  id: string;
  user_id: string;
  template_id?: string;
  key: string;
  name: string;
  max_size: number;
  ordering: CollectionOrdering;
  item_type: CollectionItemType;
  created_at: string;
  updated_at: string;
}

/**
 * An item in a collection
 */
export interface CollectionItem {
  anime_id: number;
  rank?: number;
  anime?: AnimeMedia;
  added_at: string;
}

/**
 * Full collection response with items
 */
export interface CollectionResponse {
  collection: UserCollection;
  items: CollectionItem[];
}

/**
 * List of collections response
 */
export interface CollectionListResponse {
  collections: UserCollection[];
}

/**
 * List of templates response
 */
export interface TemplateListResponse {
  templates: CollectionTemplate[];
}

/**
 * Request to set/update a collection's items
 */
export interface SetCollectionItemsRequest {
  anime_ids: number[];
}

/**
 * Request to create a custom collection
 */
export interface CreateCustomCollectionRequest {
  key: string;
  name: string;
  max_size: number;
  ordering: CollectionOrdering;
}
