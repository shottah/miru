import { useState, useCallback, useEffect } from 'react';
import { StyleSheet, View, Pressable, Alert, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useColorScheme } from '@/hooks/use-color-scheme';

// Deep link URL scheme for the app
const APP_SCHEME = 'miru://';

// Parse a miru:// deep link and extract the type and value
function parseMiruDeepLink(url: string): { type: 'user' | 'profile' | null; value: string | null } {
  if (!url.startsWith(APP_SCHEME)) {
    return { type: null, value: null };
  }

  const path = url.substring(APP_SCHEME.length);
  const [type, ...rest] = path.split('/');
  const value = rest.join('/');

  if (type === 'user' && value) {
    return { type: 'user', value };
  }
  if (type === 'profile' && value) {
    return { type: 'profile', value };
  }

  return { type: null, value: null };
}

export default function ScanQRCodeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const textColor = useThemeColor({}, 'text');
  const iconColor = useThemeColor({}, 'icon');
  const tintColor = useThemeColor({}, 'tint');

  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleClose = () => {
    router.back();
  };

  const handleOpenSettings = useCallback(async () => {
    await Linking.openSettings();
  }, []);

  const handleBarCodeScanned = useCallback(
    async (result: BarcodeScanningResult) => {
      // Prevent multiple scans while processing
      if (scanned || isProcessing) return;

      const { data } = result;
      setScanned(true);
      setIsProcessing(true);

      try {
        // Parse the scanned QR code
        const parsed = parseMiruDeepLink(data);

        if (parsed.type === 'user' && parsed.value) {
          // Navigate to send friend request or show user profile
          Alert.alert(
            'User Found',
            `Would you like to send a friend request to this user?`,
            [
              {
                text: 'Cancel',
                style: 'cancel',
                onPress: () => {
                  setScanned(false);
                  setIsProcessing(false);
                },
              },
              {
                text: 'Send Request',
                onPress: () => {
                  // TODO: Implement send friend request API call
                  // For now, navigate back with success
                  router.back();
                  // Show success message after navigation
                  setTimeout(() => {
                    Alert.alert('Success', 'Friend request sent!');
                  }, 300);
                },
              },
            ]
          );
        } else if (parsed.type === 'profile' && parsed.value) {
          // Navigate to profile by username
          Alert.alert(
            'Profile Found',
            `Found profile: @${parsed.value}`,
            [
              {
                text: 'Cancel',
                style: 'cancel',
                onPress: () => {
                  setScanned(false);
                  setIsProcessing(false);
                },
              },
              {
                text: 'View Profile',
                onPress: () => {
                  // TODO: Navigate to user profile screen
                  router.back();
                },
              },
            ]
          );
        } else {
          // Invalid QR code
          Alert.alert(
            'Invalid QR Code',
            'This QR code is not a valid Miru user code. Please scan a QR code from the Miru app.',
            [
              {
                text: 'Try Again',
                onPress: () => {
                  setScanned(false);
                  setIsProcessing(false);
                },
              },
            ]
          );
        }
      } catch (error) {
        console.error('Error processing QR code:', error);
        Alert.alert(
          'Error',
          'There was an error processing the QR code. Please try again.',
          [
            {
              text: 'OK',
              onPress: () => {
                setScanned(false);
                setIsProcessing(false);
              },
            },
          ]
        );
      }
    },
    [scanned, isProcessing, router]
  );

  const handleScanAgain = () => {
    setScanned(false);
    setIsProcessing(false);
  };

  // Render permission requesting state
  if (!permission) {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
          <View style={styles.header}>
            <Pressable style={styles.closeButton} onPress={handleClose} hitSlop={8}>
              <IconSymbol name="xmark" size={24} color={iconColor} />
            </Pressable>
            <ThemedText type="subtitle" style={styles.headerTitle}>
              Scan QR Code
            </ThemedText>
            <View style={styles.headerSpacer} />
          </View>
          <View style={styles.centeredContent}>
            <ThemedText>Loading camera...</ThemedText>
          </View>
        </SafeAreaView>
      </ThemedView>
    );
  }

  // Render permission denied state
  if (!permission.granted) {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
          <View style={styles.header}>
            <Pressable style={styles.closeButton} onPress={handleClose} hitSlop={8}>
              <IconSymbol name="xmark" size={24} color={iconColor} />
            </Pressable>
            <ThemedText type="subtitle" style={styles.headerTitle}>
              Scan QR Code
            </ThemedText>
            <View style={styles.headerSpacer} />
          </View>
          <View style={styles.centeredContent}>
            <View style={styles.permissionContainer}>
              <View style={[styles.permissionIcon, { backgroundColor: `${tintColor}20` }]}>
                <IconSymbol name="camera.fill" size={48} color={tintColor} />
              </View>
              <ThemedText style={styles.permissionTitle}>Camera Access Required</ThemedText>
              <ThemedText style={[styles.permissionDescription, { color: iconColor }]}>
                To scan QR codes, Miru needs access to your camera. Your camera is only used for scanning and no images are stored.
              </ThemedText>
              {!permission.canAskAgain ? (
                <Pressable
                  style={[styles.permissionButton, { backgroundColor: tintColor }]}
                  onPress={handleOpenSettings}
                >
                  <ThemedText style={styles.permissionButtonText} lightColor="#fff" darkColor="#000">
                    Open Settings
                  </ThemedText>
                </Pressable>
              ) : (
                <Pressable
                  style={[styles.permissionButton, { backgroundColor: tintColor }]}
                  onPress={requestPermission}
                >
                  <ThemedText style={styles.permissionButtonText} lightColor="#fff" darkColor="#000">
                    Grant Camera Access
                  </ThemedText>
                </Pressable>
              )}
            </View>
          </View>
        </SafeAreaView>
      </ThemedView>
    );
  }

  // Render camera scanner
  return (
    <ThemedView style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        barcodeScannerSettings={{
          barcodeTypes: ['qr'],
        }}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
      />

      {/* Overlay */}
      <View style={styles.overlay}>
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
          {/* Header */}
          <View style={styles.header}>
            <Pressable style={styles.closeButton} onPress={handleClose} hitSlop={8}>
              <IconSymbol name="xmark" size={24} color="#FFFFFF" />
            </Pressable>
            <ThemedText type="subtitle" style={[styles.headerTitle, { color: '#FFFFFF' }]}>
              Scan QR Code
            </ThemedText>
            <View style={styles.headerSpacer} />
          </View>

          {/* Scanner Frame */}
          <View style={styles.scannerContent}>
            <View style={styles.scannerFrameContainer}>
              <View style={styles.scannerFrame}>
                {/* Corner indicators */}
                <View style={[styles.cornerTL, { borderColor: '#FFFFFF' }]} />
                <View style={[styles.cornerTR, { borderColor: '#FFFFFF' }]} />
                <View style={[styles.cornerBL, { borderColor: '#FFFFFF' }]} />
                <View style={[styles.cornerBR, { borderColor: '#FFFFFF' }]} />
              </View>
            </View>
            <ThemedText style={styles.scannerHint}>
              Point your camera at a friend's QR code
            </ThemedText>
          </View>

          {/* Bottom Actions */}
          <View style={styles.bottomActions}>
            {scanned && (
              <Pressable
                style={[styles.scanAgainButton, { backgroundColor: 'rgba(255,255,255,0.2)' }]}
                onPress={handleScanAgain}
              >
                <IconSymbol name="arrow.clockwise" size={20} color="#FFFFFF" />
                <ThemedText style={[styles.scanAgainText, { color: '#FFFFFF' }]}>
                  Scan Again
                </ThemedText>
              </Pressable>
            )}
          </View>
        </SafeAreaView>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    textAlign: 'center',
    flex: 1,
  },
  headerSpacer: {
    width: 40,
  },
  centeredContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  permissionContainer: {
    alignItems: 'center',
    gap: 16,
  },
  permissionIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  permissionTitle: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
  permissionDescription: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 16,
  },
  permissionButton: {
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 8,
  },
  permissionButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  scannerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
  },
  scannerFrameContainer: {
    padding: 2,
  },
  scannerFrame: {
    width: 260,
    height: 260,
    position: 'relative',
    backgroundColor: 'transparent',
  },
  cornerTL: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 40,
    height: 40,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 12,
  },
  cornerTR: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 40,
    height: 40,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 12,
  },
  cornerBL: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 40,
    height: 40,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 12,
  },
  cornerBR: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 40,
    height: 40,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 12,
  },
  scannerHint: {
    color: '#FFFFFF',
    fontSize: 15,
    textAlign: 'center',
    opacity: 0.9,
  },
  bottomActions: {
    paddingHorizontal: 32,
    paddingBottom: 32,
    alignItems: 'center',
  },
  scanAgainButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  scanAgainText: {
    fontSize: 16,
    fontWeight: '500',
  },
});
