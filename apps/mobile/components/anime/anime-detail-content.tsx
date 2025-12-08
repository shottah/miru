import { useEffect, useState } from 'react';
import {
  ScrollView,
  ActivityIndicator,
  Dimensions,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Box,
  Text,
  HStack,
  VStack,
  Inline,
  Icon,
  Badge,
  Chip,
  Pressable as DSPressable,
  StarRatingBadge,
  useTheme,
} from '@miru/shared/design-system';
import { ActionDock } from '@/components/anime/action-dock';
import { useAuth } from '@/hooks/use-auth';
import { useAnimeInteractions } from '@/hooks/use-anime-interactions';
import { getAnimeById } from '@/services/anime';
import type { AnimeMedia } from '@miru/shared';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const COVER_WIDTH = 120;
const COVER_HEIGHT = 180;

interface AnimeDetailContentProps {
  animeId: string;
  isFullScreen?: boolean;
}

export function AnimeDetailContent({ animeId, isFullScreen = false }: AnimeDetailContentProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [anime, setAnime] = useState<AnimeMedia | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { isAuthenticated } = useAuth();
  const { colors } = useTheme();
  const numericId = animeId ? parseInt(animeId, 10) : 0;
  const {
    interactions,
    isLoading: isInteractionsLoading,
    toggleLike,
    toggleWatched,
    toggleWatchlist,
  } = useAnimeInteractions(numericId);

  useEffect(() => {
    async function fetchAnime() {
      if (!animeId) {
        setError('No anime ID provided');
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const data = await getAnimeById(parseInt(animeId, 10));
        setAnime(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load anime');
      } finally {
        setIsLoading(false);
      }
    }

    fetchAnime();
  }, [animeId]);

  if (isLoading) {
    return (
      <Box flex={1} background="background" justifyContent="center" alignItems="center">
        <ActivityIndicator size="large" color={colors.primary} />
      </Box>
    );
  }

  if (error || !anime) {
    return (
      <Box flex={1} background="background" justifyContent="center" alignItems="center" padding="lg">
        <Text color="textSecondary" align="center">
          {error || 'Anime not found'}
        </Text>
      </Box>
    );
  }

  const title = anime.title.english || anime.title.romaji || anime.title.native || 'Unknown';
  const coverUrl = anime.coverImage?.extraLarge || anime.coverImage?.large;
  const bannerUrl = anime.bannerImage;

  // Format status nicely
  const formatStatus = (status?: string) => {
    if (!status) return null;
    return status
      .toLowerCase()
      .split('_')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  };

  // Format season/year
  const formatSeasonYear = () => {
    const parts = [];
    if (anime.season) {
      parts.push(anime.season.charAt(0) + anime.season.slice(1).toLowerCase());
    }
    if (anime.seasonYear) {
      parts.push(anime.seasonYear.toString());
    }
    return parts.length > 0 ? parts.join(' ') : null;
  };

  // Clean description (remove HTML tags)
  const cleanDescription = (html?: string) => {
    if (!html) return null;
    return html
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .trim();
  };

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.scrollContent,
        isFullScreen && { paddingTop: insets.top },
      ]}
      contentInsetAdjustmentBehavior="automatic"
      showsVerticalScrollIndicator={false}
      bounces={true}
    >
      {/* Top bar: Score badge and Close button */}
      <HStack
        position="absolute"
        top={isFullScreen ? insets.top + 12 : 12}
        right={12}
        zIndex={10}
        alignY="center"
        space="sm"
      >
        {anime.averageScore && (
          <StarRatingBadge score={anime.averageScore} size="sm" />
        )}
        <DSPressable
          onPress={() => router.back()}
          hapticFeedback="light"
          style={[
            styles.closeButton,
            isFullScreen && { backgroundColor: 'rgba(0,0,0,0.3)' },
          ]}
        >
          <Icon
            name="xmark"
            size={20}
            rawColor={isFullScreen ? '#fff' : 'rgba(60, 60, 67, 0.6)'}
            weight="semibold"
          />
        </DSPressable>
      </HStack>

      {/* Banner Image */}
      {bannerUrl && (
        <Box
          width={SCREEN_WIDTH}
          height={isFullScreen ? 220 : 175}
          position="relative"
        >
          <Image
            source={{ uri: bannerUrl }}
            style={styles.banner}
            contentFit="cover"
            transition={200}
          />
          <Box
            position="absolute"
            top={0}
            left={0}
            right={0}
            bottom={0}
            backgroundColor="rgba(0, 0, 0, 0.3)"
          />
        </Box>
      )}

      {/* Header with Cover and Title */}
      <HStack
        paddingX="md"
        style={{ marginTop: bannerUrl ? -60 : 16 }}
        gap="md"
      >
        {/* Cover Image */}
        <Box
          width={COVER_WIDTH}
          height={COVER_HEIGHT}
          borderRadius="lg"
          overflow="hidden"
          shadow="lg"
        >
          {coverUrl ? (
            <Image
              source={{ uri: coverUrl }}
              style={styles.cover}
              contentFit="cover"
              transition={200}
            />
          ) : (
            <Box flex={1} background="surfaceSecondary" />
          )}
        </Box>

        {/* Title and Basic Info */}
        <VStack flex={1} style={{ paddingTop: 70 }} space="xs">
          <Text variant="heading3" numberOfLines={3} style={styles.title}>
            {title}
          </Text>
          {anime.title.native && anime.title.native !== title && (
            <Text color="textSecondary" variant="caption" numberOfLines={1}>
              {anime.title.native}
            </Text>
          )}

          {/* Actions */}
          <ActionDock
            interactions={interactions}
            isLoading={isInteractionsLoading}
            onToggleLike={toggleLike}
            onToggleWatched={toggleWatched}
            onToggleWatchlist={toggleWatchlist}
          />
        </VStack>
      </HStack>

      {/* Quick Info Row */}
      <Inline space="xs" paddingX="md" marginTop="md">
        {formatStatus(anime.status) && (
          <Badge variant="default" label={formatStatus(anime.status)!} size="sm" />
        )}
        {anime.format && (
          <Badge variant="default" label={anime.format} size="sm" />
        )}
        {anime.episodes && (
          <Badge variant="default" label={`${anime.episodes} Episodes`} size="sm" />
        )}
        {formatSeasonYear() && (
          <Badge variant="default" label={formatSeasonYear()!} size="sm" />
        )}
      </Inline>

      {/* Genres */}
      {anime.genres && anime.genres.length > 0 && (
        <VStack paddingX="md" marginTop="lg">
          <Box marginBottom="sm">
            <Text variant="body" weight="semibold">
              Genres
            </Text>
          </Box>
          <Inline space="xs">
            {anime.genres.map((genre) => (
              <Chip key={genre} label={genre} size="sm" />
            ))}
          </Inline>
        </VStack>
      )}

      {/* Description */}
      {cleanDescription(anime.description) && (
        <VStack paddingX="md" marginTop="lg">
          <Box marginBottom="sm">
            <Text variant="body" weight="semibold">
              Synopsis
            </Text>
          </Box>
          <Text variant="body" style={styles.description}>
            {cleanDescription(anime.description)}
          </Text>
        </VStack>
      )}

      {/* Spacer for bottom */}
      <Box height={isFullScreen ? insets.bottom + 40 : 40} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  closeButton: {
    borderRadius: 20,
    padding: 4,
  },
  banner: {
    width: '100%',
    height: '100%',
  },
  cover: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontSize: 18,
    lineHeight: 22,
  },
  description: {
    lineHeight: 22,
    opacity: 0.85,
  },
});
