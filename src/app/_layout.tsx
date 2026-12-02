import { Stack } from 'expo-router';

export default function RootLayout() {
  // No header for now: the default header would show the route name ("index"), untranslated.
  return <Stack screenOptions={{ headerShown: false }} />;
}
