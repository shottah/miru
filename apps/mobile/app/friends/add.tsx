import { useCallback, useMemo } from 'react';
import { StyleSheet, View, Pressable, Share, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import QRCode from 'react-native-qrcode-svg';

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';

// Deep link URL scheme for the app
const APP_SCHEME = 'miru://';

export default function AddFriendScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';
  const iconColor = useThemeColor({}, 'icon');
  const tintColor = useThemeColor({}, 'tint');
  const backgroundColor = useThemeColor({}, 'background');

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
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        {/* Header */}
        <View style={styles.header}>
          <ThemedText type="subtitle" style={styles.headerTitle}>Add Friend</ThemedText>
          <Pressable style={styles.closeButton} onPress={handleClose} hitSlop={8}>
            <IconSymbol name="xmark" size={20} color={iconColor} />
          </Pressable>
        </View>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          {/* Scan QR Code */}
          <Pressable
            style={[
              styles.actionButton,
              { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' },
            ]}
            onPress={handleScanQRCode}
          >
            <View style={[styles.iconContainer, { backgroundColor: `${tintColor}20` }]}>
              <IconSymbol name="qrcode.viewfinder" size={28} color={tintColor} />
            </View>
            <View style={styles.actionInfo}>
              <ThemedText style={styles.actionTitle}>Scan QR Code</ThemedText>
              <ThemedText style={[styles.actionDescription, { color: iconColor }]}>
                Scan a friend's QR code to add them
              </ThemedText>
            </View>
            <IconSymbol name="chevron.right" size={18} color={iconColor} />
          </Pressable>

          {/* Share Profile */}
          <Pressable
            style={[
              styles.actionButton,
              { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' },
            ]}
            onPress={handleShareProfile}
          >
            <View style={[styles.iconContainer, { backgroundColor: `${tintColor}20` }]}>
              <IconSymbol name="square.and.arrow.up" size={28} color={tintColor} />
            </View>
            <View style={styles.actionInfo}>
              <ThemedText style={styles.actionTitle}>Share My Profile</ThemedText>
              <ThemedText style={[styles.actionDescription, { color: iconColor }]}>
                Send a link for others to add you
              </ThemedText>
            </View>
            <IconSymbol name="chevron.right" size={18} color={iconColor} />
          </Pressable>

          {/* Search Users */}
          <Pressable
            style={[
              styles.actionButton,
              { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' },
            ]}
            onPress={handleSearchUsers}
          >
            <View style={[styles.iconContainer, { backgroundColor: `${tintColor}20` }]}>
              <IconSymbol name="magnifyingglass" size={28} color={tintColor} />
            </View>
            <View style={styles.actionInfo}>
              <ThemedText style={styles.actionTitle}>Search Users</ThemedText>
              <ThemedText style={[styles.actionDescription, { color: iconColor }]}>
                Find users by username
              </ThemedText>
            </View>
            <IconSymbol name="chevron.right" size={18} color={iconColor} />
          </Pressable>
        </View>

        {/* QR Code Display */}
        <View style={styles.qrSection}>
          <ThemedText style={styles.qrTitle}>My QR Code</ThemedText>
          <ThemedText style={[styles.qrSubtitle, { color: iconColor }]}>
            Let friends scan this to add you
          </ThemedText>
          <View
            style={[
              styles.qrContainer,
              { backgroundColor: '#FFFFFF' },
            ]}
          >
            {qrCodeValue ? (
              <QRCode
                value={qrCodeValue}
                size={200}
                color="#000000"
                backgroundColor="#FFFFFF"
                ecl="M"
              />
            ) : (
              <View style={styles.qrPlaceholder}>
                <ActivityIndicator size="large" color={tintColor} />
                <ThemedText style={styles.qrPlaceholderText} lightColor="#666" darkColor="#666">
                  Loading...
                </ThemedText>
              </View>
            )}
          </View>
          {user?.username && (
            <ThemedText style={[styles.username, { color: tintColor }]}>
              @{user.username}
            </ThemedText>
          )}
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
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
    gap: 12,
    marginTop: 8,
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionInfo: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  actionDescription: {
    fontSize: 13,
    marginTop: 2,
  },
  qrSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  qrTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  qrSubtitle: {
    fontSize: 14,
    marginBottom: 24,
  },
  qrContainer: {
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  qrPlaceholder: {
    width: 200,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qrPlaceholderText: {
    fontSize: 14,
    textAlign: 'center',
  },
  username: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 16,
  },
});
