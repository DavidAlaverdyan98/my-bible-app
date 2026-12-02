import { StyleSheet, View } from 'react-native';

import {
  Badge,
  Button,
  Card,
  CloseIcon,
  Divider,
  IconButton,
  ProgressBar,
  Spacer,
  Text,
  ThemeProvider,
  tokens,
  useTheme,
} from '@/ui';

import type { Samples } from './samples';

const noop = () => undefined;

function Components({ s, heading }: { s: Samples; heading: string }) {
  const { colors } = useTheme();
  return (
    <View
      style={[styles.panel, { backgroundColor: colors.background, borderColor: colors.border }]}
    >
      <Text variant="caption" tone="secondary">
        {heading}
      </Text>
      <Text variant="display">{s.display}</Text>
      <Text variant="title">{s.heading}</Text>
      <Text>{s.body}</Text>
      <Text>{s.mixed}</Text>
      <Text variant="caption" tone="secondary">
        {s.caption}
      </Text>
      <Divider />
      <Button label={s.primary} onPress={noop} />
      <Button label={s.secondary} variant="secondary" onPress={noop} />
      <Button label={s.ghost} variant="ghost" onPress={noop} />
      <Button label={s.loading} loading onPress={noop} />
      <Button label={s.disabled} disabled onPress={noop} />
      <View style={styles.row}>
        <IconButton icon={<CloseIcon />} accessibilityLabel={s.close} onPress={noop} />
        <Badge label={s.badgeNew} tone="accent" />
        <Badge label={s.badgeDone} tone="success" />
        <Badge label={s.badgeDraft} tone="warning" />
      </View>
      <ProgressBar value={0.6} accessibilityLabel={s.progress} />
      <Card>
        <Text variant="title">{s.cardTitle}</Text>
        <Spacer size="xs" />
        <Text tone="secondary">{s.cardBody}</Text>
      </Card>
    </View>
  );
}

/** Every src/ui component in one forced theme. */
export function Showcase({ s, scheme }: { s: Samples; scheme: tokens.ColorScheme }) {
  return (
    <ThemeProvider scheme={scheme}>
      <Components s={s} heading={scheme === 'light' ? s.lightTheme : s.darkTheme} />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  panel: {
    gap: tokens.spacing.sm,
    padding: tokens.spacing.md,
    borderRadius: tokens.radii.lg,
    borderWidth: tokens.sizes.hairline,
  },
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: tokens.spacing.xs },
});
