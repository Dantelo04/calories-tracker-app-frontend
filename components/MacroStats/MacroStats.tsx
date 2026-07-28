import React from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/context/ThemeContext";
import { Text } from "../Text/Text";
import type { MacroSet } from "@/types/food";

interface MacroStatsProps {
  macros: MacroSet;
  /** "inline" = compact row (estimate); "cards" = boxed (packaged). */
  variant?: "inline" | "cards";
}

export const MacroStats = ({ macros, variant = "inline" }: MacroStatsProps) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const items = [
    { label: t("macros.proteinLower"), value: macros.protein, color: theme.colors.macro.protein },
    { label: t("macros.carbsLower"), value: macros.carbs, color: theme.colors.macro.carbs },
    { label: t("macros.fatLower"), value: macros.fat, color: theme.colors.macro.fat },
  ];

  if (variant === "cards") {
    return (
      <View style={{ flexDirection: "row", gap: 10 }}>
        {items.map((it) => (
          <View
            key={it.label}
            style={{
              flex: 1,
              backgroundColor: theme.colors.surface.s2,
              borderRadius: theme.radius.inner,
              borderCurve: "continuous",
              paddingVertical: 12,
              alignItems: "center",
              gap: 2,
            }}
          >
            <Text
              variant="body18_bold"
              style={{ color: it.color, fontVariant: ["tabular-nums"] }}
            >
              {it.value}g
            </Text>
            <Text variant="body12_medium" style={{ color: theme.colors.text.tertiary }}>
              {it.label}
            </Text>
          </View>
        ))}
      </View>
    );
  }

  return (
    <View style={{ flexDirection: "row", gap: 18 }}>
      {items.map((it) => (
        <View key={it.label} style={{ gap: 2 }}>
          <Text
            variant="body16_bold"
            style={{ color: it.color, fontVariant: ["tabular-nums"] }}
          >
            {it.value}g
          </Text>
          <Text variant="body12_medium" style={{ color: theme.colors.text.tertiary }}>
            {it.label}
          </Text>
        </View>
      ))}
    </View>
  );
};
