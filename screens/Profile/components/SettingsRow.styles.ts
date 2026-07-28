import { StyleSheet } from "react-native";
import type { Theme } from "@/styles/theme";

export const settingsRowStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: 13,
      paddingHorizontal: 16,
      paddingVertical: 15,
    },
    divider: {
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border.primary,
    },
    pressed: {
      backgroundColor: theme.colors.surface.s2,
    },
    label: {
      flex: 1,
    },
    value: {
      marginRight: 4,
      color: theme.colors.text.tertiary,
    },
  });
