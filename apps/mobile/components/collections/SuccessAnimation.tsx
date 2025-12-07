import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
  withSequence,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface SuccessAnimationProps {
  visible: boolean;
  message: string;
  onComplete: () => void;
}

const AUTO_DISMISS_DELAY = 1500; // 1.5 seconds

export function SuccessAnimation({ visible, message, onComplete }: SuccessAnimationProps) {
  const tintColor = useThemeColor({}, 'tint');
  const textColor = useThemeColor({}, 'text');
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // Animation values
  const opacity = useSharedValue(0);
  const checkScale = useSharedValue(0);
  const textOpacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      // Trigger haptic feedback
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Start animations
      opacity.value = withTiming(1, { duration: 200 });
      checkScale.value = withSequence(
        withSpring(1.2, { damping: 8, stiffness: 200 }),
        withSpring(1, { damping: 12 })
      );
      textOpacity.value = withDelay(200, withTiming(1, { duration: 300 }));

      // Auto-dismiss after delay
      const timer = setTimeout(() => {
        opacity.value = withTiming(0, { duration: 200 }, () => {
          runOnJS(onComplete)();
        });
      }, AUTO_DISMISS_DELAY);

      return () => clearTimeout(timer);
    } else {
      // Reset values
      opacity.value = 0;
      checkScale.value = 0;
      textOpacity.value = 0;
    }
  }, [visible, onComplete, opacity, checkScale, textOpacity]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const checkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
  }));

  if (!visible) return null;

  return (
    <Animated.View style={[styles.overlay, containerStyle]}>
      <ThemedView style={styles.container}>
        <View style={styles.content}>
          {/* Checkmark circle */}
          <Animated.View
            style={[
              styles.checkCircle,
              checkStyle,
              { backgroundColor: tintColor },
            ]}
          >
            <IconSymbol name="checkmark" size={40} color={isDark ? '#000' : '#fff'} />
          </Animated.View>

          {/* Message */}
          <Animated.View style={textStyle}>
            <ThemedText style={styles.message}>{message}</ThemedText>
          </Animated.View>
        </View>
      </ThemedView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    gap: 20,
  },
  checkCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  message: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
});
