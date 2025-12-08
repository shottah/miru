import { StyleSheet, View } from 'react-native';

import { Box, Text, useTheme } from '@miru/shared/design-system';

interface ProfileHeaderProps {
  email?: string;
  username?: string;
  memberSince?: string;
}

function getAvatarInitial(username?: string, email?: string): string {
  if (username) {
    return username.charAt(0).toUpperCase();
  }
  if (email) {
    return email.charAt(0).toUpperCase();
  }
  return '?';
}

function formatMemberSince(isoDate?: string): string {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  return date.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

export function ProfileHeader({ email, username, memberSince }: ProfileHeaderProps) {
  const { colors, isDark } = useTheme();

  const initial = getAvatarInitial(username, email);
  const formattedDate = formatMemberSince(memberSince);

  return (
    <Box style={styles.container} background="background">
      <View
        style={[
          styles.avatar,
          { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' },
        ]}
      >
        <Text style={[styles.avatarText, { color: colors.primary }]}>
          {initial}
        </Text>
      </View>
      <View style={styles.info}>
        {username && (
          <Text style={styles.username} numberOfLines={1}>
            @{username}
          </Text>
        )}
        {email && (
          <Text style={[styles.email, username && styles.emailSecondary]} numberOfLines={1}>
            {email}
          </Text>
        )}
        {formattedDate && (
          <Text style={styles.memberSince}>
            Member since {formattedDate}
          </Text>
        )}
      </View>
    </Box>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    marginBottom: 24,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '600',
  },
  info: {
    flex: 1,
    justifyContent: 'center',
  },
  username: {
    fontSize: 18,
    fontWeight: '600',
  },
  email: {
    fontSize: 18,
    fontWeight: '600',
  },
  emailSecondary: {
    fontSize: 14,
    fontWeight: '400',
    opacity: 0.7,
    marginTop: 2,
  },
  memberSince: {
    fontSize: 14,
    opacity: 0.6,
    marginTop: 4,
  },
});
