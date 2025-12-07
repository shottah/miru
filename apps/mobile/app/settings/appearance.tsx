import { StyleSheet, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { SettingsSection } from '@/components/settings';
import { useThemeStore, ThemePreference } from '@/stores/theme-store';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { triggerSelectionHaptic } from '@/utils/haptics';

interface ThemeOption {
  value: ThemePreference;
  label: string;
  description: string;
  icon: string;
}

const themeOptions: ThemeOption[] = [
  {
    value: 'system',
    label: 'System',
    description: 'Follows your device settings',
    icon: 'gearshape.fill',
  },
  {
    value: 'light',
    label: 'Light',
    description: 'Always use light mode',
    icon: 'sun.max.fill',
  },
  {
    value: 'dark',
    label: 'Dark',
    description: 'Always use dark mode',
    icon: 'moon.fill',
  },
];

export default function AppearanceScreen() {
  const themePreference = useThemeStore((state) => state.themePreference);
  const setThemePreference = useThemeStore((state) => state.setThemePreference);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme];
  const isDark = colorScheme === 'dark';

  const handleSelect = (value: ThemePreference) => {
    if (value !== themePreference) {
      triggerSelectionHaptic();
      setThemePreference(value);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <SettingsSection title="Theme">
          {themeOptions.map((option, index) => {
            const isSelected = themePreference === option.value;
            const isLast = index === themeOptions.length - 1;

            return (
              <Pressable
                key={option.value}
                style={({ pressed }) => [
                  styles.option,
                  pressed && {
                    backgroundColor: isDark
                      ? 'rgba(255,255,255,0.05)'
                      : 'rgba(0,0,0,0.05)',
                  },
                ]}
                onPress={() => handleSelect(option.value)}
              >
                <View
                  style={[
                    styles.iconContainer,
                    {
                      backgroundColor: isDark
                        ? 'rgba(255,255,255,0.1)'
                        : 'rgba(0,0,0,0.05)',
                    },
                  ]}
                >
                  <IconSymbol
                    name={option.icon as any}
                    size={20}
                    color={isSelected ? colors.tint : colors.icon}
                  />
                </View>
                <View style={styles.textContainer}>
                  <ThemedText
                    style={[
                      styles.label,
                      isSelected && { color: colors.tint },
                    ]}
                  >
                    {option.label}
                  </ThemedText>
                  <ThemedText style={styles.description}>
                    {option.description}
                  </ThemedText>
                </View>
                {isSelected && (
                  <IconSymbol
                    name="checkmark"
                    size={20}
                    color={colors.tint}
                    weight="semibold"
                  />
                )}
                {!isLast && (
                  <View
                    style={[
                      styles.separator,
                      {
                        backgroundColor: isDark
                          ? 'rgba(255,255,255,0.1)'
                          : 'rgba(0,0,0,0.1)',
                      },
                    ]}
                  />
                )}
              </Pressable>
            );
          })}
        </SettingsSection>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
  },
  description: {
    fontSize: 13,
    opacity: 0.6,
    marginTop: 2,
  },
  separator: {
    position: 'absolute',
    bottom: 0,
    left: 64,
    right: 0,
    height: StyleSheet.hairlineWidth,
  },
});
