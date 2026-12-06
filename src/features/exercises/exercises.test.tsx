import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { AccessibilityInfo } from 'react-native';

import { i18n } from '@/i18n';
import en from '@/i18n/locales/en.json';
import { ThemeProvider } from '@/ui';
import { renderWithTheme } from '@/ui/test-utils/renderWithTheme';

import { FeedbackSheet, MultipleChoice, TrueFalse } from './index';

jest.mock('expo-haptics', () => ({
  selectionAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  NotificationFeedbackType: { Success: 'success', Warning: 'warning' },
}));

// Fake exercise text only (AGENTS.md #1).
const mc = {
  prompt: 'Which sample option is right?',
  options: ['Option A', 'Option B', 'Option C'],
};
const tf = { statement: 'The sample statement is true.' };
const option = (label: string, position: number, total: number) =>
  `${label}, option ${position} of ${total}`;

/**
 * The group must not be `accessible` itself (iOS would then hide its radios), so RNTL's role
 * query can't find it; its role and label are checked as props instead.
 */
function expectRadioGroup(name: string) {
  const group = screen.getByTestId('option-group');
  expect(group).toHaveProp('accessibilityRole', 'radiogroup');
  expect(group).toHaveProp('accessibilityLabel', name);
}

describe('exercise components (R15, R16)', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
    jest.clearAllMocks();
  });

  describe('MultipleChoice', () => {
    it('R15: select + Check reports the chosen index once', async () => {
      const onAnswer = jest.fn();
      await renderWithTheme(<MultipleChoice exercise={mc} onAnswer={onAnswer} />);
      await fireEvent.press(screen.getByRole('radio', { name: option('Option B', 2, 3) }));
      await fireEvent.press(screen.getByRole('button', { name: en.exercise.check }));
      expect(onAnswer).toHaveBeenCalledTimes(1);
      expect(onAnswer).toHaveBeenCalledWith({ type: 'multiple_choice', index: 1 });
    });

    it('Check is disabled until an option is chosen, so a stray tap never submits', async () => {
      const onAnswer = jest.fn();
      await renderWithTheme(<MultipleChoice exercise={mc} onAnswer={onAnswer} />);
      const check = screen.getByRole('button', { name: en.exercise.check });
      expect(check).toBeDisabled();
      await fireEvent.press(check);
      expect(onAnswer).not.toHaveBeenCalled();
    });

    it('options are radios in a group, with checked state and "option n of m"', async () => {
      await renderWithTheme(<MultipleChoice exercise={mc} onAnswer={jest.fn()} />);
      expectRadioGroup(mc.prompt);
      expect(screen.getAllByRole('radio')).toHaveLength(3);
      const second = screen.getByRole('radio', { name: option('Option B', 2, 3) });
      expect(second).not.toBeChecked();
      await fireEvent.press(second);
      expect(second).toBeChecked();
      expect(screen.getByRole('radio', { name: option('Option A', 1, 3) })).not.toBeChecked();
      expect(Haptics.selectionAsync).toHaveBeenCalled();
    });

    it('after Check, options and Check are locked', async () => {
      await renderWithTheme(<MultipleChoice exercise={mc} onAnswer={jest.fn()} />);
      await fireEvent.press(screen.getByRole('radio', { name: option('Option A', 1, 3) }));
      await fireEvent.press(screen.getByRole('button', { name: en.exercise.check }));
      expect(screen.getByRole('button', { name: en.exercise.check })).toBeDisabled();
      expect(screen.getByRole('radio', { name: option('Option C', 3, 3) })).toBeDisabled();
    });
  });

  describe('TrueFalse', () => {
    it.each([
      [en.exercise.true, 1, true],
      [en.exercise.false, 2, false],
    ])('R15: choosing %s reports value %s', async (label, position, value) => {
      const onAnswer = jest.fn();
      await renderWithTheme(<TrueFalse exercise={tf} onAnswer={onAnswer} />);
      await fireEvent.press(screen.getByRole('radio', { name: option(label, position, 2) }));
      await fireEvent.press(screen.getByRole('button', { name: en.exercise.check }));
      expect(onAnswer).toHaveBeenCalledWith({ type: 'true_false', value });
    });

    it('shows the statement as the question', async () => {
      await renderWithTheme(<TrueFalse exercise={tf} onAnswer={jest.fn()} />);
      expect(screen.getByRole('header', { name: tf.statement })).toBeOnTheScreen();
      expectRadioGroup(tf.statement);
    });
  });

  describe('FeedbackSheet', () => {
    it('R16: correct shows icon + "Correct" + explanation, with a success haptic', async () => {
      await renderWithTheme(
        <FeedbackSheet correct explain="Fake reason." onContinue={jest.fn()} />,
      );
      expect(screen.getByText(en.exercise.correct)).toBeOnTheScreen();
      expect(screen.getByTestId('check-icon', { includeHiddenElements: true })).toBeOnTheScreen();
      expect(screen.getByText('Fake reason.')).toBeOnTheScreen();
      expect(Haptics.notificationAsync).toHaveBeenCalledWith(
        Haptics.NotificationFeedbackType.Success,
      );
    });

    it('R16: wrong shows icon + "Not quite" + explanation, with a gentle warning haptic', async () => {
      await renderWithTheme(
        <FeedbackSheet correct={false} explain="Fake reason." onContinue={jest.fn()} />,
      );
      expect(screen.getByText(en.exercise.notQuite)).toBeOnTheScreen();
      expect(screen.getByTestId('close-icon', { includeHiddenElements: true })).toBeOnTheScreen();
      expect(screen.getByText('Fake reason.')).toBeOnTheScreen();
      expect(screen.queryByText(en.exercise.rightAnswer)).toBeNull();
      expect(Haptics.notificationAsync).toHaveBeenCalledWith(
        Haptics.NotificationFeedbackType.Warning,
      );
    });

    it('D26: shows the right answer only when given, and the repeat note when it comes back', async () => {
      await renderWithTheme(
        <FeedbackSheet
          correct={false}
          explain="Fake reason."
          rightAnswer="Option B"
          willRepeat
          onContinue={jest.fn()}
        />,
      );
      expect(screen.getByText(en.exercise.rightAnswer)).toBeOnTheScreen();
      expect(screen.getByText('Option B')).toBeOnTheScreen();
      expect(screen.getByText(en.exercise.comesBack)).toBeOnTheScreen();
    });

    it('screen readers: the result reads as one block and as the hint of Continue', async () => {
      await renderWithTheme(
        <FeedbackSheet correct={false} explain="Fake reason." onContinue={jest.fn()} />,
      );
      const summary = `${en.exercise.notQuite}. Fake reason.`;
      expect(screen.getByLabelText(summary)).toBeOnTheScreen();
      expect(screen.getByRole('button', { name: en.common.continue })).toHaveProp(
        'accessibilityHint',
        summary,
      );
    });

    it('moves screen-reader focus to Continue after a short delay; Continue calls back', async () => {
      const focus = jest.spyOn(AccessibilityInfo, 'sendAccessibilityEvent');
      const onContinue = jest.fn();
      await renderWithTheme(
        <FeedbackSheet correct explain="Fake reason." onContinue={onContinue} />,
      );
      await waitFor(() => expect(focus).toHaveBeenCalledWith(expect.anything(), 'focus'));
      await fireEvent.press(screen.getByRole('button', { name: en.common.continue }));
      expect(onContinue).toHaveBeenCalledTimes(1);
    });

    it('a re-render while open (e.g. language switch) does not replay the haptic', async () => {
      const view = await renderWithTheme(
        <FeedbackSheet correct explain="Fake reason." onContinue={jest.fn()} />,
      );
      await view.rerender(
        <ThemeProvider scheme="light">
          <FeedbackSheet correct explain="Other reason." onContinue={jest.fn()} />
        </ThemeProvider>,
      );
      expect(Haptics.notificationAsync).toHaveBeenCalledTimes(1);
    });

    it('adds the bottom inset to the padding', async () => {
      await renderWithTheme(
        <FeedbackSheet correct explain="Fake reason." bottomInset={34} onContinue={jest.fn()} />,
      );
      expect(screen.getByTestId('feedback-sheet')).toHaveStyle({ paddingBottom: 24 + 34 });
    });
  });
});
