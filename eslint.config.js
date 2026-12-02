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
    files: ['src/domain/**/*.ts'],
    ignores: ['src/domain/**/*.test.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            ...frameworkImports,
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
    // Domain tests are not copied to the server, so test libraries (fast-check) are allowed.
    files: ['src/domain/**/*.test.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: frameworkImports }],
    },
  },
  {
    // Every user-facing string goes through t('…') (AGENTS.md non-negotiable 8).
    files: ['src/app/**/*.{ts,tsx}', 'src/features/**/*.{ts,tsx}', 'src/ui/**/*.{ts,tsx}'],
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
