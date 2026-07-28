import { StyleSheet } from "react-native";
import { Theme } from "@/styles/theme";

export const paywallStyles = (theme: Theme) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.colors.background.primary,
    },
    glow: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: 380,
    },
    content: {
      paddingHorizontal: 22,
    },
    headerBlur: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      zIndex: 10,
    },
    signOut: {
      alignSelf: "flex-end",
      paddingVertical: 4,
      paddingHorizontal: 4,
    },

    // Hero
    headline: {
      marginTop: 8,
      lineHeight: 38,
    },

    // Timeline
    timeline: {
      marginTop: 32,
    },
    stepRow: {
      flexDirection: "row",
      gap: 16,
    },
    stepLeft: {
      alignItems: "center",
      width: 44,
    },
    stepBadge: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
    },
    stepBadgeFilled: {
      backgroundColor: theme.colors.accent.volt,
    },
    stepBadgeHollow: {
      backgroundColor: theme.colors.surface.s3,
    },
    stepLine: {
      width: 3,
      flex: 1,
      borderRadius: 2,
      backgroundColor: theme.colors.accent.dim,
      marginVertical: 4,
    },
    stepBody: {
      flex: 1,
      gap: 4,
      paddingBottom: 24,
      paddingTop: 8,
    },
    stepBodyLast: {
      paddingBottom: 0,
      justifyContent: "center",
    },
    stepSub: {
      color: theme.colors.text.secondary,
      lineHeight: 20,
    },

    // Benefits — shown for the monthly (no-trial) plan in place of the timeline
    benefits: {
      marginTop: 28,
      gap: 18,
    },
    benefitRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
    },
    benefitCheck: {
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: theme.colors.accent.volt,
      alignItems: "center",
      justifyContent: "center",
    },
    benefitText: {
      flex: 1,
      color: theme.colors.text.primary,
      lineHeight: 22,
    },

    // Plans — two columns
    plans: {
      flexDirection: "row",
      gap: 12,
      marginTop: 24,
    },
    planCard: {
      flex: 1,
      gap: 10,
      paddingVertical: 18,
      paddingHorizontal: 16,
      borderRadius: theme.radius.card,
      borderCurve: "continuous",
      borderWidth: 1.5,
      borderColor: theme.colors.border.primary,
      backgroundColor: theme.colors.surface.s1,
    },
    planCardActive: {
      borderColor: theme.colors.accent.volt,
      backgroundColor: theme.colors.accent.dim,
    },
    planBadge: {
      position: "absolute",
      top: -10,
      alignSelf: "center",
      backgroundColor: theme.colors.accent.volt,
      paddingHorizontal: 10,
      paddingVertical: 3,
      borderRadius: theme.radius.pill,
    },
    planBadgeText: {
      color: theme.colors.basic.black,
      letterSpacing: 0.4,
      textAlign: "center",
    },
    planHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    check: {
      width: 22,
      height: 22,
      borderRadius: 11,
      borderWidth: 2,
      borderColor: theme.colors.surface.s3,
      alignItems: "center",
      justifyContent: "center",
    },
    checkActive: {
      borderColor: theme.colors.accent.volt,
      backgroundColor: theme.colors.accent.volt,
    },
    priceRow: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: 4,
    },
    planTerms: {
      color: theme.colors.text.tertiary,
      lineHeight: 16,
    },

    // No payment due
    noPayment: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      marginTop: 22,
    },

    // CTA
    ctaBlock: {
      marginTop: 18,
    },

    // Footer
    alreadyRow: {
      alignItems: "center",
      paddingVertical: 14,
      marginTop: 6,
    },
    disclaimer: {
      textAlign: "center",
      color: theme.colors.text.tertiary,
      lineHeight: 18,
    },
    legalRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      marginTop: 16,
    },
    legalLink: {
      color: theme.colors.text.secondary,
    },
    legalDot: {
      color: theme.colors.text.tertiary,
    },
  });
