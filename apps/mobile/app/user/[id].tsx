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

import {
  Box,
  Text,
  HStack,
  VStack,
  Icon,
  Avatar,
  Button,
  useTheme,
} from '@miru/shared/design-system';
import { CollectionPreviewSection } from '@/components/collections';
import { useAuth } from '@/hooks/use-auth';
import { usersService } from '@/services/users';
import { friendsService } from '@/services/friends';
import type { PublicUserProfile } from '@/types/users';
import type { FriendshipStatusResponse } from '@/types/friends';

export default function UserProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user: currentUser } = useAuth();
  const { colors, isDark } = useTheme();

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
          style={[styles.actionButton, { borderColor: colors.error }]}
          onPress={handleRemoveFriend}
        >
          <Text color="error" weight="semibold">
            Remove Friend
          </Text>
        </Pressable>
      );
    }

    if (status === 'pending_sent') {
      return (
        <View style={[styles.actionButton, styles.disabledButton]}>
          <Text color="textSecondary" weight="semibold">
            Request Sent
          </Text>
        </View>
      );
    }

    if (status === 'pending_received') {
      return (
        <HStack space="md" style={styles.requestActions}>
          <Pressable
            style={[styles.actionButton, { backgroundColor: colors.primary, flex: 1 }]}
            onPress={handleAcceptRequest}
          >
            <Text color="textOnPrimary" weight="semibold">Accept</Text>
          </Pressable>
          <Pressable
            style={[styles.actionButton, { borderColor: colors.icon, flex: 1 }]}
            onPress={handleDeclineRequest}
          >
            <Text>Decline</Text>
          </Pressable>
        </HStack>
      );
    }

    return (
      <Pressable
        style={[styles.actionButton, { backgroundColor: colors.primary }]}
        onPress={handleSendFriendRequest}
        disabled={isSendingRequest}
      >
        {isSendingRequest ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <HStack space="sm" alignY="center" justify="center">
            <Icon name="person.badge.plus" size={18} color="textOnPrimary" />
            <Text color="textOnPrimary" weight="semibold">Add Friend</Text>
          </HStack>
        )}
      </Pressable>
    );
  };

  if (isLoading) {
    return (
      <Box flex={1} background="background">
        <Stack.Screen
          options={{
            title: 'Profile',
            headerBackTitle: 'Back',
          }}
        />
        <Box flex={1} justifyContent="center" alignItems="center">
          <ActivityIndicator size="large" color={colors.primary} />
        </Box>
      </Box>
    );
  }

  if (error || !user) {
    return (
      <Box flex={1} background="background">
        <Stack.Screen
          options={{
            title: 'Profile',
            headerBackTitle: 'Back',
          }}
        />
        <Box flex={1} justifyContent="center" alignItems="center" paddingX="xl">
          <Text variant="body" align="center" style={styles.errorText}>
            {error || 'User not found'}
          </Text>
          <Button
            label="Retry"
            onPress={loadProfile}
            variant="primary"
          />
        </Box>
      </Box>
    );
  }

  const displayName = user.username || user.display_name || 'User';

  return (
    <Box flex={1} background="background">
      <Stack.Screen
        options={{
          title: user.username ? `@${user.username}` : 'Profile',
          headerBackTitle: 'Back',
        }}
      />
      <SafeAreaView edges={['bottom']} style={styles.safeArea}>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          {/* Avatar */}
          <Avatar
            fallback={displayName}
            size="xl"
          />

          {/* Username */}
          {user.username && (
            <Text variant="heading2" weight="bold" style={styles.username}>
              @{user.username}
            </Text>
          )}

          {/* Display name */}
          {user.display_name && (
            <Text variant="body" color="textSecondary" style={styles.displayName}>
              {user.display_name}
            </Text>
          )}

          {/* Member since */}
          <Text variant="caption" color="textSecondary" style={styles.memberSince}>
            Member since {new Date(user.created_at).toLocaleDateString('en-US', {
              month: 'long',
              year: 'numeric',
            })}
          </Text>

          {/* Friendship action */}
          <View style={styles.actionContainer}>
            {renderFriendshipAction()}
          </View>

          {/* Friend status badge */}
          {friendshipStatus?.status === 'friends' && (
            <HStack
              space="xs"
              style={[styles.friendBadge, { backgroundColor: isDark ? '#333' : '#f0f0f0' }]}
              alignY="center"
            >
              <Icon name="person.2.fill" size={16} color="primary" />
              <Text variant="caption" weight="semibold" color="primary">
                Friends
              </Text>
            </HStack>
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
    </Box>
  );
}

const styles = StyleSheet.create({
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
  errorText: {
    marginBottom: 16,
  },
  retryButton: {
    marginTop: 8,
  },
  username: {
    marginTop: 16,
    marginBottom: 4,
  },
  displayName: {
    marginBottom: 8,
  },
  memberSince: {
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
  disabledButton: {
    backgroundColor: 'rgba(128, 128, 128, 0.2)',
  },
  requestActions: {
    width: '100%',
  },
  friendBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  collectionSection: {
    width: '100%',
    marginTop: 24,
  },
});
