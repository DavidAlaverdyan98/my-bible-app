import { renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import * as ReactNative from 'react-native';

import { palettes } from '../tokens';
import { ThemeProvider, useTheme } from './index';

function wrap(scheme?: 'light' | 'dark') {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <ThemeProvider scheme={scheme}>{children}</ThemeProvider>;
  };
}

describe('ThemeProvider / useTheme', () => {
  afterEach(() => jest.restoreAllMocks());

  it('follows the system dark setting', async () => {
    jest.spyOn(ReactNative, 'useColorScheme').mockReturnValue('dark');
    const { result } = await renderHook(() => useTheme(), { wrapper: wrap() });
    expect(result.current.scheme).toBe('dark');
    expect(result.current.colors).toBe(palettes.dark);
  });

  it('uses light when the system is light or has no preference', async () => {
    jest.spyOn(ReactNative, 'useColorScheme').mockReturnValue(null);
    const { result } = await renderHook(() => useTheme(), { wrapper: wrap() });
    expect(result.current.scheme).toBe('light');
  });

  it('a forced scheme wins over the system', async () => {
    jest.spyOn(ReactNative, 'useColorScheme').mockReturnValue('light');
    const { result } = await renderHook(() => useTheme(), { wrapper: wrap('dark') });
    expect(result.current.colors).toBe(palettes.dark);
  });

  it('throws a clear error outside the provider', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    await expect(renderHook(() => useTheme())).rejects.toThrow('inside <ThemeProvider>');
  });
});
