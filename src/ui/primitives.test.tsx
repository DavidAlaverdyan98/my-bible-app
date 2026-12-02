import { screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { Badge } from './Badge';
import { Card } from './Card';
import { CloseIcon } from './icons/CloseIcon';
import { Divider, Spacer } from './Layout';
import { ProgressBar } from './ProgressBar';
import { Screen } from './Screen';
import { Text } from './Text';
import { renderWithTheme } from './test-utils/renderWithTheme';
import { fontFamilies, palettes, spacing, typeScale } from './tokens';

const styleOf = (element: { props: { style?: unknown } }) =>
  StyleSheet.flatten(element.props.style as never);

describe('Text', () => {
  it('uses the variant size, line height and font, and scales with the system font', async () => {
    await renderWithTheme(<Text variant="caption">Hello</Text>);
    const text = screen.getByText('Hello');
    expect(text.props.allowFontScaling).toBe(true);
    expect(styleOf(text)).toMatchObject({
      fontSize: typeScale.caption.fontSize,
      lineHeight: typeScale.caption.lineHeight,
      fontFamily: fontFamilies.regular,
      color: palettes.light.textPrimary,
    });
  });

  it('titles and display text are headers for screen readers', async () => {
    await renderWithTheme(
      <>
        <Text variant="title">Today</Text>
        <Text variant="display">Welcome</Text>
        <Text>Body</Text>
      </>,
    );
    expect(screen.getAllByRole('header')).toHaveLength(2);
  });

  it('tone and weight come from tokens, in the dark theme too', async () => {
    await renderWithTheme(
      <Text tone="secondary" weight="bold">
        Muted
      </Text>,
      'dark',
    );
    expect(styleOf(screen.getByText('Muted'))).toMatchObject({
      color: palettes.dark.textSecondary,
      fontFamily: fontFamilies.bold,
    });
  });

  it('passes maxFontSizeMultiplier only when asked', async () => {
    await renderWithTheme(<Text maxFontSizeMultiplier={1.5}>Tight</Text>);
    expect(screen.getByText('Tight').props.maxFontSizeMultiplier).toBe(1.5);
  });
});

describe('ProgressBar', () => {
  it('announces its label and value as a percentage', async () => {
    await renderWithTheme(<ProgressBar value={0.4} accessibilityLabel="Today's goal" />);
    const bar = screen.getByRole('progressbar', { name: "Today's goal" });
    expect(bar.props.accessibilityValue).toEqual({ min: 0, max: 100, now: 40 });
  });

  it.each([
    [-1, 0],
    [2, 100],
    [Number.NaN, 0],
  ])('clamps %p to %p%%', async (value, now) => {
    await renderWithTheme(<ProgressBar value={value} accessibilityLabel="Goal" />);
    expect(screen.getByRole('progressbar').props.accessibilityValue.now).toBe(now);
  });
});

describe('Badge, Card, Divider, Spacer, Screen, CloseIcon', () => {
  it('Badge shows its word (never colour alone) in the tone colour', async () => {
    await renderWithTheme(<Badge label="Draft" tone="warning" />);
    expect(styleOf(screen.getByText('Draft')).color).toBe(palettes.light.warning);
  });

  it('Card uses the surface colour and the chosen padding token', async () => {
    await renderWithTheme(
      <Card testID="card" padding="lg">
        <Text>Inside</Text>
      </Card>,
    );
    expect(styleOf(screen.getByTestId('card'))).toMatchObject({
      backgroundColor: palettes.light.surface,
      padding: spacing.lg,
    });
    expect(screen.getByText('Inside')).toBeOnTheScreen();
  });

  it('Divider is hidden from screen readers', async () => {
    await renderWithTheme(<Divider testID="divider" />);
    expect(screen.getByTestId('divider', { includeHiddenElements: true })).not.toBeVisible();
  });

  it('Spacer uses the spacing scale in either direction', async () => {
    await renderWithTheme(
      <>
        <Spacer testID="v" size="lg" />
        <Spacer testID="h" size="xs" horizontal />
      </>,
    );
    expect(styleOf(screen.getByTestId('v'))).toEqual({ height: spacing.lg });
    expect(styleOf(screen.getByTestId('h'))).toEqual({ width: spacing.xs });
  });

  it.each([true, false])('Screen renders its content (scroll=%p)', async (scroll) => {
    await renderWithTheme(
      <Screen scroll={scroll}>
        <Text>Content</Text>
      </Screen>,
    );
    expect(screen.getByText('Content')).toBeOnTheScreen();
  });

  it('CloseIcon is decorative: hidden from screen readers (label the button instead)', async () => {
    await renderWithTheme(<CloseIcon />);
    expect(screen.getByTestId('close-icon', { includeHiddenElements: true })).not.toBeVisible();
  });
});
