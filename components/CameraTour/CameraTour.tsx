import { Modal, Pressable, View } from "react-native";
import Animated, { FadeIn, FadeInUp } from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/context/ThemeContext";
import { Text } from "@/components/Text/Text";
import { cameraTourStyles } from "./CameraTour.styles";

interface Props {
  visible: boolean;
  bottomOffset: number;
  onDone: () => void;
}

export const CameraTour = ({ visible, bottomOffset, onDone }: Props) => {
  const { theme } = useTheme();
  const styles = cameraTourStyles(theme);
  const { t } = useTranslation();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDone}>
      <Pressable style={styles.backdrop} onPress={onDone}>
        <Animated.View
          entering={FadeInUp.delay(120).duration(340)}
          style={[styles.bubble, { paddingBottom: bottomOffset }]}
        >
          <View style={styles.card}>
            <View style={styles.iconRow}>
              <Ionicons name="camera" size={26} color={theme.colors.accent.volt} />
              <Text variant="body16_bold" style={{ color: theme.colors.text.primary }}>
                {t("cameraTour.title")}
              </Text>
            </View>
            <Text
              variant="body14_medium"
              style={{ color: theme.colors.text.secondary, textAlign: "center" }}
            >
              {t("cameraTour.body")}
            </Text>
          </View>
          <View style={styles.arrow} />
        </Animated.View>

        <Animated.View entering={FadeIn.delay(500).duration(400)}>
          <Text variant="body12_medium" style={styles.hint}>
            {t("cameraTour.hint")}
          </Text>
        </Animated.View>
      </Pressable>
    </Modal>
  );
};
