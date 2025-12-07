import { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  ActivityIndicator,
  Dimensions,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconSymbol } from '@/components/ui/icon-symbol';

import { ThemedText } from '@/components/themed-text';
import { ActionDock } from '@/components/anime/action-dock';
import { StarRatingBadge } from '@/components/anime/star-rating-badge';
import { useThemeColor } from '@/hooks/use-theme-color';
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
  const numericId = animeId ? parseInt(animeId, 10) : 0;
  const {
    interactions,
    isLoading: isInteractionsLoading,
    toggleLike,
    toggleWatched,
    toggleWatchlist,
  } = useAnimeInteractions(numericId);

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const iconColor = useThemeColor({}, 'icon');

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
      <View style={[styles.loadingContainer, { backgroundColor }]}>
        <ActivityIndicator size="large" color={tintColor} />
      </View>
    );
  }

  if (error || !anime) {
    return (
      <View style={[styles.errorContainer, { backgroundColor }]}>
        <ThemedText style={styles.errorText}>
          {error || 'Anime not found'}
        </ThemedText>
      </View>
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
      style={[styles.scrollView, { backgroundColor }]}
      contentContainerStyle={[
        styles.scrollContent,
        isFullScreen && { paddingTop: insets.top },
      ]}
      contentInsetAdjustmentBehavior="automatic"
      showsVerticalScrollIndicator={false}
      bounces={true}
    >
      {/* Top bar: Score badge and Close button */}
      <View style={[styles.topBar, isFullScreen && { top: insets.top + 12 }]}>
        {anime.averageScore && (
          <StarRatingBadge score={anime.averageScore} size="small" />
        )}
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          style={[
            styles.closeButton,
            isFullScreen && { backgroundColor: 'rgba(0,0,0,0.3)' },
          ]}
        >
          <IconSymbol
            name="xmark"
            size={20}
            color={isFullScreen ? '#fff' : 'rgba(60, 60, 67, 0.6)'}
            weight="semibold"
          />
        </Pressable>
      </View>

      {/* Banner Image */}
      {bannerUrl && (
        <View style={[styles.bannerContainer, isFullScreen && styles.bannerContainerFull]}>
          <Image
            source={{ uri: bannerUrl }}
            style={styles.banner}
            contentFit="cover"
            transition={200}
          />
          <View style={styles.bannerOverlay} />
        </View>
      )}

      {/* Header with Cover and Title */}
      <View style={[styles.header, !bannerUrl && styles.headerNoBanner]}>
        {/* Cover Image */}
        <View style={styles.coverContainer}>
          {coverUrl ? (
            <Image
              source={{ uri: coverUrl }}
              style={styles.cover}
              contentFit="cover"
              transition={200}
            />
          ) : (
            <View style={[styles.coverPlaceholder, { backgroundColor: `${textColor}20` }]} />
          )}
        </View>

        {/* Title and Basic Info */}
        <View style={styles.headerInfo}>
          <ThemedText type="subtitle" numberOfLines={3} style={styles.title}>
            {title}
          </ThemedText>
          {anime.title.native && anime.title.native !== title && (
            <ThemedText style={[styles.nativeTitle, { color: iconColor }]} numberOfLines={1}>
              {anime.title.native}
            </ThemedText>
          )}

          {/* Actions */}
          <ActionDock
            interactions={interactions}
            isLoading={isInteractionsLoading}
            onToggleLike={toggleLike}
            onToggleWatched={toggleWatched}
            onToggleWatchlist={toggleWatchlist}
          />
        </View>
      </View>

      {/* Quick Info Row */}
      <View style={styles.infoRow}>
        {formatStatus(anime.status) && (
          <View style={[styles.infoPill, { backgroundColor: `${textColor}10` }]}>
            <ThemedText style={styles.infoPillText}>
              {formatStatus(anime.status)}
            </ThemedText>
          </View>
        )}
        {anime.format && (
          <View style={[styles.infoPill, { backgroundColor: `${textColor}10` }]}>
            <ThemedText style={styles.infoPillText}>{anime.format}</ThemedText>
          </View>
        )}
        {anime.episodes && (
          <View style={[styles.infoPill, { backgroundColor: `${textColor}10` }]}>
            <ThemedText style={styles.infoPillText}>
              {anime.episodes} Episodes
            </ThemedText>
          </View>
        )}
        {formatSeasonYear() && (
          <View style={[styles.infoPill, { backgroundColor: `${textColor}10` }]}>
            <ThemedText style={styles.infoPillText}>
              {formatSeasonYear()}
            </ThemedText>
          </View>
        )}
      </View>

      {/* Genres */}
      {anime.genres && anime.genres.length > 0 && (
        <View style={styles.section}>
          <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
            Genres
          </ThemedText>
          <View style={styles.genreRow}>
            {anime.genres.map((genre) => (
              <View
                key={genre}
                style={[styles.genrePill, { backgroundColor: `${tintColor}20` }]}
              >
                <ThemedText style={[styles.genrePillText, { color: tintColor }]}>
                  {genre}
                </ThemedText>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Description */}
      {cleanDescription(anime.description) && (
        <View style={styles.section}>
          <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
            Synopsis
          </ThemedText>
          <ThemedText style={styles.description}>
            {cleanDescription(anime.description)}
          </ThemedText>
        </View>
      )}

      {/* Spacer for bottom */}
      <View style={[styles.bottomSpacer, isFullScreen && { height: insets.bottom + 40 }]} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    textAlign: 'center',
    opacity: 0.6,
  },
  topBar: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  closeButton: {
    borderRadius: 20,
    padding: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  bannerContainer: {
    width: SCREEN_WIDTH,
    height: 175,
    position: 'relative',
  },
  bannerContainerFull: {
    height: 220,
  },
  banner: {
    width: '100%',
    height: '100%',
  },
  bannerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  header: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: -60,
    gap: 16,
  },
  headerNoBanner: {
    marginTop: 16,
  },
  coverContainer: {
    width: COVER_WIDTH,
    height: COVER_HEIGHT,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  cover: {
    width: '100%',
    height: '100%',
  },
  coverPlaceholder: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  headerInfo: {
    flex: 1,
    paddingTop: 70,
    gap: 4,
  },
  title: {
    fontSize: 18,
    lineHeight: 22,
  },
  nativeTitle: {
    fontSize: 13,
    marginTop: 2,
  },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    marginTop: 16,
    gap: 8,
  },
  infoPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  infoPillText: {
    fontSize: 13,
    fontWeight: '500',
  },
  section: {
    paddingHorizontal: 16,
    marginTop: 24,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  genreRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  genrePill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  genrePillText: {
    fontSize: 13,
    fontWeight: '500',
  },
  description: {
    lineHeight: 22,
    opacity: 0.85,
  },
  bottomSpacer: {
    height: 40,
  },
});
