import { createContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { palettesByNeutral, type ColorScheme, type NeutralVariant, type Palette } from '../tokens';

export type Theme = Readonly<{ scheme: ColorScheme; colors: Palette }>;

export const ThemeContext = createContext<Theme | null>(null);

type Props = {
  /** Force a scheme (kitchen sink, tests). Omit to follow the system light/dark setting. */
  scheme?: ColorScheme;
  /** Temporary, kitchen sink only: compare background variants (D29). Defaults to warm. */
  neutral?: NeutralVariant;
  children: ReactNode;
};

/** Provides the colour palette for the system (or forced) light/dark setting. */
export function ThemeProvider({ scheme, neutral = 'warm', children }: Props) {
  const system = useColorScheme();
  const resolved: ColorScheme = scheme ?? (system === 'dark' ? 'dark' : 'light');
  const theme = useMemo<Theme>(
    () => ({ scheme: resolved, colors: palettesByNeutral[neutral][resolved] }),
    [resolved, neutral],
  );
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}
