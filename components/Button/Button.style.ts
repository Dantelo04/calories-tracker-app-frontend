import { StyleSheet } from "react-native";
import { Theme } from "@/styles/theme";

export const buttonStyles = (theme: Theme) => StyleSheet.create({
  button: {
    height: 52,
    paddingHorizontal: 24,
    borderRadius: theme.radius.inner,
    borderCurve: "continuous",
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  primary: {
    backgroundColor: theme.colors.accent.volt,
    boxShadow: `0px 6px 22px rgba(198,255,58,0.28)`,
  },
  ghost: {
    backgroundColor: theme.colors.surface.s2,
    borderWidth: 1,
    borderColor: theme.colors.border.secondary,
  },
  google: {
    backgroundColor: theme.colors.surface.s2,
    borderWidth: 1,
    borderColor: theme.colors.border.secondary,
  },
  apple: {
    backgroundColor: theme.colors.basic.white,
  },
  small: {
    height: 44,
    backgroundColor: theme.colors.accent.volt,
  },
  icon: {
    backgroundColor: theme.colors.accent.volt,
    justifyContent: "space-between",
  },
  text: {
    fontSize: 16,
    textAlign: "center",
  },
});
