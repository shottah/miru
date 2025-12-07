import { StyleSheet, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect } from 'react';
import * as Clipboard from 'expo-clipboard';

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { SettingsSection, SettingsRow, ProfileHeader } from '@/components/settings';
import { useAuth } from '@/context/auth-context';
import { getToken } from '@/services/auth';
import { withRefreshable, RefreshableProps } from '@/hoc/with-refreshable';

function SettingsScreen({ refreshControl, registerRefresh }: RefreshableProps) {
  const { signOut, user, isLoading } = useAuth();

  useEffect(() => {
    registerRefresh(async () => {
      // Future: await refreshUser();
    });
  }, [registerRefresh]);

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const handleCopyToken = async () => {
    try {
      const token = await getToken();
      if (token) {
        await Clipboard.setStringAsync(token);
        Alert.alert('Copied', 'Access token copied to clipboard');
      } else {
        Alert.alert('No Token', 'No access token found');
      }
    } catch (error) {
      console.error('Copy token error:', error);
      Alert.alert('Error', 'Failed to copy token');
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={refreshControl}
      >
        <SafeAreaView style={styles.safeArea} edges={['top']}>
          <ThemedText type="title" style={styles.title}>Settings</ThemedText>

          <ProfileHeader
            email={user?.email}
            memberSince={user?.created_at}
          />

          <SettingsSection title="Coming Soon">
            <SettingsRow
              label="Notifications"
              icon="bell.fill"
              disabled
              rightElement={<ThemedText style={styles.comingSoon}>Soon</ThemedText>}
            />
            <SettingsRow
              label="Privacy"
              icon="lock.fill"
              disabled
              rightElement={<ThemedText style={styles.comingSoon}>Soon</ThemedText>}
            />
            <SettingsRow
              label="Appearance"
              icon="paintbrush.fill"
              disabled
              showSeparator={false}
              rightElement={<ThemedText style={styles.comingSoon}>Soon</ThemedText>}
            />
          </SettingsSection>

          <SettingsSection title="Account">
            <SettingsRow
              label={isLoading ? 'Signing out...' : 'Sign Out'}
              icon="rectangle.portrait.and.arrow.right"
              onPress={handleSignOut}
              showSeparator={false}
            />
          </SettingsSection>

          {__DEV__ && (
            <SettingsSection title="Debug">
              <SettingsRow
                label="Copy Access Token"
                icon="doc.on.doc.fill"
                onPress={handleCopyToken}
                showSeparator={false}
              />
            </SettingsSection>
          )}
        </SafeAreaView>
      </ScrollView>
    </ThemedView>
  );
}

export default withRefreshable(SettingsScreen);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  title: {
    marginBottom: 24,
  },
  comingSoon: {
    fontSize: 12,
    opacity: 0.5,
  },
});
