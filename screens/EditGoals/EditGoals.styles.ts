import { StyleSheet } from "react-native";
import type { Theme } from "@/styles/theme";

export const editGoalsStyles = (theme: Theme) =>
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
      paddingTop: 12,
      paddingBottom: 32,
      gap: 10,
    },
    section: {
      marginTop: 14,
      gap: 12,
    },
    sectionLabel: {
      color: theme.colors.text.secondary,
      letterSpacing: 1.2,
      marginHorizontal: 2,
    },
    optionList: {
      gap: 12,
    },
    // unit toggle pill (mirrors onboarding)
    unitToggle: {
      flexDirection: "row",
      alignSelf: "flex-start",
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
    clearLink: {
      alignSelf: "center",
      paddingVertical: 6,
    },
    // custom-macros toggle row
    macroToggleCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 16,
    },
    macroToggleText: {
      flex: 1,
    },
    toggle: {
      width: 48,
      height: 28,
      borderRadius: 999,
      padding: 3,
      justifyContent: "center",
    },
    toggleOff: {
      backgroundColor: theme.colors.surface.s3,
    },
    toggleOn: {
      backgroundColor: theme.colors.accent.volt,
    },
    toggleKnob: {
      width: 22,
      height: 22,
      borderRadius: 11,
      backgroundColor: theme.colors.basic.white,
    },
    macroEditCard: {
      padding: 16,
      gap: 4,
    },
    derivedRow: {
      flexDirection: "row",
      alignItems: "baseline",
      justifyContent: "space-between",
      marginTop: 4,
    },
    resetLink: {
      alignSelf: "center",
      paddingVertical: 6,
    },
    error: {
      color: theme.colors.danger,
      textAlign: "center",
      marginTop: 8,
    },
    disclaimer: {
      marginTop: 20,
      paddingHorizontal: 8,
      paddingVertical: 6,
    },
    footer: {
      paddingHorizontal: 22,
      paddingTop: 10,
      paddingBottom: 14,
    },
  });
