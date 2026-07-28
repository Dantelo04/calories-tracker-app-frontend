import { View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  withTiming,
} from "react-native-reanimated";
import { useTheme } from "@/context/ThemeContext";
import { onboardingStyles } from "../Onboarding.styles";

interface Props {
  // 0..1
  progress: number;
}

export function StepProgress({ progress }: Props) {
  const { theme } = useTheme();
  const styles = onboardingStyles(theme);
  const reduced = useReducedMotion();

  const fillStyle = useAnimatedStyle(() => ({
    width: withTiming(`${Math.max(0, Math.min(1, progress)) * 100}%`, {
      duration: reduced ? 0 : 350,
    }),
  }));

  return (
    <View style={styles.progressTrack}>
      <Animated.View style={[styles.progressFill, fillStyle]} />
    </View>
  );
}
