import Constants from 'expo-constants';
import { router } from 'expo-router';

import { samples } from '@/features/kitchen-sink/samples';
import { Button, Screen, Text } from '@/ui';

const KITCHEN_SINK_ROUTE = '/dev/kitchen-sink';

// Placeholder home until onboarding/home (P3.8). The name comes from app.json, so no UI string here.
// In development a button opens the kitchen sink; production builds don't show it (and /dev redirects).
export default function Index() {
  return (
    <Screen>
      <Text variant="display" align="center">
        {Constants.expoConfig?.name}
      </Text>
      {__DEV__ ? (
        <Button
          label={samples.en.title}
          variant="secondary"
          onPress={() => router.push(KITCHEN_SINK_ROUTE)}
        />
      ) : null}
    </Screen>
  );
}
