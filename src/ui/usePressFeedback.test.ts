import { act, renderHook } from '@testing-library/react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { motion } from './tokens';
import { usePressFeedback } from './usePressFeedback';

const scaleOf = (style: unknown) =>
  (style as { transform: [{ scale: number }] }).transform[0].scale;

describe('usePressFeedback (reduced motion, AGENTS.md #8)', () => {
  afterEach(() => jest.mocked(useReducedMotion).mockReturnValue(false));

  it('scales down while pressed and back on release', async () => {
    const { result, rerender } = await renderHook(() => usePressFeedback());
    await act(() => result.current.onPressIn());
    await rerender({});
    expect(scaleOf(result.current.animatedStyle)).toBe(motion.pressScale);
    await act(() => result.current.onPressOut());
    await rerender({});
    expect(scaleOf(result.current.animatedStyle)).toBe(1);
  });

  it('does not animate when the system asks for reduced motion', async () => {
    jest.mocked(useReducedMotion).mockReturnValue(true);
    const { result, rerender } = await renderHook(() => usePressFeedback());
    await act(() => result.current.onPressIn());
    await rerender({});
    expect(scaleOf(result.current.animatedStyle)).toBe(1);
  });
});
