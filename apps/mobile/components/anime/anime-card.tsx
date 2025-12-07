import { memo, useCallback, useMemo } from 'react';
import { StyleSheet, View, Pressable, Text, Dimensions } from 'react-native';
import { Image } from 'expo-image';

import { useThemeColor } from '@/hooks/use-theme-color';
import { StarRatingBadge } from './star-rating-badge';
import { InteractionIconsBadge } from './interaction-icons-badge';
import type { AnimeMedia, LibraryInteraction } from '@miru/shared';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_GAP = 12;
const CARD_MARGIN = 16;
const NUM_COLUMNS = 2;
export const CARD_WIDTH = (SCREEN_WIDTH - CARD_MARGIN * 2 - CARD_GAP) / NUM_COLUMNS;
export const CARD_HEIGHT = CARD_WIDTH * 1.5; // 2:3 aspect ratio

interface AnimeCardProps {
  anime: AnimeMedia;
  onPress: (anime: AnimeMedia) => void;
  /** Optional interactions to display as icon badges */
  interactions?: LibraryInteraction;
}

export const AnimeCard = memo(function AnimeCard({ anime, onPress, interactions }: AnimeCardProps) {
  const textColor = useThemeColor({}, 'text');

  const title = useMemo(
    () => anime.title.english || anime.title.romaji || anime.title.native || 'Unknown',
    [anime.title.english, anime.title.romaji, anime.title.native]
  );

  const coverUrl = anime.coverImage?.large || anime.coverImage?.medium;
  const score = anime.averageScore;

  const handlePress = useCallback(() => {
    onPress(anime);
  }, [onPress, anime]);

  const placeholderStyle = useMemo(
    () => [styles.placeholder, { backgroundColor: `${textColor}20` }],
    [textColor]
  );

  return (
    <Pressable style={styles.container} onPress={handlePress}>
      <View style={styles.imageContainer}>
        {coverUrl ? (
          <Image
            source={{ uri: coverUrl }}
            style={styles.image}
            contentFit="cover"
            transition={200}
            placeholder={anime.coverImage?.color ? { blurhash: anime.coverImage.color } : undefined}
          />
        ) : (
          <View style={placeholderStyle} />
        )}

        {/* Score badge */}
        {score && (
          <View style={styles.scoreBadge}>
            <StarRatingBadge score={score} size="small" />
          </View>
        )}

        {/* Interaction icons badge */}
        {interactions && (
          <View style={styles.interactionsBadge}>
            <InteractionIconsBadge interactions={interactions} size="small" />
          </View>
        )}

        {/* Title overlay with gradient effect */}
        <View style={styles.gradientOverlay}>
          <Text style={styles.title} numberOfLines={2}>
            {title}
          </Text>
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 12,
    overflow: 'hidden',
  },
  imageContainer: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  image: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    borderRadius: 12,
  },
  scoreBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  interactionsBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
  },
  gradientOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingTop: 40,
    paddingBottom: 10,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    // Use a shadow for a subtle gradient-like effect
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -20 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
  },
  title: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 16,
  },
});
