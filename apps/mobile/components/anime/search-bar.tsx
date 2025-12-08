import { StyleSheet, TextInput, View, Pressable } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { useTheme } from '@miru/shared/design-system';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search anime...',
}: SearchBarProps) {
  const { colors } = useTheme();
  const backgroundColor = colors.background;
  const textColor = colors.text;
  const iconColor = colors.icon;
  const placeholderColor = colors.icon;

  const handleClear = () => {
    onChangeText('');
  };

  return (
    <View style={[styles.container, { backgroundColor: backgroundColor }]}>
      <View style={[styles.inputContainer, { backgroundColor: `${textColor}10` }]}>
        <SymbolView
          name="magnifyingglass"
          size={20}
          tintColor={iconColor}
          style={styles.searchIcon}
        />
        <TextInput
          style={[styles.input, { color: textColor }]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={placeholderColor}
          autoCapitalize="none"
          autoCorrect={false}
          clearButtonMode="never"
          returnKeyType="search"
        />
        {value.length > 0 && (
          <Pressable
            onPress={handleClear}
            style={styles.clearButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <SymbolView
              name="xmark.circle.fill"
              size={20}
              tintColor={iconColor}
            />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
  },
  searchIcon: {
    marginRight: 8,
    width: 20,
    height: 20,
  },
  input: {
    flex: 1,
    fontSize: 16,
    height: '100%',
  },
  clearButton: {
    marginLeft: 8,
  },
});
