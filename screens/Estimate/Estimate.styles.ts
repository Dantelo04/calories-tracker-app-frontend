import { StyleSheet } from "react-native";
import { Theme } from "@/styles/theme";

export const estimateStyles = (theme: Theme) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  photo: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 440,
  },
  photoScrim: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 460,
  },
  closeBtn: {
    position: "absolute",
    right: 22,
    zIndex: 10,
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  content: {
    paddingHorizontal: 22,
    gap: 18,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    bottom: -12,
  },
  aiChip: {
    backgroundColor: theme.colors.surface.s2,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  dish: {
    marginTop: 2,
  },
  totalCard: {
    padding: 20,
    gap: 16,
  },
  totalTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  perItemLabel: {
    color: theme.colors.text.secondary,
    marginTop: 4,
    marginHorizontal: 2,
  },
  itemCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  itemSub: {
    color: theme.colors.text.secondary,
    fontVariant: ["tabular-nums"],
    marginTop: 2,
  },
  itemKcal: {
    color: theme.colors.text.primary,
    fontVariant: ["tabular-nums"],
    minWidth: 34,
    textAlign: "right",
  },
  footerScrim: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    gap: 10,
    paddingHorizontal: 22,
    paddingTop: 6,
  },
});
