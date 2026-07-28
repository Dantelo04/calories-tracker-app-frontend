import { StyleSheet } from "react-native";
import type { Theme } from "@/styles/theme";

export const onboardingStyles = (theme: Theme) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.colors.background.primary,
    },
    // top bar: back + progress
    topBar: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      paddingHorizontal: 22,
      paddingTop: 8,
      paddingBottom: 18,
    },
    backBtn: {
      width: 34,
      height: 34,
      borderRadius: 17,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.surface.s2,
    },
    progressTrack: {
      flex: 1,
      height: 6,
      borderRadius: 999,
      backgroundColor: theme.colors.surface.s2,
      overflow: "hidden",
    },
    progressFill: {
      height: "100%",
      borderRadius: 999,
      backgroundColor: theme.colors.accent.volt,
    },
    stepCount: {
      width: 38,
      textAlign: "right",
      color: theme.colors.text.tertiary,
    },
    // body
    body: {
      flex: 1,
      paddingHorizontal: 22,
      paddingTop: 18,
    },
    eyebrow: {
      color: theme.colors.accent.volt,
      letterSpacing: 1.4,
      marginBottom: 10,
    },
    title: {
      color: theme.colors.text.primary,
      marginBottom: 10,
    },
    subtitle: {
      color: theme.colors.text.secondary,
      marginBottom: 26,
      lineHeight: 22,
    },
    // option cards
    optionList: {
      gap: 12,
    },
    optionCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      paddingVertical: 16,
      paddingHorizontal: 16,
      borderRadius: theme.radius.inner,
      backgroundColor: theme.colors.surface.s1,
      borderWidth: 1.5,
      borderColor: theme.colors.border.primary,
    },
    optionCardSelected: {
      borderColor: theme.colors.accent.volt,
      backgroundColor: theme.colors.accent.dim,
    },
    optionIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.surface.s3,
    },
    optionIconSelected: {
      backgroundColor: theme.colors.accent.volt,
    },
    optionText: { flex: 1 },
    checkDot: {
      width: 22,
      height: 22,
      borderRadius: 11,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.accent.volt,
    },
    // sex / age
    segRow: {
      flexDirection: "row",
      gap: 12,
      marginBottom: 28,
    },
    sexCard: {
      flex: 1,
      alignItems: "center",
      gap: 8,
      paddingVertical: 22,
      borderRadius: theme.radius.inner,
      backgroundColor: theme.colors.surface.s1,
      borderWidth: 1.5,
      borderColor: theme.colors.border.primary,
    },
    sexCardSelected: {
      borderColor: theme.colors.accent.volt,
      backgroundColor: theme.colors.accent.dim,
    },
    // stepper field
    fieldLabel: {
      color: theme.colors.text.secondary,
      marginBottom: 10,
    },
    stepperRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: theme.colors.surface.s1,
      borderRadius: theme.radius.inner,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
      paddingHorizontal: 12,
      paddingVertical: 12,
      marginBottom: 22,
    },
    stepperBtn: {
      width: 44,
      height: 44,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.surface.s3,
    },
    // center zone holds the value and its unit inline. An invisible spacer the
    // same width as the unit sits on the left so the value lands dead-center
    // while the unit stays beside it.
    stepperCenter: {
      flex: 1,
      minHeight: 44,
      flexDirection: "row",
      alignItems: "baseline",
      justifyContent: "center",
      gap: 6,
      paddingTop: 2.5,
      left: -4,
    },
    stepperValue: {
      textAlign: "center",
      color: theme.colors.text.primary,
      fontVariant: ["tabular-nums"],
    },
    stepperUnit: {
      color: theme.colors.text.tertiary,
    },
    stepperUnitGhost: {
      opacity: 0,
    },
    // unit toggle pill
    unitToggle: {
      flexDirection: "row",
      alignSelf: "flex-start",
      backgroundColor: theme.colors.surface.s2,
      borderRadius: 999,
      padding: 3,
      marginBottom: 22,
    },
    unitOption: {
      paddingHorizontal: 16,
      paddingVertical: 7,
      borderRadius: 999,
    },
    unitOptionActive: {
      backgroundColor: theme.colors.accent.volt,
    },
    // reveal
    revealHero: {
      alignItems: "center",
      paddingVertical: 26,
      borderRadius: theme.radius.card,
      backgroundColor: theme.colors.surface.s1,
      borderWidth: 1,
      borderColor: theme.colors.border.secondary,
      marginBottom: 18,
    },
    revealKcal: {
      color: theme.colors.accent.volt,
      marginTop: 4,
    },
    macroGrid: {
      flexDirection: "row",
      gap: 12,
    },
    // macro editing (reveal step)
    adjustBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      alignSelf: "center",
      marginTop: 18,
      paddingVertical: 10,
      paddingHorizontal: 18,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
      backgroundColor: theme.colors.surface.s1,
    },
    adjustBtnText: {
      color: theme.colors.text.secondary,
    },
    editHint: {
      color: theme.colors.text.tertiary,
      textAlign: "center",
      marginBottom: 6,
    },
    resetLink: {
      alignSelf: "center",
      paddingVertical: 8,
      marginTop: 2,
    },
    macroChip: {
      flex: 1,
      alignItems: "center",
      paddingVertical: 18,
      borderRadius: theme.radius.inner,
      backgroundColor: theme.colors.surface.s1,
      borderWidth: 1,
      borderColor: theme.colors.border.primary,
    },
    macroDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      marginBottom: 8,
    },
    // footer CTA
    footer: {
      paddingHorizontal: 22,
      paddingTop: 10,
      paddingBottom: 14,
    },
    introIconWrap: {
      alignItems: "center",
      marginBottom: 30,
      marginTop: 10,
    },
    introBadge: {
      width: 96,
      height: 96,
      borderRadius: 28,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.accent.dim,
      borderWidth: 1.5,
      borderColor: theme.colors.accent.volt,
    },
  });
