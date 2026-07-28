import {
  TouchableOpacity,
  TouchableOpacityProps,
  ActivityIndicator,
} from "react-native";
import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { buttonStyles } from "./Button.style";
import { Text } from "../Text/Text";
import Google from "@/assets/icons/google.svg";

type Variant = "primary" | "google" | "apple" | "ghost" | "icon" | "small";

interface ButtonProps extends TouchableOpacityProps {
  children: React.ReactNode;
  variant?: Variant;
  icon?: React.ReactNode;
  loading?: boolean;
}

const textColorFor = (variant: Variant, theme: ReturnType<typeof useTheme>["theme"]) => {
  switch (variant) {
    case "apple":
      return theme.colors.basic.black;
    case "google":
    case "ghost":
      return theme.colors.text.primary;
    default:
      return theme.colors.basic.black; // primary / icon / small on volt
  }
};

export const Button = ({
  children,
  variant = "primary",
  icon,
  loading = false,
  ...props
}: ButtonProps) => {
  const { theme } = useTheme();
  const styles = buttonStyles(theme);
  const color = textColorFor(variant, theme);
  const disabled = props.disabled || loading;

  return (
    <TouchableOpacity
      activeOpacity={props.activeOpacity || disabled ? 1 : 0.6}
      {...props}
      disabled={disabled}
      style={[
        styles.button,
        styles[variant],
        props.style,
        { opacity: disabled ? 0.5 : 1 },
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={color} />
      ) : (
        <>
          {variant === "google" && <Google width={20} height={20} />}
          {variant === "apple" && (
            <Ionicons name="logo-apple" size={20} color={color} style={{ marginTop: -2 }} />
          )}
        </>
      )}
      <Text variant="button" style={[styles.text, { color }]} numberOfLines={1}>
        {loading ? "Processing..." : children}
      </Text>
      {variant === "icon" && !loading && icon}
    </TouchableOpacity>
  );
};
