import { fireEvent, render, screen } from '@testing-library/react-native';

import DevLayout from '@/app/dev/_layout';
import { i18n } from '@/i18n';
import en from '@/i18n/locales/en.json';
import hy from '@/i18n/locales/hy.json';
import { flattenMessages } from '@/i18n/messages';
import { ThemeProvider } from '@/ui';

import { KitchenSink } from './KitchenSink';
import { typographySamples } from './typographySamples';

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

const renderSink = () =>
  render(
    <ThemeProvider scheme="light">
      <KitchenSink />
    </ThemeProvider>,
  );

describe('kitchen sink (P1.4, P1.5)', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('shows every component in both themes, plus the mixed-script font check', async () => {
    await renderSink();
    expect(screen.getByText(en.dev.kitchenSink.lightTheme)).toBeOnTheScreen();
    expect(screen.getByText(en.dev.kitchenSink.darkTheme)).toBeOnTheScreen();
    expect(screen.getAllByRole('progressbar', { name: en.home.todaysGoal })).toHaveLength(2);
    expect(screen.getAllByRole('button', { name: en.common.close })).toHaveLength(2);
    for (const sample of typographySamples) expect(screen.getAllByText(sample)).toHaveLength(2);
  });

  it('D29 (temporary): the background toggle switches between warm and cool and back', async () => {
    await renderSink();
    await fireEvent.press(
      screen.getByRole('button', { name: en.dev.kitchenSink.showCoolBackgrounds }),
    );
    await fireEvent.press(
      screen.getByRole('button', { name: en.dev.kitchenSink.showWarmBackgrounds }),
    );
    expect(
      screen.getByRole('button', { name: en.dev.kitchenSink.showCoolBackgrounds }),
    ).toBeOnTheScreen();
  });

  it('switching language changes every translated string', async () => {
    await renderSink();
    await fireEvent.press(screen.getByRole('button', { name: en.dev.kitchenSink.switchLanguage }));
    expect(screen.getByText(hy.dev.kitchenSink.title)).toBeOnTheScreen();
    expect(screen.getAllByRole('button', { name: hy.common.continue })).toHaveLength(2);
    expect(screen.getAllByText(hy.home.graceDaysBody_other.replace('{{count}}', '2'))).toHaveLength(
      2,
    );
    // Accessibility labels switch too (screen readers read these, not the visible text).
    expect(screen.getAllByRole('button', { name: hy.common.close })).toHaveLength(2);
    expect(screen.getAllByRole('progressbar', { name: hy.home.todaysGoal })).toHaveLength(2);
    // No English string is left anywhere on the page (interpolated ones are checked above).
    for (const value of Object.values(flattenMessages(en))) {
      if (!value.includes('{{')) expect(screen.queryByText(value)).toBeNull();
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
