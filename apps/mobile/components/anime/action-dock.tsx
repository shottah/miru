import { StyleSheet, View } from 'react-native';

import { ActionDockItem } from './action-dock-item';
import type { AnimeInteractionStatus } from '@miru/shared';

interface ActionDockProps {
  interactions: AnimeInteractionStatus | null;
  isLoading: boolean;
  onToggleLike: () => void;
  onToggleWatched: () => void;
  onToggleWatchlist: () => void;
}

export function ActionDock({
  interactions,
  isLoading,
  onToggleLike,
  onToggleWatched,
  onToggleWatchlist,
}: ActionDockProps) {
  return (
    <View style={styles.dock}>
      <ActionDockItem
        type="like"
        isActive={interactions?.is_liked ?? false}
        onPress={onToggleLike}
        disabled={isLoading}
      />
      <ActionDockItem
        type="watched"
        isActive={interactions?.is_watched ?? false}
        onPress={onToggleWatched}
        disabled={isLoading}
      />
      <ActionDockItem
        type="watchlist"
        isActive={interactions?.is_watchlisted ?? false}
        onPress={onToggleWatchlist}
        disabled={isLoading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  dock: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
});
