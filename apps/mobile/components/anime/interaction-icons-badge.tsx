import { memo, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import type { LibraryInteraction } from '@miru/shared';

interface InteractionIconsBadgeProps {
  interactions: LibraryInteraction;
  size?: 'small' | 'medium';
}

interface InteractionConfig {
  key: keyof Pick<LibraryInteraction, 'is_liked' | 'is_watched' | 'is_watchlisted'>;
  icon: string;
  color: string;
}

const INTERACTION_CONFIGS: InteractionConfig[] = [
  { key: 'is_liked', icon: 'heart.fill', color: '#FF6B6B' },
  { key: 'is_watched', icon: 'eye.fill', color: '#4ECDC4' },
  { key: 'is_watchlisted', icon: 'bookmark.fill', color: '#FFE66D' },
];

const SIZES = {
  small: { icon: 12, container: 4, gap: 2 },
  medium: { icon: 14, container: 6, gap: 3 },
};

/**
 * Displays interaction status icons (liked, watched, watchlisted) as a badge overlay.
 * Only shows icons for active (true) interactions.
 */
export const InteractionIconsBadge = memo(function InteractionIconsBadge({
  interactions,
  size = 'small',
}: InteractionIconsBadgeProps) {
  const sizeConfig = SIZES[size];

  const activeInteractions = useMemo(() => {
    return INTERACTION_CONFIGS.filter((config) => interactions[config.key]);
  }, [interactions]);

  // Don't render anything if no interactions are active
  if (activeInteractions.length === 0) {
    return null;
  }

  return (
    <View style={[styles.container, { padding: sizeConfig.container, gap: sizeConfig.gap }]}>
      {activeInteractions.map((config) => (
        <IconSymbol
          key={config.key}
          name={config.icon as any}
          size={sizeConfig.icon}
          color={config.color}
        />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 6,
  },
});
