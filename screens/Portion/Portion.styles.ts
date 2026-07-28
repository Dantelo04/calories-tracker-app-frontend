import { StyleSheet } from "react-native";
import { Theme } from "@/styles/theme";

export const portionStyles = (theme: Theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surface.s1,
    paddingHorizontal: 22,
    paddingTop: 20,
  },
  subtitle: {
    marginTop: 4,
  },
  presets: {
    flexDirection: "row",
    gap: 9,
    marginTop: 20,
  },
  preset: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 13,
    borderRadius: 12,
    borderCurve: "continuous",
    backgroundColor: theme.colors.surface.s2,
  },
  presetActive: {
    backgroundColor: theme.colors.accent.volt,
  },
  servingLabel: {
    textAlign: "center",
    marginTop: 8,
    fontVariant: ["tabular-nums"],
  },
  updated: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    marginTop: 18,
    borderWidth: 0,
  },
  updatedMacros: {
    flexDirection: "row",
    gap: 14,
  },
});
