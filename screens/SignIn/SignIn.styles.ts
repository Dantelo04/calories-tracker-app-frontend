import { StyleSheet } from "react-native";
import { Theme } from "@/styles/theme";

export const signInStyles = (theme: Theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
    justifyContent: "space-between",
  },
  imageWrapper: {
    width: "100%",
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  gradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "70%",
  },
  hero: {
    position: "absolute",
    bottom: -30,
    left: 0,
    right: 0,
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 24,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 20,
    borderCurve: "continuous",
  },
  wordmark: {
    letterSpacing: -0.5,
  },
  tagline: {
    textAlign: "center",
    maxWidth: 210,
    lineHeight: 22,
    color: theme.colors.text.secondary,
  },
  actions: {
    paddingHorizontal: 24,
    gap: 12,
  },
  legal: {
    textAlign: "center",
    color: theme.colors.text.tertiary,
    marginTop: 4,
  },
});
