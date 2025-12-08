import { memo, useCallback } from 'react';
import { StyleSheet, Pressable, View } from 'react-native';

import { Text, Icon, useTheme } from '@miru/shared/design-system';
import { triggerLightHaptic } from '@/utils/haptics';
import type { SortDirection } from '@miru/shared';

interface SortPillProps {
  label: string;
  direction: SortDirection;
  color: string;
  onPress: () => void;
}

export const SortPill = memo(function SortPill({
  label,
  direction,
  color,
  onPress,
}: SortPillProps) {
  const { colors } = useTheme();
  const textColor = colors.text;
  const backgroundColor = colors.background;

  const isActive = direction !== 'off';

  const handlePress = useCallback(() => {
    triggerLightHaptic();
    onPress();
  }, [onPress]);

  return (
    <Pressable
      style={[
        styles.pill,
        isActive
          ? { backgroundColor: color }
          : { backgroundColor: 'transparent', borderColor: `${textColor}30`, borderWidth: 1 },
      ]}
      onPress={handlePress}
    >
      {isActive && (
        <View style={direction === 'desc' ? styles.iconFlipped : undefined}>
          <Icon
            name="line.3.horizontal.decrease"
            size={14}
            rawColor={backgroundColor}
          />
        </View>
      )}
      <Text
        style={[
          styles.label,
          isActive ? { color: backgroundColor } : { color: textColor },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
  },
  iconFlipped: {
    transform: [{ scaleY: -1 }],
  },
});
