import { Platform, Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useTheme } from "@/context/ThemeContext";
import { Text } from "@/components/Text/Text";
import { onboardingStyles } from "../Onboarding.styles";

interface Props {
  label?: string;
  value: number;
  unit?: string;
  step?: number;
  min?: number;
  max?: number;
  format?: (v: number) => string;
  onChange: (v: number) => void;
}

// Labeled +/- numeric control used for age, weight, height, goal weight.
export function Stepper({
  label,
  value,
  unit,
  step = 1,
  min = 0,
  max = Number.MAX_SAFE_INTEGER,
  format,
  onChange,
}: Props) {
  const { theme } = useTheme();
  const styles = onboardingStyles(theme);

  const bump = (dir: 1 | -1) => {
    const next = Math.min(max, Math.max(min, value + dir * step));
    if (next !== value) {
      if (Platform.OS === "ios") Haptics.selectionAsync();
      onChange(next);
    }
  };

  return (
    <View>
      {label ? (
        <Text variant="body14_medium" style={styles.fieldLabel}>
          {label}
        </Text>
      ) : null}
      <View style={styles.stepperRow}>
        <Pressable style={styles.stepperBtn} onPress={() => bump(-1)} hitSlop={8}>
          <Ionicons name="remove" size={22} color={theme.colors.text.primary} />
        </Pressable>
        <View style={styles.stepperCenter}>
          {unit ? (
            <Text
              variant="body16_medium"
              style={[styles.stepperUnit, styles.stepperUnitGhost]}
              aria-hidden
            >
              {unit}
            </Text>
          ) : null}
          <Text variant="h3_extraBold" style={styles.stepperValue}>
            {format ? format(value) : value}
          </Text>
          {unit ? (
            <Text variant="body16_medium" style={styles.stepperUnit}>
              {unit}
            </Text>
          ) : null}
        </View>
        <Pressable style={styles.stepperBtn} onPress={() => bump(1)} hitSlop={8}>
          <Ionicons name="add" size={22} color={theme.colors.text.primary} />
        </Pressable>
      </View>
    </View>
  );
}
