import { env, parseEnv, type RawEnv } from './env';

const unset: RawEnv = {
  EXPO_PUBLIC_SUPABASE_URL: undefined,
  EXPO_PUBLIC_SUPABASE_ANON_KEY: undefined,
  EXPO_PUBLIC_CONTENT_BASE_URL: undefined,
  EXPO_PUBLIC_POSTHOG_KEY: undefined,
  EXPO_PUBLIC_SENTRY_DSN: undefined,
  EXPO_PUBLIC_CONTENT_CHANNEL: undefined,
};

const complete: RawEnv = {
  EXPO_PUBLIC_SUPABASE_URL: 'https://abc.supabase.co',
  EXPO_PUBLIC_SUPABASE_ANON_KEY: 'public-anon-key',
  EXPO_PUBLIC_CONTENT_BASE_URL: 'https://content.example.com',
  EXPO_PUBLIC_POSTHOG_KEY: 'phc_test',
  EXPO_PUBLIC_SENTRY_DSN: 'https://key@o0.ingest.sentry.io/1',
  EXPO_PUBLIC_CONTENT_CHANNEL: 'preview',
};

describe('env (architecture: Environments and secrets)', () => {
  it('accepts a complete configuration and maps it to camelCase keys', () => {
    const result = parseEnv(complete);
    expect(result).toEqual({
      ok: true,
      value: {
        supabaseUrl: 'https://abc.supabase.co',
        supabaseAnonKey: 'public-anon-key',
        contentBaseUrl: 'https://content.example.com',
        posthogKey: 'phc_test',
        sentryDsn: 'https://key@o0.ingest.sentry.io/1',
        contentChannel: 'preview',
      },
    });
  });

  it('treats unset and empty variables as not set (none are required yet)', () => {
    const empty = Object.fromEntries(Object.keys(unset).map((key) => [key, ''])) as RawEnv;
    for (const raw of [unset, empty]) {
      const result = parseEnv(raw);
      expect(result.ok).toBe(true);
      if (result.ok) {
        const { contentChannel, ...rest } = result.value;
        expect(Object.values(rest).every((v) => v === undefined)).toBe(true);
        expect(contentChannel).toBe('production');
      }
    }
  });

  describe('content channel (R23, D27)', () => {
    it('D27: unset or empty means production, so drafts can only be hidden by mistake', () => {
      for (const value of [undefined, '']) {
        const result = parseEnv({ ...complete, EXPO_PUBLIC_CONTENT_CHANNEL: value });
        expect(result.ok && result.value.contentChannel).toBe('production');
      }
    });

    it('D27: accepts development, preview and production', () => {
      for (const value of ['development', 'preview', 'production'] as const) {
        const result = parseEnv({ ...complete, EXPO_PUBLIC_CONTENT_CHANNEL: value });
        expect(result.ok && result.value.contentChannel).toBe(value);
      }
    });

    it('D27: a typo is a startup error naming the variable, not a silent fallback', () => {
      const result = parseEnv({ ...complete, EXPO_PUBLIC_CONTENT_CHANNEL: 'prodution' });
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toContain('EXPO_PUBLIC_CONTENT_CHANNEL');
        expect(result.error).toContain('development');
        expect(result.error).not.toContain('prodution');
      }
    });
  });

  it('returns a frozen object', () => {
    const result = parseEnv(complete);
    expect(result.ok && Object.isFrozen(result.value)).toBe(true);
  });

  it('rejects invalid values and names every bad variable', () => {
    const result = parseEnv({
      ...complete,
      EXPO_PUBLIC_SUPABASE_URL: 'not a url',
      EXPO_PUBLIC_CONTENT_BASE_URL: 'ftp://content.example.com',
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain('Invalid app configuration');
      expect(result.error).toContain('EXPO_PUBLIC_SUPABASE_URL');
      expect(result.error).toContain('EXPO_PUBLIC_CONTENT_BASE_URL');
    }
  });

  it('never prints a value in the error message', () => {
    const result = parseEnv({ ...complete, EXPO_PUBLIC_SENTRY_DSN: 'http://secret-ish-dsn' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).not.toContain('secret-ish-dsn');
  });

  it('loads at import time without any variables set', () => {
    expect(Object.isFrozen(env)).toBe(true);
  });
});
