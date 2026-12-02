// Translations (hy + en). Import this module once, early (the root layout does), before any t().

// Plural forms need Intl.PluralRules, which Hermes may not provide (unconfirmed for SDK 58: see the
// phone check in auto-run.md). The polyfill (~35 KB unminified, all CLDR locales) is always bundled,
// but only replaces the native one when it is missing or lacks `selectRange`. i18next v24+ has no
// non-Intl fallback, so this is the smallest option that needs no custom plural code.
import 'intl-pluralrules/polyfill';

import { getLocales } from 'expo-localization';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { FALLBACK_LANGUAGE, pickInitialLanguage, type AppLanguage } from './languages';
import en from './locales/en.json';
import hy from './locales/hy.json';

const resources = {
  en: { translation: en },
  hy: { translation: hy },
} as const;

// Our own instance rather than i18next's global one; react-i18next picks it up via initReactI18next.
const i18n = createInstance();

// The user's choice, in memory for now. TODO(P3.6): persist it with settingsRepo (and give tests a
// way to reset it). Note: the dev kitchen sink's language toggle also calls setLanguage.
let savedLanguage: AppLanguage | null = null;

// With bundled resources and initAsync: false, init finishes synchronously and can't fail on I/O.
void i18n.use(initReactI18next).init({
  resources,
  lng: pickInitialLanguage(
    savedLanguage,
    getLocales().map((locale) => locale.languageCode),
  ),
  fallbackLng: FALLBACK_LANGUAGE,
  // Resources are bundled, so init synchronously: the first render is already translated.
  initAsync: false,
  // React already escapes text; double escaping would show "&amp;" etc.
  interpolation: { escapeValue: false },
});

/** The user's saved language choice, or null if they haven't chosen. */
export function getSavedLanguage(): AppLanguage | null {
  return savedLanguage;
}

/** Saves the user's choice and switches every translated string immediately. */
export async function setLanguage(language: AppLanguage): Promise<void> {
  savedLanguage = language;
  await i18n.changeLanguage(language);
}

/** The language currently shown. */
export function currentLanguage(): AppLanguage {
  return i18n.language === 'hy' ? 'hy' : 'en';
}

export { i18n };
export { APP_LANGUAGES, type AppLanguage } from './languages';
