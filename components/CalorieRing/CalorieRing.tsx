import React from "react";
import { View, StyleSheet } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useTheme } from "@/context/ThemeContext";

interface CalorieRingProps {
  /** Fraction filled, 0..1+. Values over 1 clamp the arc but flip the color. */
  progress: number;
  /** Outer diameter in px. */
  size?: number;
  /** Stroke width of the ring. */
  stroke?: number;
  /** Override the progress color (defaults to volt; red when over goal). */
  color?: string;
  /** Override the unfilled track color (defaults to surface.s3). */
  trackColor?: string;
  children?: React.ReactNode;
}

export const CalorieRing = ({
  progress,
  size = 168,
  stroke = 12,
  color,
  trackColor,
  children,
}: CalorieRingProps) => {
  const { theme } = useTheme();
  const over = progress > 1;
  const clamped = Math.max(0, Math.min(1, progress));

  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped);
  const arcColor = color ?? (over ? theme.colors.danger : theme.colors.accent.volt);

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        {/* track */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={trackColor ?? theme.colors.surface.s3}
          strokeWidth={stroke}
          fill="none"
        />
        {/* progress — starts at 12 o'clock, sweeps clockwise */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={arcColor}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.center]}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
});
