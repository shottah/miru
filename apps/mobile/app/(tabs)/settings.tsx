import { ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect } from 'react';
import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';

import {
  Box,
  Text,
  H1,
  Icon,
  SettingsSection,
  SettingsRow,
  ProfileHeader,
  ThemePicker,
  useTheme,
} from '@miru/shared/design-system';
import { useAuth } from '@/context/auth-context';
import { useThemeStore } from '@/stores/theme-store';
import { getToken } from '@/services/auth';
import { withRefreshable, RefreshableProps } from '@/hoc/with-refreshable';

function SettingsScreen({ refreshControl, registerRefresh }: RefreshableProps) {
  const { signOut, user, isLoading } = useAuth();
  const router = useRouter();
  const { colors } = useTheme();
  const { setThemePreference, getIsDark } = useThemeStore();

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

  const handleThemeChange = (isDark: boolean) => {
    setThemePreference(isDark ? 'dark' : 'light');
  };

  return (
    <Box flex={1} background="background">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        refreshControl={refreshControl}
      >
        <SafeAreaView style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }} edges={['top']}>
          <H1 style={{ marginBottom: 24 }}>Settings</H1>

          <ProfileHeader
            email={user?.email ?? ''}
            memberSince={user?.created_at}
          />

          <SettingsSection>
            <ThemePicker onThemeChange={handleThemeChange} />
            <SettingsRow
              label="Appearance & Display"
              icon="paintbrush.fill"
              onPress={() => router.push('/settings/appearance')}
              showChevron
            />
          </SettingsSection>

          <SettingsSection title="Coming Soon">
            <SettingsRow
              label="Notifications"
              icon="bell.fill"
              disabled
              rightElement={<Text variant="caption" opacity={0.5}>Soon</Text>}
            />
            <SettingsRow
              label="Privacy"
              icon="lock.fill"
              disabled
              rightElement={<Text variant="caption" opacity={0.5}>Soon</Text>}
            />
          </SettingsSection>

          <SettingsSection title="Account">
            <SettingsRow
              label={isLoading ? 'Signing out...' : 'Sign Out'}
              icon="rectangle.portrait.and.arrow.right"
              onPress={handleSignOut}
            />
          </SettingsSection>

          {__DEV__ && (
            <SettingsSection title="Debug">
              <SettingsRow
                label="Copy Access Token"
                icon="doc.on.doc.fill"
                onPress={handleCopyToken}
              />
            </SettingsSection>
          )}
        </SafeAreaView>
      </ScrollView>
    </Box>
  );
}

export default withRefreshable(SettingsScreen);
