import * as AuthSession from 'expo-auth-session';
import * as Google from 'expo-auth-session/providers/google';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import type { AuthResponse, AuthProvider as AuthProviderType } from '@miru/shared';

// Storage keys
const TOKEN_KEY = 'miru_token';
const USER_KEY = 'miru_user';

// Environment variables
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080';
const GOOGLE_CLIENT_ID_IOS = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID_IOS || '';
const GOOGLE_CLIENT_ID_ANDROID = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID_ANDROID || '';

// Check if Google OAuth is configured
const isGoogleConfigured = Boolean(
  Platform.select({
    ios: GOOGLE_CLIENT_ID_IOS,
    android: GOOGLE_CLIENT_ID_ANDROID,
    default: GOOGLE_CLIENT_ID_IOS,
  })
);

/**
 * Get the Google OAuth configuration based on platform
 * Returns null values if Google OAuth is not configured
 */
export function useGoogleAuth() {
  // For iOS, use the reversed client ID as the redirect scheme
  // For Android, use the custom scheme
  const redirectUri = Platform.select({
    ios: `com.googleusercontent.apps.${GOOGLE_CLIENT_ID_IOS.split('.')[0]}:/oauthredirect`,
    android: AuthSession.makeRedirectUri({ scheme: 'miru', path: 'auth/google' }),
    default: AuthSession.makeRedirectUri({ scheme: 'miru', path: 'auth/google' }),
  });

  // Only call the hook if Google is configured (hooks must be called unconditionally)
  const [request, response, promptAsync] = Google.useAuthRequest(
    isGoogleConfigured
      ? {
          iosClientId: GOOGLE_CLIENT_ID_IOS,
          androidClientId: GOOGLE_CLIENT_ID_ANDROID,
          redirectUri,
          scopes: ['openid', 'profile', 'email'],
        }
      : {
          // Provide dummy config to satisfy hook - request will be null
          clientId: 'not-configured',
          redirectUri: 'not-configured://redirect',
        }
  );

  // If not configured, return null request to indicate unavailable
  if (!isGoogleConfigured) {
    return { request: null, response: null, promptAsync: async () => ({ type: 'dismiss' as const }) };
  }

  return { request, response, promptAsync };
}

/**
 * Check if Apple Authentication is available on this device
 */
export async function isAppleAuthAvailable(): Promise<boolean> {
  if (Platform.OS !== 'ios') {
    return false;
  }
  return await AppleAuthentication.isAvailableAsync();
}

/**
 * Perform Apple Sign-In and return the credential
 */
export async function signInWithApple(): Promise<AppleAuthentication.AppleAuthenticationCredential> {
  const nonce = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    Crypto.getRandomBytes(32).toString()
  );

  const credential = await AppleAuthentication.signInAsync({
    requestedScopes: [
      AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      AppleAuthentication.AppleAuthenticationScope.EMAIL,
    ],
    nonce,
  });

  return credential;
}

/**
 * Exchange OAuth token with backend server
 */
export async function exchangeTokenWithServer(
  idToken: string,
  provider: AuthProviderType,
  userInfo?: { name?: { firstName?: string; lastName?: string }; email?: string }
): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/auth/${provider}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ id_token: idToken, user: userInfo }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Authentication failed' }));
    throw new Error(error.message || 'Failed to authenticate with server');
  }

  return response.json();
}

/**
 * Store authentication data securely
 */
export async function storeAuthData(authResponse: AuthResponse): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, authResponse.token);
  await SecureStore.setItemAsync(USER_KEY, JSON.stringify(authResponse.user));
}

/**
 * Get stored token
 */
export async function getToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

/**
 * Get stored user data
 */
export async function getStoredUser(): Promise<AuthResponse['user'] | null> {
  const userJson = await SecureStore.getItemAsync(USER_KEY);
  if (!userJson) {
    return null;
  }

  try {
    return JSON.parse(userJson);
  } catch {
    return null;
  }
}

/**
 * Check if user is authenticated (has valid token)
 */
export async function isAuthenticated(): Promise<boolean> {
  const token = await getToken();
  return token !== null;
}

/**
 * Clear all stored authentication data
 */
export async function clearAuthData(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await SecureStore.deleteItemAsync(USER_KEY);
}

/**
 * Sign out the user
 */
export async function signOut(): Promise<void> {
  await clearAuthData();
}
