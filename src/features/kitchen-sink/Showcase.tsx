import { useTranslation } from 'react-i18next';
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

import { ExerciseDemo } from './ExerciseDemo';
import { typographySamples } from './typographySamples';

const noop = () => undefined;

function Components({ heading }: { heading: string }) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  return (
    <View
      style={[styles.panel, { backgroundColor: colors.background, borderColor: colors.border }]}
    >
      <Text variant="caption" tone="secondary">
        {heading}
      </Text>
      <Text variant="display">{t('home.welcomeBack')}</Text>
      <Text variant="title">{t('lesson.todaysLesson')}</Text>
      <Text>{t('dev.kitchenSink.sampleBody')}</Text>
      <Text variant="caption" tone="secondary">
        {t('home.aboutMinutes', { count: 5 })}
      </Text>
      <Divider />
      <Text variant="caption" tone="secondary">
        {t('dev.kitchenSink.fontCheck')}
      </Text>
      {typographySamples.map((sample) => (
        <Text key={sample}>{sample}</Text>
      ))}
      <Divider />
      <Button label={t('common.continue')} onPress={noop} />
      <Button label={t('home.practice')} variant="secondary" onPress={noop} />
      <Button label={t('common.notNow')} variant="ghost" onPress={noop} />
      <Button label={t('common.saving')} loading onPress={noop} />
      <Button label={t('lesson.locked')} disabled onPress={noop} />
      <View style={styles.row}>
        <IconButton icon={<CloseIcon />} accessibilityLabel={t('common.close')} onPress={noop} />
        <Badge label={t('lesson.new')} tone="accent" />
        <Badge label={t('lesson.done')} tone="success" />
        <Badge label={t('lesson.draft')} tone="warning" />
      </View>
      <ProgressBar value={0.6} accessibilityLabel={t('home.todaysGoal')} />
      <Card>
        <Text variant="title">{t('home.graceDaysTitle')}</Text>
        <Spacer size="xs" />
        <Text tone="secondary">{t('home.graceDaysBody', { count: 2 })}</Text>
      </Card>
      <Divider />
      <ExerciseDemo />
    </View>
  );
}

/** Every src/ui component in one forced theme. */
export function Showcase({
  scheme,
  neutral,
}: {
  scheme: tokens.ColorScheme;
  neutral: tokens.NeutralVariant;
}) {
  const { t } = useTranslation();
  const heading =
    scheme === 'light' ? t('dev.kitchenSink.lightTheme') : t('dev.kitchenSink.darkTheme');
  return (
    <ThemeProvider scheme={scheme} neutral={neutral}>
      <Components heading={heading} />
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
