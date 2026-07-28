import { StyleSheet } from "react-native";
import type { Theme } from "@/styles/theme";

export const weightHistoryStyles = (theme: Theme) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.colors.background.primary,
    },
    topBar: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      paddingHorizontal: 22,
      paddingTop: 8,
      paddingBottom: 18,
    },
    backBtn: {
      width: 34,
      height: 34,
      borderRadius: 17,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.surface.s2,
    },
    topTitle: {
      color: theme.colors.text.primary,
    },
    content: {
      paddingHorizontal: 22,
      paddingTop: 4,
      paddingBottom: 32,
      gap: 22,
    },
    // kg / lb pill (mirrors onboarding/edit-goals)
    unitToggle: {
      flexDirection: "row",
      alignSelf: "flex-end",
      backgroundColor: theme.colors.surface.s2,
      borderRadius: 999,
      padding: 3,
    },
    unitOption: {
      paddingHorizontal: 16,
      paddingVertical: 7,
      borderRadius: 999,
    },
    unitOptionActive: {
      backgroundColor: theme.colors.accent.volt,
    },
    section: {
      gap: 12,
    },
    sectionLabel: {
      color: theme.colors.text.secondary,
      letterSpacing: 1.2,
      marginHorizontal: 2,
    },
    sectionHeaderRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },
    // hero
    heroCard: {
      padding: 18,
      gap: 8,
    },
    heroValueRow: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: 6,
    },
    heroUnit: {
      color: theme.colors.text.tertiary,
    },
    trendChip: {
      flexDirection: "row",
      alignItems: "center",
      alignSelf: "flex-start",
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
    },
    // trend chart
    chartCard: {
      padding: 16,
      paddingTop: 18,
      gap: 10,
    },
    chartCaptionRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    targetTick: {
      width: 14,
      height: 0,
      borderTopWidth: 1,
      borderColor: theme.colors.text.tertiary,
      borderStyle: "dashed",
    },
    // goal weight
    goalCard: {
      padding: 16,
      gap: 14,
    },
    goalCaptionRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    updateBtn: {
      alignSelf: "stretch",
      alignItems: "center",
      paddingVertical: 11,
      borderRadius: 12,
      borderCurve: "continuous",
      backgroundColor: theme.colors.accent.dim,
    },
    // log a weigh-in
    logCard: {
      padding: 16,
      gap: 14,
    },
    // entries list
    entriesList: {
      gap: 9,
    },
    entryRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingVertical: 14,
      paddingHorizontal: 16,
    },
    entryDate: {
      flex: 1,
    },
    entryDelta: {
      fontVariant: ["tabular-nums"],
    },
    entryWeight: {
      color: theme.colors.text.primary,
      fontVariant: ["tabular-nums"],
      minWidth: 64,
      textAlign: "right",
    },
    deleteBtn: {
      width: 30,
      height: 30,
      borderRadius: 15,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.surface.s3,
    },
    emptyCard: {
      padding: 20,
      alignItems: "center",
    },
    error: {
      color: theme.colors.danger,
      textAlign: "center",
      marginHorizontal: 2,
    },
    footer: {
      paddingHorizontal: 22,
      paddingTop: 10,
      paddingBottom: 14,
    },
  });
