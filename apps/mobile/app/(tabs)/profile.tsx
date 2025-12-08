import { ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useCallback } from 'react';
import { useRouter } from 'expo-router';

import { Box, H1, Text, HStack, Icon, useTheme } from '@miru/shared/design-system';
import { ProfileHeader } from '@/components/settings';
import { CollectionPreviewSection } from '@/components/collections';
import { useAuth } from '@/context/auth-context';
import { useFriends } from '@/hooks/use-friends';
import { withRefreshable, RefreshableProps } from '@/hoc/with-refreshable';

function ProfileScreen({ refreshControl, registerRefresh }: RefreshableProps) {
  const { user } = useAuth();
  const router = useRouter();
  const { colors, colorMode } = useTheme();
  const isDark = colorMode === 'dark';

  const { friendCount, isLoadingCount, loadFriendCount } = useFriends();

  // Load friend count on mount
  useEffect(() => {
    loadFriendCount();
  }, [loadFriendCount]);

  const handleRefresh = useCallback(async () => {
    await loadFriendCount();
  }, [loadFriendCount]);

  useEffect(() => {
    registerRefresh(handleRefresh);
  }, [registerRefresh, handleRefresh]);

  const handleSettingsPress = () => {
    router.push('/settings');
  };

  const handleFriendsPress = () => {
    router.push('/friends');
  };

  const handleAddFriendPress = () => {
    router.push('/friends/add');
  };

  return (
    <Box flex={1} background="background">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        refreshControl={refreshControl}
      >
        <SafeAreaView style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }} edges={['top']}>
          <HStack alignY="center" marginBottom="2xl">
            <Pressable
              style={{ padding: 4, marginRight: 12 }}
              onPress={handleSettingsPress}
              hitSlop={8}
            >
              <Icon name="gearshape.fill" size={24} color="icon" />
            </Pressable>
            <Box flex={1}>
              <H1>Profile</H1>
            </Box>
          </HStack>

          <ProfileHeader
            email={user?.email}
            username={user?.username}
            memberSince={user?.created_at}
          />

          {/* Friends Section */}
          <HStack space="md" alignY="center" marginBottom="2xl" paddingX="xs">
            <Pressable
              style={{
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                paddingVertical: 16,
                paddingHorizontal: 20,
                borderRadius: 12,
                gap: 8,
                position: 'relative',
                backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
              }}
              onPress={handleFriendsPress}
            >
              {isLoadingCount ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <>
                  <Text
                    variant="body"
                    size="xl"
                    weight="bold"
                    color="primary"
                  >
                    {friendCount?.friends_count ?? 0}
                  </Text>
                  <Text variant="body" opacity={0.8}>
                    Friends
                  </Text>
                </>
              )}
              {(friendCount?.pending_requests_count ?? 0) > 0 && (
                <Box
                  position="absolute"
                  top={-6}
                  right={-6}
                  minWidth={22}
                  height={22}
                  borderRadius="full"
                  background="primary"
                  justifyContent="center"
                  alignItems="center"
                  paddingX="xs"
                >
                  <Text
                    variant="caption"
                    size="sm"
                    weight="semibold"
                    color={isDark ? 'textInverse' : 'textOnPrimary'}
                  >
                    {friendCount?.pending_requests_count}
                  </Text>
                </Box>
              )}
            </Pressable>

            <Pressable
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                paddingVertical: 14,
                paddingHorizontal: 20,
                borderRadius: 12,
                gap: 8,
                backgroundColor: colors.primary,
              }}
              onPress={handleAddFriendPress}
            >
              <Icon
                name="person.badge.plus"
                size={18}
                rawColor={isDark ? '#000' : '#fff'}
              />
              <Text
                variant="body"
                weight="semibold"
                color={isDark ? 'textInverse' : 'textOnPrimary'}
              >
                Add Friend
              </Text>
            </Pressable>
          </HStack>

          {/* Top 5 Anime Collection */}
          <CollectionPreviewSection
            templateKey="top_5_anime"
            isOwnProfile={true}
            onSetup={() => router.push('/collections/top_5_anime')}
            onEdit={() => router.push('/collections/top_5_anime')}
          />
        </SafeAreaView>
      </ScrollView>
    </Box>
  );
}

export default withRefreshable(ProfileScreen);
