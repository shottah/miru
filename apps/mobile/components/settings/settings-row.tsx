import { StyleSheet, Pressable, View } from 'react-native';
import { ReactNode } from 'react';

import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

interface SettingsRowProps {
  label: string;
  icon?: string;
  rightElement?: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  destructive?: boolean;
  showSeparator?: boolean;
}

export function SettingsRow({
  label,
  icon,
  rightElement,
  onPress,
  disabled = false,
  destructive = false,
  showSeparator = true,
}: SettingsRowProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';

  const textColor = destructive ? '#FF3B30' : colors.text;
  const iconColor = disabled ? colors.icon : destructive ? '#FF3B30' : colors.icon;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        pressed && !disabled && { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' },
        disabled && styles.disabled,
      ]}
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
    >
      {icon && (
        <IconSymbol
          name={icon as any}
          size={22}
          color={iconColor}
          style={styles.icon}
        />
      )}
      <ThemedText
        style={[
          styles.label,
          { color: textColor },
          disabled && styles.disabledText,
        ]}
      >
        {label}
      </ThemedText>
      {rightElement && <View style={styles.rightElement}>{rightElement}</View>}
      {showSeparator && (
        <View
          style={[
            styles.separator,
            { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' },
          ]}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  disabled: {
    opacity: 0.4,
  },
  disabledText: {
    opacity: 1,
  },
  icon: {
    marginRight: 12,
  },
  label: {
    flex: 1,
    fontSize: 16,
  },
  rightElement: {
    marginLeft: 8,
  },
  separator: {
    position: 'absolute',
    bottom: 0,
    left: 16,
    right: 0,
    height: StyleSheet.hairlineWidth,
  },
});
