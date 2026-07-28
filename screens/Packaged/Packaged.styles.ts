import { StyleSheet } from "react-native";
import { Theme } from "@/styles/theme";

export const packagedStyles = (theme: Theme) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  content: {
    paddingHorizontal: 22,
    gap: 12,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  productCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 18,
  },
  productThumb: {
    width: 64,
    height: 64,
    borderRadius: 12,
    borderCurve: "continuous",
  },
  stepperCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 18,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.surface.s2,
  },
  stepBtnAdd: {
    backgroundColor: theme.colors.accent.volt,
  },
  stepCount: {
    minWidth: 18,
    textAlign: "center",
    color: theme.colors.text.primary,
    fontVariant: ["tabular-nums"],
  },
  macroCard: {
    padding: 20,
    gap: 16,
  },
  macroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});
