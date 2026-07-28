import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { FadeInUp, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { useTheme } from "@/context/ThemeContext";

/**
 * Staggered fade-up entrance for screen sections. `section(i)` returns the
 * `entering` config for the i-th section, or `undefined` when reduced-motion
 * is on OR the screen hasn't been focused yet.
 *
 * Gated on focus because NativeTabs mounts tab screens eagerly (off-screen),
 * so a plain `entering` fires before the user ever sees it. We hold back
 * until first focus, bump `entranceKey` to remount the keyed inner subtree,
 * and play the entrance exactly once while visible.
 *
 * Usage: apply `containerStyle` to the outer scroll container via
 * useAnimatedStyle (keeps it hidden before first focus via shared value, then
 * fades in — no remount flash). Put `key={entranceKey}` on an inner View
 * wrapping the animated sections so their `entering` re-fires on first focus
 * without remounting the scroll container itself.
 */
export function useEntrance() {
  const { theme } = useTheme();
  const reduced = useReducedMotion();
  const { duration, stagger, baseDelay, maxSteps } = theme.motion;
  const [focused, setFocused] = useState(false);
  const [entranceKey, setEntranceKey] = useState(0);
  const hasEntered = useRef(false);
  const containerOpacity = useSharedValue(0);

  useFocusEffect(
    useCallback(() => {
      if (hasEntered.current) return;
      hasEntered.current = true;
      setFocused(true);
      setEntranceKey((k) => k + 1);
      containerOpacity.value = reduced
        ? 1
        : withDelay(baseDelay, withTiming(1, { duration: duration.base }));
    }, [])
  );

  const section = (i: number) =>
    reduced || !focused
      ? undefined
      : FadeInUp.delay(baseDelay + Math.min(i, maxSteps) * stagger).duration(
          duration.base
        );

  const containerStyle = useAnimatedStyle(() => ({
    opacity: containerOpacity.value,
  }));

  return { reduced, section, entranceKey, containerStyle };
}
