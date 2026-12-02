# src/i18n

i18next setup and the `hy` / `en` translation files. Every user-facing string lives here; no
hard-coded UI text elsewhere. Lint catches literal JSX text and attributes in src/app, src/features
and src/ui (not string constants in .ts files, so keep UI text out of those).

## Adding a string

1. Add the key to `locales/en.json` under the right group (`common`, `home`, `lesson`, `settings`,
   `onboarding`, …), e.g. `"home": { "greeting": "Good morning" }`.
2. Add the same key to `locales/hy.json`. Use the Armenian text, or `"TODO-HY Good morning"` until
   it's translated. `npm run i18n:todo` lists every TODO-HY key.
3. Use it: `const { t } = useTranslation();` then `t('home.greeting')`. Typos are TypeScript errors.
4. Plurals: add `_one` and `_other` keys (`"minutes_one": "{{count}} minute"`,
   `"minutes_other": "{{count}} minutes"`) and call `t('home.minutes', { count })`. Armenian also
   uses `one` for 0.
5. `npm test` fails if hy and en keys differ, a value is empty, or a `{{placeholder}}` is missing.

Not here: dates and numbers (use `Intl` with the current language), Bible text (never, R14).
