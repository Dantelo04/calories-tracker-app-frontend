import React from "react";
import { View } from "react-native";
import { useTheme } from "@/context/ThemeContext";
import { Text } from "../Text/Text";
import { CalorieRing } from "../CalorieRing/CalorieRing";
import { weekStripStyles } from "./WeekStrip.style";
import type { WeekStripDay } from "@/types/food";

interface WeekStripProps {
  /** Mon..Sun, one cell per day. */
  days: WeekStripDay[];
}

export const WeekStrip = ({ days }: WeekStripProps) => {
  const { theme } = useTheme();
  const styles = weekStripStyles(theme);

  return (
    <View style={styles.row}>
      {days.map((day, i) => {
        const today = day.state === "today";

        return (
          <View key={i} style={styles.day}>
            <Text
              variant="body12_medium"
              style={{
                color: today
                  ? theme.colors.text.primary
                  : theme.colors.text.tertiary,
              }}
            >
              {day.label}
            </Text>
            {/* outer ring = that day's calorie progress; inner disc = streak kept */}
            <CalorieRing
              progress={day.progress}
              size={36}
              stroke={3}
              trackColor={today ? theme.colors.accent.dim : undefined}
            >
              {day.kept && <View style={styles.fill} />}
            </CalorieRing>
          </View>
        );
      })}
    </View>
  );
};
