import { useCallback, useState } from 'react';
import { StyleSheet, View, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { CollectionSlotsGrid, SuccessAnimation } from '@/components/collections';
import { useCollection } from '@/hooks/use-collection';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { triggerLightHaptic } from '@/utils/haptics';

export default function CollectionEditorScreen() {
  const { key } = useLocalSearchParams<{ key: string }>();
  const router = useRouter();
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const backgroundColor = useThemeColor({}, 'background');
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [showSuccess, setShowSuccess] = useState(false);

  // Collection hook with slots-based state
  const {
    template,
    slots,
    filledSlotCount,
    getSlotAnime,
    setSlot,
    save,
    canSave,
    isLoading,
    isSaving,
    error,
  } = useCollection({ templateKey: key || '' });

  const handleClose = useCallback(() => {
    triggerLightHaptic();
    router.back();
  }, [router]);

  const handleSlotTap = useCallback(
    (slotIndex: number) => {
      triggerLightHaptic();
      // Navigate to selection screen with the slot index
      router.push({
        pathname: `/collections/[key]/select`,
        params: { key: key || '', slot: slotIndex.toString() },
      });
    },
    [router, key]
  );

  const handleClearSlot = useCallback(
    (slotIndex: number) => {
      triggerLightHaptic();
      setSlot(slotIndex, null);
    },
    [setSlot]
  );

  const handleSave = useCallback(async () => {
    triggerLightHaptic();
    const success = await save();
    if (success) {
      setShowSuccess(true);
    }
  }, [save]);

  const handleSuccessComplete = useCallback(() => {
    setShowSuccess(false);
    router.back();
  }, [router]);

  const maxSize = template?.max_size || 5;
  const collectionName = template?.name || 'Collection';

  // Render loading state
  if (isLoading) {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea} edges={['top']}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={tintColor} />
            <ThemedText style={styles.loadingText}>Loading...</ThemedText>
          </View>
        </SafeAreaView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={handleClose} style={styles.headerButton} hitSlop={8}>
            <IconSymbol name="xmark" size={20} color={textColor} />
          </Pressable>

          <ThemedText style={styles.headerTitle}>{collectionName}</ThemedText>

          <Pressable
            onPress={handleSave}
            style={[
              styles.headerButton,
              styles.saveButton,
              { backgroundColor: canSave ? tintColor : `${textColor}20` },
            ]}
            disabled={!canSave || isSaving}
            hitSlop={8}
          >
            {isSaving ? (
              <ActivityIndicator size="small" color={isDark ? '#000' : '#fff'} />
            ) : (
              <ThemedText
                style={[
                  styles.saveButtonText,
                  { color: canSave ? (isDark ? '#000' : '#fff') : `${textColor}40` },
                ]}
              >
                Save
              </ThemedText>
            )}
          </Pressable>
        </View>

        {/* Subtitle */}
        <View style={styles.subtitleContainer}>
          <ThemedText style={[styles.subtitle, { color: `${textColor}60` }]}>
            Tap a slot to add anime ({filledSlotCount}/{maxSize})
          </ThemedText>
        </View>

        {/* Error Message */}
        {error && (
          <View style={styles.errorContainer}>
            <ThemedText style={styles.errorText}>{error}</ThemedText>
          </View>
        )}

        {/* Slots Grid */}
        <View style={styles.slotsContainer}>
          <CollectionSlotsGrid
            slots={slots}
            getAnimeForSlot={getSlotAnime}
            onSlotTap={handleSlotTap}
            onClearSlot={handleClearSlot}
          />
        </View>
      </SafeAreaView>

      {/* Success Animation Overlay */}
      <SuccessAnimation
        visible={showSuccess}
        message={`${collectionName} Saved!`}
        onComplete={handleSuccessComplete}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    opacity: 0.6,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  saveButton: {
    borderRadius: 20,
    paddingHorizontal: 16,
    width: 'auto',
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  subtitleContainer: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
  errorContainer: {
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 12,
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    borderRadius: 8,
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 14,
  },
  slotsContainer: {
    flex: 1,
    justifyContent: 'center',
  },
});
