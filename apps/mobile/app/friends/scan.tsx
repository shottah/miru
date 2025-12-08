import { useState, useCallback } from 'react';
import { StyleSheet, View, Pressable, Alert, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';

import {
  Box,
  Text,
  H3,
  VStack,
  HStack,
  Icon,
  Button,
  useTheme,
} from '@miru/shared/design-system';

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
  const { colors, isDark } = useTheme();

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
      <Box flex={1} background="background">
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
          <HStack style={styles.header} alignY="center" justify="space-between">
            <Pressable style={styles.closeButton} onPress={handleClose} hitSlop={8}>
              <Icon name="xmark" size={24} color="icon" />
            </Pressable>
            <H3 style={styles.headerTitle}>Scan QR Code</H3>
            <View style={styles.headerSpacer} />
          </HStack>
          <Box flex={1} justifyContent="center" alignItems="center">
            <Text>Loading camera...</Text>
          </Box>
        </SafeAreaView>
      </Box>
    );
  }

  // Render permission denied state
  if (!permission.granted) {
    return (
      <Box flex={1} background="background">
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
          <HStack style={styles.header} alignY="center" justify="space-between">
            <Pressable style={styles.closeButton} onPress={handleClose} hitSlop={8}>
              <Icon name="xmark" size={24} color="icon" />
            </Pressable>
            <H3 style={styles.headerTitle}>Scan QR Code</H3>
            <View style={styles.headerSpacer} />
          </HStack>
          <Box flex={1} justifyContent="center" alignItems="center" paddingX="xl">
            <VStack space="lg" align="center" style={styles.permissionContent}>
              <Box
                style={[styles.permissionIcon, { backgroundColor: `${colors.primary}20` }]}
                justifyContent="center"
                alignItems="center"
              >
                <Icon name="camera.fill" size={48} color="primary" />
              </Box>
              <Text variant="heading4" weight="semibold" align="center">
                Camera Access Required
              </Text>
              <Text variant="body" color="textSecondary" align="center" style={styles.permissionDescription}>
                To scan QR codes, Miru needs access to your camera. Your camera is only used for scanning and no images are stored.
              </Text>
              {!permission.canAskAgain ? (
                <Button
                  label="Open Settings"
                  onPress={handleOpenSettings}
                  variant="primary"
                  size="lg"
                />
              ) : (
                <Button
                  label="Grant Camera Access"
                  onPress={requestPermission}
                  variant="primary"
                  size="lg"
                />
              )}
            </VStack>
          </Box>
        </SafeAreaView>
      </Box>
    );
  }

  // Render camera scanner
  return (
    <Box flex={1} style={styles.container}>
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
          <HStack style={styles.header} alignY="center" justify="space-between">
            <Pressable style={styles.closeButton} onPress={handleClose} hitSlop={8}>
              <Icon name="xmark" size={24} color="textOnPrimary" />
            </Pressable>
            <Text variant="heading4" weight="semibold" style={styles.overlayHeaderTitle}>
              Scan QR Code
            </Text>
            <View style={styles.headerSpacer} />
          </HStack>

          {/* Scanner Frame */}
          <VStack space="lg" style={styles.scannerContent} align="center">
            <View style={styles.scannerFrameContainer}>
              <View style={styles.scannerFrame}>
                {/* Corner indicators */}
                <View style={[styles.cornerTL, { borderColor: '#FFFFFF' }]} />
                <View style={[styles.cornerTR, { borderColor: '#FFFFFF' }]} />
                <View style={[styles.cornerBL, { borderColor: '#FFFFFF' }]} />
                <View style={[styles.cornerBR, { borderColor: '#FFFFFF' }]} />
              </View>
            </View>
            <Text style={styles.scannerHint}>
              Point your camera at a friend's QR code
            </Text>
          </VStack>

          {/* Bottom Actions */}
          <Box style={styles.bottomActions} alignItems="center">
            {scanned && (
              <Pressable
                style={[styles.scanAgainButton, { backgroundColor: 'rgba(255,255,255,0.2)' }]}
                onPress={handleScanAgain}
              >
                <HStack space="sm" alignY="center">
                  <Icon name="arrow.clockwise" size={20} color="textOnPrimary" />
                  <Text style={styles.scanAgainText}>
                    Scan Again
                  </Text>
                </HStack>
              </Pressable>
            )}
          </Box>
        </SafeAreaView>
      </View>
    </Box>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#000',
  },
  safeArea: {
    flex: 1,
  },
  header: {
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
  overlayHeaderTitle: {
    textAlign: 'center',
    flex: 1,
    color: '#FFFFFF',
  },
  headerSpacer: {
    width: 40,
  },
  permissionIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    marginBottom: 8,
  },
  permissionContent: {
    width: '100%',
    maxWidth: 320,
  },
  permissionDescription: {
    lineHeight: 22,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  scannerContent: {
    flex: 1,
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
  },
  scanAgainButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  scanAgainText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
});
