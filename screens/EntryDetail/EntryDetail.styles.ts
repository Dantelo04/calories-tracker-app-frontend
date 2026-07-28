import { StyleSheet } from "react-native";
import { Theme } from "@/styles/theme";

export const entryDetailStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      backgroundColor: theme.colors.surface.s1,
      paddingHorizontal: 22,
      paddingTop: 24,
      paddingBottom: 16,
    },
    photo: {
      width: "100%",
      height: 200,
      borderRadius: theme.radius.card,
      borderCurve: "continuous",
    },
    titleBlock: {
      marginTop: 16,
    },
    title: {
      color: theme.colors.text.primary,
    },
    sub: {
      marginTop: 4,
      color: theme.colors.text.tertiary,
      fontVariant: ["tabular-nums"],
    },
    totalCard: {
      padding: 20,
      gap: 18,
      marginTop: 16,
    },
    totalTop: {
      flexDirection: "row",
      alignItems: "flex-end",
      justifyContent: "flex-start",
      gap: 8,
    },
    caloriesLabel: {
      marginBottom: 6,
    },
    deleteBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      marginTop: 12,
      paddingVertical: 16,
      borderRadius: theme.radius.inner,
      borderCurve: "continuous",
      backgroundColor: theme.colors.surface.s2,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
    },
    deleteText: {
      color: theme.colors.danger,
    },
  });
