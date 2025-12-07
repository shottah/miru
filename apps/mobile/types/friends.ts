import type { User } from '@miru/shared';

/**
 * Friendship status enum
 */
export type FriendshipStatus = 'pending' | 'accepted' | 'declined';

/**
 * Base Friendship model
 */
export interface Friendship {
  id: string;
  user_id: string;
  friend_id: string;
  status: FriendshipStatus;
  created_at: string;
  accepted_at?: string;
}

/**
 * Friendship with the friend's user details
 * Used when listing accepted friends
 */
export interface FriendshipWithUser {
  friendship: Friendship;
  friend: User;
}

/**
 * Friend request with the sender's user details
 * Used when listing pending incoming requests
 */
export interface FriendRequest {
  friendship: Friendship;
  sender: User;
}

/**
 * Sent friend request with the recipient's user details
 * Used when listing pending outgoing requests
 */
export interface SentFriendRequest {
  friendship: Friendship;
  recipient: User;
}

/**
 * Friend count response
 */
export interface FriendCount {
  friends_count: number;
  pending_requests_count: number;
}

/**
 * Friendship status check response
 */
export interface FriendshipStatusResponse {
  status: 'none' | 'pending_sent' | 'pending_received' | 'friends';
  friendship_id?: string;
  request_id?: string;
}

/**
 * Paginated friends list response
 */
export interface FriendsListResponse {
  friends: FriendshipWithUser[];
  total: number;
  limit: number;
  offset: number;
}

/**
 * Paginated friend requests response
 */
export interface FriendRequestsResponse {
  requests: FriendRequest[];
  total: number;
  limit: number;
  offset: number;
}

/**
 * Paginated sent requests response
 */
export interface SentRequestsResponse {
  requests: SentFriendRequest[];
  total: number;
  limit: number;
  offset: number;
}
