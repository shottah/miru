import { memo, useCallback, useMemo } from 'react';
import { StyleSheet, FlatList, View, ActivityIndicator, ListRenderItemInfo, RefreshControlProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import { AnimeCard, CARD_HEIGHT } from './anime-card';
import type { AnimeMedia } from '@miru/shared';

interface AnimeGridProps {
  data: AnimeMedia[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  onEndReached: () => void;
  onAnimePress: (anime: AnimeMedia) => void;
  emptyMessage?: string;
  ListHeaderComponent?: React.ComponentType | React.ReactElement | null;
  refreshControl?: React.ReactElement<RefreshControlProps>;
}

export const AnimeGrid = memo(function AnimeGrid({
  data,
  isLoading,
  isLoadingMore,
  hasMore,
  onEndReached,
  onAnimePress,
  emptyMessage = 'No anime found. Try searching for something!',
  ListHeaderComponent,
  refreshControl,
}: AnimeGridProps) {
  const tintColor = useThemeColor({}, 'tint');
  const textColor = useThemeColor({}, 'text');

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<AnimeMedia>) => (
      <AnimeCard anime={item} onPress={onAnimePress} />
    ),
    [onAnimePress]
  );

  const keyExtractor = useCallback(
    (item: AnimeMedia) => item.id.toString(),
    []
  );

  const renderFooter = useCallback(() => {
    if (!isLoadingMore) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color={tintColor} />
      </View>
    );
  }, [isLoadingMore, tintColor]);

  const renderEmpty = useCallback(() => {
    if (isLoading) {
      return (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color={tintColor} />
        </View>
      );
    }

    return (
      <View style={styles.emptyContainer}>
        <ThemedText style={styles.emptyText}>{emptyMessage}</ThemedText>
      </View>
    );
  }, [isLoading, emptyMessage, tintColor]);

  const getItemLayout = useCallback(
    (_data: ArrayLike<AnimeMedia> | null | undefined, index: number) => ({
      length: CARD_HEIGHT + 12, // card height + gap
      offset: (CARD_HEIGHT + 12) * Math.floor(index / 2),
      index,
    }),
    []
  );

  const handleEndReached = useCallback(() => {
    if (!isLoadingMore && hasMore) {
      onEndReached();
    }
  }, [isLoadingMore, hasMore, onEndReached]);

  return (
    <FlatList
      data={data}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      numColumns={2}
      contentContainerStyle={styles.content}
      columnWrapperStyle={styles.row}
      refreshControl={refreshControl}
      ListHeaderComponent={ListHeaderComponent}
      ListFooterComponent={renderFooter}
      ListEmptyComponent={renderEmpty}
      onEndReached={handleEndReached}
      onEndReachedThreshold={0.5}
      getItemLayout={getItemLayout}
      showsVerticalScrollIndicator={false}
      removeClippedSubviews={true}
      maxToRenderPerBatch={10}
      windowSize={10}
      initialNumToRender={6}
    />
  );
});

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    paddingBottom: 120, // Account for floating dock
    flexGrow: 1,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  footer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 40,
  },
  emptyText: {
    textAlign: 'center',
    opacity: 0.6,
  },
});
