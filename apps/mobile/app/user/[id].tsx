import { useCallback, useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Pressable,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useLocalSearchParams } from 'expo-router';

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { CollectionPreviewSection } from '@/components/collections';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/hooks/use-auth';
import { usersService } from '@/services/users';
import { friendsService } from '@/services/friends';
import type { PublicUserProfile } from '@/types/users';
import type { FriendshipStatusResponse } from '@/types/friends';

export default function UserProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user: currentUser } = useAuth();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const textColor = useThemeColor({}, 'text');
  const iconColor = useThemeColor({}, 'icon');
  const tintColor = useThemeColor({}, 'tint');

  const [user, setUser] = useState<PublicUserProfile | null>(null);
  const [friendshipStatus, setFriendshipStatus] = useState<FriendshipStatusResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSendingRequest, setIsSendingRequest] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isOwnProfile = currentUser?.id === id;

  const loadProfile = useCallback(async () => {
    if (!id) return;

    setIsLoading(true);
    setError(null);

    try {
      const [profileResult, statusResult] = await Promise.all([
        usersService.getUserProfile(id),
        friendsService.getFriendshipStatus(id).catch(() => null),
      ]);

      setUser(profileResult);
      setFriendshipStatus(statusResult);
    } catch (err) {
      console.error('Failed to load user profile:', err);
      setError('Failed to load user profile');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSendFriendRequest = async () => {
    if (!id) return;

    setIsSendingRequest(true);
    try {
      await friendsService.sendFriendRequest(id);
      setFriendshipStatus({ status: 'pending_sent' });
      Alert.alert('Success', 'Friend request sent!');
    } catch (err) {
      console.error('Failed to send friend request:', err);
      Alert.alert('Error', 'Failed to send friend request');
    } finally {
      setIsSendingRequest(false);
    }
  };

  const handleAcceptRequest = async () => {
    const requestId = friendshipStatus?.request_id;
    if (!requestId) return;

    try {
      await friendsService.acceptFriendRequest(requestId);
      setFriendshipStatus({ status: 'friends' });
      Alert.alert('Success', 'Friend request accepted!');
    } catch (err) {
      console.error('Failed to accept friend request:', err);
      Alert.alert('Error', 'Failed to accept friend request');
    }
  };

  const handleDeclineRequest = async () => {
    const requestId = friendshipStatus?.request_id;
    if (!requestId) return;

    try {
      await friendsService.declineFriendRequest(requestId);
      setFriendshipStatus({ status: 'none' });
    } catch (err) {
      console.error('Failed to decline friend request:', err);
      Alert.alert('Error', 'Failed to decline friend request');
    }
  };

  const handleRemoveFriend = async () => {
    const friendshipId = friendshipStatus?.friendship_id;
    if (!friendshipId) return;

    Alert.alert(
      'Remove Friend',
      'Are you sure you want to remove this friend?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await friendsService.removeFriend(friendshipId);
              setFriendshipStatus({ status: 'none' });
            } catch (err) {
              console.error('Failed to remove friend:', err);
              Alert.alert('Error', 'Failed to remove friend');
            }
          },
        },
      ]
    );
  };

  const renderFriendshipAction = () => {
    if (isOwnProfile) return null;

    const status = friendshipStatus?.status;

    if (status === 'friends') {
      return (
        <Pressable
          style={[styles.actionButton, { borderColor: 'red' }]}
          onPress={handleRemoveFriend}
        >
          <ThemedText style={[styles.actionButtonText, { color: 'red' }]}>
            Remove Friend
          </ThemedText>
        </Pressable>
      );
    }

    if (status === 'pending_sent') {
      return (
        <View style={[styles.actionButton, styles.disabledButton]}>
          <ThemedText style={styles.disabledButtonText}>
            Request Sent
          </ThemedText>
        </View>
      );
    }

    if (status === 'pending_received') {
      return (
        <View style={styles.requestActions}>
          <Pressable
            style={[styles.actionButton, { backgroundColor: tintColor }]}
            onPress={handleAcceptRequest}
          >
            <ThemedText style={styles.acceptButtonText}>Accept</ThemedText>
          </Pressable>
          <Pressable
            style={[styles.actionButton, { borderColor: iconColor }]}
            onPress={handleDeclineRequest}
          >
            <ThemedText>Decline</ThemedText>
          </Pressable>
        </View>
      );
    }

    return (
      <Pressable
        style={[styles.actionButton, { backgroundColor: tintColor }]}
        onPress={handleSendFriendRequest}
        disabled={isSendingRequest}
      >
        {isSendingRequest ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <>
            <IconSymbol name="person.badge.plus" size={18} color="#fff" />
            <ThemedText style={styles.addFriendText}>Add Friend</ThemedText>
          </>
        )}
      </Pressable>
    );
  };

  if (isLoading) {
    return (
      <ThemedView style={styles.container}>
        <Stack.Screen
          options={{
            title: 'Profile',
            headerBackTitle: 'Back',
          }}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={tintColor} />
        </View>
      </ThemedView>
    );
  }

  if (error || !user) {
    return (
      <ThemedView style={styles.container}>
        <Stack.Screen
          options={{
            title: 'Profile',
            headerBackTitle: 'Back',
          }}
        />
        <View style={styles.errorContainer}>
          <ThemedText style={styles.errorText}>
            {error || 'User not found'}
          </ThemedText>
          <Pressable
            style={[styles.retryButton, { backgroundColor: tintColor }]}
            onPress={loadProfile}
          >
            <ThemedText style={{ color: '#fff' }}>Retry</ThemedText>
          </Pressable>
        </View>
      </ThemedView>
    );
  }

  const displayName = user.username || user.display_name || 'User';
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen
        options={{
          title: user.username ? `@${user.username}` : 'Profile',
          headerBackTitle: 'Back',
        }}
      />
      <SafeAreaView edges={['bottom']} style={styles.safeArea}>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Avatar */}
          <View
            style={[
              styles.avatar,
              { backgroundColor: isDark ? '#444' : '#e0e0e0' },
            ]}
          >
            <ThemedText style={[styles.avatarText, { color: textColor }]}>
              {initial}
            </ThemedText>
          </View>

          {/* Username */}
          {user.username && (
            <ThemedText style={styles.username}>@{user.username}</ThemedText>
          )}

          {/* Display name */}
          {user.display_name && (
            <ThemedText style={[styles.displayName, { color: iconColor }]}>
              {user.display_name}
            </ThemedText>
          )}

          {/* Member since */}
          <ThemedText style={[styles.memberSince, { color: iconColor }]}>
            Member since {new Date(user.created_at).toLocaleDateString('en-US', {
              month: 'long',
              year: 'numeric',
            })}
          </ThemedText>

          {/* Friendship action */}
          <View style={styles.actionContainer}>
            {renderFriendshipAction()}
          </View>

          {/* Friend status badge */}
          {friendshipStatus?.status === 'friends' && (
            <View style={[styles.friendBadge, { backgroundColor: isDark ? '#333' : '#f0f0f0' }]}>
              <IconSymbol name="person.2.fill" size={16} color={tintColor} />
              <ThemedText style={[styles.friendBadgeText, { color: tintColor }]}>
                Friends
              </ThemedText>
            </View>
          )}

          {/* Top 5 Anime Collection */}
          <View style={styles.collectionSection}>
            <CollectionPreviewSection
              templateKey="top_5_anime"
              userId={id}
              isOwnProfile={false}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    alignItems: 'center',
    paddingTop: 32,
    paddingHorizontal: 24,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  errorText: {
    fontSize: 16,
    marginBottom: 16,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 40,
    fontWeight: '600',
  },
  username: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  displayName: {
    fontSize: 16,
    marginBottom: 8,
  },
  memberSince: {
    fontSize: 14,
    marginBottom: 24,
  },
  actionContainer: {
    width: '100%',
    maxWidth: 300,
    marginBottom: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'transparent',
    gap: 8,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    backgroundColor: 'rgba(128, 128, 128, 0.2)',
  },
  disabledButtonText: {
    color: '#888',
    fontSize: 16,
    fontWeight: '600',
  },
  addFriendText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  acceptButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  requestActions: {
    flexDirection: 'row',
    gap: 12,
  },
  friendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  friendBadgeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  collectionSection: {
    width: '100%',
    marginTop: 24,
  },
});
