import { useEffect, useState } from "react";
import { Modal, Pressable, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { Text } from "@/components/Text/Text";
import { streakCelebrationStyles } from "./StreakCelebration.styles";

interface Props {
  visible: boolean;
  /** streak count before this log (the number ticks up from here) */
  from: number;
  /** new streak count after this log */
  to: number;
  onDone: () => void;
}

const AUTO_DISMISS_MS = 2600;
const COUNT_UP_MS = 750;
const COUNT_UP_DELAY = 260;

/**
 * Full-screen "streak maintained" celebration: the flame pops in with a volt
 * glow and the day count ticks up from the previous value to the new one.
 * Shown after the first log of the day. Tap or auto-dismisses.
 */
export const StreakCelebration = ({ visible, from, to, onDone }: Props) => {
  const { theme } = useTheme();
  const styles = streakCelebrationStyles(theme);
  const [display, setDisplay] = useState(from);

  // Animated values for the flame ring + glow.
  const flameScale = useSharedValue(0);
  const glowScale = useSharedValue(0.6);
  const glowOpacity = useSharedValue(0);

  useEffect(() => {
    if (!visible) return;

    setDisplay(from);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
      () => {}
    );

    // Flame pop: overshoot then settle.
    flameScale.value = withSequence(
      withTiming(1.18, { duration: 320, easing: Easing.out(Easing.back(2.2)) }),
      withTiming(1, { duration: 180, easing: Easing.out(Easing.quad) })
    );
    // Glow breathes once it's on screen.
    glowOpacity.value = withTiming(1, { duration: 360 });
    glowScale.value = withDelay(
      200,
      withRepeat(
        withSequence(
          withTiming(1.06, { duration: 900, easing: Easing.inOut(Easing.quad) }),
          withTiming(0.92, { duration: 900, easing: Easing.inOut(Easing.quad) })
        ),
        -1,
        true
      )
    );

    // Count-up (easeOutCubic) on the JS side after a short delay.
    let raf: number;
    const startCount = () => {
      const start = Date.now();
      const tick = () => {
        const t = Math.min(1, (Date.now() - start) / COUNT_UP_MS);
        const eased = 1 - Math.pow(1 - t, 3);
        setDisplay(Math.round(from + (to - from) * eased));
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const countTimer = setTimeout(startCount, COUNT_UP_DELAY);
    const dismissTimer = setTimeout(onDone, AUTO_DISMISS_MS);

    return () => {
      clearTimeout(countTimer);
      clearTimeout(dismissTimer);
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, from, to]);

  const flameStyle = useAnimatedStyle(() => ({
    transform: [{ scale: flameScale.value }],
  }));
  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
    transform: [{ scale: glowScale.value }],
  }));

  const subtitle =
    to >= (from || 0) + 1 && from === 0
      ? "Streak started — keep it lit."
      : "Streak extended. Keep it lit.";

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDone}>
      <Pressable style={styles.backdrop} onPress={onDone}>
        {/* <Animated.View pointerEvents="none" style={[styles.glow, glowStyle]} /> */}

        <Animated.View style={[styles.ring, flameStyle]}>
          <Ionicons name="flame" size={64} color={theme.colors.accent.volt} />
        </Animated.View>

        <Text variant="display_800" style={styles.count}>
          {display}
        </Text>
        <Text variant="body18_bold" style={styles.dayLabel}>
          day streak
        </Text>
        <Text variant="body14_medium" style={styles.subtitle}>
          {subtitle}
        </Text>

        <Text variant="body12_medium" style={styles.hint}>
          tap to continue
        </Text>
      </Pressable>
    </Modal>
  );
};
