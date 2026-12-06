import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { currentLanguage, setLanguage } from '@/i18n';
import { Button, Card, Screen, Text, type tokens } from '@/ui';

import { SampleInput } from './SampleInput';
import { Showcase } from './Showcase';

/** Dev-only page showing every src/ui component in light and dark, in hy or en. */
export function KitchenSink() {
  // useTranslation re-renders this page (and every t() below it) when the language changes.
  const { t } = useTranslation();
  // changeLanguage with bundled resources can't fail on I/O, so the promise is not awaited.
  const toggleLanguage = () => {
    void setLanguage(currentLanguage() === 'en' ? 'hy' : 'en');
  };
  // TEMPORARY (D29): compare warm and cool backgrounds; remove once David picks one.
  const [neutral, setNeutral] = useState<tokens.NeutralVariant>('warm');
  const toggleNeutral = () => setNeutral((v) => (v === 'warm' ? 'cool' : 'warm'));
  return (
    <Screen>
      <Text variant="display">{t('dev.kitchenSink.title')}</Text>
      <Button
        label={t('dev.kitchenSink.switchLanguage')}
        variant="secondary"
        onPress={toggleLanguage}
      />
      <Button
        label={
          neutral === 'warm'
            ? t('dev.kitchenSink.showCoolBackgrounds')
            : t('dev.kitchenSink.showWarmBackgrounds')
        }
        variant="secondary"
        onPress={toggleNeutral}
      />
      <Card>
        <Text variant="caption" tone="secondary">
          {t('dev.kitchenSink.fontNote')}
        </Text>
      </Card>
      <Showcase scheme="light" neutral={neutral} />
      <Showcase scheme="dark" neutral={neutral} />
      {/* Last on the page, so the keyboard would cover it if Screen didn't avoid it. */}
      <SampleInput placeholder={t('dev.kitchenSink.inputPlaceholder')} />
    </Screen>
  );
}
