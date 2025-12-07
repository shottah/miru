import { Slot } from 'expo-router';
import { View } from 'react-native';

import { useColorScheme } from '@/hooks/use-color-scheme';

export default function CollectionsLayout() {
  const colorScheme = useColorScheme();
  const backgroundColor = colorScheme === 'dark' ? '#151718' : '#fff';

  return (
    <View style={{ flex: 1, backgroundColor }}>
      <Slot />
    </View>
  );
}
