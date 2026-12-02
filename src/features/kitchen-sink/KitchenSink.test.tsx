import { fireEvent, render, screen } from '@testing-library/react-native';

import DevLayout from '@/app/dev/_layout';
import { ThemeProvider } from '@/ui';

import { KitchenSink } from './KitchenSink';
import { samples } from './samples';

jest.mock('expo-haptics', () => ({ selectionAsync: jest.fn(() => Promise.resolve()) }));
jest.mock('react-native-safe-area-context', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { SafeAreaView: View };
});
jest.mock('expo-router', () => {
  const { Text } = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    Redirect: ({ href }: { href: string }) => <Text>{`redirect:${href}`}</Text>,
    Stack: () => <Text>dev-stack</Text>,
  };
});

describe('kitchen sink (P1.4)', () => {
  it('shows every component in both themes and switches hy/en samples', async () => {
    await render(
      <ThemeProvider scheme="light">
        <KitchenSink />
      </ThemeProvider>,
    );
    expect(screen.getByText(samples.en.lightTheme)).toBeOnTheScreen();
    expect(screen.getByText(samples.en.darkTheme)).toBeOnTheScreen();
    expect(screen.getAllByRole('progressbar')).toHaveLength(2);
    expect(screen.getAllByRole('button', { name: samples.en.close })).toHaveLength(2);

    await fireEvent.press(screen.getByRole('button', { name: samples.en.switchLanguage }));
    expect(screen.getAllByText(samples.hy.mixed)).toHaveLength(2);
    expect(screen.queryByText(samples.en.mixed)).toBeNull();
  });

  it('hy and en samples have the same keys and no empty values', () => {
    expect(Object.keys(samples.hy).sort()).toEqual(Object.keys(samples.en).sort());
    for (const value of [...Object.values(samples.en), ...Object.values(samples.hy)]) {
      expect(value.trim()).not.toBe('');
    }
  });
});

describe('dev routes are not reachable in production builds', () => {
  const originalDev = __DEV__;
  afterEach(() => {
    Object.assign(globalThis, { __DEV__: originalDev });
  });

  it('redirects to home when __DEV__ is false', async () => {
    Object.assign(globalThis, { __DEV__: false });
    await render(<DevLayout />);
    expect(screen.getByText('redirect:/')).toBeOnTheScreen();
  });

  it('shows the dev stack in development', async () => {
    Object.assign(globalThis, { __DEV__: true });
    await render(<DevLayout />);
    expect(screen.getByText('dev-stack')).toBeOnTheScreen();
  });
});
