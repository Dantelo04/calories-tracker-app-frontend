import React from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/context/ThemeContext";
import { Text } from "../Text/Text";

interface ConfidenceBadgeProps {
  /** 0-100 */
  confidence: number;
  /** show "N% sure" vs just "N%" */
  verbose?: boolean;
  label?: string;
}

export const ConfidenceBadge = ({ confidence, verbose, label }: ConfidenceBadgeProps) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const high = confidence >= 85;
  const tint = high ? theme.colors.accent.volt : theme.colors.macro.fat;
  const bg = high ? theme.colors.accent.dim : "rgba(255,178,62,0.15)";

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        alignSelf: "flex-start",
        backgroundColor: bg,
        paddingHorizontal: 9,
        paddingVertical: 4,
        borderRadius: theme.radius.pill,
      }}
    >
      <View
        style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: tint }}
      />
      <Text variant="body12_bold" style={{ color: tint }}>
        {label ?? (verbose ? t("confidence.sure", { value: confidence }) : `${confidence}%`)}
      </Text>
    </View>
  );
};
