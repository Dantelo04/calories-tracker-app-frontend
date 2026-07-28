import { Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { Text } from "@/components/Text/Text";
import { settingsRowStyles } from "./SettingsRow.styles";

interface SettingsRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  /** Optional muted text shown on the right (e.g. "Last synced …", a value). */
  value?: string;
  /** Hide the trailing chevron (e.g. for value-only or terminal rows). */
  chevron?: boolean;
  /** Tints icon + label with the danger color (logout / delete). */
  danger?: boolean;
  /** Drops the bottom hairline — pass on the last row in a card. */
  last?: boolean;
  onPress?: () => void;
}

// Single tappable settings line, grouped inside a Card. Hairline divider between
// rows; the parent owns the card surface so rows read as one block.
export const SettingsRow = ({
  icon,
  label,
  value,
  chevron = true,
  danger = false,
  last = false,
  onPress,
}: SettingsRowProps) => {
  const { theme } = useTheme();
  const styles = settingsRowStyles(theme);
  const tint = danger ? theme.colors.danger : theme.colors.text.primary;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        !last && styles.divider,
        pressed && onPress ? styles.pressed : null,
      ]}
    >
      <Ionicons name={icon} size={20} color={danger ? theme.colors.danger : theme.colors.text.secondary} />
      <Text variant="body14_medium" style={[styles.label, { color: tint }]}>
        {label}
      </Text>
      {value ? (
        <Text variant="body12_medium" style={styles.value}>
          {value}
        </Text>
      ) : null}
      {chevron ? (
        <Ionicons name="chevron-forward" size={18} color={theme.colors.text.tertiary} />
      ) : null}
    </Pressable>
  );
};
