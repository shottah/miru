import { useState, useEffect, useCallback, useRef } from 'react';
import {
  StyleSheet,
  View,
  TextInput,
  Pressable,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { checkUsernameAvailability, updateUsername } from '@/services/users';

const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;
const MIN_LENGTH = 3;
const MAX_LENGTH = 30;
const DEBOUNCE_MS = 500;

type UsernameStatus = 'idle' | 'checking' | 'available' | 'taken' | 'invalid';

export default function SetupUsernameScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const textColor = useThemeColor({}, 'text');
  const iconColor = useThemeColor({}, 'icon');
  const tintColor = useThemeColor({}, 'tint');

  const [username, setUsername] = useState('');
  const [status, setStatus] = useState<UsernameStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Validate username format locally
  const validateUsername = useCallback((value: string): string | null => {
    if (value.length === 0) {
      return null;
    }
    if (value.length < MIN_LENGTH) {
      return `Username must be at least ${MIN_LENGTH} characters`;
    }
    if (value.length > MAX_LENGTH) {
      return `Username must be ${MAX_LENGTH} characters or less`;
    }
    if (!USERNAME_REGEX.test(value)) {
      return 'Username can only contain letters, numbers, and underscores';
    }
    return null;
  }, []);

  // Check availability when username changes
  useEffect(() => {
    // Clear previous timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Reset state for empty input
    if (!username.trim()) {
      setStatus('idle');
      setErrorMessage(null);
      return;
    }

    // Validate locally first
    const validationError = validateUsername(username);
    if (validationError) {
      setStatus('invalid');
      setErrorMessage(validationError);
      return;
    }

    // Set checking state and debounce the API call
    setStatus('checking');
    setErrorMessage(null);

    debounceTimerRef.current = setTimeout(async () => {
      try {
        const result = await checkUsernameAvailability(username);
        if (result.available) {
          setStatus('available');
          setErrorMessage(null);
        } else {
          setStatus('taken');
          setErrorMessage('This username is already taken');
        }
      } catch (err) {
        setStatus('invalid');
        setErrorMessage(err instanceof Error ? err.message : 'Failed to check availability');
      }
    }, DEBOUNCE_MS);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [username, validateUsername]);

  // Handle username submission
  const handleSubmit = async () => {
    if (status !== 'available' || isSubmitting) {
      return;
    }

    setIsSubmitting(true);

    try {
      await updateUsername(username);
      // Navigate to main app
      router.replace('/(tabs)');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to set username');
      setStatus('invalid');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle skip (user can set username later)
  const handleSkip = () => {
    router.replace('/(tabs)');
  };

  // Get status icon and color
  const getStatusIndicator = () => {
    switch (status) {
      case 'checking':
        return <ActivityIndicator size="small" color={iconColor} />;
      case 'available':
        return (
          <SymbolView
            name="checkmark.circle.fill"
            size={20}
            tintColor="#34C759"
          />
        );
      case 'taken':
      case 'invalid':
        return (
          <SymbolView
            name="xmark.circle.fill"
            size={20}
            tintColor="#FF3B30"
          />
        );
      default:
        return null;
    }
  };

  const isValid = status === 'available';
  const showError = status === 'taken' || status === 'invalid';

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: insets.top + 48,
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
              <ThemedText style={styles.title}>Choose your username</ThemedText>
              <ThemedText style={[styles.subtitle, { color: iconColor }]}>
                Pick a unique username that others can use to find you.
              </ThemedText>
            </View>

            {/* Username Input */}
            <View style={styles.inputSection}>
              <View
                style={[
                  styles.inputContainer,
                  { backgroundColor: `${textColor}10` },
                  showError && styles.inputError,
                  isValid && styles.inputValid,
                ]}
              >
                <ThemedText style={[styles.atSymbol, { color: iconColor }]}>@</ThemedText>
                <TextInput
                  style={[styles.input, { color: textColor }]}
                  value={username}
                  onChangeText={setUsername}
                  placeholder="username"
                  placeholderTextColor={iconColor}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="username"
                  maxLength={MAX_LENGTH}
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit}
                />
                <View style={styles.statusIndicator}>
                  {getStatusIndicator()}
                </View>
              </View>

              {/* Error/Help Text */}
              {errorMessage && (
                <ThemedText style={styles.errorText}>{errorMessage}</ThemedText>
              )}
              {status === 'idle' && (
                <ThemedText style={[styles.helpText, { color: iconColor }]}>
                  {MIN_LENGTH}-{MAX_LENGTH} characters, letters, numbers, and underscores only
                </ThemedText>
              )}
              {status === 'available' && (
                <ThemedText style={styles.successText}>Username is available!</ThemedText>
              )}
            </View>

            {/* Submit Button */}
            <View style={styles.buttonContainer}>
              <Pressable
                style={({ pressed }) => [
                  styles.button,
                  styles.primaryButton,
                  { backgroundColor: tintColor },
                  (!isValid || isSubmitting) && styles.buttonDisabled,
                  pressed && styles.buttonPressed,
                ]}
                onPress={handleSubmit}
                disabled={!isValid || isSubmitting}
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <ThemedText style={styles.buttonText} lightColor="#fff" darkColor="#000">
                    Continue
                  </ThemedText>
                )}
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.skipButton,
                  pressed && styles.buttonPressed,
                ]}
                onPress={handleSkip}
              >
                <ThemedText style={[styles.skipText, { color: iconColor }]}>
                  Skip for now
                </ThemedText>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  header: {
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
  },
  inputSection: {
    marginBottom: 32,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 56,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  inputError: {
    borderColor: '#FF3B30',
  },
  inputValid: {
    borderColor: '#34C759',
  },
  atSymbol: {
    fontSize: 18,
    fontWeight: '500',
    marginRight: 4,
  },
  input: {
    flex: 1,
    fontSize: 18,
    height: '100%',
  },
  statusIndicator: {
    marginLeft: 8,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  helpText: {
    fontSize: 13,
    marginTop: 8,
    marginLeft: 4,
  },
  errorText: {
    fontSize: 13,
    marginTop: 8,
    marginLeft: 4,
    color: '#FF3B30',
  },
  successText: {
    fontSize: 13,
    marginTop: 8,
    marginLeft: 4,
    color: '#34C759',
  },
  buttonContainer: {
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
  primaryButton: {},
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    fontSize: 17,
    fontWeight: '600',
  },
  skipButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  skipText: {
    fontSize: 15,
    fontWeight: '500',
  },
});
