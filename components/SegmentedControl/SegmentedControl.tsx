import React from "react";
import { Pressable, View } from "react-native";
import * as Haptics from "expo-haptics";
import { useTheme } from "@/context/ThemeContext";
import { Text } from "../Text/Text";

interface SegmentedControlProps {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  /** translucent variant for use over the camera */
  overlay?: boolean;
  /** Map a stable option value to its display label (e.g. for i18n). */
  getLabel?: (option: string) => string;
}

export const SegmentedControl = ({
  options,
  value,
  onChange,
  overlay,
  getLabel,
}: SegmentedControlProps) => {
  const { theme } = useTheme();

  return (
    <View
      style={{
        flexDirection: "row",
        backgroundColor: overlay ? "rgba(0,0,0,0.5)" : theme.colors.surface.s2,
        borderRadius: 12,
        borderCurve: "continuous",
        padding: 4,
        gap: 4,
      }}
    >
      {options.map((opt) => {
        const active = opt === value;
        return (
          <Pressable
            key={opt}
            onPress={() => {
              if (process.env.EXPO_OS === "ios") {
                Haptics.selectionAsync();
              }
              onChange(opt);
            }}
            style={{
              flex: 1,
              alignItems: "center",
              paddingVertical: 8,
              borderRadius: 9,
              borderCurve: "continuous",
              backgroundColor: active
                ? overlay
                  ? theme.colors.surface.s3
                  : theme.colors.surface.s3
                : "transparent",
            }}
          >
            <Text
              variant="body14_bold"
              style={{
                color: active ? theme.colors.text.primary : theme.colors.text.secondary,
              }}
            >
              {getLabel ? getLabel(opt) : opt}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};
