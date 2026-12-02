import { ThemeProvider as NavigationThemeProvider, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

// Initialises translations before the first render (side-effect import).
import '@/i18n';

import { useAppFonts } from '@/ui/fonts';
import { ThemeProvider, useTheme } from '@/ui/theme';
import { navigationTheme } from '@/ui/theme/navigationTheme';

// Keep the native splash screen up until the fonts are ready, so text never flashes in a fallback font.
void SplashScreen.preventAutoHideAsync();

function RootStack() {
  const { scheme } = useTheme();
  return (
    <NavigationThemeProvider value={navigationTheme(scheme)}>
      <StatusBar style="auto" />
      {/* No header for now: the default header would show the route name, untranslated. */}
      <Stack screenOptions={{ headerShown: false }} />
    </NavigationThemeProvider>
  );
}

export default function RootLayout() {
  const fonts = useAppFonts();

  useEffect(() => {
    if (!fonts.done) return;
    if (fonts.error && __DEV__) {
      // The app still works with system fonts. TODO(P6.9): report this (no personal data).
      console.warn('Font loading failed; using system fonts.', fonts.error);
    }
    void SplashScreen.hideAsync();
  }, [fonts.done, fonts.error]);

  if (!fonts.done) return null;

  return (
    <ThemeProvider>
      <RootStack />
    </ThemeProvider>
  );
}
