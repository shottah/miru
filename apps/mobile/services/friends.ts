import { api } from './api';
import type {
  FriendCount,
  FriendsListResponse,
  FriendRequestsResponse,
  SentRequestsResponse,
  FriendshipStatusResponse,
  Friendship,
} from '@/types/friends';

/**
 * Get the list of accepted friends
 */
export async function getFriends(
  limit: number = 50,
  offset: number = 0
): Promise<FriendsListResponse> {
  const params = new URLSearchParams();
  params.append('limit', limit.toString());
  params.append('offset', offset.toString());

  return api.get<FriendsListResponse>(`/api/user/friends?${params.toString()}`);
}

/**
 * Get friend count and pending requests count
 */
export async function getFriendCount(): Promise<FriendCount> {
  return api.get<FriendCount>('/api/user/friends/count');
}

/**
 * Get pending incoming friend requests
 */
export async function getPendingRequests(
  limit: number = 50,
  offset: number = 0
): Promise<FriendRequestsResponse> {
  const params = new URLSearchParams();
  params.append('limit', limit.toString());
  params.append('offset', offset.toString());

  return api.get<FriendRequestsResponse>(`/api/user/friends/requests?${params.toString()}`);
}

/**
 * Get pending outgoing friend requests
 */
export async function getSentRequests(
  limit: number = 50,
  offset: number = 0
): Promise<SentRequestsResponse> {
  const params = new URLSearchParams();
  params.append('limit', limit.toString());
  params.append('offset', offset.toString());

  return api.get<SentRequestsResponse>(`/api/user/friends/sent?${params.toString()}`);
}

/**
 * Send a friend request to a user
 */
export async function sendFriendRequest(userId: string): Promise<Friendship> {
  return api.post<Friendship>(`/api/user/friends/request/${userId}`);
}

/**
 * Accept a friend request
 */
export async function acceptFriendRequest(requestId: string): Promise<Friendship> {
  return api.post<Friendship>(`/api/user/friends/accept/${requestId}`);
}

/**
 * Decline a friend request
 */
export async function declineFriendRequest(requestId: string): Promise<void> {
  return api.post<void>(`/api/user/friends/decline/${requestId}`);
}

/**
 * Remove a friend (unfriend)
 */
export async function removeFriend(friendshipId: string): Promise<void> {
  return api.delete<void>(`/api/user/friends/${friendshipId}`);
}

/**
 * Get the friendship status with a specific user
 */
export async function getFriendshipStatus(userId: string): Promise<FriendshipStatusResponse> {
  return api.get<FriendshipStatusResponse>(`/api/user/friends/status/${userId}`);
}

// Export as a service object for convenience
export const friendsService = {
  getFriends,
  getFriendCount,
  getPendingRequests,
  getSentRequests,
  sendFriendRequest,
  acceptFriendRequest,
  declineFriendRequest,
  removeFriend,
  getFriendshipStatus,
};
