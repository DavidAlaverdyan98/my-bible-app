import { useState } from 'react';

import { Button, Card, Screen, Text } from '@/ui';

import { SampleInput } from './SampleInput';
import { samples, type SampleLanguage } from './samples';
import { Showcase } from './Showcase';

const otherLanguage: Record<SampleLanguage, SampleLanguage> = { en: 'hy', hy: 'en' };

/** Dev-only page showing every src/ui component in light and dark, with hy/en sample text. */
export function KitchenSink() {
  const [language, setLanguage] = useState<SampleLanguage>('en');
  const s = samples[language];
  return (
    <Screen>
      <Text variant="display">{s.title}</Text>
      <Button
        label={s.switchLanguage}
        variant="secondary"
        onPress={() => setLanguage(otherLanguage[language])}
      />
      <Card>
        <Text variant="caption" tone="secondary">
          {s.fontNote}
        </Text>
      </Card>
      <Showcase s={s} scheme="light" />
      <Showcase s={s} scheme="dark" />
      {/* Last on the page, so the keyboard would cover it if Screen didn't avoid it. */}
      <SampleInput placeholder={s.inputPlaceholder} />
    </Screen>
  );
}
