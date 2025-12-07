import { StyleSheet, ScrollView, Pressable, View, Text } from 'react-native';
import { useState, useCallback } from 'react';
import { SymbolView } from 'expo-symbols';

import { useThemeColor } from '@/hooks/use-theme-color';
import { Colors } from '@/constants/theme';
import type { AnimeFilterOptions, MediaSeason, MediaStatus } from '@miru/shared';
import type { AnimeFilters } from '@/hooks/use-anime-search';

interface FilterBarProps {
  filters: AnimeFilters;
  options: AnimeFilterOptions | null;
  onFilterChange: (filters: AnimeFilters) => void;
}

type FilterType = 'genre' | 'year' | 'season' | 'status';

interface FilterChipProps {
  label: string;
  isActive: boolean;
  hasValue: boolean;
  onPress: () => void;
}

function FilterChip({ label, isActive, hasValue, onPress }: FilterChipProps) {
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: hasValue ? `${tintColor}20` : `${textColor}10`,
          borderColor: hasValue ? tintColor : 'transparent',
          borderWidth: hasValue ? 1 : 0,
        },
      ]}
    >
      <Text
        style={[
          styles.chipText,
          { color: hasValue ? tintColor : textColor },
        ]}
      >
        {label}
      </Text>
      <SymbolView
        name="chevron.down"
        size={12}
        tintColor={hasValue ? tintColor : textColor}
        style={styles.chipIcon}
      />
    </Pressable>
  );
}

interface FilterModalProps {
  type: FilterType;
  options: (string | number)[];
  currentValue: string | number | undefined;
  onSelect: (value: string | number | undefined) => void;
  onClose: () => void;
}

function FilterDropdown({
  type,
  options,
  currentValue,
  onSelect,
  onClose,
}: FilterModalProps) {
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const iconColor = useThemeColor({}, 'icon');

  const formatLabel = (value: string | number): string => {
    if (typeof value === 'number') return value.toString();
    // Format enum values nicely
    return value
      .toLowerCase()
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <Pressable style={styles.dropdownOverlay} onPress={onClose}>
      <View style={[styles.dropdown, { backgroundColor }]}>
        <ScrollView style={styles.dropdownScroll} showsVerticalScrollIndicator={false}>
          <Pressable
            style={styles.dropdownItem}
            onPress={() => {
              onSelect(undefined);
              onClose();
            }}
          >
            <Text style={[styles.dropdownItemText, { color: iconColor }]}>
              All {type}s
            </Text>
            {currentValue === undefined && (
              <SymbolView
                name="checkmark"
                size={16}
                tintColor={tintColor}
              />
            )}
          </Pressable>
          {options.map((option) => (
            <Pressable
              key={option.toString()}
              style={styles.dropdownItem}
              onPress={() => {
                onSelect(option);
                onClose();
              }}
            >
              <Text
                style={[
                  styles.dropdownItemText,
                  {
                    color: currentValue === option ? tintColor : textColor,
                    fontWeight: currentValue === option ? '600' : '400',
                  },
                ]}
              >
                {formatLabel(option)}
              </Text>
              {currentValue === option && (
                <SymbolView
                  name="checkmark"
                  size={16}
                  tintColor={tintColor}
                />
              )}
            </Pressable>
          ))}
        </ScrollView>
      </View>
    </Pressable>
  );
}

export function FilterBar({ filters, options, onFilterChange }: FilterBarProps) {
  const [activeDropdown, setActiveDropdown] = useState<FilterType | null>(null);

  const handleFilterPress = useCallback((type: FilterType) => {
    setActiveDropdown((current) => (current === type ? null : type));
  }, []);

  const handleSelect = useCallback(
    (type: FilterType, value: string | number | undefined) => {
      const newFilters = { ...filters };

      if (type === 'genre') {
        newFilters.genre = value as string | undefined;
      } else if (type === 'year') {
        newFilters.year = value as number | undefined;
      } else if (type === 'season') {
        newFilters.season = value as MediaSeason | undefined;
      } else if (type === 'status') {
        newFilters.status = value as MediaStatus | undefined;
      }

      onFilterChange(newFilters);
    },
    [filters, onFilterChange]
  );

  const getFilterLabel = (type: FilterType): string => {
    switch (type) {
      case 'genre':
        return filters.genre || 'Genre';
      case 'year':
        return filters.year?.toString() || 'Year';
      case 'season':
        return filters.season
          ? filters.season.charAt(0) + filters.season.slice(1).toLowerCase()
          : 'Season';
      case 'status':
        return filters.status
          ? filters.status
              .toLowerCase()
              .split('_')
              .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
              .join(' ')
          : 'Status';
    }
  };

  const getFilterOptions = (type: FilterType): (string | number)[] => {
    if (!options) return [];
    switch (type) {
      case 'genre':
        return options.genres;
      case 'year':
        return options.years;
      case 'season':
        return options.seasons;
      case 'status':
        return options.statuses;
    }
  };

  const hasFilterValue = (type: FilterType): boolean => {
    switch (type) {
      case 'genre':
        return !!filters.genre;
      case 'year':
        return !!filters.year;
      case 'season':
        return !!filters.season;
      case 'status':
        return !!filters.status;
    }
  };

  const getCurrentValue = (type: FilterType): string | number | undefined => {
    switch (type) {
      case 'genre':
        return filters.genre;
      case 'year':
        return filters.year;
      case 'season':
        return filters.season;
      case 'status':
        return filters.status;
    }
  };

  const filterTypes: FilterType[] = ['genre', 'year', 'season', 'status'];

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {filterTypes.map((type) => (
          <FilterChip
            key={type}
            label={getFilterLabel(type)}
            isActive={activeDropdown === type}
            hasValue={hasFilterValue(type)}
            onPress={() => handleFilterPress(type)}
          />
        ))}
      </ScrollView>
      {activeDropdown && (
        <FilterDropdown
          type={activeDropdown}
          options={getFilterOptions(activeDropdown)}
          currentValue={getCurrentValue(activeDropdown)}
          onSelect={(value) => handleSelect(activeDropdown, value)}
          onClose={() => setActiveDropdown(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    zIndex: 100,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  chipIcon: {
    width: 12,
    height: 12,
  },
  dropdownOverlay: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    bottom: -500,
    zIndex: 1000,
  },
  dropdown: {
    marginHorizontal: 16,
    marginTop: 4,
    borderRadius: 12,
    maxHeight: 300,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  dropdownScroll: {
    padding: 8,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  dropdownItemText: {
    fontSize: 15,
  },
});
