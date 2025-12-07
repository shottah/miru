import { Pressable, StyleSheet } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';

export type ActionType = 'like' | 'watched' | 'watchlist';

interface ActionDockItemProps {
  type: ActionType;
  isActive: boolean;
  onPress: () => void;
  disabled?: boolean;
}

const ACTION_CONFIG: Record<
  ActionType,
  { inactiveIcon: string; activeIcon: string; activeColor: string }
> = {
  like: {
    inactiveIcon: 'heart',
    activeIcon: 'heart.fill',
    activeColor: '#FF6B6B',
  },
  watched: {
    inactiveIcon: 'eye',
    activeIcon: 'eye.fill',
    activeColor: '#4ECDC4',
  },
  watchlist: {
    inactiveIcon: 'bookmark',
    activeIcon: 'bookmark.fill',
    activeColor: '#FFE66D',
  },
};

const INACTIVE_COLOR = '#8E8E93';

export function ActionDockItem({
  type,
  isActive,
  onPress,
  disabled = false,
}: ActionDockItemProps) {
  const config = ACTION_CONFIG[type];
  const icon = isActive ? config.activeIcon : config.inactiveIcon;
  const color = isActive ? config.activeColor : INACTIVE_COLOR;

  return (
    <Pressable
      style={[styles.container, disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled}
    >
      <IconSymbol name={icon as any} size={24} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 8,
  },
  disabled: {
    opacity: 0.5,
  },
});
