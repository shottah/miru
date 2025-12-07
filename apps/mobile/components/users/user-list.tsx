import { useCallback } from 'react';
import {
  StyleSheet,
  View,
  FlatList,
  Pressable,
  ActivityIndicator,
  RefreshControlProps,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { UserSearchResult } from '@/types/users';

interface UserListProps {
  data: UserSearchResult[];
  isLoading: boolean;
  isLoadingMore?: boolean;
  hasMore?: boolean;
  onEndReached?: () => void;
  onUserPress?: (user: UserSearchResult) => void;
  onAddFriend?: (userId: string) => void;
  refreshControl?: React.ReactElement<RefreshControlProps>;
  emptyMessage?: string;
}

export function UserList({
  data,
  isLoading,
  isLoadingMore = false,
  hasMore = false,
  onEndReached,
  onUserPress,
  onAddFriend,
  refreshControl,
  emptyMessage = 'No users found',
}: UserListProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const textColor = useThemeColor({}, 'text');
  const iconColor = useThemeColor({}, 'icon');
  const tintColor = useThemeColor({}, 'tint');

  const renderUserItem = useCallback(
    ({ item }: { item: UserSearchResult }) => {
      const displayName = item.user.username || item.user.email || 'User';
      const initial = displayName.charAt(0).toUpperCase();

      // Determine the action button based on friendship status
      const renderActionButton = () => {
        switch (item.friendship_status) {
          case 'friends':
            return (
              <View style={[styles.statusBadge, { backgroundColor: `${tintColor}20` }]}>
                <IconSymbol name="checkmark" size={14} color={tintColor} />
                <ThemedText style={[styles.statusText, { color: tintColor }]}>
                  Friends
                </ThemedText>
              </View>
            );
          case 'pending_sent':
            return (
              <View style={[styles.statusBadge, { backgroundColor: `${iconColor}20` }]}>
                <IconSymbol name="clock" size={14} color={iconColor} />
                <ThemedText style={[styles.statusText, { color: iconColor }]}>
                  Pending
                </ThemedText>
              </View>
            );
          case 'pending_received':
            return (
              <View style={[styles.statusBadge, { backgroundColor: `${tintColor}20` }]}>
                <ThemedText style={[styles.statusText, { color: tintColor }]}>
                  Respond
                </ThemedText>
              </View>
            );
          default:
            return (
              <Pressable
                style={[styles.addButton, { backgroundColor: tintColor }]}
                onPress={() => onAddFriend?.(item.user.id)}
              >
                <IconSymbol name="person.badge.plus" size={16} color={isDark ? '#000' : '#fff'} />
              </Pressable>
            );
        }
      };

      return (
        <Pressable
          style={styles.userRow}
          onPress={() => onUserPress?.(item)}
        >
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
          <View style={styles.userInfo}>
            <ThemedText style={styles.userName} numberOfLines={1}>
              {item.user.username ? `@${item.user.username}` : displayName}
            </ThemedText>
            {item.user.username && item.user.display_name && (
              <ThemedText style={[styles.displayName, { color: iconColor }]} numberOfLines={1}>
                {item.user.display_name}
              </ThemedText>
            )}
          </View>
          {renderActionButton()}
        </Pressable>
      );
    },
    [isDark, tintColor, iconColor, onUserPress, onAddFriend]
  );

  const renderEmpty = () => {
    if (isLoading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={tintColor} />
        </View>
      );
    }

    return (
      <View style={styles.emptyContainer}>
        <IconSymbol name="magnifyingglass" size={48} color={iconColor} />
        <ThemedText style={[styles.emptyText, { color: iconColor }]}>
          {emptyMessage}
        </ThemedText>
      </View>
    );
  };

  const renderFooter = () => {
    if (!isLoadingMore) return null;

    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={tintColor} />
      </View>
    );
  };

  return (
    <FlatList
      data={data}
      keyExtractor={(item) => item.user.id}
      renderItem={renderUserItem}
      contentContainerStyle={styles.listContent}
      ListEmptyComponent={renderEmpty}
      ListFooterComponent={renderFooter}
      onEndReached={hasMore ? onEndReached : undefined}
      onEndReachedThreshold={0.5}
      refreshControl={refreshControl}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingVertical: 8,
    flexGrow: 1,
  },
  userRow: {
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
  userInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  userName: {
    fontSize: 16,
    fontWeight: '500',
  },
  displayName: {
    fontSize: 13,
    marginTop: 2,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 12,
    gap: 4,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 60,
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 8,
  },
  footerLoader: {
    paddingVertical: 16,
    alignItems: 'center',
  },
});
