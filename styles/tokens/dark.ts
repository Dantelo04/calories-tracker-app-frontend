// "Macro" dark design system — see design/index.html :root tokens.
// The app is dark-only; light.ts mirrors this so the theme is identical either way.
export const darkTheme = {
  colors: {
    primary: {
      100: "#C6FF3A", // volt accent
      80: "#B2E833",
    },
    background: {
      primary: "#0E0F12",
      secondary: "#17191F",
    },
    surface: {
      s1: "#17191F",
      s2: "#1F222A",
      s3: "#262A33",
    },
    accent: {
      volt: "#C6FF3A",
      press: "#B2E833",
      dim: "rgba(198,255,58,0.14)",
    },
    macro: {
      protein: "#C6FF3A",
      carbs: "#5AC8FA",
      fat: "#FFB23E",
    },
    text: {
      primary: "#F4F5F7", // hi
      secondary: "#8A8F98", // mid
      tertiary: "#5B616B", // lo
      currency: "#C6FF3A",
      currencyLight: "#B2E833",
    },
    border: {
      primary: "rgba(255,255,255,0.06)",
      secondary: "rgba(255,255,255,0.10)",
    },
    semantic: {
      success: "#C6FF3A",
      successLight: "rgba(198,255,58,0.14)",
      successDark: "#B2E833",
      successGradient: "linear-gradient(to bottom, #C6FF3A, #B2E833)",
      warning: "#FFB23E",
      warningLight: "rgba(255,178,62,0.15)",
      warningLightest: "rgba(255,178,62,0.10)",
      warningDark: "#FFB23E",
      warningDarker: "#FF5A5A",
      error: "#FF5A5A",
    },
    danger: "#FF5A5A",
    basic: {
      white: "#ffffff",
      black: "#0E0F12",
    },
  },
};
