import { useContext } from 'react';

import { ThemeContext, type Theme } from './ThemeProvider';

/** The current theme. Throws if used outside <ThemeProvider> (a wiring bug, not a user error). */
export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme() must be used inside <ThemeProvider>.');
  return theme;
}
