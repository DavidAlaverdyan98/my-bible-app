// Tests the polyfill class itself. Node has a full native Intl.PluralRules, so the i18n plural
// tests run on that; on a phone whose Hermes lacks it, this class is what runs instead.
import PolyfillPluralRules from 'intl-pluralrules/plural-rules';

describe('intl-pluralrules polyfill (what runs if Hermes lacks Intl.PluralRules)', () => {
  it('Armenian: 0 and 1 are "one", 2 is "other"', () => {
    const rules = new PolyfillPluralRules('hy');
    expect([0, 1, 2].map((n) => rules.select(n))).toEqual(['one', 'one', 'other']);
  });

  it('English: 1 is "one", 0 and 2 are "other"', () => {
    const rules = new PolyfillPluralRules('en');
    expect([0, 1, 2].map((n) => rules.select(n))).toEqual(['other', 'one', 'other']);
  });

  it.each(['hy', 'en'])('%s exposes the categories i18next reads (one, other)', (locale) => {
    const categories = new PolyfillPluralRules(locale).resolvedOptions().pluralCategories;
    expect([...categories].sort()).toEqual(['one', 'other']);
  });
});
