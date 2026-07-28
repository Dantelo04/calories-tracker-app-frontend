import { Pressable, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useTheme } from "@/context/ThemeContext";

// Standard iOS tab bar content height (excludes safe area inset).
const IOS_TAB_BAR_HEIGHT = 49;

export function CameraFAB() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Pressable
      onPress={() => {
        if (process.env.EXPO_OS === "ios") {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
        router.push("/camera");
      }}
      style={[
        styles.fab,
        {
          backgroundColor: theme.colors.accent.volt,
          bottom: insets.bottom + IOS_TAB_BAR_HEIGHT + 16,
        },
      ]}
    >
      <Ionicons name="camera" size={26} color={theme.colors.basic.black} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    right: 16,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
});
