// ESLint flat config. Zero warnings allowed (`npm run lint` uses --max-warnings=0).
const { defineConfig, globalIgnores } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier');
const i18next = require('eslint-plugin-i18next');
const reactHooks = require('eslint-plugin-react-hooks');
const globals = require('globals');

// Every react-hooks rule as an error (the plugin ships some as warnings).
const reactHooksAsErrors = Object.fromEntries(
  Object.keys(reactHooks.configs.recommended.rules).map((rule) => [rule, 'error']),
);

// D23: business rules are pure TypeScript and import nothing outside src/domain.
const frameworkImports = [
  {
    group: ['react', 'react/*', 'react-native', 'react-native/*', 'react-native-*'],
    message: 'src/domain is pure TypeScript: no React or React Native (D23).',
  },
  {
    group: ['expo', 'expo/*', 'expo-*', '@expo/*'],
    message: 'src/domain is pure TypeScript: no Expo (D23).',
  },
  { group: ['@supabase/*'], message: 'src/domain must not talk to Supabase (D23).' },
  { group: ['zustand', 'zustand/*'], message: 'src/domain must not use stores (D23).' },
];

module.exports = defineConfig([
  globalIgnores(['dist/**', 'coverage/**', '.expo/**', 'supabase/functions/**']),
  expoConfig,
  {
    rules: reactHooksAsErrors,
  },
  {
    // AGENTS.md non-negotiable 3: time and randomness are injected, never read inside src/domain.
    files: ['src/domain/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-properties': [
        'error',
        { object: 'Date', property: 'now', message: 'Inject the current time (AGENTS.md #3).' },
        { object: 'Math', property: 'random', message: 'Inject randomness (AGENTS.md #3).' },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: "NewExpression[callee.name='Date'][arguments.length=0]",
          message: 'new Date() reads the clock: inject the current time (AGENTS.md #3).',
        },
      ],
      // D23: sibling imports carry an explicit .ts extension so the Deno copy resolves them.
      'import/extensions': ['error', 'always', { ignorePackages: true }],
    },
  },
  {
    files: ['src/domain/**/*.{ts,tsx}'],
    ignores: [
      'src/domain/**/*.test.{ts,tsx}',
      'src/domain/**/test-utils/**',
      'src/domain/**/test-utils.ts',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            ...frameworkImports,
            {
              // test-utils are not copied to the server (D23): rule code importing them would break there.
              group: ['**/test-utils', '**/test-utils/**', '**/test-utils.ts'],
              message: 'Business rules must not import test helpers (they are not synced, D23).',
            },
            {
              regex: '^[^.]',
              message:
                'src/domain imports only relative files inside src/domain, with .ts extensions (D23).',
            },
          ],
        },
      ],
      // Relative paths that climb out of src/domain (e.g. ../lib/x).
      'import/no-restricted-paths': [
        'error',
        {
          zones: [
            {
              target: './src/domain',
              from: '.',
              except: ['./src/domain'],
              message: 'src/domain must not import anything outside src/domain (D23).',
            },
          ],
        },
      ],
    },
  },
  {
    // Domain tests and test-utils are not copied to the server (D23), so test libraries are allowed.
    files: [
      'src/domain/**/*.test.{ts,tsx}',
      'src/domain/**/test-utils/**/*.{ts,tsx}',
      'src/domain/**/test-utils.ts',
    ],
    rules: {
      'no-restricted-imports': ['error', { patterns: frameworkImports }],
    },
  },
  {
    // Every user-facing string goes through t('…') (AGENTS.md non-negotiable 8).
    files: ['src/app/**/*.{ts,tsx}', 'src/features/**/*.{ts,tsx}', 'src/ui/**/*.{ts,tsx}'],
    // Test fixtures ("Continue", "Inside") are never shown to users.
    ignores: ['**/*.test.{ts,tsx}', '**/test-utils/**'],
    plugins: { i18next },
    rules: {
      'i18next/no-literal-string': [
        'error',
        {
          mode: 'jsx-only',
          'jsx-attributes': {
            // Attributes that never hold user-facing text.
            exclude: [
              'style',
              'testID',
              'nativeID',
              'key',
              'accessibilityRole',
              'role',
              'href',
              'name',
              'keyboardType',
              'autoCapitalize',
              'autoComplete',
              'textContentType',
              'returnKeyType',
              'resizeMode',
              'pointerEvents',
              'importantForAccessibility',
              'accessibilityLiveRegion',
              'keyboardShouldPersistTaps',
              'contentInsetAdjustmentBehavior',
              'behavior',
              // src/ui token props: they pick a style, they never hold text.
              'variant',
              'tone',
              'weight',
              'align',
              'padding',
              'size',
              'scheme',
            ],
          },
          // Only digits/punctuation and emoji may appear as literal JSX text.
          // (The default also allows ALL-CAPS words, so "OK" would slip through.)
          words: { exclude: ['[0-9!-/:-@[-`{-~]+', '^\\p{Emoji}+$'] },
        },
      ],
    },
  },
  {
    files: ['*.config.js', 'scripts/**/*'],
    languageOptions: { globals: globals.node },
  },
  prettierConfig,
]);
