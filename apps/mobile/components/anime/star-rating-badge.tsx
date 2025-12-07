import { memo, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';

interface StarRatingBadgeProps {
  score: number; // 0-100
  size?: 'small' | 'medium';
}

// Color gradient based on score (0-100)
function getRatingColor(score: number): string {
  if (score >= 80) return '#22c55e'; // Green - excellent
  if (score >= 70) return '#84cc16'; // Lime - great
  if (score >= 60) return '#eab308'; // Yellow - good
  if (score >= 50) return '#f97316'; // Orange - average
  return '#ef4444'; // Red - poor
}

export const StarRatingBadge = memo(function StarRatingBadge({
  score,
  size = 'medium',
}: StarRatingBadgeProps) {
  // Convert 0-100 score to 0-5 star rating
  const starRating = useMemo(() => {
    const rating = (score / 100) * 5;
    // Round to 1 decimal place
    return Math.round(rating * 10) / 10;
  }, [score]);

  const backgroundColor = useMemo(() => getRatingColor(score), [score]);

  const isSmall = size === 'small';
  const iconSize = isSmall ? 12 : 14;
  const fontSize = isSmall ? 12 : 14;

  return (
    <View style={[styles.badge, isSmall && styles.badgeSmall, { backgroundColor }]}>
      <IconSymbol name="star.fill" size={iconSize} color="#fff" />
      <ThemedText style={[styles.rating, { fontSize }]}>
        {starRating.toFixed(1)}
      </ThemedText>
    </View>
  );
});

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  badgeSmall: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 10,
  },
  rating: {
    color: '#fff',
    fontWeight: '600',
  },
});
