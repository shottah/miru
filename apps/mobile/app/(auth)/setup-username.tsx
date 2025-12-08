import { useState, useEffect, useCallback, useRef } from 'react';
import {
  StyleSheet,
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

import {
  Box,
  Text,
  VStack,
  HStack,
  useTheme,
} from '@miru/shared/design-system';
import { checkUsernameAvailability, updateUsername } from '@/services/users';

const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;
const MIN_LENGTH = 3;
const MAX_LENGTH = 30;
const DEBOUNCE_MS = 500;

type UsernameStatus = 'idle' | 'checking' | 'available' | 'taken' | 'invalid';

export default function SetupUsernameScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();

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
        return <ActivityIndicator size="small" color={colors.icon} />;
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
    <Box flex={1} background="background">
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
          <Box flex={1} justifyContent="center">
            {/* Header */}
            <VStack space="md" align="center" style={{ marginBottom: 40 }}>
              <Text variant="heading2" align="center">
                Choose your username
              </Text>
              <Text variant="body" color="icon" align="center">
                Pick a unique username that others can use to find you.
              </Text>
            </VStack>

            {/* Username Input */}
            <VStack space="sm" style={{ marginBottom: 32 }}>
              <HStack
                space="xs"
                alignY="center"
                style={[
                  styles.inputContainer,
                  { backgroundColor: `${colors.text}10` },
                  showError && styles.inputError,
                  isValid && styles.inputValid,
                ]}
              >
                <Text variant="body" color="icon" weight="medium">@</Text>
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  value={username}
                  onChangeText={setUsername}
                  placeholder="username"
                  placeholderTextColor={colors.icon}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="username"
                  maxLength={MAX_LENGTH}
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit}
                />
                <Box width={20} height={20} justifyContent="center" alignItems="center">
                  {getStatusIndicator()}
                </Box>
              </HStack>

              {/* Error/Help Text */}
              {errorMessage && (
                <Text variant="caption" style={styles.errorText}>{errorMessage}</Text>
              )}
              {status === 'idle' && (
                <Text variant="caption" color="icon">
                  {MIN_LENGTH}-{MAX_LENGTH} characters, letters, numbers, and underscores only
                </Text>
              )}
              {status === 'available' && (
                <Text variant="caption" style={styles.successText}>Username is available!</Text>
              )}
            </VStack>

            {/* Submit Button */}
            <VStack space="md">
              <Pressable
                style={({ pressed }) => [
                  styles.button,
                  { backgroundColor: colors.primary },
                  (!isValid || isSubmitting) && styles.buttonDisabled,
                  pressed && styles.buttonPressed,
                ]}
                onPress={handleSubmit}
                disabled={!isValid || isSubmitting}
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text variant="body" weight="semibold" style={{ color: '#fff' }}>
                    Continue
                  </Text>
                )}
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.skipButton,
                  pressed && styles.buttonPressed,
                ]}
                onPress={handleSkip}
              >
                <Text variant="body" color="icon" weight="medium">
                  Skip for now
                </Text>
              </Pressable>
            </VStack>
          </Box>
        </ScrollView>
      </KeyboardAvoidingView>
    </Box>
  );
}

const styles = StyleSheet.create({
  keyboardAvoid: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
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
  input: {
    flex: 1,
    fontSize: 18,
    height: '100%',
  },
  errorText: {
    color: '#FF3B30',
    marginLeft: 4,
  },
  successText: {
    color: '#34C759',
    marginLeft: 4,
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
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  skipButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
});
