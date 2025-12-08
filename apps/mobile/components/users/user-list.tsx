import { useCallback } from 'react';
import {
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControlProps,
} from 'react-native';

import {
  Box,
  HStack,
  Text,
  Avatar,
  Icon,
  Badge,
  Pressable,
  useTheme,
  useColorMode,
} from '@miru/shared/design-system';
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
  const { colors } = useTheme();
  const { isDark } = useColorMode();

  const renderUserItem = useCallback(
    ({ item }: { item: UserSearchResult }) => {
      const displayName = item.user.username || item.user.email || 'User';

      // Determine the action button based on friendship status
      const renderActionButton = () => {
        switch (item.friendship_status) {
          case 'friends':
            return (
              <Badge
                variant="accent"
                icon="checkmark"
                label="Friends"
                size="md"
              />
            );
          case 'pending_sent':
            return (
              <Badge
                variant="default"
                icon="clock"
                label="Pending"
                size="md"
              />
            );
          case 'pending_received':
            return (
              <Badge
                variant="accent"
                label="Respond"
                size="md"
              />
            );
          default:
            return (
              <Pressable
                onPress={() => onAddFriend?.(item.user.id)}
                hapticFeedback="light"
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: colors.primary,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Icon name="person.badge.plus" size={16} rawColor={isDark ? '#000' : '#fff'} />
              </Pressable>
            );
        }
      };

      return (
        <Pressable
          onPress={() => onUserPress?.(item)}
          hapticFeedback="light"
        >
          <HStack alignY="center" style={{ paddingHorizontal: 16, paddingVertical: 8 }} space="sm">
            <Avatar
              fallback={displayName}
              size="lg"
              shape="circle"
            />
            <Box flex={1} justifyContent="center">
              <Text variant="body" weight="medium" numberOfLines={1}>
                {item.user.username ? `@${item.user.username}` : displayName}
              </Text>
              {item.user.username && item.user.display_name && (
                <Text variant="caption" color="textSecondary" numberOfLines={1}>
                  {item.user.display_name}
                </Text>
              )}
            </Box>
            {renderActionButton()}
          </HStack>
        </Pressable>
      );
    },
    [isDark, colors.primary, onUserPress, onAddFriend]
  );

  const renderEmpty = () => {
    if (isLoading) {
      return (
        <Box flex={1} alignItems="center" justifyContent="center" paddingY="3xl">
          <ActivityIndicator size="large" color={colors.primary} />
        </Box>
      );
    }

    return (
      <Box flex={1} alignItems="center" justifyContent="center" paddingX="xl" paddingY="3xl" gap="sm">
        <Icon name="magnifyingglass" size="xl" color="textTertiary" />
        <Text variant="body" color="textSecondary" align="center" style={{ marginTop: 8 }}>
          {emptyMessage}
        </Text>
      </Box>
    );
  };

  const renderFooter = () => {
    if (!isLoadingMore) return null;

    return (
      <Box paddingY="md" alignItems="center">
        <ActivityIndicator size="small" color={colors.primary} />
      </Box>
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
});
