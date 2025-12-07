import { StyleSheet, View, Pressable, Image, ScrollView } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { AnimeMedia } from '@miru/shared';

const RANK_COLORS: Record<number, string> = {
  1: '#FFD700', // Gold
  2: '#C0C0C0', // Silver
  3: '#CD7F32', // Bronze
};

interface CollectionSlotsGridProps {
  slots: (number | null)[];
  getAnimeForSlot: (index: number) => AnimeMedia | null;
  onSlotTap: (index: number) => void;
  onClearSlot: (index: number) => void;
}

export function CollectionSlotsGrid({
  slots,
  getAnimeForSlot,
  onSlotTap,
  onClearSlot,
}: CollectionSlotsGridProps) {
  const textColor = useThemeColor({}, 'text');
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <ScrollView
      style={styles.list}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
    >
      {slots.map((_, index) => {
        const anime = getAnimeForSlot(index);
        const isEmpty = !anime;
        const rank = index + 1;
        const rankColor = RANK_COLORS[rank] || textColor;
        const coverUrl = anime?.coverImage?.large || anime?.coverImage?.medium;
        const title = anime?.title?.english || anime?.title?.romaji || 'Unknown';

        return (
          <Pressable
            key={`slot-${index}`}
            style={[
              styles.container,
              { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' },
            ]}
            onPress={() => onSlotTap(index)}
          >
            {/* Rank Badge */}
            <View style={styles.rankBadge}>
              <ThemedText style={[styles.rankText, { color: rankColor }]}>
                {rank}
              </ThemedText>
            </View>

            {isEmpty ? (
              // Empty state
              <View
                style={[
                  styles.emptyPlaceholder,
                  { borderColor: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)' },
                ]}
              >
                <IconSymbol name="plus" size={20} color={`${textColor}40`} />
              </View>
            ) : (
              // Filled state - cover image
              <View style={styles.coverContainer}>
                {coverUrl ? (
                  <Image source={{ uri: coverUrl }} style={styles.coverImage} />
                ) : (
                  <View
                    style={[
                      styles.coverPlaceholder,
                      { backgroundColor: isDark ? '#333' : '#e0e0e0' },
                    ]}
                  >
                    <IconSymbol name="photo" size={16} color={`${textColor}40`} />
                  </View>
                )}
              </View>
            )}

            {/* Title or "Tap to add" */}
            <View style={styles.titleContainer}>
              <ThemedText
                style={[styles.titleText, isEmpty && { color: `${textColor}50` }]}
                numberOfLines={2}
              >
                {isEmpty ? 'Tap to add anime' : title}
              </ThemedText>
              {!isEmpty && anime?.seasonYear && (
                <ThemedText style={[styles.subtitleText, { color: `${textColor}60` }]}>
                  {anime.seasonYear}
                </ThemedText>
              )}
            </View>

            {/* Clear button */}
            {!isEmpty && (
              <View style={styles.actionContainer}>
                <Pressable
                  style={[styles.clearButton, { backgroundColor: isDark ? '#333' : '#e0e0e0' }]}
                  onPress={(e) => {
                    e.stopPropagation();
                    onClearSlot(index);
                  }}
                  hitSlop={8}
                >
                  <IconSymbol name="xmark" size={12} color={textColor} />
                </Pressable>
              </View>
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 12,
    gap: 12,
  },
  rankBadge: {
    width: 28,
    alignItems: 'center',
  },
  rankText: {
    fontSize: 18,
    fontWeight: '700',
  },
  emptyPlaceholder: {
    width: 60,
    height: 85,
    borderRadius: 8,
    borderWidth: 2,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverContainer: {
    width: 60,
    height: 85,
    borderRadius: 8,
    overflow: 'hidden',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  coverPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  titleText: {
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 20,
  },
  subtitleText: {
    fontSize: 13,
    marginTop: 2,
  },
  actionContainer: {
    alignItems: 'center',
  },
  clearButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
