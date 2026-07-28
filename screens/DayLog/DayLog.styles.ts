import { StyleSheet } from "react-native";
import { Theme } from "@/styles/theme";

export const dayLogStyles = (theme: Theme) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.colors.background.primary,
    },
    content: {
      paddingHorizontal: 22,
      paddingBottom: 40,
      gap: 16,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      marginTop: 6,
    },
    backBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: theme.colors.surface.s2,
      alignItems: "center",
      justifyContent: "center",
    },
    summaryCard: {
      padding: 18,
      gap: 14,
    },
    macroRow: {
      flexDirection: "row",
      gap: 10,
    },
    macroChip: {
      flex: 1,
      backgroundColor: theme.colors.surface.s2,
      borderRadius: theme.radius.inner,
      paddingVertical: 10,
      paddingHorizontal: 12,
      gap: 2,
    },
    mealCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 13,
      padding: 12,
    },
    thumb: {
      width: 48,
      height: 48,
      borderRadius: 11,
      borderCurve: "continuous",
      flexShrink: 0,
    },
    mealKcal: {
      color: theme.colors.text.primary,
      fontVariant: ["tabular-nums"],
    },
    deleteBtn: {
      width: 32,
      height: 32,
      borderRadius: 8,
      backgroundColor: theme.colors.surface.s3,
      alignItems: "center",
      justifyContent: "center",
    },
    empty: {
      padding: 20,
      alignItems: "center",
    },
  });
