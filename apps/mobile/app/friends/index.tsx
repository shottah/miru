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

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { useFriends } from '@/hooks/use-friends';
import type { FriendshipWithUser, FriendRequest } from '@/types/friends';

type TabType = 'friends' | 'requests';

export default function FriendsScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';
  const textColor = useThemeColor({}, 'text');
  const iconColor = useThemeColor({}, 'icon');
  const tintColor = useThemeColor({}, 'tint');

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
      const initial = displayName.charAt(0).toUpperCase();

      return (
        <View style={styles.friendRow}>
          <View
            style={[
              styles.avatar,
              { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' },
            ]}
          >
            <ThemedText style={[styles.avatarText, { color: tintColor }]}>
              {initial}
            </ThemedText>
          </View>
          <View style={styles.friendInfo}>
            <ThemedText style={styles.friendName} numberOfLines={1}>
              {item.friend.username ? `@${item.friend.username}` : displayName}
            </ThemedText>
            {item.friend.username && item.friend.email && (
              <ThemedText style={[styles.friendEmail, { color: iconColor }]} numberOfLines={1}>
                {item.friend.email}
              </ThemedText>
            )}
          </View>
          <Pressable
            style={styles.actionButton}
            onPress={() => handleRemoveFriend(item)}
            hitSlop={8}
          >
            <IconSymbol name="person.crop.circle.badge.xmark" size={22} color={iconColor} />
          </Pressable>
        </View>
      );
    },
    [isDark, tintColor, iconColor, handleRemoveFriend]
  );

  const renderRequestItem = useCallback(
    ({ item }: { item: FriendRequest }) => {
      const displayName = item.sender.username || item.sender.email || 'User';
      const initial = displayName.charAt(0).toUpperCase();

      return (
        <View style={styles.friendRow}>
          <View
            style={[
              styles.avatar,
              { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' },
            ]}
          >
            <ThemedText style={[styles.avatarText, { color: tintColor }]}>
              {initial}
            </ThemedText>
          </View>
          <View style={styles.friendInfo}>
            <ThemedText style={styles.friendName} numberOfLines={1}>
              {item.sender.username ? `@${item.sender.username}` : displayName}
            </ThemedText>
            {item.sender.username && item.sender.email && (
              <ThemedText style={[styles.friendEmail, { color: iconColor }]} numberOfLines={1}>
                {item.sender.email}
              </ThemedText>
            )}
          </View>
          <View style={styles.requestActions}>
            <Pressable
              style={[styles.requestButton, styles.acceptButton, { backgroundColor: tintColor }]}
              onPress={() => handleAcceptRequest(item)}
            >
              <IconSymbol name="checkmark" size={18} color={isDark ? '#000' : '#fff'} />
            </Pressable>
            <Pressable
              style={[
                styles.requestButton,
                styles.declineButton,
                { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)' },
              ]}
              onPress={() => handleDeclineRequest(item)}
            >
              <IconSymbol name="xmark" size={18} color={iconColor} />
            </Pressable>
          </View>
        </View>
      );
    },
    [isDark, tintColor, iconColor, handleAcceptRequest, handleDeclineRequest]
  );

  const renderEmptyFriends = () => (
    <View style={styles.emptyContainer}>
      <IconSymbol name="person.2.fill" size={48} color={iconColor} />
      <ThemedText style={[styles.emptyText, { color: iconColor }]}>
        No friends yet
      </ThemedText>
      <ThemedText style={[styles.emptySubtext, { color: iconColor }]}>
        Add friends to see them here!
      </ThemedText>
    </View>
  );

  const renderEmptyRequests = () => (
    <View style={styles.emptyContainer}>
      <IconSymbol name="clock" size={48} color={iconColor} />
      <ThemedText style={[styles.emptyText, { color: iconColor }]}>
        No pending requests
      </ThemedText>
      <ThemedText style={[styles.emptySubtext, { color: iconColor }]}>
        Friend requests will appear here
      </ThemedText>
    </View>
  );

  const isLoading = activeTab === 'friends' ? isLoadingFriends : isLoadingPending;
  const data = activeTab === 'friends' ? friends : pendingRequests;

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={handleBack} hitSlop={8}>
            <IconSymbol name="chevron.left" size={24} color={tintColor} />
          </Pressable>
          <ThemedText type="title" style={styles.headerTitle}>Friends</ThemedText>
        </View>

        {/* Tab Bar */}
        <View style={styles.tabBar}>
          <Pressable
            style={[
              styles.tab,
              activeTab === 'friends' && [styles.activeTab, { borderBottomColor: tintColor }],
            ]}
            onPress={() => setActiveTab('friends')}
          >
            <ThemedText
              style={[
                styles.tabText,
                activeTab === 'friends' && { color: tintColor },
              ]}
            >
              Friends ({friendsTotal})
            </ThemedText>
          </Pressable>
          <Pressable
            style={[
              styles.tab,
              activeTab === 'requests' && [styles.activeTab, { borderBottomColor: tintColor }],
            ]}
            onPress={() => setActiveTab('requests')}
          >
            <ThemedText
              style={[
                styles.tabText,
                activeTab === 'requests' && { color: tintColor },
              ]}
            >
              Requests ({pendingRequestsTotal})
            </ThemedText>
            {pendingRequestsTotal > 0 && (
              <View style={[styles.tabBadge, { backgroundColor: tintColor }]}>
                <ThemedText style={styles.tabBadgeText} lightColor="#fff" darkColor="#000">
                  {pendingRequestsTotal}
                </ThemedText>
              </View>
            )}
          </Pressable>
        </View>

        {/* Error Message */}
        {error && (
          <View style={styles.errorContainer}>
            <ThemedText style={styles.errorText}>{error}</ThemedText>
          </View>
        )}

        {/* Content */}
        {isLoading && data.length === 0 ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={tintColor} />
          </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 4,
    marginRight: 8,
  },
  headerTitle: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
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
    fontSize: 15,
    fontWeight: '500',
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
  tabBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  errorContainer: {
    marginHorizontal: 16,
    marginTop: 8,
    padding: 12,
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    borderRadius: 8,
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingVertical: 8,
    flexGrow: 1,
  },
  friendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '600',
  },
  friendInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  friendName: {
    fontSize: 16,
    fontWeight: '500',
  },
  friendEmail: {
    fontSize: 13,
    marginTop: 2,
    opacity: 0.7,
  },
  actionButton: {
    padding: 8,
  },
  requestActions: {
    flexDirection: 'row',
    gap: 8,
  },
  requestButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  acceptButton: {},
  declineButton: {},
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingBottom: 100,
    gap: 12,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '500',
    marginTop: 8,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.7,
  },
});
