import { Redirect, Stack } from 'expo-router';

/**
 * Dev-only routes (kitchen sink). In production builds `__DEV__` is false, so every /dev URL,
 * including a deep link, redirects to the home screen.
 */
export default function DevLayout() {
  if (!__DEV__) return <Redirect href="/" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
