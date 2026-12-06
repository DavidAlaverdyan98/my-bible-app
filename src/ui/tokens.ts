// Design tokens: the only source of colours, spacing, radii, type and motion (AGENTS.md code standards).
// Calm and warm: warm neutrals, one accent (muted indigo) used sparingly. Every text colour is checked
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

/** Background family. `warm` is the default; `cool` exists only to compare on the phone (D29). */
export type NeutralVariant = 'warm' | 'cool';
export const neutralVariants: readonly NeutralVariant[] = ['warm', 'cool'];

type NeutralRole =
  'background' | 'surface' | 'surfaceAlt' | 'textPrimary' | 'textSecondary' | 'border';

// Accent (D29: muted indigo; deep in light, softer in dark) and status colours: same for every neutral.
const accentAndStatus: Readonly<Record<ColorScheme, Omit<Palette, NeutralRole>>> = {
  light: {
    accent: '#3F4A8A',
    onAccent: '#FFFFFF',
    focus: '#3F4A8A',
    success: '#2D6A31',
    error: '#A8261E',
    warning: '#7A5200',
  },
  dark: {
    accent: '#A9B2E6',
    onAccent: '#14162A',
    focus: '#A9B2E6',
    success: '#8DCB8F',
    error: '#F2A9A3',
    warning: '#E6BE6A',
  },
};

const neutrals: Readonly<Record<NeutralVariant, Record<ColorScheme, Pick<Palette, NeutralRole>>>> =
  {
    warm: {
      light: {
        background: '#FAF7F2',
        surface: '#FFFFFF',
        surfaceAlt: '#F1ECE3',
        textPrimary: '#1F1B16',
        textSecondary: '#5C544A',
        border: '#D6CEC2',
      },
      dark: {
        background: '#161412',
        surface: '#211E1B',
        surfaceAlt: '#2B2723',
        textPrimary: '#F2EDE6',
        textSecondary: '#C2B9AD',
        border: '#423C35',
      },
    },
    cool: {
      light: {
        background: '#F6F7F9',
        surface: '#FFFFFF',
        surfaceAlt: '#ECEEF2',
        textPrimary: '#1A1C21',
        textSecondary: '#535863',
        border: '#CDD1D8',
      },
      dark: {
        background: '#131416',
        surface: '#1D1F22',
        surfaceAlt: '#26292D',
        textPrimary: '#ECEEF1',
        textSecondary: '#B7BCC4',
        border: '#3A3E44',
      },
    },
  };

const buildPalettes = (variant: NeutralVariant): Readonly<Record<ColorScheme, Palette>> =>
  Object.freeze({
    light: Object.freeze({ ...neutrals[variant].light, ...accentAndStatus.light }),
    dark: Object.freeze({ ...neutrals[variant].dark, ...accentAndStatus.dark }),
  });

/** Every palette, by neutral variant and scheme (the contrast tests check all of them). */
export const palettesByNeutral: Readonly<
  Record<NeutralVariant, Readonly<Record<ColorScheme, Palette>>>
> = Object.freeze({ warm: buildPalettes('warm'), cool: buildPalettes('cool') });

/** The app's palettes (warm neutrals). */
export const palettes = palettesByNeutral.warm;

/** Roles that mark selected, focused and link states; they must never look like a status colour. */
export const interactiveRoles = ['accent', 'focus'] as const;
export const statusRoles = ['success', 'error', 'warning'] as const;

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
  /** Wait before moving screen-reader focus to new content, so it is laid out and nothing
   * spoken is cut off. Not an animation: it applies under reduced motion too. */
  accessibilityFocusDelay: 150,
  /** Scale of a pressed button or card. */
  pressScale: 0.97,
});

export const sizes = Object.freeze({
  /** Minimum touch target (AGENTS.md #8). */
  minTouchTarget: 48,
  /** Answer options in exercises: bigger than the minimum, easy to hit with a thumb. */
  optionMinHeight: 56,
  /** Radio circle of an answer option, and the dot inside it when selected. */
  radioOuter: 22,
  radioInner: 10,
  /** Border of a selected option or a highlighted answer (thicker than a hairline, so the state
   * shows by shape as well as colour). */
  selectedBorder: 2,
  /** How far the feedback sheet slides up from (skipped under reduced motion). */
  sheetSlideDistance: 48,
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
