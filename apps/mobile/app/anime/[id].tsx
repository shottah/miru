import { useLocalSearchParams } from 'expo-router';
import { AnimeDetailContent } from '@/components/anime/anime-detail-content';

export default function AnimeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return <AnimeDetailContent animeId={id || ''} isFullScreen={false} />;
}
