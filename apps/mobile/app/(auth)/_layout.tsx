import { Stack } from 'expo-router';

import { useTheme } from '@miru/shared/design-system';

export default function AuthLayout() {
  const { colors } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        contentStyle: {
          backgroundColor: colors.background,
        },
      }}
    >
      <Stack.Screen
        name="login"
        options={{
          title: 'Sign In',
        }}
      />
      <Stack.Screen
        name="setup-username"
        options={{
          title: 'Setup Username',
          gestureEnabled: false,
        }}
      />
    </Stack>
  );
}
