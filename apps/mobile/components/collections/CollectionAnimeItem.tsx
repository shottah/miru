import { memo, useCallback, useMemo } from 'react';
import { StyleSheet, View, Pressable, Text } from 'react-native';
import { Image } from 'expo-image';

import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { StarRatingBadge } from '@/components/anime/star-rating-badge';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { AnimeMedia, LibraryInteraction } from '@miru/shared';

interface CollectionAnimeItemProps {
  anime: AnimeMedia;
  interactions?: LibraryInteraction; // For showing interaction badges
  rank?: number; // 1-5, shown as badge
  isSelected?: boolean; // For selection mode
  showCheckbox?: boolean; // Selection mode
  showRank?: boolean; // Preview mode
  onPress?: () => void;
  compact?: boolean; // Compact mode for preview (smaller height)
  disabled?: boolean; // Disabled state (dimmed)
  disabledReason?: string; // Reason for being disabled
}

// Rank badge colors
function getRankColor(rank: number): string {
  switch (rank) {
    case 1:
      return '#FFD700'; // Gold
    case 2:
      return '#C0C0C0'; // Silver
    case 3:
      return '#CD7F32'; // Bronze
    default:
      return '#FFFFFF'; // White for 4-5
  }
}

function getRankBackgroundColor(rank: number, isDark: boolean): string {
  switch (rank) {
    case 1:
      return '#FFD70030'; // Gold with opacity
    case 2:
      return '#C0C0C030'; // Silver with opacity
    case 3:
      return '#CD7F3230'; // Bronze with opacity
    default:
      return isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)';
  }
}

export const CollectionAnimeItem = memo(function CollectionAnimeItem({
  anime,
  interactions,
  rank,
  isSelected = false,
  showCheckbox = false,
  showRank = false,
  onPress,
  compact = false,
  disabled = false,
  disabledReason,
}: CollectionAnimeItemProps) {
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const title = useMemo(
    () => anime.title.english || anime.title.romaji || anime.title.native || 'Unknown',
    [anime.title.english, anime.title.romaji, anime.title.native]
  );

  const coverUrl = anime.coverImage?.large || anime.coverImage?.medium;
  const score = anime.averageScore;

  // Build interaction badges text
  const interactionBadges = useMemo(() => {
    if (!interactions) return null;
    const badges: string[] = [];
    if (interactions.is_liked) badges.push('Liked');
    if (interactions.is_watched) badges.push('Watched');
    if (interactions.is_watchlisted) badges.push('Watchlist');
    return badges.length > 0 ? badges.join(' • ') : null;
  }, [interactions]);

  const handlePress = useCallback(() => {
    if (!disabled) {
      onPress?.();
    }
  }, [onPress, disabled]);

  const placeholderStyle = useMemo(
    () => [
      compact ? styles.placeholderCompact : styles.placeholder,
      { backgroundColor: `${textColor}20` },
    ],
    [textColor, compact]
  );

  const containerStyle = useMemo(
    () => [
      styles.container,
      compact && styles.containerCompact,
      isSelected && { backgroundColor: `${tintColor}15` },
      disabled && styles.containerDisabled,
    ],
    [compact, isSelected, tintColor, disabled]
  );

  const imageContainerStyle = compact ? styles.imageContainerCompact : styles.imageContainer;
  const imageStyle = compact ? styles.imageCompact : styles.image;

  return (
    <Pressable style={containerStyle} onPress={handlePress} disabled={!onPress}>
      {/* Rank Badge (left side) */}
      {showRank && rank !== undefined && (
        <View
          style={[
            styles.rankBadge,
            compact && styles.rankBadgeCompact,
            { backgroundColor: getRankBackgroundColor(rank, isDark) },
          ]}
        >
          <Text
            style={[
              styles.rankText,
              compact && styles.rankTextCompact,
              { color: getRankColor(rank) },
              rank > 3 && { color: textColor },
            ]}
          >
            #{rank}
          </Text>
        </View>
      )}

      {/* Cover Image */}
      <View style={imageContainerStyle}>
        {coverUrl ? (
          <Image
            source={{ uri: coverUrl }}
            style={imageStyle}
            contentFit="cover"
            transition={200}
            placeholder={anime.coverImage?.color ? { blurhash: anime.coverImage.color } : undefined}
          />
        ) : (
          <View style={placeholderStyle} />
        )}
      </View>

      {/* Content */}
      <View style={styles.content}>
        <ThemedText style={[styles.title, compact && styles.titleCompact]} numberOfLines={2}>
          {title}
        </ThemedText>

        {/* Score Badge */}
        {score && (
          <View style={styles.scoreBadge}>
            <StarRatingBadge score={score} size="small" />
          </View>
        )}

        {/* Interaction Badges */}
        {interactionBadges && (
          <ThemedText style={[styles.interactionText, { color: `${textColor}60` }]}>
            {interactionBadges}
          </ThemedText>
        )}

        {/* Disabled Reason */}
        {disabled && disabledReason && (
          <ThemedText style={[styles.disabledReason, { color: `${textColor}50` }]}>
            {disabledReason}
          </ThemedText>
        )}
      </View>

      {/* Checkbox (right side) */}
      {showCheckbox && (
        <View style={styles.checkboxContainer}>
          {isSelected ? (
            <View style={[styles.checkbox, styles.checkboxSelected, { backgroundColor: tintColor }]}>
              <IconSymbol name="checkmark" size={16} color="#fff" />
            </View>
          ) : (
            <View
              style={[
                styles.checkbox,
                { borderColor: `${textColor}40`, backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)' },
              ]}
            />
          )}
        </View>
      )}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    gap: 12,
    minHeight: 72,
  },
  containerCompact: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    gap: 10,
    minHeight: 56,
  },
  containerDisabled: {
    opacity: 0.5,
  },
  rankBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankBadgeCompact: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  rankText: {
    fontSize: 14,
    fontWeight: '700',
  },
  rankTextCompact: {
    fontSize: 12,
  },
  imageContainer: {
    width: 48,
    height: 72,
    borderRadius: 6,
    overflow: 'hidden',
  },
  imageContainerCompact: {
    width: 40,
    height: 60,
    borderRadius: 4,
    overflow: 'hidden',
  },
  image: {
    width: 48,
    height: 72,
  },
  imageCompact: {
    width: 40,
    height: 60,
  },
  placeholder: {
    width: 48,
    height: 72,
    borderRadius: 6,
  },
  placeholderCompact: {
    width: 40,
    height: 60,
    borderRadius: 4,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: 6,
  },
  title: {
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 20,
  },
  titleCompact: {
    fontSize: 14,
    lineHeight: 18,
  },
  scoreBadge: {
    alignSelf: 'flex-start',
  },
  interactionText: {
    fontSize: 12,
  },
  disabledReason: {
    fontSize: 11,
    fontStyle: 'italic',
  },
  checkboxContainer: {
    width: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    borderWidth: 0,
  },
});
