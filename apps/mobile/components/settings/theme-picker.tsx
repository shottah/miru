import { StyleSheet, View, Switch } from 'react-native';

import { Text, Icon, useTheme } from '@miru/shared/design-system';
import { useThemeStore } from '@/stores/theme-store';
import { triggerSelectionHaptic } from '@/utils/haptics';

export function ThemePicker() {
  const setThemePreference = useThemeStore((state) => state.setThemePreference);
  const { colors, isDark } = useTheme();

  const handleToggle = (value: boolean) => {
    triggerSelectionHaptic();
    setThemePreference(value ? 'dark' : 'light');
  };

  return (
    <View style={styles.container}>
      <Icon
        name={isDark ? 'moon.fill' : 'sun.max.fill'}
        size={22}
        rawColor={colors.icon}
        style={styles.icon}
      />
      <Text style={styles.label}>
        {isDark ? 'Dark Mode' : 'Light Mode'}
      </Text>
      <Switch
        value={isDark}
        onValueChange={handleToggle}
        trackColor={{ false: '#767577', true: '#34C759' }}
        thumbColor="#fff"
        ios_backgroundColor="#767577"
      />
      <View
        style={[
          styles.separator,
          { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 48,
  },
  icon: {
    marginRight: 12,
  },
  label: {
    flex: 1,
    fontSize: 16,
  },
  separator: {
    position: 'absolute',
    bottom: 0,
    left: 16,
    right: 0,
    height: StyleSheet.hairlineWidth,
  },
});
