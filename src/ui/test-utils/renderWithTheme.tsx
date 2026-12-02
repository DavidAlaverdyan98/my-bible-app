import { render } from '@testing-library/react-native';
import type { ReactElement } from 'react';

import { ThemeProvider } from '../theme';
import type { ColorScheme } from '../tokens';

/** Renders inside a ThemeProvider (light by default). */
export function renderWithTheme(ui: ReactElement, scheme: ColorScheme = 'light') {
  return render(<ThemeProvider scheme={scheme}>{ui}</ThemeProvider>);
}
