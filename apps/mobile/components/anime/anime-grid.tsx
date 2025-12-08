import { memo, useCallback } from 'react';
import { StyleSheet, FlatList, ActivityIndicator, ListRenderItemInfo, RefreshControlProps } from 'react-native';

import { Box, Text, Icon, useTheme } from '@miru/shared/design-system';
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
  const { colors } = useTheme();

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
      <Box paddingY="lg" alignItems="center">
        <ActivityIndicator size="small" color={colors.primary} />
      </Box>
    );
  }, [isLoadingMore, colors.primary]);

  const renderEmpty = useCallback(() => {
    if (isLoading) {
      return (
        <Box flex={1} alignItems="center" justifyContent="center" paddingTop="3xl" paddingX="2xl">
          <ActivityIndicator size="large" color={colors.primary} />
        </Box>
      );
    }

    return (
      <Box flex={1} alignItems="center" justifyContent="center" paddingTop="3xl" paddingX="2xl">
        <Icon name="books.vertical" size="xl" color="textTertiary" />
        <Text variant="body" color="textSecondary" align="center" style={{ marginTop: 12, opacity: 0.6 }}>
          {emptyMessage}
        </Text>
      </Box>
    );
  }, [isLoading, emptyMessage, colors.primary]);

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
    paddingBottom: 120, // Account for bottom navigation
    flexGrow: 1,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
});
