import { fireEvent, screen } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { StyleSheet, View } from 'react-native';

import { Button } from './Button';
import { IconButton } from './IconButton';
import { renderWithTheme } from './test-utils/renderWithTheme';
import { palettes, sizes } from './tokens';

jest.mock('expo-haptics', () => ({ selectionAsync: jest.fn(() => Promise.resolve()) }));

describe('Button', () => {
  beforeEach(() => jest.clearAllMocks());

  it('is a button named by its label and calls onPress with a haptic tick', async () => {
    const onPress = jest.fn();
    await renderWithTheme(<Button label="Continue" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(Haptics.selectionAsync).toHaveBeenCalledTimes(1);
  });

  it('has a touch target of at least 48 dp', async () => {
    await renderWithTheme(<Button label="Continue" onPress={jest.fn()} />);
    const style = StyleSheet.flatten(screen.getByRole('button').props.style);
    expect(style.minHeight).toBeGreaterThanOrEqual(sizes.minTouchTarget);
  });

  it('when disabled: announces it and ignores presses', async () => {
    const onPress = jest.fn();
    await renderWithTheme(<Button label="Continue" onPress={onPress} disabled />);
    const button = screen.getByRole('button', { name: 'Continue' });
    expect(button).toBeDisabled();
    await fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('when loading: announces busy, keeps the label and ignores presses', async () => {
    const onPress = jest.fn();
    await renderWithTheme(<Button label="Saving" onPress={onPress} loading />);
    const button = screen.getByRole('button', { name: 'Saving' });
    expect(button).toBeBusy();
    await fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  it.each([
    ['primary', palettes.light.accent],
    ['secondary', palettes.light.surface],
    ['ghost', 'transparent'],
  ] as const)('%s variant uses its token background', async (variant, background) => {
    await renderWithTheme(<Button label="Go" variant={variant} onPress={jest.fn()} />);
    const style = StyleSheet.flatten(screen.getByRole('button').props.style);
    expect(style.backgroundColor).toBe(background);
  });

  it('passes the accessibility hint through', async () => {
    await renderWithTheme(
      <Button label="Start" accessibilityHint="Opens the first lesson" onPress={jest.fn()} />,
    );
    expect(screen.getByRole('button').props.accessibilityHint).toBe('Opens the first lesson');
  });
});

describe('IconButton', () => {
  it('is a 48 dp button named by its required label', async () => {
    const onPress = jest.fn();
    await renderWithTheme(
      <IconButton icon={<View />} accessibilityLabel="Close" onPress={onPress} />,
    );
    const button = screen.getByRole('button', { name: 'Close' });
    const style = StyleSheet.flatten(button.props.style);
    expect(style.width).toBeGreaterThanOrEqual(sizes.minTouchTarget);
    expect(style.height).toBeGreaterThanOrEqual(sizes.minTouchTarget);
    await fireEvent.press(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('when disabled: announces it and ignores presses', async () => {
    const onPress = jest.fn();
    await renderWithTheme(
      <IconButton icon={<View />} accessibilityLabel="Close" onPress={onPress} disabled />,
    );
    const button = screen.getByRole('button', { name: 'Close' });
    expect(button).toBeDisabled();
    await fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });
});
