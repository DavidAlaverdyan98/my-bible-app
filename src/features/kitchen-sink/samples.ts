// Sample strings for the dev-only kitchen sink (P1.4). P1.5 replaces the UI ones with i18n keys.
// The Armenian here was drafted by AI to test rendering: David reviews it (see auto-run.md).

export type SampleLanguage = 'en' | 'hy';

export type Samples = Readonly<{
  title: string;
  switchLanguage: string;
  fontNote: string;
  lightTheme: string;
  darkTheme: string;
  display: string;
  heading: string;
  body: string;
  caption: string;
  /** A sentence that mixes Armenian and Latin letters, to check both render in one font. */
  mixed: string;
  primary: string;
  secondary: string;
  ghost: string;
  loading: string;
  disabled: string;
  close: string;
  progress: string;
  badgeDraft: string;
  badgeDone: string;
  badgeNew: string;
  cardTitle: string;
  cardBody: string;
  /** Placeholder of the sample input used to check keyboard handling on a phone. */
  inputPlaceholder: string;
}>;

export const samples: Readonly<Record<SampleLanguage, Samples>> = {
  en: {
    title: 'Kitchen sink',
    switchLanguage: 'Show Armenian',
    fontNote:
      'To test the largest text: Android: Settings › Display › Font size. iPhone: Settings › Accessibility › Display & Text Size › Larger Text. Then come back here.',
    lightTheme: 'Light theme',
    darkTheme: 'Dark theme',
    display: 'Welcome back',
    heading: "Today's lesson",
    body: 'A short lesson about a sample passage, in calm and simple words.',
    caption: 'About 5 minutes',
    mixed: 'Tap «Շարունակել» (Continue) to go on.',
    primary: 'Continue',
    secondary: 'Practice',
    ghost: 'Not now',
    loading: 'Saving',
    disabled: 'Locked',
    close: 'Close',
    progress: "Today's goal",
    badgeDraft: 'Draft',
    badgeDone: 'Done',
    badgeNew: 'New',
    cardTitle: 'Grace days',
    cardBody: 'You have 2 grace days. They keep your streak safe on a busy day.',
    inputPlaceholder: 'Type here: the keyboard must not cover this field',
  },
  hy: {
    title: 'Բաղադրիչների ցուցադրություն',
    switchLanguage: 'Ցույց տալ անգլերենը',
    fontNote:
      'Ամենամեծ տառաչափը ստուգելու համար՝ Android. Կարգավորումներ › Էկրան › Տառաչափ։ iPhone. Կարգավորումներ › Մատչելիություն › Էկրան և տեքստի չափ › Ավելի մեծ տեքստ։ Հետո վերադարձեք այստեղ։',
    lightTheme: 'Բաց թեմա',
    darkTheme: 'Մուգ թեմա',
    display: 'Բարի վերադարձ',
    heading: 'Այսօրվա դասը',
    body: 'Կարճ դաս օրինակելի հատվածի մասին՝ հանգիստ և պարզ բառերով։',
    caption: 'Մոտ 5 րոպե',
    mixed: 'Բացեք Bible Steps-ը և սեղմեք «Շարունակել» (Continue)։',
    primary: 'Շարունակել',
    secondary: 'Կրկնել',
    ghost: 'Ոչ հիմա',
    loading: 'Պահպանվում է',
    disabled: 'Փակ է',
    close: 'Փակել',
    progress: 'Այսօրվա նպատակը',
    badgeDraft: 'Սևագիր',
    badgeDone: 'Արված է',
    badgeNew: 'Նոր',
    cardTitle: 'Պահուստային օրեր',
    cardBody: 'Դուք ունեք 2 պահուստային օր։ Դրանք պահպանում են ձեր շարքը զբաղված օրերին։',
    inputPlaceholder: 'Գրեք այստեղ․ ստեղնաշարը չպետք է ծածկի այս դաշտը',
  },
};
