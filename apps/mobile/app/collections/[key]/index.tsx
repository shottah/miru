import { useCallback, useState } from 'react';
import { Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

import {
  Box,
  Text,
  HStack,
  Icon,
  useTheme,
} from '@miru/shared/design-system';
import { CollectionSlotsGrid, SuccessAnimation } from '@/components/collections';
import { useCollection } from '@/hooks/use-collection';
import { triggerLightHaptic } from '@/utils/haptics';

export default function CollectionEditorScreen() {
  const { key } = useLocalSearchParams<{ key: string }>();
  const router = useRouter();
  const { colors, colorMode } = useTheme();
  const isDark = colorMode === 'dark';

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
      <Box flex={1} background="background">
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
          <Box flex={1} justifyContent="center" alignItems="center" gap="md">
            <ActivityIndicator size="large" color={colors.primary} />
            <Text color="textSecondary">Loading...</Text>
          </Box>
        </SafeAreaView>
      </Box>
    );
  }

  return (
    <Box flex={1} background="background">
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        {/* Header */}
        <HStack alignY="center" justify="space-between" paddingX="md" paddingY="sm">
          <Pressable onPress={handleClose} hitSlop={8} style={{ width: 40, height: 40, justifyContent: 'center', alignItems: 'center' }}>
            <Icon name="xmark" size={20} color="text" />
          </Pressable>

          <Text variant="body" weight="semibold" style={{ flex: 1, textAlign: 'center', fontSize: 18 }}>
            {collectionName}
          </Text>

          <Pressable
            onPress={handleSave}
            style={{
              height: 40,
              paddingHorizontal: 16,
              borderRadius: 20,
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: canSave ? colors.primary : `${colors.text}20`,
            }}
            disabled={!canSave || isSaving}
            hitSlop={8}
          >
            {isSaving ? (
              <ActivityIndicator size="small" color={isDark ? '#000' : '#fff'} />
            ) : (
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: '600',
                  color: canSave ? (isDark ? '#000' : '#fff') : `${colors.text}40`,
                }}
              >
                Save
              </Text>
            )}
          </Pressable>
        </HStack>

        {/* Subtitle */}
        <Box paddingX="md" paddingBottom="xs">
          <Text color="textSecondary" align="center" variant="body" style={{ fontSize: 14 }}>
            Tap a slot to add anime ({filledSlotCount}/{maxSize})
          </Text>
        </Box>

        {/* Error Message */}
        {error && (
          <Box marginX="md" marginBottom="xs" padding="sm" borderRadius="md" backgroundColor="rgba(255, 59, 48, 0.1)">
            <Text style={{ color: '#FF3B30', fontSize: 14 }}>{error}</Text>
          </Box>
        )}

        {/* Slots Grid */}
        <Box flex={1} justifyContent="center">
          <CollectionSlotsGrid
            slots={slots}
            getAnimeForSlot={getSlotAnime}
            onSlotTap={handleSlotTap}
            onClearSlot={handleClearSlot}
          />
        </Box>
      </SafeAreaView>

      {/* Success Animation Overlay */}
      <SuccessAnimation
        visible={showSuccess}
        message={`${collectionName} Saved!`}
        onComplete={handleSuccessComplete}
      />
    </Box>
  );
}
