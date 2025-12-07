import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { Platform } from 'react-native';

import type { User } from '@miru/shared';
import type { AuthState } from '@/types/auth';
import {
  useGoogleAuth,
  signInWithApple as signInWithAppleNative,
  isAppleAuthAvailable,
  exchangeTokenWithServer,
  storeAuthData,
  getStoredUser,
  clearAuthData,
  isAuthenticated as checkIsAuthenticated,
} from '@/services/auth';

interface AuthContextValue extends AuthState {
  signInWithGoogle: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  signOut: () => Promise<void>;
  isAppleAvailable: boolean;
  isGoogleAvailable: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAppleAvailable, setIsAppleAvailable] = useState(false);

  // Google OAuth hook - may return null request if not configured
  const { request: googleRequest, response: googleResponse, promptAsync: promptGoogleAsync } = useGoogleAuth();
  const isGoogleAvailable = googleRequest !== null;

  // Check Apple availability on mount (iOS only)
  useEffect(() => {
    if (Platform.OS === 'ios') {
      isAppleAuthAvailable().then(setIsAppleAvailable);
    }
  }, []);

  // Load stored user on mount
  useEffect(() => {
    async function loadStoredAuth() {
      try {
        const isAuth = await checkIsAuthenticated();
        if (isAuth) {
          const storedUser = await getStoredUser();
          setUser(storedUser);
        }
      } catch (error) {
        console.error('Failed to load stored auth:', error);
      } finally {
        setIsLoading(false);
      }
    }

    loadStoredAuth();
  }, []);

  // Handle Google OAuth response
  useEffect(() => {
    async function handleGoogleResponse() {
      if (googleResponse?.type === 'success') {
        setIsLoading(true);
        try {
          const { authentication } = googleResponse;
          if (authentication?.idToken) {
            const authResponse = await exchangeTokenWithServer(
              authentication.idToken,
              'google'
            );
            await storeAuthData(authResponse);
            setUser(authResponse.user);
          } else if (authentication?.accessToken) {
            // Some flows return accessToken instead of idToken
            // In this case, we need to exchange the access token
            const authResponse = await exchangeTokenWithServer(
              authentication.accessToken,
              'google'
            );
            await storeAuthData(authResponse);
            setUser(authResponse.user);
          }
        } catch (error) {
          console.error('Google sign-in error:', error);
          throw error;
        } finally {
          setIsLoading(false);
        }
      } else if (googleResponse?.type === 'error') {
        console.error('Google auth error:', googleResponse.error);
        setIsLoading(false);
      }
    }

    if (googleResponse) {
      handleGoogleResponse();
    }
  }, [googleResponse]);

  const signInWithGoogle = useCallback(async () => {
    if (!isGoogleAvailable) {
      throw new Error('Google Sign-In is not configured. Set EXPO_PUBLIC_GOOGLE_CLIENT_ID_IOS/ANDROID.');
    }
    try {
      setIsLoading(true);
      await promptGoogleAsync();
    } catch (error) {
      console.error('Google sign-in prompt error:', error);
      setIsLoading(false);
      throw error;
    }
  }, [promptGoogleAsync, isGoogleAvailable]);

  const signInWithApple = useCallback(async () => {
    if (!isAppleAvailable) {
      throw new Error('Apple Sign-In is not available on this device');
    }

    setIsLoading(true);
    try {
      const credential = await signInWithAppleNative();

      if (credential.identityToken) {
        // Apple only provides user info on first sign-in
        const userInfo = credential.fullName ? {
          name: {
            firstName: credential.fullName.givenName ?? undefined,
            lastName: credential.fullName.familyName ?? undefined,
          },
          email: credential.email ?? undefined,
        } : undefined;

        const authResponse = await exchangeTokenWithServer(
          credential.identityToken,
          'apple',
          userInfo
        );
        await storeAuthData(authResponse);
        setUser(authResponse.user);
      } else {
        throw new Error('No identity token received from Apple');
      }
    } catch (error: unknown) {
      // Handle user cancellation gracefully
      if (
        error &&
        typeof error === 'object' &&
        'code' in error &&
        error.code === 'ERR_REQUEST_CANCELED'
      ) {
        console.log('Apple sign-in cancelled by user');
      } else {
        console.error('Apple sign-in error:', error);
        throw error;
      }
    } finally {
      setIsLoading(false);
    }
  }, [isAppleAvailable]);

  const signOut = useCallback(async () => {
    setIsLoading(true);
    try {
      await clearAuthData();
      setUser(null);
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: user !== null,
      signInWithGoogle,
      signInWithApple,
      signOut,
      isAppleAvailable,
      isGoogleAvailable,
    }),
    [user, isLoading, signInWithGoogle, signInWithApple, signOut, isAppleAvailable, isGoogleAvailable]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook to access auth context
 * @throws Error if used outside AuthProvider
 */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}

export { AuthContext };
