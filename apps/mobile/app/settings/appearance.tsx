import { Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Box,
  Text,
  HStack,
  Icon,
  SettingsSection,
  useTheme,
  useColorMode,
} from '@miru/shared/design-system';
import { useThemeStore, ThemePreference } from '@/stores/theme-store';
import { triggerSelectionHaptic } from '@/utils/haptics';

interface ThemeOption {
  value: ThemePreference;
  label: string;
  description: string;
  icon: 'gearshape.fill' | 'sun.max.fill' | 'moon.fill';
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
  const { colors } = useTheme();
  const { isDark } = useColorMode();

  const handleSelect = (value: ThemePreference) => {
    if (value !== themePreference) {
      triggerSelectionHaptic();
      setThemePreference(value);
    }
  };

  return (
    <Box flex={1} background="background">
      <SafeAreaView style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }} edges={['bottom']}>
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
                <HStack space="md" alignY="center" style={{ flex: 1 }}>
                  <Box
                    width={36}
                    height={36}
                    borderRadius="sm"
                    alignItems="center"
                    justifyContent="center"
                    backgroundColor={isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)'}
                  >
                    <Icon
                      name={option.icon}
                      size="md"
                      color={isSelected ? 'primary' : 'icon'}
                    />
                  </Box>
                  <Box flex={1}>
                    <Text
                      variant="body"
                      weight="medium"
                      color={isSelected ? 'primary' : 'text'}
                    >
                      {option.label}
                    </Text>
                    <Text variant="caption" color="textSecondary" style={{ marginTop: 2 }}>
                      {option.description}
                    </Text>
                  </Box>
                  {isSelected && (
                    <Icon
                      name="checkmark"
                      size="md"
                      color="primary"
                      weight="semibold"
                    />
                  )}
                </HStack>
                {!isLast && (
                  <Box
                    position="absolute"
                    bottom={0}
                    left={64}
                    right={0}
                    height={StyleSheet.hairlineWidth}
                    backgroundColor={isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}
                  />
                )}
              </Pressable>
            );
          })}
        </SettingsSection>
      </SafeAreaView>
    </Box>
  );
}

const styles = StyleSheet.create({
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
});
