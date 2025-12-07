import { memo, useCallback, useMemo } from 'react';
import { StyleSheet, View, Pressable, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';

import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { CollectionCTACard } from './CollectionCTACard';
import { useCollection } from '@/hooks/use-collection';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { triggerLightHaptic } from '@/utils/haptics';

interface CollectionPreviewSectionProps {
  templateKey: string;
  userId?: string; // If provided, fetch this user's collection
  isOwnProfile: boolean;
  onSetup?: () => void; // Called when CTA is tapped
  onEdit?: () => void; // Called when Edit is tapped
}

export const CollectionPreviewSection = memo(function CollectionPreviewSection({
  templateKey,
  userId,
  isOwnProfile,
  onSetup,
  onEdit,
}: CollectionPreviewSectionProps) {
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const { template, items, hasCollection, isLoading, isRanked } = useCollection({
    templateKey,
    userId,
  });

  const handleEditPress = useCallback(() => {
    triggerLightHaptic();
    onEdit?.();
  }, [onEdit]);

  const handleSetupPress = useCallback(() => {
    onSetup?.();
  }, [onSetup]);

  // Get top 3 anime items sorted by rank
  const top3Items = useMemo(() => {
    if (!items.length) return [];

    const sorted = isRanked
      ? [...items].sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0))
      : items;

    return sorted.slice(0, 3);
  }, [items, isRanked]);

  // Loading skeleton
  if (isLoading) {
    return (
      <View style={styles.container}>
        <View
          style={[
            styles.row,
            { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' },
          ]}
        >
          <View style={[styles.skeletonTitle, { backgroundColor: `${textColor}15` }]} />
          <View style={styles.postersContainer}>
            <ActivityIndicator size="small" color={tintColor} />
          </View>
        </View>
      </View>
    );
  }

  // No collection and not own profile - don't render anything
  if (!hasCollection && !isOwnProfile) {
    return null;
  }

  // No collection on own profile - show CTA
  if (!hasCollection && isOwnProfile) {
    return (
      <View style={styles.container}>
        <CollectionCTACard
          templateName={template?.name || 'Collection'}
          description={template?.description}
          onPress={handleSetupPress}
        />
      </View>
    );
  }

  // Has collection - show preview
  return (
    <View style={styles.container}>
      <Pressable
        style={[
          styles.row,
          { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' },
        ]}
        onPress={isOwnProfile && onEdit ? handleEditPress : undefined}
        disabled={!isOwnProfile || !onEdit}
      >
        {/* Left side - Title */}
        <View style={styles.titleContainer}>
          <ThemedText style={styles.title}>{template?.name || 'Collection'}</ThemedText>
          {isOwnProfile && onEdit && (
            <View style={styles.editHint}>
              <IconSymbol name="pencil" size={12} color={`${textColor}40`} />
            </View>
          )}
        </View>

        {/* Right side - Top 3 Posters */}
        <View style={styles.postersContainer}>
          {top3Items.map((item) => {
            const coverUrl = item.anime?.coverImage?.large || item.anime?.coverImage?.medium;
            return (
              <View key={item.anime_id} style={styles.posterWrapper}>
                {coverUrl ? (
                  <Image
                    source={{ uri: coverUrl }}
                    style={styles.poster}
                    contentFit="cover"
                    transition={200}
                  />
                ) : (
                  <View style={[styles.posterPlaceholder, { backgroundColor: `${textColor}20` }]} />
                )}
              </View>
            );
          })}
          {/* Empty placeholders if less than 3 items */}
          {Array.from({ length: 3 - top3Items.length }).map((_, i) => (
            <View
              key={`empty-${i}`}
              style={[styles.posterWrapper, styles.posterPlaceholder, { backgroundColor: `${textColor}10` }]}
            />
          ))}
        </View>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    padding: 12,
    gap: 12,
  },
  titleContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
  },
  editHint: {
    opacity: 0.6,
  },
  postersContainer: {
    flexDirection: 'row',
    gap: 6,
  },
  posterWrapper: {
    width: 40,
    height: 56,
    borderRadius: 6,
    overflow: 'hidden',
  },
  poster: {
    width: 40,
    height: 56,
  },
  posterPlaceholder: {
    width: 40,
    height: 56,
    borderRadius: 6,
  },
  skeletonTitle: {
    width: 100,
    height: 16,
    borderRadius: 4,
  },
});
