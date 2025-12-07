import { useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';

// Deep link URL scheme for the app
const APP_SCHEME = 'miru://';

export interface ParsedDeepLink {
  type: 'user' | 'profile' | 'anime' | null;
  value: string | null;
  rawUrl: string;
}

/**
 * Parse a miru:// deep link and extract the type and value
 */
export function parseMiruDeepLink(url: string): ParsedDeepLink {
  const result: ParsedDeepLink = { type: null, value: null, rawUrl: url };

  if (!url.startsWith(APP_SCHEME)) {
    return result;
  }

  const path = url.substring(APP_SCHEME.length);
  const [type, ...rest] = path.split('/');
  const value = rest.join('/');

  if (type === 'user' && value) {
    return { type: 'user', value, rawUrl: url };
  }
  if (type === 'profile' && value) {
    return { type: 'profile', value, rawUrl: url };
  }
  if (type === 'anime' && value) {
    return { type: 'anime', value, rawUrl: url };
  }

  return result;
}

/**
 * Hook to handle incoming deep links
 * This should be used at the app root level to handle links when the app is opened
 */
export function useDeepLinkHandler() {
  const router = useRouter();

  const handleDeepLink = useCallback(
    (event: { url: string }) => {
      const { url } = event;
      console.log('[DeepLink] Received URL:', url);

      const parsed = parseMiruDeepLink(url);

      switch (parsed.type) {
        case 'user':
          // Handle user deep link - navigate to user profile screen
          if (parsed.value) {
            console.log('[DeepLink] Navigating to user profile:', parsed.value);
            // Use type assertion since the route types may not be regenerated yet
            router.push(`/user/${parsed.value}` as any);
          }
          break;

        case 'profile':
          // Handle profile deep link by username - for now show alert
          // In the future, could add a server endpoint to lookup by username
          console.log('[DeepLink] Profile by username:', parsed.value);
          Alert.alert('Profile', `Viewing profile: @${parsed.value}`);
          break;

        case 'anime':
          // Handle anime deep link - navigate to anime detail
          if (parsed.value) {
            router.push(`/anime/${parsed.value}`);
          }
          break;

        default:
          console.log('[DeepLink] Unknown or invalid deep link:', url);
          break;
      }
    },
    [router]
  );

  useEffect(() => {
    // Handle initial URL when app is opened from a deep link
    const getInitialURL = async () => {
      const initialUrl = await Linking.getInitialURL();
      if (initialUrl) {
        handleDeepLink({ url: initialUrl });
      }
    };

    getInitialURL();

    // Subscribe to URL events when app is already open
    const subscription = Linking.addEventListener('url', handleDeepLink);

    return () => {
      subscription.remove();
    };
  }, [handleDeepLink]);
}

/**
 * Generate a deep link URL for a user
 */
export function generateUserDeepLink(userId: string): string {
  return `${APP_SCHEME}user/${userId}`;
}

/**
 * Generate a deep link URL for a profile (by username)
 */
export function generateProfileDeepLink(username: string): string {
  return `${APP_SCHEME}profile/${username}`;
}

/**
 * Generate a deep link URL for an anime
 */
export function generateAnimeDeepLink(animeId: string): string {
  return `${APP_SCHEME}anime/${animeId}`;
}
