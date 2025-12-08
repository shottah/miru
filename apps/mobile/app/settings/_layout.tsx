import { Stack } from 'expo-router';

import { useColorMode, useTheme } from '@miru/shared/design-system';

export default function SettingsLayout() {
  const { isDark } = useColorMode();
  const { colors } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.background,
        },
        headerTintColor: colors.text,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen
        name="appearance"
        options={{
          title: 'Appearance',
          headerBackTitle: 'Settings',
        }}
      />
    </Stack>
  );
}
