import { StyleSheet } from "react-native";
import { Theme } from "@/styles/theme";

export const weighInCardStyles = (theme: Theme) =>
  StyleSheet.create({
    card: {
      padding: 18,
      gap: 14,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    titleRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
    },
    trendLink: {
      flexDirection: "row",
      alignItems: "center",
      gap: 2,
    },
    sub: {
      color: theme.colors.text.secondary,
      marginTop: -6,
      lineHeight: 17,
    },
    actions: {
      gap: 8,
    },
    error: {
      color: theme.colors.danger,
      marginTop: -4,
    },
  });
