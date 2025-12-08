import { Pressable, ActivityIndicator, Platform, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import {
  Box,
  Text,
  VStack,
} from '@miru/shared/design-system';
import { useAuth } from '@/hooks/use-auth';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();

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
    <Box flex={1} background="background">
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
        <Box flex={1} justifyContent="center" alignItems="center" minHeight={400}>
          {/* Header */}
          <VStack space="sm" align="center" style={{ marginBottom: 60 }}>
            <Text
              variant="heading1"
              style={{
                fontSize: 48,
                fontWeight: '700',
                letterSpacing: 2,
                lineHeight: 60,
              }}
            >
              Miru
            </Text>
            <Text variant="body" color="icon" size="lg">
              Track your anime journey
            </Text>
          </VStack>

          {/* Sign In Buttons */}
          <VStack space="md" style={{ width: '100%' }}>
            {!hasAnyAuthOption && (
              <VStack space="sm" align="center" padding="lg">
                <Text variant="body" color="icon" weight="medium">
                  OAuth not configured yet.
                </Text>
                <Text variant="caption" color="icon" align="center">
                  Set EXPO_PUBLIC_GOOGLE_CLIENT_ID_IOS in .env
                </Text>
              </VStack>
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
                    <Text style={styles.googleButtonText}>
                      Continue with Google
                    </Text>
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
                    <Text style={styles.appleButtonText}>
                      Continue with Apple
                    </Text>
                  </>
                )}
              </Pressable>
            )}
          </VStack>
        </Box>

        {/* Terms Footer */}
        <Box paddingY="lg" paddingX="md">
          <Text variant="caption" color="icon" align="center" style={{ lineHeight: 20 }}>
            By continuing, you agree to our{' '}
            <Text variant="caption" color="primary" weight="medium">Terms of Service</Text>
            {' '}and{' '}
            <Text variant="caption" color="primary" weight="medium">Privacy Policy</Text>
          </Text>
        </Box>
      </ScrollView>
    </Box>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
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
    color: '#000',
  },
  appleButton: {
    backgroundColor: '#000',
  },
  appleButtonText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#fff',
  },
});
