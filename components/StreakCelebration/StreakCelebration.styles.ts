import { StyleSheet } from "react-native";
import { Theme } from "@/styles/theme";

export const streakCelebrationStyles = (theme: Theme) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 32,
      backgroundColor: "rgba(14,15,18,0.94)",
    },
    glow: {
      position: "absolute",
      width: 320,
      height: 320,
      borderRadius: 160,
      backgroundColor: theme.colors.accent.dim,
      boxShadow: "0px 0px 90px rgba(198,255,58,0.35)",
    },
    ring: {
      width: 132,
      height: 132,
      borderRadius: 66,
      backgroundColor: theme.colors.accent.dim,
      borderWidth: 0,
      alignItems: "center",
      justifyContent: "center",
    },
    count: {
      fontSize: 72,
      lineHeight: 78,
      color: theme.colors.accent.volt,
      marginTop: 24,
    },
    dayLabel: {
      color: theme.colors.text.primary,
    },
    subtitle: {
      textAlign: "center",
      marginTop: 8,
      color: theme.colors.text.secondary,
    },
    hint: {
      position: "absolute",
      bottom: 48,
      color: theme.colors.text.tertiary,
    },
  });
