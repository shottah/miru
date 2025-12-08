import { useCallback, useEffect, memo, useRef } from 'react';
import {
  FlatList,
  ActivityIndicator,
  ListRenderItemInfo,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { Box, H1, Text, VStack, Icon, useTheme } from '@miru/shared/design-system';
import { AnimeCard, CARD_HEIGHT } from '@/components/anime/anime-card';
import { SortPillBar } from '@/components/library/sort-pill-bar';
import { withRefreshable, RefreshableProps } from '@/hoc/with-refreshable';
import { useLibrary } from '@/hooks/use-library';
import { useAuth } from '@/hooks/use-auth';
import type { LibraryItem, AnimeMedia, SortPillState } from '@miru/shared';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// Memoized card wrapper to prevent re-renders when only order changes
interface LibraryCardProps {
  anime: AnimeMedia;
  interactions: LibraryItem['interactions'];
  onPressId: (id: number) => void;
}

const LibraryCard = memo(
  function LibraryCard({ anime, interactions, onPressId }: LibraryCardProps) {
    const handlePress = useCallback(
      (a: AnimeMedia) => onPressId(a.id),
      [onPressId]
    );
    return <AnimeCard anime={anime} onPress={handlePress} interactions={interactions} />;
  },
  (prev, next) =>
    prev.anime.id === next.anime.id &&
    prev.interactions.is_liked === next.interactions.is_liked &&
    prev.interactions.is_watched === next.interactions.is_watched &&
    prev.interactions.is_watchlisted === next.interactions.is_watchlisted
);

function LibraryScreen({ refreshControl, registerRefresh }: RefreshableProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { colors } = useTheme();
  const prevSortStateRef = useRef<SortPillState[] | null>(null);

  const {
    sortedItems,
    isLoading,
    error,
    sortState,
    cyclePill,
    refresh,
  } = useLibrary();

  // Register refresh function
  useEffect(() => {
    registerRefresh(refresh);
  }, [refresh, registerRefresh]);

  // Animate layout changes when sort state changes
  useEffect(() => {
    if (prevSortStateRef.current !== null && prevSortStateRef.current !== sortState) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    }
    prevSortStateRef.current = sortState;
  }, [sortState]);

  // Stable callback that only depends on router (which is stable)
  // Use full-screen modal for library items
  const handleAnimeIdPress = useCallback(
    (id: number) => {
      router.push(`/anime-detail/${id}` as any);
    },
    [router]
  );

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<LibraryItem>) => (
      <LibraryCard
        anime={item.anime}
        interactions={item.interactions}
        onPressId={handleAnimeIdPress}
      />
    ),
    [handleAnimeIdPress]
  );

  const keyExtractor = useCallback((item: LibraryItem) => item.anime.id.toString(), []);

  const getItemLayout = useCallback(
    (_data: ArrayLike<LibraryItem> | null | undefined, index: number) => ({
      length: CARD_HEIGHT + 12,
      offset: (CARD_HEIGHT + 12) * Math.floor(index / 2),
      index,
    }),
    []
  );

  const renderEmpty = useCallback(() => {
    if (isLoading) {
      return (
        <Box flex={1} justifyContent="center" alignItems="center" paddingTop="5xl">
          <ActivityIndicator size="large" color={colors.primary} />
        </Box>
      );
    }

    if (!isAuthenticated) {
      return (
        <VStack space="md" align="center" paddingTop="5xl" paddingX="4xl">
          <Icon name="person.crop.circle" size={48} color="textTertiary" />
          <Text variant="body" size="lg" weight="semibold" align="center" style={{ marginTop: 8 }}>
            Sign in to see your library
          </Text>
          <Text variant="body" color="textSecondary" align="center">
            Like, watch, or add anime to your watchlist to see them here.
          </Text>
        </VStack>
      );
    }

    return (
      <VStack space="md" align="center" paddingTop="5xl" paddingX="4xl">
        <Icon name="books.vertical" size={48} color="textTertiary" />
        <Text variant="body" size="lg" weight="semibold" align="center" style={{ marginTop: 8 }}>
          Your library is empty
        </Text>
        <Text variant="body" color="textSecondary" align="center">
          Anime you like, watch, or add to your watchlist will appear here.
        </Text>
      </VStack>
    );
  }, [isLoading, isAuthenticated, colors.primary]);

  return (
    <Box flex={1} background="background">
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <VStack space="sm" paddingBottom="sm">
          <Box paddingX="lg" paddingTop="sm">
            <H1>Library</H1>
          </Box>
          <SortPillBar sortState={sortState} onCyclePill={cyclePill} />
          {error && (
            <Box
              marginX="lg"
              marginTop="sm"
              padding="md"
              background="errorSubtle"
              borderRadius="md"
            >
              <Text variant="body" size="sm" color="error">
                {error}
              </Text>
            </Box>
          )}
        </VStack>

        <FlatList
          data={sortedItems}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          numColumns={2}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingBottom: 120,
            flexGrow: 1,
          }}
          columnWrapperStyle={sortedItems.length > 0 ? { justifyContent: 'space-between', marginBottom: 12 } : undefined}
          refreshControl={refreshControl}
          ListEmptyComponent={renderEmpty}
          getItemLayout={getItemLayout}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          windowSize={10}
          initialNumToRender={6}
        />
      </SafeAreaView>
    </Box>
  );
}

export default withRefreshable(LibraryScreen);
