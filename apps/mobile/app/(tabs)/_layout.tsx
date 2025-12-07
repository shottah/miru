import { Slot, useSegments, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedView } from '@/components/themed-view';
import { FloatingDock } from '@/components/navigation/floating-dock';
import type { DockItem, TabRoute } from '@/types/navigation';

const DOCK_ITEMS: DockItem[] = [
  { name: 'index', icon: 'house.fill', label: 'Home' },
  { name: 'discover', icon: 'magnifyingglass', label: 'Discover' },
  { name: 'library', icon: 'books.vertical.fill', label: 'Library' },
  { name: 'profile', icon: 'person.fill', label: 'Profile' },
  { name: 'settings', icon: 'gearshape.fill', label: 'Settings' },
];

export default function TabLayout() {
  const segments = useSegments();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Get active route from segments - segments[1] is the tab name within (tabs)
  const activeRoute = (segments[1] || 'index') as TabRoute;

  const handleNavigate = (route: TabRoute) => {
    // Don't re-navigate if already on this tab
    if (route === activeRoute) {
      return;
    }

    if (route === 'index') {
      router.replace('/' as any);
    } else {
      router.replace(`/${route}` as any);
    }
  };

  return (
    <ThemedView style={{ flex: 1 }}>
      <Slot />
      <FloatingDock
        items={DOCK_ITEMS}
        activeRoute={activeRoute}
        onNavigate={handleNavigate}
        bottomInset={insets.bottom}
      />
    </ThemedView>
  );
}
