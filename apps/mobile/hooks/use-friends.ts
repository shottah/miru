import { useState, useEffect, useCallback } from 'react';

import type {
  FriendshipWithUser,
  FriendRequest,
  SentFriendRequest,
  FriendCount,
} from '@/types/friends';
import {
  getFriends,
  getFriendCount,
  getPendingRequests,
  getSentRequests,
  sendFriendRequest as sendFriendRequestApi,
  acceptFriendRequest as acceptFriendRequestApi,
  declineFriendRequest as declineFriendRequestApi,
  removeFriend as removeFriendApi,
} from '@/services/friends';

const DEFAULT_LIMIT = 50;

export interface UseFriendsResult {
  // Friends list
  friends: FriendshipWithUser[];
  friendsTotal: number;
  isLoadingFriends: boolean;

  // Friend count
  friendCount: FriendCount | null;
  isLoadingCount: boolean;

  // Pending requests (incoming)
  pendingRequests: FriendRequest[];
  pendingRequestsTotal: number;
  isLoadingPending: boolean;

  // Sent requests (outgoing)
  sentRequests: SentFriendRequest[];
  sentRequestsTotal: number;
  isLoadingSent: boolean;

  // General state
  error: string | null;

  // Actions
  loadFriends: () => Promise<void>;
  loadMoreFriends: () => Promise<void>;
  loadFriendCount: () => Promise<void>;
  loadPendingRequests: () => Promise<void>;
  loadSentRequests: () => Promise<void>;
  sendFriendRequest: (userId: string) => Promise<boolean>;
  acceptFriendRequest: (requestId: string) => Promise<boolean>;
  declineFriendRequest: (requestId: string) => Promise<boolean>;
  removeFriend: (friendshipId: string) => Promise<boolean>;
  refresh: () => Promise<void>;
}

export function useFriends(): UseFriendsResult {
  // Friends list state
  const [friends, setFriends] = useState<FriendshipWithUser[]>([]);
  const [friendsTotal, setFriendsTotal] = useState(0);
  const [friendsOffset, setFriendsOffset] = useState(0);
  const [isLoadingFriends, setIsLoadingFriends] = useState(false);

  // Friend count state
  const [friendCount, setFriendCount] = useState<FriendCount | null>(null);
  const [isLoadingCount, setIsLoadingCount] = useState(false);

  // Pending requests state
  const [pendingRequests, setPendingRequests] = useState<FriendRequest[]>([]);
  const [pendingRequestsTotal, setPendingRequestsTotal] = useState(0);
  const [isLoadingPending, setIsLoadingPending] = useState(false);

  // Sent requests state
  const [sentRequests, setSentRequests] = useState<SentFriendRequest[]>([]);
  const [sentRequestsTotal, setSentRequestsTotal] = useState(0);
  const [isLoadingSent, setIsLoadingSent] = useState(false);

  // Error state
  const [error, setError] = useState<string | null>(null);

  // Load friends list
  const loadFriends = useCallback(async () => {
    setIsLoadingFriends(true);
    setError(null);

    try {
      const response = await getFriends(DEFAULT_LIMIT, 0);
      setFriends(response.friends);
      setFriendsTotal(response.total);
      setFriendsOffset(DEFAULT_LIMIT);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load friends');
    } finally {
      setIsLoadingFriends(false);
    }
  }, []);

  // Load more friends (pagination)
  const loadMoreFriends = useCallback(async () => {
    if (isLoadingFriends || friends.length >= friendsTotal) {
      return;
    }

    setIsLoadingFriends(true);

    try {
      const response = await getFriends(DEFAULT_LIMIT, friendsOffset);
      setFriends((prev) => [...prev, ...response.friends]);
      setFriendsOffset((prev) => prev + DEFAULT_LIMIT);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load more friends');
    } finally {
      setIsLoadingFriends(false);
    }
  }, [isLoadingFriends, friends.length, friendsTotal, friendsOffset]);

  // Load friend count
  const loadFriendCount = useCallback(async () => {
    setIsLoadingCount(true);

    try {
      const count = await getFriendCount();
      setFriendCount(count);
    } catch (err) {
      // Silently fail for count - not critical
      console.warn('Failed to load friend count:', err);
    } finally {
      setIsLoadingCount(false);
    }
  }, []);

  // Load pending requests
  const loadPendingRequests = useCallback(async () => {
    setIsLoadingPending(true);
    setError(null);

    try {
      const response = await getPendingRequests(DEFAULT_LIMIT, 0);
      setPendingRequests(response.requests);
      setPendingRequestsTotal(response.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load pending requests');
    } finally {
      setIsLoadingPending(false);
    }
  }, []);

  // Load sent requests
  const loadSentRequests = useCallback(async () => {
    setIsLoadingSent(true);
    setError(null);

    try {
      const response = await getSentRequests(DEFAULT_LIMIT, 0);
      setSentRequests(response.requests);
      setSentRequestsTotal(response.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load sent requests');
    } finally {
      setIsLoadingSent(false);
    }
  }, []);

  // Send friend request
  const sendFriendRequest = useCallback(async (userId: string): Promise<boolean> => {
    try {
      await sendFriendRequestApi(userId);
      // Reload sent requests to reflect the new request
      loadSentRequests();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send friend request');
      return false;
    }
  }, [loadSentRequests]);

  // Accept friend request
  const acceptFriendRequest = useCallback(async (requestId: string): Promise<boolean> => {
    try {
      await acceptFriendRequestApi(requestId);
      // Remove from pending requests
      setPendingRequests((prev) => prev.filter((r) => r.friendship.id !== requestId));
      setPendingRequestsTotal((prev) => Math.max(0, prev - 1));
      // Reload friends list and count
      loadFriends();
      loadFriendCount();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to accept friend request');
      return false;
    }
  }, [loadFriends, loadFriendCount]);

  // Decline friend request
  const declineFriendRequest = useCallback(async (requestId: string): Promise<boolean> => {
    try {
      await declineFriendRequestApi(requestId);
      // Remove from pending requests
      setPendingRequests((prev) => prev.filter((r) => r.friendship.id !== requestId));
      setPendingRequestsTotal((prev) => Math.max(0, prev - 1));
      loadFriendCount();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to decline friend request');
      return false;
    }
  }, [loadFriendCount]);

  // Remove friend
  const removeFriend = useCallback(async (friendshipId: string): Promise<boolean> => {
    try {
      await removeFriendApi(friendshipId);
      // Remove from friends list
      setFriends((prev) => prev.filter((f) => f.friendship.id !== friendshipId));
      setFriendsTotal((prev) => Math.max(0, prev - 1));
      loadFriendCount();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove friend');
      return false;
    }
  }, [loadFriendCount]);

  // Refresh all data
  const refresh = useCallback(async () => {
    await Promise.all([
      loadFriends(),
      loadFriendCount(),
      loadPendingRequests(),
      loadSentRequests(),
    ]);
  }, [loadFriends, loadFriendCount, loadPendingRequests, loadSentRequests]);

  return {
    // Friends list
    friends,
    friendsTotal,
    isLoadingFriends,

    // Friend count
    friendCount,
    isLoadingCount,

    // Pending requests
    pendingRequests,
    pendingRequestsTotal,
    isLoadingPending,

    // Sent requests
    sentRequests,
    sentRequestsTotal,
    isLoadingSent,

    // General
    error,

    // Actions
    loadFriends,
    loadMoreFriends,
    loadFriendCount,
    loadPendingRequests,
    loadSentRequests,
    sendFriendRequest,
    acceptFriendRequest,
    declineFriendRequest,
    removeFriend,
    refresh,
  };
}
