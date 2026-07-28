import React from "react";
import { View } from "react-native";
import { useTheme } from "@/context/ThemeContext";
import { Text } from "../Text/Text";

interface MacroBarProps {
  label: string;
  current: number;
  goal: number;
  color: string;
  /** g | kcal etc. */
  unit?: string;
  /** "24g left" / "+8g over" — the actionable number. Falls back to current/goal. */
  remainingLabel?: (left: number, over: boolean) => string;
}

export const MacroBar = ({
  label,
  current,
  goal,
  color,
  unit = "g",
  remainingLabel,
}: MacroBarProps) => {
  const { theme } = useTheme();
  const pct = goal > 0 ? Math.min(1, current / goal) : 0;

  const left = goal - current;
  const over = left < 0;

  return (
    <View style={{ gap: 7 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Text variant="body12_bold" style={{ color }}>
          {label}
        </Text>
        <View style={{ flexDirection: "row", alignItems: "baseline", gap: 6 }}>
          {remainingLabel ? (
            <Text
              variant="body12_bold"
              style={{
                fontVariant: ["tabular-nums"],
                color: over ? theme.colors.danger : theme.colors.text.primary,
              }}
            >
              {remainingLabel(Math.abs(Math.round(left)), over)}
            </Text>
          ) : null}
          <Text
            variant="body12_medium"
            style={{
              fontVariant: ["tabular-nums"],
              color: theme.colors.text.tertiary,
            }}
          >
            {current} / {goal}
            {unit}
          </Text>
        </View>
      </View>
      <View
        style={{
          height: 12,
          borderRadius: theme.radius.pill,
          backgroundColor: theme.colors.surface.s3,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            height: "100%",
            width: `${pct * 100}%`,
            borderRadius: theme.radius.pill,
            backgroundColor: over ? theme.colors.danger : color,
          }}
        />
      </View>
    </View>
  );
};
