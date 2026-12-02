import { useTranslation } from 'react-i18next';

import { currentLanguage, setLanguage } from '@/i18n';
import { Button, Card, Screen, Text } from '@/ui';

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
  return (
    <Screen>
      <Text variant="display">{t('dev.kitchenSink.title')}</Text>
      <Button
        label={t('dev.kitchenSink.switchLanguage')}
        variant="secondary"
        onPress={toggleLanguage}
      />
      <Card>
        <Text variant="caption" tone="secondary">
          {t('dev.kitchenSink.fontNote')}
        </Text>
      </Card>
      <Showcase scheme="light" />
      <Showcase scheme="dark" />
      {/* Last on the page, so the keyboard would cover it if Screen didn't avoid it. */}
      <SampleInput placeholder={t('dev.kitchenSink.inputPlaceholder')} />
    </Screen>
  );
}
