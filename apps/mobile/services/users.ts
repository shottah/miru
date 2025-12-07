import { api } from './api';
import type { User } from '@miru/shared';
import type {
  UserSearchResponse,
  PublicUserProfile,
  UsernameAvailabilityResponse,
  UpdateUsernameResponse,
} from '@/types/users';

/**
 * Search for users by username
 */
export async function searchUsers(
  query: string,
  limit: number = 20,
  offset: number = 0
): Promise<UserSearchResponse> {
  const params = new URLSearchParams();
  params.append('q', query);
  params.append('limit', limit.toString());
  params.append('offset', offset.toString());

  return api.get<UserSearchResponse>(`/api/users/search?${params.toString()}`);
}

/**
 * Get a user's public profile
 */
export async function getUserProfile(userId: string): Promise<PublicUserProfile> {
  return api.get<PublicUserProfile>(`/api/users/${userId}/profile`);
}

/**
 * Get the current user
 */
export async function getCurrentUser(): Promise<User> {
  return api.get<User>('/api/user/me');
}

/**
 * Update the current user's username
 */
export async function updateUsername(username: string): Promise<UpdateUsernameResponse> {
  return api.put<UpdateUsernameResponse>('/api/user/username', { username });
}

/**
 * Check if a username is available
 */
export async function checkUsernameAvailability(
  username: string
): Promise<UsernameAvailabilityResponse> {
  const params = new URLSearchParams();
  params.append('username', username);

  return api.get<UsernameAvailabilityResponse>(`/api/user/username/check?${params.toString()}`);
}

// Export as a service object for convenience
export const usersService = {
  searchUsers,
  getUserProfile,
  getCurrentUser,
  updateUsername,
  checkUsernameAvailability,
};
