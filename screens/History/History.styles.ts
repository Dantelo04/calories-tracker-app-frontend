import { StyleSheet } from "react-native";
import { Theme } from "@/styles/theme";

export const historyStyles = (theme: Theme) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  content: {
    paddingHorizontal: 22,
    paddingBottom: 40,
    gap: 16,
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
  hero: {
    padding: 18,
    gap: 18,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  grid: {
    flexDirection: "row",
    gap: 12,
  },
  miniCard: {
    flex: 1,
    padding: 14,
    gap: 2,
  },
  miniTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  deltaChip: {
    backgroundColor: theme.colors.accent.dim,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: -6,
  },
  legendTick: {
    width: 14,
    height: 0,
    borderTopWidth: 1,
    borderStyle: "dashed",
    borderColor: theme.colors.text.tertiary,
  },
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    height: 70,
    marginTop: 8,
  },
  chartSm: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 6,
    height: 58,
  },
  barCol: {
    flex: 1,
    alignItems: "center",
    gap: 6,
  },
  barTrack: {
    width: "100%",
    height: 78,
    justifyContent: "flex-end",
  },
  barTrackSm: {
    width: "100%",
    height: 44,
    justifyContent: "flex-end",
  },
  barLabel: {
    color: theme.colors.text.tertiary,
  },
  sectionLabel: {
    color: theme.colors.text.primary,
    marginHorizontal: 2,
    marginTop: 2,
  },
  dayCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
  },
  thumb: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderCurve: "continuous",
    flexShrink: 0,
  },
  daySub: {
    fontVariant: ["tabular-nums"],
    marginTop: 2,
    color: theme.colors.text.tertiary,
  },
});
