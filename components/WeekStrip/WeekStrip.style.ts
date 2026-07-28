import { StyleSheet } from "react-native";
import { Theme } from "@/styles/theme";

export const weekStripStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      justifyContent: "space-between",
    },
    day: {
      alignItems: "center",
      gap: 10,
    },
    fill: {
      width: 24,
      height: 24,
      borderRadius: 999,
      // light-green tint = "streak kept", distinct from the brighter ring arc
      backgroundColor: "rgba(198,255,58,0.35)",
    },
  });
