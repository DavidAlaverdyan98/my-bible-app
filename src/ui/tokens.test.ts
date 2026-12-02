import { contrastRatio, luminance } from './contrast';
import { backgroundRoles, palettes, spacing, textColorRoles, typeScale } from './tokens';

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
});

describe('palette contrast (AGENTS.md #8: text contrast ≥ 4.5:1)', () => {
  for (const [scheme, palette] of Object.entries(palettes)) {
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
