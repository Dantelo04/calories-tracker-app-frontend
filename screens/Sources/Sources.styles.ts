import { StyleSheet } from "react-native";
import type { Theme } from "@/styles/theme";

export const sourcesStyles = (theme: Theme) =>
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
      paddingBottom: 40,
      gap: 12,
    },
    disclaimerCard: {
      padding: 16,
      gap: 8,
    },
    disclaimerHead: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    disclaimerBody: {
      color: theme.colors.text.secondary,
      lineHeight: 20,
    },
    intro: {
      color: theme.colors.text.secondary,
      marginTop: 4,
      marginHorizontal: 2,
    },
    sourceCard: {
      flexDirection: "row",
      alignItems: "center",
      padding: 16,
    },
    cite: {
      color: theme.colors.text.secondary,
      lineHeight: 18,
    },
    linkRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      marginTop: 2,
    },
  });
