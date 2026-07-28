import React from "react";
import { View, ViewProps } from "react-native";
import { useTheme } from "@/context/ThemeContext";

interface CardProps extends ViewProps {
  /** Surface level: 1 = card surface (default), 2 = inset surface. */
  level?: 1 | 2;
  accent?: boolean;
}

export const Card = ({ level = 1, accent = false, style, ...props }: CardProps) => {
  const { theme } = useTheme();
  return (
    <View
      {...props}
      style={[
        {
          backgroundColor: accent
            ? theme.colors.accent.dim
            : level === 1
            ? theme.colors.surface.s1
            : theme.colors.surface.s2,
          borderRadius: theme.radius.card,
          borderCurve: "continuous",
          borderWidth: 1,
          borderColor: accent ? theme.colors.accent.volt : theme.colors.border.primary,
        },
        style,
      ]}
    />
  );
};
