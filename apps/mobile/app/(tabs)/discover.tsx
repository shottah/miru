import { Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { Box, H1, Text, HStack, Icon, useTheme } from '@miru/shared/design-system';
import { SearchBar } from '@/components/anime/search-bar';
import { FilterBar } from '@/components/anime/filter-bar';
import { AnimeGrid } from '@/components/anime/anime-grid';
import { UserList } from '@/components/users';
import { useAnimeSearch } from '@/hooks/use-anime-search';
import { useUserSearch } from '@/hooks/use-user-search';
import { withRefreshable, RefreshableProps } from '@/hoc/with-refreshable';
import type { AnimeMedia } from '@miru/shared';
import type { UserSearchResult } from '@/types/users';

type SearchMode = 'anime' | 'users';

function DiscoverScreen({ refreshControl, registerRefresh }: RefreshableProps) {
  const router = useRouter();
  const { colors, colorMode } = useTheme();
  const isDark = colorMode === 'dark';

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
    <Box flex={1} background="background">
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <Box paddingBottom="sm">
          <Box paddingX="lg" paddingTop="sm" paddingBottom="xs">
            <H1>Discover</H1>
          </Box>

          {/* Mode Toggle */}
          <Box marginBottom="sm">
            <HStack
              paddingX="lg"
              style={{ borderBottomWidth: 1, borderBottomColor: 'rgba(128,128,128,0.2)' }}
            >
            <Pressable
              style={[
                {
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  marginRight: 8,
                  borderBottomWidth: 2,
                  borderBottomColor: 'transparent',
                },
                searchMode === 'anime' && { borderBottomColor: colors.primary },
              ]}
              onPress={() => handleModeChange('anime')}
            >
              <Text
                variant="body"
                weight="medium"
                style={[
                  { opacity: 0.7 },
                  searchMode === 'anime' && { color: colors.primary, opacity: 1 },
                ]}
              >
                Anime
              </Text>
            </Pressable>
            <Pressable
              style={[
                {
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  marginRight: 8,
                  borderBottomWidth: 2,
                  borderBottomColor: 'transparent',
                },
                searchMode === 'users' && { borderBottomColor: colors.primary },
              ]}
              onPress={() => handleModeChange('users')}
            >
              <Text
                variant="body"
                weight="medium"
                style={[
                  { opacity: 0.7 },
                  searchMode === 'users' && { color: colors.primary, opacity: 1 },
                ]}
              >
                Users
              </Text>
            </Pressable>
            </HStack>
          </Box>

          {/* Search bar with optional QR button for users mode */}
          <Box paddingRight="lg">
            <HStack alignY="center">
              <Box flex={1}>
                <SearchBar
                  value={currentQuery}
                  onChangeText={handleSearch}
                  placeholder={searchPlaceholder}
                />
              </Box>
              {searchMode === 'users' && (
                <Pressable
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                  }}
                  onPress={handleScanQR}
                >
                  <Icon name="qrcode.viewfinder" size={24} color="primary" />
                </Pressable>
              )}
            </HStack>
          </Box>

          {/* Only show filter bar for anime search */}
          {searchMode === 'anime' && (
            <FilterBar
              filters={filters}
              options={filterOptions}
              onFilterChange={setFilters}
            />
          )}

          {currentError && (
            <Box
              marginX="lg"
              marginTop="sm"
              padding="md"
              background="errorSubtle"
              borderRadius="md"
            >
              <Text variant="body" size="sm" color="error">
                {currentError}
              </Text>
            </Box>
          )}
        </Box>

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
    </Box>
  );
}

export default withRefreshable(DiscoverScreen);
