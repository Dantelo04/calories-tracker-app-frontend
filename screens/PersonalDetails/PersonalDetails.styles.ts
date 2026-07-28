import { StyleSheet } from "react-native";
import type { Theme } from "@/styles/theme";

export const personalDetailsStyles = (theme: Theme) =>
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
      gap: 6,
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
    readonlyRow: {
      paddingHorizontal: 16,
      paddingVertical: 16,
    },
    stepperCard: {
      paddingHorizontal: 16,
      paddingVertical: 14,
    },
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
    footer: {
      paddingHorizontal: 22,
      paddingTop: 8,
      paddingBottom: 8,
    },
  });
