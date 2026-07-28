import { StyleSheet } from "react-native";
import { Theme } from "@/styles/theme";

export const homeStyles = (theme: Theme) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  content: {
    paddingHorizontal: 22,
    paddingBottom: 40,
  },
  headerWrap: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    overflow: "hidden",
    zIndex: 10,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 22,
    paddingBottom: 16,
  },
  streakChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: theme.colors.accent.dim,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.accent.volt,
  },
  streakChipRisk: {
    backgroundColor: theme.colors.semantic.warningLight,
    borderColor: theme.colors.semantic.warning,
  },
  hero: {
    // padding: 22,
    gap: 24,
    alignItems: "center",
  },
  ringWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  heroNumber: {
    marginTop: 2,
    marginBottom: 2,
  },
  tab: {
    fontVariant: ["tabular-nums"],
    color: theme.colors.text.tertiary,
  },
  bars: {
    gap: 13,
    width: "100%",
  },
  weekCard: {
    padding: 18,
  },
  // Adherence line under the 7-day rings: "5/7 days · avg 1,940 kcal".
  weekCaption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 14,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.primary,
  },
  milestone: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
    paddingHorizontal: 2,
  },
  mealCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    padding: 12,
  },
  // First-run empty state — the primary activation surface.
  emptyCard: {
    alignItems: "center",
    gap: 8,
    paddingVertical: 26,
    paddingHorizontal: 22,
  },
  emptyIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.accent.volt,
    marginBottom: 4,
  },
  emptyTitle: {
    color: theme.colors.text.primary,
    textAlign: "center",
  },
  emptySub: {
    color: theme.colors.text.secondary,
    textAlign: "center",
    lineHeight: 17,
  },
  emptyCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.accent.volt,
  },
  emptyCtaLabel: {
    color: theme.colors.basic.black,
  },
  thumb: {
    width: 48,
    height: 48,
    borderRadius: 11,
    borderCurve: "continuous",
  },
  mealKcal: {
    color: theme.colors.text.primary,
    fontVariant: ["tabular-nums"],
  },
});
