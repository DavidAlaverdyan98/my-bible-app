// Helpers over the locale JSON files, shared by tests and `npm run i18n:todo`.

/** Prefix for Armenian strings that still hold the English text, waiting for translation. */
export const TODO_HY_PREFIX = 'TODO-HY';

export type Messages = { readonly [key: string]: string | Messages };

/** Flattens nested messages to dot keys: `{ common: { close } }` → `{ 'common.close': … }`. */
export function flattenMessages(messages: Messages, prefix = ''): Record<string, string> {
  const flat: Record<string, string> = {};
  for (const [key, value] of Object.entries(messages)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') flat[path] = value;
    else Object.assign(flat, flattenMessages(value, path));
  }
  return flat;
}

/** Dot keys whose value is still an untranslated TODO-HY placeholder, sorted. */
export function todoKeys(messages: Messages): string[] {
  return Object.entries(flattenMessages(messages))
    .filter(([, value]) => value.startsWith(TODO_HY_PREFIX))
    .map(([key]) => key)
    .sort();
}
