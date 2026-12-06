import { fireEvent, render, screen, within } from '@testing-library/react-native';

import DevLayout from '@/app/dev/_layout';
import { i18n } from '@/i18n';
import en from '@/i18n/locales/en.json';
import hy from '@/i18n/locales/hy.json';
import { flattenMessages } from '@/i18n/messages';
import { ThemeProvider } from '@/ui';

import { KitchenSink } from './KitchenSink';
import { typographySamples } from './typographySamples';

jest.mock('expo-haptics', () => ({
  selectionAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  NotificationFeedbackType: { Success: 'success', Warning: 'warning' },
}));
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

  it('P3.5: exercises in both themes; a wrong answer shows the explanation and the right answer', async () => {
    await renderSink();
    const s = en.dev.kitchenSink;
    expect(screen.getAllByText(s.sampleQuestion)).toHaveLength(2);
    expect(screen.getAllByText(s.sampleStatement)).toHaveLength(2);
    const [wrongOption] = screen.getAllByRole('radio', {
      name: `${s.sampleOptionA}, option 1 of 3`,
    });
    const [check] = screen.getAllByRole('button', { name: en.exercise.check });
    if (!wrongOption || !check) throw new Error('demo not rendered');
    await fireEvent.press(wrongOption);
    await fireEvent.press(check);
    expect(screen.getByText(en.exercise.notQuite)).toBeOnTheScreen();
    expect(screen.getByText(s.sampleExplain)).toBeOnTheScreen();
    expect(screen.getByText(en.exercise.rightAnswer)).toBeOnTheScreen();
    await fireEvent.press(
      within(screen.getByTestId('feedback-sheet')).getByRole('button', {
        name: en.common.continue,
      }),
    );
    expect(screen.queryByText(en.exercise.notQuite)).toBeNull();
    expect(screen.queryByTestId('feedback-sheet')).toBeNull();
  });

  it('P3.5: a right true/false answer shows "Correct"', async () => {
    await renderSink();
    const [trueOption] = screen.getAllByRole('radio', {
      name: `${en.exercise.true}, option 1 of 2`,
    });
    const checks = screen.getAllByRole('button', { name: en.exercise.check });
    if (!trueOption || !checks[1]) throw new Error('demo not rendered');
    await fireEvent.press(trueOption);
    await fireEvent.press(checks[1]);
    expect(screen.getByText(en.exercise.correct)).toBeOnTheScreen();
    expect(screen.getByText(en.dev.kitchenSink.sampleStatementExplain)).toBeOnTheScreen();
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
