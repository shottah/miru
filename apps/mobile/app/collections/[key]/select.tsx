import { useCallback, useState, useMemo } from 'react';
import {
  Pressable,
  TextInput,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

import {
  Box,
  Text,
  HStack,
  Icon,
  useTheme,
} from '@miru/shared/design-system';
import { SortPillBar } from '@/components/library/sort-pill-bar';
import { CollectionAnimeItem } from '@/components/collections';
import { useCollection } from '@/hooks/use-collection';
import { useLibrary } from '@/hooks/use-library';
import { triggerLightHaptic } from '@/utils/haptics';
import type { LibraryItem } from '@miru/shared';

export default function SelectionScreen() {
  const { key, slot } = useLocalSearchParams<{ key: string; slot: string }>();
  const router = useRouter();
  const { colors, colorMode } = useTheme();
  const isDark = colorMode === 'dark';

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
    <Box flex={1} background="background">
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        {/* Header */}
        <HStack alignY="center" paddingX="xs" paddingY="sm">
          <Pressable onPress={handleBack} hitSlop={8} style={{ width: 44, height: 44, justifyContent: 'center', alignItems: 'center' }}>
            <Icon name="chevron.left" size={24} color="text" />
          </Pressable>
          <Text variant="body" weight="semibold" style={{ flex: 1, textAlign: 'center', fontSize: 18 }}>
            Select for Position #{slotIndex + 1}
          </Text>
          <Box width={44} />
        </HStack>

        {/* Search Bar */}
        <Box paddingX="md" paddingBottom="xs">
          <HStack
            alignY="center"
            paddingX="sm"
            paddingY="sm"
            borderRadius="md"
            space="xs"
            style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)' }}
          >
            <Icon name="magnifyingglass" size={18} rawColor={`${colors.text}60`} />
            <TextInput
              style={{ flex: 1, fontSize: 16, color: colors.text, paddingVertical: 0 }}
              placeholder="Search your library..."
              placeholderTextColor={`${colors.text}50`}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => setSearchQuery('')}>
                <Icon name="xmark.circle.fill" size={18} rawColor={`${colors.text}40`} />
              </Pressable>
            )}
          </HStack>
        </Box>

        {/* Sort Pills */}
        <Box paddingBottom="xs">
          <SortPillBar sortState={sortState} onCyclePill={cyclePill} />
        </Box>

        {/* Error Message */}
        {error && (
          <Box marginX="md" marginBottom="xs" padding="sm" borderRadius="md" backgroundColor="rgba(255, 59, 48, 0.1)">
            <Text style={{ color: '#FF3B30', fontSize: 14 }}>{error}</Text>
          </Box>
        )}

        {/* Loading State */}
        {isLoading ? (
          <Box flex={1} justifyContent="center" alignItems="center">
            <ActivityIndicator size="large" color={colors.primary} />
          </Box>
        ) : filteredItems.length === 0 ? (
          <Box flex={1} justifyContent="center" alignItems="center" paddingX="xl">
            <Text color="textSecondary" align="center" variant="body" style={{ fontSize: 16 }}>
              {searchQuery
                ? 'No anime found matching your search'
                : 'Add anime to your library first'}
            </Text>
          </Box>
        ) : (
          <FlatList
            data={filteredItems}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
            showsVerticalScrollIndicator={false}
          />
        )}
      </SafeAreaView>
    </Box>
  );
}
