import { useCallback, useState, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Pressable,
  TextInput,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { SortPillBar } from '@/components/library/sort-pill-bar';
import { CollectionAnimeItem } from '@/components/collections';
import { useCollection } from '@/hooks/use-collection';
import { useLibrary } from '@/hooks/use-library';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { triggerLightHaptic } from '@/utils/haptics';
import type { LibraryItem } from '@miru/shared';

export default function SelectionScreen() {
  const { key, slot } = useLocalSearchParams<{ key: string; slot: string }>();
  const router = useRouter();
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const slotIndex = parseInt(slot || '0', 10);

  const [searchQuery, setSearchQuery] = useState('');

  // Collection hook for getting current slots
  const { slots, setSlot, template } = useCollection({ templateKey: key || '' });

  // Library hook for getting anime list
  const {
    sortedItems,
    sortState,
    cyclePill,
    isLoading,
    error,
  } = useLibrary();

  // Get IDs of anime already in other slots (to disable them)
  const disabledIds = useMemo(() => {
    const ids = new Set<number>();
    slots.forEach((id, index) => {
      if (id !== null && index !== slotIndex) {
        ids.add(id);
      }
    });
    return ids;
  }, [slots, slotIndex]);

  // Filter items by search query
  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return sortedItems;

    const query = searchQuery.toLowerCase();
    return sortedItems.filter((item) => {
      const title =
        item.anime.title?.english?.toLowerCase() ||
        item.anime.title?.romaji?.toLowerCase() ||
        '';
      return title.includes(query);
    });
  }, [sortedItems, searchQuery]);

  const handleBack = useCallback(() => {
    triggerLightHaptic();
    router.back();
  }, [router]);

  const handleSelectAnime = useCallback(
    (animeId: number) => {
      triggerLightHaptic();
      setSlot(slotIndex, animeId);
      router.back();
    },
    [setSlot, slotIndex, router]
  );

  const renderItem = useCallback(
    ({ item }: { item: LibraryItem }) => {
      const isDisabled = disabledIds.has(item.anime.id);
      const disabledSlot = isDisabled
        ? slots.findIndex((id) => id === item.anime.id) + 1
        : null;

      return (
        <CollectionAnimeItem
          anime={item.anime}
          interactions={item.interactions}
          onPress={() => handleSelectAnime(item.anime.id)}
          disabled={isDisabled}
          disabledReason={disabledSlot ? `In slot ${disabledSlot}` : undefined}
        />
      );
    },
    [disabledIds, slots, handleSelectAnime]
  );

  const keyExtractor = useCallback((item: LibraryItem) => item.anime.id.toString(), []);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={handleBack} style={styles.backButton} hitSlop={8}>
            <IconSymbol name="chevron.left" size={24} color={textColor} />
          </Pressable>
          <ThemedText style={styles.headerTitle}>
            Select for Position #{slotIndex + 1}
          </ThemedText>
          <View style={styles.headerSpacer} />
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View
            style={[
              styles.searchBar,
              {
                backgroundColor: isDark
                  ? 'rgba(255,255,255,0.08)'
                  : 'rgba(0,0,0,0.05)',
              },
            ]}
          >
            <IconSymbol name="magnifyingglass" size={18} color={`${textColor}60`} />
            <TextInput
              style={[styles.searchInput, { color: textColor }]}
              placeholder="Search your library..."
              placeholderTextColor={`${textColor}50`}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => setSearchQuery('')}>
                <IconSymbol name="xmark.circle.fill" size={18} color={`${textColor}40`} />
              </Pressable>
            )}
          </View>
        </View>

        {/* Sort Pills */}
        <View style={styles.sortContainer}>
          <SortPillBar sortState={sortState} onCyclePill={cyclePill} />
        </View>

        {/* Error Message */}
        {error && (
          <View style={styles.errorContainer}>
            <ThemedText style={styles.errorText}>{error}</ThemedText>
          </View>
        )}

        {/* Loading State */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={tintColor} />
          </View>
        ) : filteredItems.length === 0 ? (
          <View style={styles.emptyContainer}>
            <ThemedText style={[styles.emptyText, { color: `${textColor}60` }]}>
              {searchQuery
                ? 'No anime found matching your search'
                : 'Add anime to your library first'}
            </ThemedText>
          </View>
        ) : (
          <FlatList
            data={filteredItems}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 12,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 44,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 0,
  },
  sortContainer: {
    paddingBottom: 8,
  },
  errorContainer: {
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 12,
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    borderRadius: 8,
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
});
