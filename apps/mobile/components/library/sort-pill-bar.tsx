import { memo, useCallback } from 'react';
import { StyleSheet, ScrollView } from 'react-native';

import { SortPill } from '@/components/ui/sort-pill';
import type { SortPillState, SortPillKey } from '@miru/shared';

interface SortPillConfig {
  key: SortPillKey;
  label: string;
  color: string;
}

const SORT_PILLS: SortPillConfig[] = [
  { key: 'recent', label: 'Recent', color: '#007AFF' },      // Blue
  { key: 'alphabetical', label: 'A-Z', color: '#34C759' },   // Green
  { key: 'rating', label: 'Rating', color: '#FF9500' },      // Orange
];

interface SortPillBarProps {
  sortState: SortPillState[];
  onCyclePill: (key: SortPillKey) => void;
}

export const SortPillBar = memo(function SortPillBar({
  sortState,
  onCyclePill,
}: SortPillBarProps) {
  const getPillState = useCallback(
    (key: SortPillKey) => {
      return sortState.find((s) => s.key === key) ?? { key, direction: 'off' as const };
    },
    [sortState]
  );

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
      style={styles.scrollView}
    >
      {SORT_PILLS.map((pill) => {
        const state = getPillState(pill.key);
        return (
          <SortPill
            key={pill.key}
            label={pill.label}
            direction={state.direction}
            color={pill.color}
            onPress={() => onCyclePill(pill.key)}
          />
        );
      })}
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  scrollView: {
    flexGrow: 0,
  },
  container: {
    paddingHorizontal: 16,
    gap: 8,
  },
});
