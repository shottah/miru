import * as Haptics from 'expo-haptics';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

/**
 * Triggers light haptic feedback on real iOS devices only.
 * Silently no-ops on simulators to avoid CoreHaptics warnings.
 */
export function triggerLightHaptic(): void {
  if (Platform.OS === 'ios' && Device.isDevice) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }
}

/**
 * Triggers medium haptic feedback on real iOS devices only.
 */
export function triggerMediumHaptic(): void {
  if (Platform.OS === 'ios' && Device.isDevice) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }
}

/**
 * Triggers selection haptic feedback on real iOS devices only.
 */
export function triggerSelectionHaptic(): void {
  if (Platform.OS === 'ios' && Device.isDevice) {
    Haptics.selectionAsync();
  }
}
