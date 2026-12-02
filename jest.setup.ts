// Global test setup (jest.config.js `setupFiles`).

// Reanimated 4 needs the native UI thread (react-native-worklets), which Jest doesn't have, and its
// bundled mock doesn't load under jest-expo with Reanimated 4.7 / worklets 0.13 (it still runs the
// native initializer). Tests check roles, labels, states and presses, not animation timing, so this
// small stand-in covers only the APIs src/ui uses. Add to it when a new Reanimated API is used.
jest.mock('react-native-reanimated', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  const { useRef } = jest.requireActual<typeof import('react')>('react');
  return {
    __esModule: true,
    default: { View },
    // Like the real hook: the same object on every render.
    useSharedValue: <T>(initial: T) => {
      const ref = useRef<{ get: () => T; set: (next: T) => void } | null>(null);
      if (ref.current === null) {
        let value = initial;
        ref.current = {
          get: () => value,
          set: (next: T) => {
            value = next;
          },
        };
      }
      return ref.current;
    },
    useAnimatedStyle: <S>(factory: () => S) => factory(),
    useReducedMotion: jest.fn(() => false),
    withTiming: <T>(toValue: T) => toValue,
  };
});
