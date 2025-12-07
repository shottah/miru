import { StyleSheet, View, Pressable, ActivityIndicator, Platform, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/hooks/use-auth';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'dark'];

  const { signInWithGoogle, signInWithApple, isLoading, isAppleAvailable, isGoogleAvailable } = useAuth();

  const hasAnyAuthOption = isGoogleAvailable || isAppleAvailable;

  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error('Google sign-in failed:', error);
    }
  };

  const handleAppleSignIn = async () => {
    try {
      await signInWithApple();
    } catch (error) {
      console.error('Apple sign-in failed:', error);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + 24,
            paddingBottom: insets.bottom + 24,
          },
        ]}
        showsVerticalScrollIndicator={false}
        bounces={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <ThemedText style={styles.appName}>Miru</ThemedText>
            <ThemedText style={[styles.subtitle, { color: colors.icon }]}>
              Track your anime journey
            </ThemedText>
          </View>

          {/* Sign In Buttons */}
          <View style={styles.buttonContainer}>
            {!hasAnyAuthOption && (
              <View style={styles.noAuthMessage}>
                <ThemedText style={[styles.noAuthText, { color: colors.icon }]}>
                  OAuth not configured yet.
                </ThemedText>
                <ThemedText style={[styles.noAuthSubtext, { color: colors.icon }]}>
                  Set EXPO_PUBLIC_GOOGLE_CLIENT_ID_IOS in .env
                </ThemedText>
              </View>
            )}

            {/* Google Sign In */}
            {isGoogleAvailable && (
              <Pressable
                style={({ pressed }) => [
                  styles.button,
                  styles.googleButton,
                  pressed && styles.buttonPressed,
                ]}
                onPress={handleGoogleSignIn}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator size="small" color="#000" />
                ) : (
                  <>
                    <Ionicons name="logo-google" size={20} color="#000" style={styles.buttonIcon} />
                    <ThemedText style={styles.googleButtonText} lightColor="#000" darkColor="#000">
                      Continue with Google
                    </ThemedText>
                  </>
                )}
              </Pressable>
            )}

            {/* Apple Sign In - iOS only */}
            {Platform.OS === 'ios' && isAppleAvailable && (
              <Pressable
                style={({ pressed }) => [
                  styles.button,
                  styles.appleButton,
                  pressed && styles.buttonPressed,
                ]}
                onPress={handleAppleSignIn}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Ionicons name="logo-apple" size={22} color="#fff" style={styles.buttonIcon} />
                    <ThemedText style={styles.appleButtonText} lightColor="#fff" darkColor="#fff">
                      Continue with Apple
                    </ThemedText>
                  </>
                )}
              </Pressable>
            )}
          </View>
        </View>

        {/* Terms Footer */}
        <View style={styles.footer}>
          <ThemedText style={[styles.termsText, { color: colors.icon }]}>
            By continuing, you agree to our{' '}
            <ThemedText style={[styles.termsLink, { color: colors.tint }]}>Terms of Service</ThemedText>
            {' '}and{' '}
            <ThemedText style={[styles.termsLink, { color: colors.tint }]}>Privacy Policy</ThemedText>
          </ThemedText>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 400,
  },
  header: {
    alignItems: 'center',
    marginBottom: 60,
  },
  appName: {
    fontSize: 48,
    fontWeight: '700',
    letterSpacing: 2,
    lineHeight: 60,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '400',
    lineHeight: 26,
  },
  buttonContainer: {
    width: '100%',
    gap: 16,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    width: '100%',
  },
  buttonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  buttonIcon: {
    marginRight: 12,
  },
  googleButton: {
    backgroundColor: '#fff',
  },
  googleButtonText: {
    fontSize: 17,
    fontWeight: '600',
  },
  appleButton: {
    backgroundColor: '#000',
  },
  appleButtonText: {
    fontSize: 17,
    fontWeight: '600',
  },
  footer: {
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  termsText: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
  },
  termsLink: {
    fontSize: 13,
    fontWeight: '500',
  },
  noAuthMessage: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  noAuthText: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
  },
  noAuthSubtext: {
    fontSize: 13,
    textAlign: 'center',
  },
});
