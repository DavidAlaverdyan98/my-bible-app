---
paths:
  - "src/app/**"
  - "src/features/**"
  - "src/ui/**"
---

# UI rules (src/app/, src/features/, src/ui/)

- Screens in `src/app/` are thin: read params, compose feature components, nothing else.
- No business logic in components: call `src/domain` functions or store selectors.
- Every string through `t('…')`; add keys to BOTH `src/i18n/locales/hy.json` and `en.json`.
  Armenian strings run 30–50% longer: no fixed widths on text, allow wrapping, test with `hy`.
- Only design tokens from `src/ui/tokens.ts` (colour, spacing, radius, type scale). Use the
  `src/ui` primitives (Text, Button, Card, …) instead of raw RN components where one exists.
- Accessibility on every interactive element: `accessibilityRole`, `accessibilityLabel` (translated),
  `accessibilityState` (selected/disabled/checked), touch target ≥ 48 dp, focus order that makes sense.
  Right/wrong feedback uses icon + text + haptic, never colour alone. Respect reduced motion
  (Reanimated `useReducedMotion`).
- Every async screen has loading, empty, error and offline states.
- Never render a chapter/verse number or Bible text (R14). The passage appears only as
  `passageLabel` + a "Read the passage" button.
- Performance on a cheap Android phone: avoid re-renders (select narrow store slices, memoise list
  items), virtualise long lists, keep animations on the UI thread (Reanimated), no heavy work in render.
- Tone: encouraging, calm, never guilt-inducing. Streak freezes are called "grace days".
