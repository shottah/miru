import { useCallback, useEffect, memo, useRef } from 'react';
import {
  StyleSheet,
  View,
  FlatList,
  ActivityIndicator,
  ListRenderItemInfo,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { AnimeCard, CARD_HEIGHT } from '@/components/anime/anime-card';
import { SortPillBar } from '@/components/library/sort-pill-bar';
import { withRefreshable, RefreshableProps } from '@/hoc/with-refreshable';
import { useLibrary } from '@/hooks/use-library';
import { useAuth } from '@/hooks/use-auth';
import { useThemeColor } from '@/hooks/use-theme-color';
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
  const tintColor = useThemeColor({}, 'tint');
  const textColor = useThemeColor({}, 'text');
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
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color={tintColor} />
        </View>
      );
    }

    if (!isAuthenticated) {
      return (
        <View style={styles.emptyContainer}>
          <IconSymbol name="person.crop.circle" size={48} color={`${textColor}66`} />
          <ThemedText style={styles.emptyTitle}>Sign in to see your library</ThemedText>
          <ThemedText style={styles.emptyText}>
            Like, watch, or add anime to your watchlist to see them here.
          </ThemedText>
        </View>
      );
    }

    return (
      <View style={styles.emptyContainer}>
        <IconSymbol name="books.vertical" size={48} color={`${textColor}66`} />
        <ThemedText style={styles.emptyTitle}>Your library is empty</ThemedText>
        <ThemedText style={styles.emptyText}>
          Anime you like, watch, or add to your watchlist will appear here.
        </ThemedText>
      </View>
    );
  }, [isLoading, isAuthenticated, tintColor, textColor]);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <ThemedText type="title" style={styles.title}>
            Library
          </ThemedText>
          <SortPillBar sortState={sortState} onCyclePill={cyclePill} />
          {error && (
            <View style={styles.errorContainer}>
              <ThemedText style={styles.errorText}>{error}</ThemedText>
            </View>
          )}
        </View>

        <FlatList
          data={sortedItems}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          numColumns={2}
          contentContainerStyle={styles.content}
          columnWrapperStyle={sortedItems.length > 0 ? styles.row : undefined}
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
    </ThemedView>
  );
}

export default withRefreshable(LibraryScreen);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingBottom: 8,
    gap: 8,
  },
  title: {
    paddingHorizontal: 16,
    paddingTop: 8,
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
  content: {
    paddingHorizontal: 16,
    paddingBottom: 120,
    flexGrow: 1,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 40,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 8,
  },
  emptyText: {
    textAlign: 'center',
    opacity: 0.6,
  },
});
