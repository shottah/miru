import { useCallback, useMemo } from 'react';
import { StyleSheet, View, Pressable, Share, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import QRCode from 'react-native-qrcode-svg';

import {
  Box,
  Text,
  H3,
  HStack,
  VStack,
  Icon,
  useTheme,
} from '@miru/shared/design-system';
import { useAuth } from '@/context/auth-context';

// Deep link URL scheme for the app
const APP_SCHEME = 'miru://';

export default function AddFriendScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const { user } = useAuth();

  // Generate the QR code value from user ID
  const qrCodeValue = useMemo(() => {
    if (!user?.id) return null;
    return `${APP_SCHEME}user/${user.id}`;
  }, [user?.id]);

  const handleClose = () => {
    router.back();
  };

  const handleScanQRCode = () => {
    // Navigate to QR scanner screen
    router.push('/friends/scan');
  };

  const handleShareProfile = useCallback(async () => {
    if (!user?.id) {
      Alert.alert('Error', 'Unable to share profile. Please try again.');
      return;
    }

    const profileUrl = `${APP_SCHEME}user/${user.id}`;
    const displayName = user.username ? `@${user.username}` : user.email || 'a friend';

    try {
      await Share.share({
        message: `Add me on Miru! ${profileUrl}`,
        title: `Connect with ${displayName} on Miru`,
      });
    } catch (error) {
      console.error('Error sharing profile:', error);
    }
  }, [user]);

  const handleSearchUsers = () => {
    // Navigate to discover tab with users search mode
    router.replace('/(tabs)/discover');
  };

  return (
    <Box flex={1} background="background">
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        {/* Header */}
        <View style={styles.header}>
          <H3 style={styles.headerTitle}>Add Friend</H3>
          <Pressable style={styles.closeButton} onPress={handleClose} hitSlop={8}>
            <Icon name="xmark" size={20} color="icon" />
          </Pressable>
        </View>

        {/* QR Code Display */}
        <VStack space="sm" style={styles.qrSection} align="center">
          <Text variant="body" weight="semibold">My QR Code</Text>
          <Text variant="caption" color="textSecondary">
            Let friends scan this to add you
          </Text>
          <View style={styles.qrContainer}>
            {qrCodeValue ? (
              <QRCode
                value={qrCodeValue}
                size={200}
                color="#000000"
                backgroundColor="#FFFFFF"
                ecl="M"
              />
            ) : (
              <VStack space="sm" style={styles.qrPlaceholder} align="center">
                <ActivityIndicator size="large" color={colors.primary} />
                <Text variant="caption" style={{ color: '#666' }}>
                  Loading...
                </Text>
              </VStack>
            )}
          </View>
          {user?.username && (
            <Text variant="body" weight="semibold" color="primary" style={styles.username}>
              @{user.username}
            </Text>
          )}
        </VStack>

        {/* Actions */}
        <VStack space="md" style={styles.actionsContainer}>
          {/* Scan QR Code */}
          <Pressable
            style={[
              styles.actionButton,
              { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' },
            ]}
            onPress={handleScanQRCode}
          >
            <Box
              style={[styles.iconContainer, { backgroundColor: `${colors.primary}20` }]}
              justifyContent="center"
              alignItems="center"
            >
              <Icon name="qrcode.viewfinder" size={28} color="primary" />
            </Box>
            <VStack style={styles.actionInfo}>
              <Text variant="body" weight="semibold">Scan QR Code</Text>
              <Text variant="caption" color="textSecondary">
                Scan a friend's QR code to add them
              </Text>
            </VStack>
            <Icon name="chevron.right" size={18} color="icon" />
          </Pressable>

          {/* Share Profile */}
          <Pressable
            style={[
              styles.actionButton,
              { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' },
            ]}
            onPress={handleShareProfile}
          >
            <Box
              style={[styles.iconContainer, { backgroundColor: `${colors.primary}20` }]}
              justifyContent="center"
              alignItems="center"
            >
              <Icon name="square.and.arrow.up" size={28} color="primary" />
            </Box>
            <VStack style={styles.actionInfo}>
              <Text variant="body" weight="semibold">Share My Profile</Text>
              <Text variant="caption" color="textSecondary">
                Send a link for others to add you
              </Text>
            </VStack>
            <Icon name="chevron.right" size={18} color="icon" />
          </Pressable>

          {/* Search Users */}
          <Pressable
            style={[
              styles.actionButton,
              { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' },
            ]}
            onPress={handleSearchUsers}
          >
            <Box
              style={[styles.iconContainer, { backgroundColor: `${colors.primary}20` }]}
              justifyContent="center"
              alignItems="center"
            >
              <Icon name="magnifyingglass" size={28} color="primary" />
            </Box>
            <VStack style={styles.actionInfo}>
              <Text variant="body" weight="semibold">Search Users</Text>
              <Text variant="caption" color="textSecondary">
                Find users by username
              </Text>
            </VStack>
            <Icon name="chevron.right" size={18} color="icon" />
          </Pressable>
        </VStack>
      </SafeAreaView>
    </Box>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    position: 'relative',
  },
  headerTitle: {
    textAlign: 'center',
  },
  closeButton: {
    position: 'absolute',
    right: 16,
    padding: 4,
  },
  actionsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
  },
  actionInfo: {
    flex: 1,
  },
  qrSection: {
    paddingHorizontal: 32,
    paddingTop: 16,
    paddingBottom: 24,
  },
  qrContainer: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginTop: 16,
  },
  qrPlaceholder: {
    width: 200,
    height: 200,
  },
  username: {
    marginTop: 16,
  },
});
