import { StyleSheet } from "react-native";
import { Theme } from "@/styles/theme";

export const profileStyles = (theme: Theme) => StyleSheet.create({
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
    paddingHorizontal: 22,
    paddingBottom: 16,
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  avatarFallback: {
    backgroundColor: theme.colors.accent.volt,
    alignItems: "center",
    justifyContent: "center",
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  proBadge: {
    backgroundColor: theme.colors.accent.volt,
    borderRadius: 6,
    borderCurve: "continuous",
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: 2,
    marginTop: 4,
  },
  sectionLabel: {
    marginTop: 12,
    marginBottom: 8,
    marginHorizontal: 2,
  },
  groupCard: {
    paddingVertical: 0,
    overflow: "hidden",
  },
  targetsCard: {
    paddingHorizontal: 16,
  },
  targetRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
  },
  targetDivider: {
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.primary,
  },
  upgradeCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    padding: 16,
    marginTop: 4,
  },
  upgradeIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderCurve: "continuous",
    backgroundColor: theme.colors.accent.volt,
    alignItems: "center",
    justifyContent: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  modalSheet: {
    width: "100%",
    backgroundColor: theme.colors.surface.s2,
    borderRadius: 20,
    borderCurve: "continuous",
    padding: 24,
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 20,
  },
  deleteConfirmBtn: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
    borderCurve: "continuous",
    backgroundColor: theme.colors.surface.s3,
  },
});
