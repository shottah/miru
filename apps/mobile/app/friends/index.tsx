import { useEffect, useState, useCallback } from 'react';
import {
  StyleSheet,
  View,
  FlatList,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import {
  Box,
  Text,
  H1,
  HStack,
  VStack,
  Icon,
  Avatar,
  useTheme,
} from '@miru/shared/design-system';
import { useFriends } from '@/hooks/use-friends';
import type { FriendshipWithUser, FriendRequest } from '@/types/friends';

type TabType = 'friends' | 'requests';

export default function FriendsScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const [activeTab, setActiveTab] = useState<TabType>('friends');

  const {
    friends,
    friendsTotal,
    isLoadingFriends,
    pendingRequests,
    pendingRequestsTotal,
    isLoadingPending,
    loadFriends,
    loadMoreFriends,
    loadPendingRequests,
    acceptFriendRequest,
    declineFriendRequest,
    removeFriend,
    error,
  } = useFriends();

  // Load data on mount
  useEffect(() => {
    loadFriends();
    loadPendingRequests();
  }, [loadFriends, loadPendingRequests]);

  const handleBack = () => {
    router.back();
  };

  const handleRemoveFriend = useCallback(
    (friendship: FriendshipWithUser) => {
      Alert.alert(
        'Remove Friend',
        `Are you sure you want to remove ${friendship.friend.username || friendship.friend.email || 'this friend'}?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Remove',
            style: 'destructive',
            onPress: () => removeFriend(friendship.friendship.id),
          },
        ]
      );
    },
    [removeFriend]
  );

  const handleAcceptRequest = useCallback(
    async (request: FriendRequest) => {
      await acceptFriendRequest(request.friendship.id);
    },
    [acceptFriendRequest]
  );

  const handleDeclineRequest = useCallback(
    async (request: FriendRequest) => {
      await declineFriendRequest(request.friendship.id);
    },
    [declineFriendRequest]
  );

  const renderFriendItem = useCallback(
    ({ item }: { item: FriendshipWithUser }) => {
      const displayName = item.friend.username || item.friend.email || 'User';

      return (
        <HStack space="md" style={styles.friendRow} alignY="center">
          <Avatar
            fallback={displayName}
            size="md"
          />
          <VStack style={styles.friendInfo}>
            <Text variant="body" weight="medium" numberOfLines={1}>
              {item.friend.username ? `@${item.friend.username}` : displayName}
            </Text>
            {item.friend.username && item.friend.email && (
              <Text variant="caption" color="textSecondary" numberOfLines={1}>
                {item.friend.email}
              </Text>
            )}
          </VStack>
          <Pressable
            style={styles.actionButton}
            onPress={() => handleRemoveFriend(item)}
            hitSlop={8}
          >
            <Icon name="person.crop.circle.badge.xmark" size={22} color="icon" />
          </Pressable>
        </HStack>
      );
    },
    [handleRemoveFriend]
  );

  const renderRequestItem = useCallback(
    ({ item }: { item: FriendRequest }) => {
      const displayName = item.sender.username || item.sender.email || 'User';

      return (
        <HStack space="md" style={styles.friendRow} alignY="center">
          <Avatar
            fallback={displayName}
            size="md"
          />
          <VStack style={styles.friendInfo}>
            <Text variant="body" weight="medium" numberOfLines={1}>
              {item.sender.username ? `@${item.sender.username}` : displayName}
            </Text>
            {item.sender.username && item.sender.email && (
              <Text variant="caption" color="textSecondary" numberOfLines={1}>
                {item.sender.email}
              </Text>
            )}
          </VStack>
          <HStack space="sm">
            <Pressable
              style={[styles.requestButton, { backgroundColor: colors.primary }]}
              onPress={() => handleAcceptRequest(item)}
            >
              <Icon name="checkmark" size={18} color={isDark ? 'background' : 'textOnPrimary'} />
            </Pressable>
            <Pressable
              style={[
                styles.requestButton,
                { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)' },
              ]}
              onPress={() => handleDeclineRequest(item)}
            >
              <Icon name="xmark" size={18} color="icon" />
            </Pressable>
          </HStack>
        </HStack>
      );
    },
    [colors.primary, isDark, handleAcceptRequest, handleDeclineRequest]
  );

  const renderEmptyFriends = () => (
    <VStack space="md" style={styles.emptyContainer} align="center">
      <Icon name="person.2.fill" size={48} color="icon" />
      <Text variant="body" weight="medium" color="textSecondary">
        No friends yet
      </Text>
      <Text variant="caption" color="textSecondary" align="center">
        Add friends to see them here!
      </Text>
    </VStack>
  );

  const renderEmptyRequests = () => (
    <VStack space="md" style={styles.emptyContainer} align="center">
      <Icon name="clock" size={48} color="icon" />
      <Text variant="body" weight="medium" color="textSecondary">
        No pending requests
      </Text>
      <Text variant="caption" color="textSecondary" align="center">
        Friend requests will appear here
      </Text>
    </VStack>
  );

  const isLoading = activeTab === 'friends' ? isLoadingFriends : isLoadingPending;
  const data = activeTab === 'friends' ? friends : pendingRequests;

  return (
    <Box flex={1} background="background">
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <HStack space="sm" style={styles.header} alignY="center">
          <Pressable style={styles.backButton} onPress={handleBack} hitSlop={8}>
            <Icon name="chevron.left" size={24} color="primary" />
          </Pressable>
          <H1 style={styles.headerTitle}>Friends</H1>
        </HStack>

        {/* Tab Bar */}
        <HStack style={styles.tabBar}>
          <Pressable
            style={[
              styles.tab,
              activeTab === 'friends' && [styles.activeTab, { borderBottomColor: colors.primary }],
            ]}
            onPress={() => setActiveTab('friends')}
          >
            <Text
              variant="body"
              weight="medium"
              style={[
                styles.tabText,
                activeTab === 'friends' && { color: colors.primary },
              ]}
            >
              Friends ({friendsTotal})
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.tab,
              activeTab === 'requests' && [styles.activeTab, { borderBottomColor: colors.primary }],
            ]}
            onPress={() => setActiveTab('requests')}
          >
            <Text
              variant="body"
              weight="medium"
              style={[
                styles.tabText,
                activeTab === 'requests' && { color: colors.primary },
              ]}
            >
              Requests ({pendingRequestsTotal})
            </Text>
            {pendingRequestsTotal > 0 && (
              <View style={[styles.tabBadge, { backgroundColor: colors.primary }]}>
                <Text variant="caption" weight="semibold" color={isDark ? 'background' : 'textOnPrimary'}>
                  {pendingRequestsTotal}
                </Text>
              </View>
            )}
          </Pressable>
        </HStack>

        {/* Error Message */}
        {error && (
          <Box marginX="lg" marginTop="sm" padding="md" borderRadius="md" style={styles.errorContainer}>
            <Text color="error">{error}</Text>
          </Box>
        )}

        {/* Content */}
        {isLoading && data.length === 0 ? (
          <Box flex={1} justifyContent="center" alignItems="center">
            <ActivityIndicator size="large" color={colors.primary} />
          </Box>
        ) : (
          <FlatList
            data={data as (FriendshipWithUser | FriendRequest)[]}
            keyExtractor={(item) => item.friendship.id}
            renderItem={
              activeTab === 'friends'
                ? (props) => renderFriendItem(props as { item: FriendshipWithUser })
                : (props) => renderRequestItem(props as { item: FriendRequest })
            }
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={activeTab === 'friends' ? renderEmptyFriends : renderEmptyRequests}
            onEndReached={activeTab === 'friends' ? loadMoreFriends : undefined}
            onEndReachedThreshold={0.5}
            showsVerticalScrollIndicator={false}
          />
        )}
      </SafeAreaView>
    </Box>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    flex: 1,
  },
  tabBar: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128,128,128,0.2)',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 6,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomWidth: 2,
  },
  tabText: {
    opacity: 0.7,
  },
  tabBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5,
  },
  errorContainer: {
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
  },
  listContent: {
    paddingVertical: 8,
    flexGrow: 1,
  },
  friendRow: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  friendInfo: {
    flex: 1,
  },
  actionButton: {
    padding: 8,
  },
  requestButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingBottom: 100,
  },
});
