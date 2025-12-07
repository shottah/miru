import type { User } from '@miru/shared';

/**
 * User search result
 */
export interface UserSearchResult {
  user: User;
  is_friend: boolean;
  friendship_status: 'none' | 'pending_sent' | 'pending_received' | 'friends';
}

/**
 * User search response
 */
export interface UserSearchResponse {
  users: UserSearchResult[];
  total: number;
  limit: number;
  offset: number;
}

/**
 * Public user profile
 */
export interface PublicUserProfile {
  id: string;
  username?: string;
  display_name?: string;
  avatar_url?: string;
  created_at: string;
  friends_count: number;
  is_friend: boolean;
  friendship_status: 'none' | 'pending_sent' | 'pending_received' | 'friends';
}

/**
 * Username availability check response
 */
export interface UsernameAvailabilityResponse {
  available: boolean;
  username: string;
}

/**
 * Update username request
 */
export interface UpdateUsernameRequest {
  username: string;
}

/**
 * Update username response
 */
export interface UpdateUsernameResponse {
  user: User;
}
