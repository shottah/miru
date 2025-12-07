import { Stack } from 'expo-router';

export default function FriendsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: 'Friends',
          presentation: 'card',
        }}
      />
      <Stack.Screen
        name="add"
        options={{
          title: 'Add Friend',
          presentation: 'modal',
          gestureEnabled: true,
        }}
      />
      <Stack.Screen
        name="scan"
        options={{
          title: 'Scan QR Code',
          presentation: 'fullScreenModal',
          gestureEnabled: true,
        }}
      />
    </Stack>
  );
}
