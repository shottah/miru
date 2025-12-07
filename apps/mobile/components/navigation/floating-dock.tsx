import { StyleSheet, View, Platform } from 'react-native';

import { DockItem } from './dock-item';
import type { DockItem as DockItemType, TabRoute } from '@/types/navigation';
import { useColorScheme } from '@/hooks/use-color-scheme';

// Liquid Glass requires iOS 26+ - check at runtime
// GlassView falls back to regular View on unsupported platforms, but we want
// to use our styled fallback instead for a consistent look
let canUseLiquidGlass = false;

if (Platform.OS === 'ios') {
  try {
    const glassEffect = require('expo-glass-effect');
    // isLiquidGlassAvailable() returns true only on iOS 26+
    canUseLiquidGlass = typeof glassEffect.isLiquidGlassAvailable === 'function'
      && glassEffect.isLiquidGlassAvailable() === true;
  } catch {
    // expo-glass-effect not available or error
  }
}

// Only import GlassView if Liquid Glass is actually available
const GlassView = canUseLiquidGlass
  ? require('expo-glass-effect').GlassView
  : null;

interface FloatingDockProps {
  items: DockItemType[];
  activeRoute: TabRoute;
  onNavigate: (route: TabRoute) => void;
  bottomInset: number;
}

export function FloatingDock({
  items,
  activeRoute,
  onNavigate,
  bottomInset,
}: FloatingDockProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const containerStyle = [
    styles.container,
    { marginBottom: Math.max(bottomInset, 16) },
  ];

  const fallbackStyle = [
    styles.dock,
    styles.fallbackDock,
    {
      backgroundColor: isDark
        ? 'rgba(30, 30, 30, 0.85)'
        : 'rgba(255, 255, 255, 0.85)',
    },
  ];

  const dockContent = items.map((item) => (
    <DockItem
      key={item.name}
      icon={item.icon}
      label={item.label}
      isActive={activeRoute === item.name}
      onPress={() => onNavigate(item.name as TabRoute)}
    />
  ));

  // Use GlassView when available (dev build + iOS 26+), otherwise fallback to semi-transparent View
  if (GlassView && canUseLiquidGlass) {
    return (
      <View style={containerStyle}>
        <GlassView style={styles.dock}>
          {dockContent}
        </GlassView>
      </View>
    );
  }

  return (
    <View style={containerStyle}>
      <View style={fallbackStyle}>
        {dockContent}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 24,
    right: 24,
    alignItems: 'center',
  },
  dock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderRadius: 32,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  fallbackDock: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
});
