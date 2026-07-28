import { Image } from "expo-image";
import { useEffect } from "react";
import { StyleSheet } from "react-native";
import * as Haptics from "expo-haptics";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

// Brand splash background — must match `expo-splash-screen` backgroundColor in
// app.json and the native splash so the hand-off is seamless. Splash renders
// outside the themed tree, so this brand constant is intentionally fixed.
const SPLASH_BG = "#0E0F12";
const LOGO = require("@/assets/images/splash.png");

type Props = {
  /** App finished booting (session initialized) — start the exit animation. */
  ready: boolean;
  /** Called once the exit animation completes so the overlay can unmount. */
  onFinish: () => void;
};

/**
 * Full-screen overlay shown on top of the app on cold start. The native splash
 * (expo-splash-screen) shows the same logo on the same background while JS
 * boots, then hands off to this view seamlessly. Once `ready` flips true we
 * play a scale pulse and fade the overlay out to reveal the app.
 */
export default function AnimatedSplash({ ready, onFinish }: Props) {
  // Start at rest to match the static native splash frame (no entrance flash).
  const opacity = useSharedValue(1);
  const scale = useSharedValue(1);

  useEffect(() => {
    if (!ready) return;

    if (process.env.EXPO_OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    // Pulse: quick scale up, springy settle.
    scale.value = withSequence(
      withTiming(1.06, { duration: 140, easing: Easing.out(Easing.quad) }),
      withSpring(1, { damping: 9, stiffness: 140, mass: 0.6 })
    );

    // Exit: hold for the pulse, then fade + scale out, unmount on completion.
    opacity.value = withDelay(
      360,
      withTiming(0, { duration: 360, easing: Easing.in(Easing.quad) }, (done) => {
        if (done) runOnJS(onFinish)();
      })
    );
    scale.value = withDelay(
      360,
      withTiming(1.12, { duration: 360, easing: Easing.in(Easing.quad) })
    );
  }, [ready, opacity, scale, onFinish]);

  const containerStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, styles.container, containerStyle]}
    >
      <Animated.View style={logoStyle}>
        <Image source={LOGO} style={styles.logo} contentFit="contain" />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: SPLASH_BG,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
  },
  logo: {
    width: 200,
    height: 200,
  },
});
