import { StyleSheet } from "react-native";
import { Theme } from "@/styles/theme";

export const streakStyles = (theme: Theme) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  scroll: {
    flex: 1,
    backgroundColor: "transparent",
  },
  content: {
    paddingHorizontal: 22,
    paddingBottom: 40,
    paddingTop: 20,
    alignItems: "center",
  },
  glow: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 340,
  },
  topBlur: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    overflow: "hidden",
    zIndex: 10,
  },
  ring: {
    width: 124,
    height: 124,
    borderRadius: 62,
    backgroundColor: theme.colors.accent.dim,
    borderWidth: 0,
    borderColor: "rgba(198,255,58,0.3)",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 26,
    boxShadow: "0px 0px 50px rgba(198,255,58,0.2)",
  },
  count: {
    fontSize: 58,
    lineHeight: 62,
    color: theme.colors.accent.volt,
    marginTop: 20,
  },
  subtitle: {
    textAlign: "center",
    marginTop: 6,
  },
  week: {
    flexDirection: "row",
    gap: 9,
    marginTop: 26,
  },
  dayCol: {
    alignItems: "center",
    gap: 5,
  },
  daySquare: {
    width: 30,
    height: 30,
    borderRadius: 9,
    borderCurve: "continuous",
    backgroundColor: theme.colors.surface.s2,
  },
  statRow: {
    flexDirection: "row",
    gap: 11,
    marginTop: 26,
    width: "100%",
  },
  statTile: {
    flex: 1,
    backgroundColor: theme.colors.surface.s1,
    borderWidth: 1,
    borderColor: theme.colors.border.primary,
    borderRadius: theme.radius.card,
    borderCurve: "continuous",
    paddingVertical: 16,
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    color: theme.colors.accent.volt,
  },
  statLabel: {
    color: theme.colors.text.secondary,
  },
  milestone: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    padding: 16,
    marginTop: 26,
    width: "100%",
  },
  milestoneIcon: {
    width: 40,
    height: 40,
    borderRadius: 11,
    borderCurve: "continuous",
    backgroundColor: theme.colors.surface.s2,
    alignItems: "center",
    justifyContent: "center",
  },
});
