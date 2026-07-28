import { StyleSheet } from "react-native";
import type { Theme } from "@/styles/theme";

export const languageStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      backgroundColor: theme.colors.surface.s1,
      paddingHorizontal: 22,
      paddingTop: 36,
    },
    title: {
      marginBottom: 6,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      paddingVertical: 18,
    },
    divider: {
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border.primary,
    },
    pressed: {
      opacity: 0.6,
    },
    flag: {
      fontSize: 24,
    },
    label: {
      flex: 1,
    },
    check: {
      width: 26,
      height: 26,
      borderRadius: 13,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.accent.volt,
    },
  });
