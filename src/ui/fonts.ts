// Import each weight from its own subpath: the package root requires all nine weights, and Metro
// would ship every one of them in the app and in each update.
import { NotoSansArmenian_400Regular } from '@expo-google-fonts/noto-sans-armenian/400Regular';
import { NotoSansArmenian_600SemiBold } from '@expo-google-fonts/noto-sans-armenian/600SemiBold';
import { NotoSansArmenian_700Bold } from '@expo-google-fonts/noto-sans-armenian/700Bold';
import { useFonts } from 'expo-font';

import { fontFamilies } from './tokens';

// The keys become the `fontFamily` names used in styles. Android needs one family name per weight
// for custom fonts, which is why tokens map weights to names instead of using `fontWeight`.
const fontAssets = {
  [fontFamilies.regular]: NotoSansArmenian_400Regular,
  [fontFamilies.semibold]: NotoSansArmenian_600SemiBold,
  [fontFamilies.bold]: NotoSansArmenian_700Bold,
};

/** Loads the app fonts. `done` is true once they loaded or failed (then system fonts are used). */
export function useAppFonts(): { done: boolean; error: Error | null } {
  const [loaded, error] = useFonts(fontAssets);
  return { done: loaded || error !== null, error };
}
