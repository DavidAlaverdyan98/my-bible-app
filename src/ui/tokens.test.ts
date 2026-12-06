import { contrastRatio, hue, hueDistance, luminance } from './contrast';
import {
  backgroundRoles,
  interactiveRoles,
  neutralVariants,
  palettes,
  palettesByNeutral,
  spacing,
  statusRoles,
  textColorRoles,
  typeScale,
} from './tokens';

const MIN_TEXT_CONTRAST = 4.5;

describe('contrast helper', () => {
  it('matches the WCAG reference values', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrastRatio('#777777', '#777777')).toBeCloseTo(1, 5);
    expect(contrastRatio('#767676', '#FFFFFF')).toBeCloseTo(4.54, 2);
  });

  it('rejects colours that are not #RRGGBB', () => {
    expect(() => luminance('teal')).toThrow('Not a #RRGGBB colour');
  });

  it('hue: red 0°, green 120°, blue 240°, grey 0°; distance wraps around the wheel', () => {
    expect(hue('#FF0000')).toBe(0);
    expect(hue('#00FF00')).toBe(120);
    expect(hue('#0000FF')).toBe(240);
    expect(hue('#808080')).toBe(0);
    expect(hueDistance('#FF0000', '#FF00FF')).toBe(60);
    expect(hueDistance('#00FF00', '#0000FF')).toBe(120);
  });
});

const allPalettes = neutralVariants.flatMap((variant) =>
  (['light', 'dark'] as const).map((scheme) => ({
    name: `${variant} ${scheme}`,
    palette: palettesByNeutral[variant][scheme],
  })),
);

it('D29: the app palette is the warm one', () => {
  expect(palettes).toBe(palettesByNeutral.warm);
});

describe('selected, focused and link states never look like a status (D29)', () => {
  // 60° keeps indigo far from error red, success green and warning amber, colour-blind included
  // together with the rule that status is never shown by colour alone (.claude/rules/ui.md).
  const MIN_HUE_DISTANCE = 60;
  for (const { name, palette } of allPalettes) {
    for (const interactive of interactiveRoles) {
      for (const status of statusRoles) {
        it(`${name}: ${interactive} vs ${status}`, () => {
          expect(hueDistance(palette[interactive], palette[status])).toBeGreaterThanOrEqual(
            MIN_HUE_DISTANCE,
          );
        });
      }
    }
  }
});

describe('palette contrast (AGENTS.md #8: text contrast ≥ 4.5:1)', () => {
  for (const { name: scheme, palette } of allPalettes) {
    for (const text of textColorRoles) {
      for (const background of backgroundRoles) {
        it(`${scheme}: ${text} on ${background}`, () => {
          expect(contrastRatio(palette[text], palette[background])).toBeGreaterThanOrEqual(
            MIN_TEXT_CONTRAST,
          );
        });
      }
    }

    it(`${scheme}: onAccent on accent (primary button label)`, () => {
      expect(contrastRatio(palette.onAccent, palette.accent)).toBeGreaterThanOrEqual(
        MIN_TEXT_CONTRAST,
      );
    });

    it(`${scheme}: focus ring is visible on the background (≥ 3:1, non-text)`, () => {
      expect(contrastRatio(palette.focus, palette.background)).toBeGreaterThanOrEqual(3);
    });
  }
});

describe('scales', () => {
  it('spacing is 4-based', () => {
    for (const value of Object.values(spacing)) expect(value % 4).toBe(0);
  });

  it('type scale: display 30, title 22, body 17, caption 14, line height about 1.45', () => {
    expect(typeScale.display.fontSize).toBe(30);
    expect(typeScale.title.fontSize).toBe(22);
    expect(typeScale.body.fontSize).toBe(17);
    expect(typeScale.caption.fontSize).toBe(14);
    for (const step of Object.values(typeScale)) {
      expect(step.lineHeight / step.fontSize).toBeCloseTo(1.45, 1);
    }
  });
});
