import { StyleSheet, ScrollView, Pressable, View, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useCallback } from 'react';
import { useRouter } from 'expo-router';

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { ProfileHeader } from '@/components/settings';
import { CollectionPreviewSection } from '@/components/collections';
import { useAuth } from '@/context/auth-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useFriends } from '@/hooks/use-friends';
import { Colors } from '@/constants/theme';
import { withRefreshable, RefreshableProps } from '@/hoc/with-refreshable';

function ProfileScreen({ refreshControl, registerRefresh }: RefreshableProps) {
  const { user } = useAuth();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';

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
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={refreshControl}
      >
        <SafeAreaView style={styles.safeArea} edges={['top']}>
          <View style={styles.header}>
            <Pressable
              style={styles.settingsButton}
              onPress={handleSettingsPress}
              hitSlop={8}
            >
              <IconSymbol name="gearshape.fill" size={24} color={colors.icon} />
            </Pressable>
            <ThemedText type="title" style={styles.headerTitle}>Profile</ThemedText>
          </View>

          <ProfileHeader
            email={user?.email}
            username={user?.username}
            memberSince={user?.created_at}
          />

          {/* Friends Section */}
          <View style={styles.friendsSection}>
            <Pressable
              style={[
                styles.friendsCount,
                { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' },
              ]}
              onPress={handleFriendsPress}
            >
              {isLoadingCount ? (
                <ActivityIndicator size="small" color={colors.tint} />
              ) : (
                <>
                  <ThemedText style={[styles.friendsNumber, { color: colors.tint }]}>
                    {friendCount?.friends_count ?? 0}
                  </ThemedText>
                  <ThemedText style={styles.friendsLabel}>Friends</ThemedText>
                </>
              )}
              {(friendCount?.pending_requests_count ?? 0) > 0 && (
                <View style={[styles.badge, { backgroundColor: colors.tint }]}>
                  <ThemedText style={styles.badgeText} lightColor="#fff" darkColor="#000">
                    {friendCount?.pending_requests_count}
                  </ThemedText>
                </View>
              )}
            </Pressable>

            <Pressable
              style={[
                styles.addFriendButton,
                { backgroundColor: colors.tint },
              ]}
              onPress={handleAddFriendPress}
            >
              <IconSymbol name="person.badge.plus" size={18} color={isDark ? '#000' : '#fff'} />
              <ThemedText
                style={styles.addFriendText}
                lightColor="#fff"
                darkColor="#000"
              >
                Add Friend
              </ThemedText>
            </Pressable>
          </View>

          {/* Top 5 Anime Collection */}
          <CollectionPreviewSection
            templateKey="top_5_anime"
            isOwnProfile={true}
            onSetup={() => router.push('/collections/top_5_anime')}
            onEdit={() => router.push('/collections/top_5_anime')}
          />
        </SafeAreaView>
      </ScrollView>
    </ThemedView>
  );
}

export default withRefreshable(ProfileScreen);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  settingsButton: {
    padding: 4,
    marginRight: 12,
  },
  headerTitle: {
    flex: 1,
  },
  friendsSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
    paddingHorizontal: 4,
  },
  friendsCount: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
    position: 'relative',
  },
  friendsNumber: {
    fontSize: 20,
    fontWeight: '700',
  },
  friendsLabel: {
    fontSize: 15,
    opacity: 0.8,
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -6,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  addFriendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
  },
  addFriendText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
