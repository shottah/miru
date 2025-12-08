import { SafeAreaView } from 'react-native-safe-area-context';

import { Box, H1, Text } from '@miru/shared/design-system';

export default function HomeScreen() {
  return (
    <Box flex={1} background="background">
      <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingBottom: 100 }}>
        <H1>Home</H1>
        <Text variant="body" color="textSecondary" style={{ marginTop: 8 }}>
          Coming soon...
        </Text>
      </SafeAreaView>
    </Box>
  );
}
