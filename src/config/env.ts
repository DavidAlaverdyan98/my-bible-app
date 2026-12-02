// The only place the app reads environment variables (AGENTS.md #6). Values are public
// (EXPO_PUBLIC_*): they are inlined into the app bundle, so never put a secret here.
import { z } from 'zod';

import { err, ok, type Result } from '@/domain/result.ts';

// `.env.example` copies leave keys empty (`KEY=`): treat an empty value as "not set".
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === '' ? undefined : value), schema.optional());

/** D27: which lessons a build shows. Only `production` hides drafts. */
export const CONTENT_CHANNELS = ['development', 'preview', 'production'] as const;
export type ContentChannel = (typeof CONTENT_CHANNELS)[number];

// All optional for now: nothing reads them yet. Make one required in the phase that needs it.
const envSchema = z.object({
  EXPO_PUBLIC_SUPABASE_URL: optional(z.url({ protocol: /^https?$/ })),
  EXPO_PUBLIC_SUPABASE_ANON_KEY: optional(z.string().trim().min(1)),
  EXPO_PUBLIC_CONTENT_BASE_URL: optional(z.url({ protocol: /^https?$/ })),
  EXPO_PUBLIC_POSTHOG_KEY: optional(z.string().trim().min(1)),
  EXPO_PUBLIC_SENTRY_DSN: optional(z.url({ protocol: /^https$/ })),
  // R23, D27: unset means production (approved lessons only), so forgetting it can only hide
  // drafts. Any other value is a startup error, never a silent fallback.
  EXPO_PUBLIC_CONTENT_CHANNEL: z.preprocess(
    (value) => (value === '' ? undefined : value),
    z.enum(CONTENT_CHANNELS).default('production'),
  ),
});

export type RawEnv = Record<keyof z.input<typeof envSchema>, string | undefined>;

export type Env = Readonly<{
  supabaseUrl: string | undefined;
  supabaseAnonKey: string | undefined;
  contentBaseUrl: string | undefined;
  posthogKey: string | undefined;
  sentryDsn: string | undefined;
  contentChannel: ContentChannel;
}>;

/** Validates raw variables. The error names each bad variable but never prints its value. */
export function parseEnv(raw: RawEnv): Result<Env, string> {
  const parsed = envSchema.safeParse(raw);
  if (!parsed.success) {
    const problems = parsed.error.issues.map(
      (issue) => `- ${issue.path.join('.')}: ${issue.message}`,
    );
    return err(
      `Invalid app configuration. Check .env.local against .env.example:\n${problems.join('\n')}`,
    );
  }
  const v = parsed.data;
  return ok(
    Object.freeze({
      supabaseUrl: v.EXPO_PUBLIC_SUPABASE_URL,
      supabaseAnonKey: v.EXPO_PUBLIC_SUPABASE_ANON_KEY,
      contentBaseUrl: v.EXPO_PUBLIC_CONTENT_BASE_URL,
      posthogKey: v.EXPO_PUBLIC_POSTHOG_KEY,
      sentryDsn: v.EXPO_PUBLIC_SENTRY_DSN,
      contentChannel: v.EXPO_PUBLIC_CONTENT_CHANNEL,
    }),
  );
}

// Expo inlines only the literal form `process.env.EXPO_PUBLIC_X`, so each variable is read by
// name here (no destructuring, no `process.env[key]`).
const result = parseEnv({
  EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
  EXPO_PUBLIC_SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  EXPO_PUBLIC_CONTENT_BASE_URL: process.env.EXPO_PUBLIC_CONTENT_BASE_URL,
  EXPO_PUBLIC_POSTHOG_KEY: process.env.EXPO_PUBLIC_POSTHOG_KEY,
  EXPO_PUBLIC_SENTRY_DSN: process.env.EXPO_PUBLIC_SENTRY_DSN,
  EXPO_PUBLIC_CONTENT_CHANNEL: process.env.EXPO_PUBLIC_CONTENT_CHANNEL,
});

if (!result.ok) {
  // A broken config is a developer mistake: fail loudly at startup instead of half-working.
  throw new Error(result.error);
}

/** Validated, frozen app configuration. */
export const env: Env = result.value;
