import { StyleSheet, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { SearchBar } from '@/components/anime/search-bar';
import { FilterBar } from '@/components/anime/filter-bar';
import { AnimeGrid } from '@/components/anime/anime-grid';
import { UserList } from '@/components/users';
import { useAnimeSearch } from '@/hooks/use-anime-search';
import { useUserSearch } from '@/hooks/use-user-search';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { withRefreshable, RefreshableProps } from '@/hoc/with-refreshable';
import type { AnimeMedia } from '@miru/shared';
import type { UserSearchResult } from '@/types/users';

type SearchMode = 'anime' | 'users';

function DiscoverScreen({ refreshControl, registerRefresh }: RefreshableProps) {
  const router = useRouter();
  const tintColor = useThemeColor({}, 'tint');
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [searchMode, setSearchMode] = useState<SearchMode>('anime');

  // Anime search hook
  const {
    results: animeResults,
    isLoading: isLoadingAnime,
    isLoadingMore: isLoadingMoreAnime,
    error: animeError,
    query: animeQuery,
    filters,
    filterOptions,
    hasMore: hasMoreAnime,
    search: searchAnime,
    setFilters,
    loadMore: loadMoreAnime,
    refresh: refreshAnime,
  } = useAnimeSearch();

  // User search hook
  const {
    results: userResults,
    isLoading: isLoadingUsers,
    isLoadingMore: isLoadingMoreUsers,
    error: userError,
    query: userQuery,
    hasMore: hasMoreUsers,
    search: searchUsers,
    loadMore: loadMoreUsers,
    refresh: refreshUsers,
    sendFriendRequest,
  } = useUserSearch();

  // Current search state based on mode
  const currentQuery = searchMode === 'anime' ? animeQuery : userQuery;
  const currentError = searchMode === 'anime' ? animeError : userError;

  // Handle search input
  const handleSearch = useCallback(
    (text: string) => {
      if (searchMode === 'anime') {
        searchAnime(text);
      } else {
        searchUsers(text);
      }
    },
    [searchMode, searchAnime, searchUsers]
  );

  // Handle refresh
  const handleRefresh = useCallback(async () => {
    if (searchMode === 'anime') {
      await refreshAnime();
    } else {
      await refreshUsers();
    }
  }, [searchMode, refreshAnime, refreshUsers]);

  // Register the refresh function with the HOC
  useEffect(() => {
    registerRefresh(handleRefresh);
  }, [handleRefresh, registerRefresh]);

  const handleAnimePress = useCallback(
    (anime: AnimeMedia) => {
      router.push(`/anime/${anime.id}`);
    },
    [router]
  );

  const handleUserPress = useCallback(
    (user: UserSearchResult) => {
      router.push(`/user/${user.user.id}` as any);
    },
    [router]
  );

  const handleAddFriend = useCallback(
    async (userId: string) => {
      await sendFriendRequest(userId);
    },
    [sendFriendRequest]
  );

  const handleModeChange = useCallback((mode: SearchMode) => {
    setSearchMode(mode);
  }, []);

  const handleScanQR = useCallback(() => {
    router.push('/friends/scan' as any);
  }, [router]);

  const animeEmptyMessage = useMemo(() => {
    const hasActiveFilters = Object.values(filters).some(Boolean);
    return animeQuery || hasActiveFilters
      ? 'No anime found matching your search.'
      : 'Search for anime or apply filters to discover new series!';
  }, [animeQuery, filters]);

  const userEmptyMessage = useMemo(() => {
    return userQuery
      ? 'No users found matching your search.'
      : 'Search for users by username to add friends!';
  }, [userQuery]);

  const searchPlaceholder = searchMode === 'anime'
    ? 'Search anime...'
    : 'Search users by username...';

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <ThemedText type="title" style={styles.title}>
            Discover
          </ThemedText>

          {/* Mode Toggle */}
          <View style={styles.modeToggle}>
            <Pressable
              style={[
                styles.modeButton,
                searchMode === 'anime' && [styles.modeButtonActive, { borderBottomColor: tintColor }],
              ]}
              onPress={() => handleModeChange('anime')}
            >
              <ThemedText
                style={[
                  styles.modeButtonText,
                  searchMode === 'anime' && { color: tintColor },
                ]}
              >
                Anime
              </ThemedText>
            </Pressable>
            <Pressable
              style={[
                styles.modeButton,
                searchMode === 'users' && [styles.modeButtonActive, { borderBottomColor: tintColor }],
              ]}
              onPress={() => handleModeChange('users')}
            >
              <ThemedText
                style={[
                  styles.modeButtonText,
                  searchMode === 'users' && { color: tintColor },
                ]}
              >
                Users
              </ThemedText>
            </Pressable>
          </View>

          {/* Search bar with optional QR button for users mode */}
          <View style={styles.searchRow}>
            <View style={styles.searchBarContainer}>
              <SearchBar
                value={currentQuery}
                onChangeText={handleSearch}
                placeholder={searchPlaceholder}
              />
            </View>
            {searchMode === 'users' && (
              <Pressable
                style={[
                  styles.qrButton,
                  { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' },
                ]}
                onPress={handleScanQR}
              >
                <IconSymbol name="qrcode.viewfinder" size={24} color={tintColor} />
              </Pressable>
            )}
          </View>

          {/* Only show filter bar for anime search */}
          {searchMode === 'anime' && (
            <FilterBar
              filters={filters}
              options={filterOptions}
              onFilterChange={setFilters}
            />
          )}

          {currentError && (
            <View style={styles.errorContainer}>
              <ThemedText style={styles.errorText}>{currentError}</ThemedText>
            </View>
          )}
        </View>

        {/* Content based on search mode */}
        {searchMode === 'anime' ? (
          <AnimeGrid
            data={animeResults}
            isLoading={isLoadingAnime}
            isLoadingMore={isLoadingMoreAnime}
            hasMore={hasMoreAnime}
            onEndReached={loadMoreAnime}
            onAnimePress={handleAnimePress}
            refreshControl={refreshControl}
            emptyMessage={animeEmptyMessage}
          />
        ) : (
          <UserList
            data={userResults}
            isLoading={isLoadingUsers}
            isLoadingMore={isLoadingMoreUsers}
            hasMore={hasMoreUsers}
            onEndReached={loadMoreUsers}
            onUserPress={handleUserPress}
            onAddFriend={handleAddFriend}
            refreshControl={refreshControl}
            emptyMessage={userEmptyMessage}
          />
        )}
      </SafeAreaView>
    </ThemedView>
  );
}

export default withRefreshable(DiscoverScreen);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingBottom: 8,
  },
  title: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  modeToggle: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128,128,128,0.2)',
  },
  modeButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginRight: 8,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  modeButtonActive: {
    borderBottomWidth: 2,
  },
  modeButtonText: {
    fontSize: 15,
    fontWeight: '500',
    opacity: 0.7,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 16,
  },
  searchBarContainer: {
    flex: 1,
  },
  qrButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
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
});
