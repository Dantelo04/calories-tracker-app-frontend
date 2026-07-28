import { Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useReducedMotion,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import { useTheme } from "@/context/ThemeContext";
import { Text } from "@/components/Text/Text";
import { onboardingStyles } from "../Onboarding.styles";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface Props {
  label: string;
  hint?: string;
  icon?: string;
  selected: boolean;
  index: number;
  onPress: () => void;
}

export function OptionCard({ label, hint, icon, selected, index, onPress }: Props) {
  const { theme } = useTheme();
  const styles = onboardingStyles(theme);
  const reduced = useReducedMotion();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(selected ? 1.02 : 1, { damping: 14, stiffness: 200 }) }],
  }));

  const handlePress = () => {
    if (Platform.OS === "ios") Haptics.selectionAsync();
    onPress();
  };

  return (
    <AnimatedPressable
      onPress={handlePress}
      entering={reduced ? undefined : FadeInDown.delay(index * 60).springify().damping(16)}
      style={[styles.optionCard, selected && styles.optionCardSelected, animatedStyle]}
    >
      {icon ? (
        <View style={[styles.optionIcon, selected && styles.optionIconSelected]}>
          <Ionicons
            name={icon as any}
            size={20}
            color={selected ? theme.colors.basic.black : theme.colors.text.secondary}
          />
        </View>
      ) : null}
      <View style={styles.optionText}>
        <Text variant="body16_bold" style={{ color: theme.colors.text.primary }}>
          {label}
        </Text>
        {hint ? (
          <Text variant="body12_medium" style={{ marginTop: 2 }}>
            {hint}
          </Text>
        ) : null}
      </View>
      {selected ? (
        <View style={styles.checkDot}>
          <Ionicons name="checkmark" size={14} color={theme.colors.basic.black} />
        </View>
      ) : null}
    </AnimatedPressable>
  );
}
