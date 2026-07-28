import { StyleSheet } from "react-native";
import { Theme } from "@/styles/theme";

export const cameraTourStyles = (theme: Theme) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.78)",
      alignItems: "center",
      justifyContent: "flex-end",
    },
    bubble: {
      alignItems: "center",
      gap: 8,
      paddingBottom: 16,
    },
    card: {
      backgroundColor: theme.colors.surface.s2,
      borderWidth: 1.5,
      borderColor: theme.colors.accent.volt,
      borderRadius: 18,
      paddingHorizontal: 28,
      paddingVertical: 18,
      alignItems: "center",
      gap: 6,
      maxWidth: 260,
    },
    iconRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    arrow: {
      width: 0,
      height: 0,
      borderLeftWidth: 10,
      borderRightWidth: 10,
      borderTopWidth: 12,
      borderLeftColor: "transparent",
      borderRightColor: "transparent",
      borderTopColor: theme.colors.accent.volt,
    },
    hint: {
      color: theme.colors.text.tertiary,
      marginTop: 4,
    },
  });
