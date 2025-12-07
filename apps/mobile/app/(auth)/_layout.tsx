import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade',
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
