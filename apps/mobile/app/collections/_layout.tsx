import { Slot } from 'expo-router';

import { Box, useTheme } from '@miru/shared/design-system';

export default function CollectionsLayout() {
  const { colors } = useTheme();

  return (
    <Box flex={1} backgroundColor={colors.background}>
      <Slot />
    </Box>
  );
}
