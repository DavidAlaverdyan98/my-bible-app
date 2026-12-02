// Design tokens: the only source of colours, spacing, radii, type and motion (AGENTS.md code standards).
// Calm and warm: warm neutrals, one accent (teal) used sparingly. Every text colour is checked
// against every background it can sit on in tokens.test.ts (≥ 4.5:1, WCAG AA).

export type ColorScheme = 'light' | 'dark';

export type Palette = Readonly<{
  /** Screen background. */
  background: string;
  /** Cards and sheets. */
  surface: string;
  /** Subtle fills: badges, pressed states, progress track. */
  surfaceAlt: string;
  textPrimary: string;
  textSecondary: string;
  /** The single accent: primary buttons, links, progress. */
  accent: string;
  /** Text and icons on top of `accent`. */
  onAccent: string;
  success: string;
  error: string;
  warning: string;
  /** Hairlines and card outlines (decorative, not text). */
  border: string;
  /** Keyboard / switch-access focus ring. */
  focus: string;
}>;

export const palettes: Readonly<Record<ColorScheme, Palette>> = Object.freeze({
  light: Object.freeze({
    background: '#FAF7F2',
    surface: '#FFFFFF',
    surfaceAlt: '#F1ECE3',
    textPrimary: '#1F1B16',
    textSecondary: '#5C544A',
    accent: '#1A6670',
    onAccent: '#FFFFFF',
    success: '#2D6A31',
    error: '#A8261E',
    warning: '#7A5200',
    border: '#D6CEC2',
    focus: '#1A6670',
  }),
  dark: Object.freeze({
    background: '#161412',
    surface: '#211E1B',
    surfaceAlt: '#2B2723',
    textPrimary: '#F2EDE6',
    textSecondary: '#C2B9AD',
    accent: '#7FC6CF',
    onAccent: '#0E1A1C',
    success: '#8DCB8F',
    error: '#F2A9A3',
    warning: '#E6BE6A',
    border: '#423C35',
    focus: '#7FC6CF',
  }),
});

/** Colours that are used for text, and the backgrounds each may appear on. */
export const textColorRoles = [
  'textPrimary',
  'textSecondary',
  'accent',
  'success',
  'error',
  'warning',
] as const;
export const backgroundRoles = ['background', 'surface', 'surfaceAlt'] as const;

/** 4-based spacing scale. */
export const spacing = Object.freeze({
  none: 0,
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
});
export type SpacingToken = keyof typeof spacing;

export const radii = Object.freeze({
  sm: 6,
  md: 12,
  lg: 20,
  pill: 999,
});

/** Noto Sans Armenian covers Armenian and Latin, so mixed sentences use one font (no fallback). */
export const fontFamilies = Object.freeze({
  regular: 'NotoSansArmenian_400Regular',
  semibold: 'NotoSansArmenian_600SemiBold',
  bold: 'NotoSansArmenian_700Bold',
});
export type FontWeightToken = keyof typeof fontFamilies;

const LINE_HEIGHT_RATIO = 1.45;
const typeStep = (fontSize: number, weight: FontWeightToken) =>
  Object.freeze({ fontSize, lineHeight: Math.round(fontSize * LINE_HEIGHT_RATIO), weight });

export const typeScale = Object.freeze({
  display: typeStep(30, 'bold'),
  title: typeStep(22, 'semibold'),
  body: typeStep(17, 'regular'),
  caption: typeStep(14, 'regular'),
});
export type TextVariant = keyof typeof typeScale;

/** Shadows for iOS and `elevation` for Android, kept soft. */
export const elevation = Object.freeze({
  none: Object.freeze({}),
  low: Object.freeze({
    shadowColor: '#000000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: Object.freeze({ width: 0, height: 1 }),
    elevation: 1,
  }),
  medium: Object.freeze({
    shadowColor: '#000000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: Object.freeze({ width: 0, height: 4 }),
    elevation: 4,
  }),
});

export const motion = Object.freeze({
  /** Milliseconds. Every animation is skipped when the system asks for reduced motion. */
  fast: 120,
  normal: 200,
  slow: 320,
  /** Scale of a pressed button or card. */
  pressScale: 0.97,
});

export const sizes = Object.freeze({
  /** Minimum touch target (AGENTS.md #8). */
  minTouchTarget: 48,
  icon: 24,
  progressHeight: 8,
  hairline: 1,
  focusRing: 2,
  /** Line thickness of drawn icons. */
  iconStroke: 2,
  /** Opacity of a whole disabled control, label included (WCAG exempts inactive controls from
   * the contrast minimum; "disabled" is also announced by screen readers). */
  disabledOpacity: 0.5,
});
