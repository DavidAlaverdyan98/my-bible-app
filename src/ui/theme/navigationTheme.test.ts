import { palettes } from '../tokens';
import { navigationTheme } from './navigationTheme';

describe('navigationTheme', () => {
  it.each(['light', 'dark'] as const)('uses our %s palette for navigation colours', (scheme) => {
    const theme = navigationTheme(scheme);
    expect(theme.dark).toBe(scheme === 'dark');
    expect(theme.colors).toMatchObject({
      background: palettes[scheme].background,
      card: palettes[scheme].surface,
      text: palettes[scheme].textPrimary,
      primary: palettes[scheme].accent,
      border: palettes[scheme].border,
    });
  });
});
