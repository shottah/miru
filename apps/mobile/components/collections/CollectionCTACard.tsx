import { memo, useCallback } from 'react';
import { StyleSheet, View, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { Text, Icon, useTheme } from '@miru/shared/design-system';
import { triggerLightHaptic } from '@/utils/haptics';

interface CollectionCTACardProps {
  templateName: string; // e.g., "Top 5 Anime"
  description?: string; // e.g., "Your all-time favorite anime"
  onPress: () => void;
}

export const CollectionCTACard = memo(function CollectionCTACard({
  templateName,
  description,
  onPress,
}: CollectionCTACardProps) {
  const { colors, isDark } = useTheme();
  const textColor = colors.text;

  const handlePress = useCallback(() => {
    triggerLightHaptic();
    onPress();
  }, [onPress]);

  // Theme-aware gradient colors
  const gradientColors: [string, string] = isDark
    ? ['rgba(255, 215, 0, 0.15)', 'rgba(255, 140, 0, 0.08)']
    : ['rgba(255, 215, 0, 0.2)', 'rgba(255, 140, 0, 0.1)'];

  const borderColor = isDark ? 'rgba(255, 215, 0, 0.3)' : 'rgba(255, 140, 0, 0.4)';

  return (
    <Pressable onPress={handlePress} style={styles.pressable}>
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.container, { borderColor }]}
      >
        {/* Trophy Icon */}
        <View style={styles.iconContainer}>
          <Icon name="trophy.fill" size={32} rawColor="#FFD700" />
        </View>

        {/* Text Content */}
        <View style={styles.textContent}>
          <Text style={styles.title}>Set Your {templateName}</Text>
          {description && (
            <Text style={[styles.description, { color: `${textColor}99` }]}>
              {description}
            </Text>
          )}
        </View>

        {/* Arrow Indicator */}
        <View style={styles.arrowContainer}>
          <Icon name="chevron.right" size={20} rawColor={`${textColor}60`} />
        </View>
      </LinearGradient>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  pressable: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 14,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContent: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
  },
  description: {
    fontSize: 14,
    lineHeight: 18,
  },
  arrowContainer: {
    width: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
