import { Platform, StyleSheet } from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import { useTheme } from "@/context/ThemeContext";
import { VariableBlurView } from "variable-blur";

interface Props {
  maxBlurRadius?: number;
  direction?: "blurredTopClearBottom" | "blurredBottomClearTop";
  /** Android fallback: blur intensity */
  intensity?: number;
  /** Android fallback: fraction of height that stays full-blur before fading */
  fadeStart?: number;
}

export const HeaderBlur = ({
  maxBlurRadius = 20,
  direction = "blurredTopClearBottom",
  intensity = 40,
  fadeStart = 0.78,
}: Props) => {
  const { colorScheme } = useTheme();

  if (Platform.OS === "ios") {
    return (
      <VariableBlurView
        maxBlurRadius={maxBlurRadius}
        direction={direction}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
    );
  }

  return (
    <MaskedView
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
      maskElement={
        <LinearGradient
          colors={["#000", "#000", "transparent"]}
          locations={[0, fadeStart, 1]}
          style={StyleSheet.absoluteFill}
        />
      }
    >
      <BlurView
        intensity={intensity}
        tint={colorScheme === "dark" ? "dark" : "light"}
        style={StyleSheet.absoluteFill}
      />
    </MaskedView>
  );
};
