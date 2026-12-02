import { currentLanguage, getSavedLanguage, i18n, setLanguage } from './index';
import { isAppLanguage, pickInitialLanguage } from './languages';
import en from './locales/en.json';
import hy from './locales/hy.json';
import { flattenMessages, todoKeys } from './messages';

const enFlat = flattenMessages(en);
const hyFlat = flattenMessages(hy);

describe('locale files (AGENTS.md #8: every string in hy and en)', () => {
  it('hy.json and en.json have exactly the same keys', () => {
    expect(Object.keys(hyFlat).sort()).toEqual(Object.keys(enFlat).sort());
  });

  it.each([
    ['en', enFlat],
    ['hy', hyFlat],
  ])('%s has no empty values', (_language, flat) => {
    const empty = Object.entries(flat).filter(([, value]) => value.trim() === '');
    expect(empty).toEqual([]);
  });

  it('every interpolation placeholder in en also appears in hy', () => {
    const placeholders = (text: string) => (text.match(/\{\{\w+\}\}/g) ?? []).sort();
    for (const [key, text] of Object.entries(enFlat)) {
      expect({ key, placeholders: placeholders(hyFlat[key] ?? '') }).toEqual({
        key,
        placeholders: placeholders(text),
      });
    }
  });
});

describe('plurals (Intl.PluralRules)', () => {
  afterEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('English: 1 is "one", 0 and 2 are "other"', async () => {
    await i18n.changeLanguage('en');
    expect(i18n.t('home.aboutMinutes', { count: 1 })).toBe('About 1 minute');
    expect(i18n.t('home.aboutMinutes', { count: 0 })).toBe('About 0 minutes');
    expect(i18n.t('home.aboutMinutes', { count: 2 })).toBe('About 2 minutes');
  });

  it('Armenian (CLDR): 0 and 1 are "one", 2 is "other"', async () => {
    await i18n.changeLanguage('hy');
    expect(i18n.t('home.aboutMinutes', { count: 0 })).toBe(
      hy.home.aboutMinutes_one.replace('{{count}}', '0'),
    );
    expect(i18n.t('home.aboutMinutes', { count: 1 })).toBe(
      hy.home.aboutMinutes_one.replace('{{count}}', '1'),
    );
    expect(i18n.t('home.aboutMinutes', { count: 2 })).toBe(
      hy.home.aboutMinutes_other.replace('{{count}}', '2'),
    );
  });
});

describe('initial language', () => {
  it('a saved choice wins over the device', () => {
    expect(pickInitialLanguage('en', ['hy'])).toBe('en');
    expect(pickInitialLanguage('hy', ['en'])).toBe('hy');
  });

  it('without a saved choice: Armenian device → hy, anything else → en', () => {
    expect(pickInitialLanguage(null, ['hy', 'en'])).toBe('hy');
    expect(pickInitialLanguage(null, ['HY'])).toBe('hy');
    expect(pickInitialLanguage(null, ['ru', 'hy'])).toBe('en');
    expect(pickInitialLanguage(null, [null])).toBe('en');
    expect(pickInitialLanguage(null, [])).toBe('en');
  });

  it('isAppLanguage accepts only hy and en', () => {
    expect(isAppLanguage('hy')).toBe(true);
    expect(isAppLanguage('en')).toBe(true);
    expect(isAppLanguage('ru')).toBe(false);
    expect(isAppLanguage(undefined)).toBe(false);
  });

  it('setLanguage saves the choice and switches immediately', async () => {
    await setLanguage('hy');
    expect(getSavedLanguage()).toBe('hy');
    expect(currentLanguage()).toBe('hy');
    expect(i18n.t('common.close')).toBe(hy.common.close);
    await setLanguage('en');
    expect(currentLanguage()).toBe('en');
    expect(i18n.t('common.close')).toBe('Close');
  });
});

describe('TODO-HY tracking', () => {
  it('lists nested keys whose value is still a TODO-HY placeholder', () => {
    expect(
      todoKeys({ a: 'Բարև', b: 'TODO-HY Hello', nested: { c: 'TODO-HY Bye', d: 'Ցտեսություն' } }),
    ).toEqual(['b', 'nested.c']);
  });
});

describe('typed keys', () => {
  it('a typo in a key is a TypeScript error (checked by typecheck)', () => {
    // @ts-expect-error: "common.clsoe" is not a key. If this line stops being an error, typecheck fails.
    const typo = i18n.t('common.clsoe');
    expect(typeof typo).toBe('string');
  });
});
