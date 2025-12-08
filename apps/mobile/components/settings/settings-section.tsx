import { StyleSheet, View } from 'react-native';
import { ReactNode } from 'react';

import { Text, useTheme } from '@miru/shared/design-system';

interface SettingsSectionProps {
  title?: string;
  children: ReactNode;
}

export function SettingsSection({ title, children }: SettingsSectionProps) {
  const { isDark } = useTheme();

  return (
    <View style={styles.container}>
      {title && <Text style={styles.title}>{title}</Text>}
      <View
        style={[
          styles.content,
          { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  title: {
    fontSize: 12,
    opacity: 0.5,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
    marginLeft: 4,
  },
  content: {
    borderRadius: 12,
    overflow: 'hidden',
  },
});
