import { DarkTheme, DefaultTheme } from 'expo-router';

import { palettes, type ColorScheme } from '../tokens';

export type NavigationTheme = typeof DefaultTheme;

/**
 * Navigation colours from our palette, so stacks and transitions use the same background as our
 * screens (otherwise React Navigation's light grey flashes in dark mode).
 */
export function navigationTheme(scheme: ColorScheme): NavigationTheme {
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const colors = palettes[scheme];
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.accent,
      background: colors.background,
      card: colors.surface,
      text: colors.textPrimary,
      border: colors.border,
      notification: colors.error,
    },
  };
}
