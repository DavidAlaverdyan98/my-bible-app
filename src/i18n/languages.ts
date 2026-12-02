/** UI languages. Eastern Armenian first: Armenia is the first market. */
export const APP_LANGUAGES = ['hy', 'en'] as const;
export type AppLanguage = (typeof APP_LANGUAGES)[number];

export const FALLBACK_LANGUAGE: AppLanguage = 'en';

export function isAppLanguage(value: unknown): value is AppLanguage {
  return typeof value === 'string' && (APP_LANGUAGES as readonly string[]).includes(value);
}

/**
 * The language to start in: the user's saved choice, else the device language if it is Armenian,
 * else English. `deviceLanguageCodes` is the device's preference list, most preferred first.
 */
export function pickInitialLanguage(
  saved: AppLanguage | null,
  deviceLanguageCodes: readonly (string | null)[],
): AppLanguage {
  if (saved) return saved;
  return deviceLanguageCodes[0]?.toLowerCase() === 'hy' ? 'hy' : FALLBACK_LANGUAGE;
}
