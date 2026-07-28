import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { router } from "expo-router";
import { useTheme } from "@/context/ThemeContext";
import { useI18n } from "@/context/I18nProvider";
import { Text } from "@/components/Text/Text";
import { LANGUAGES, type LanguageCode } from "@/lib/i18n/languages";
import { languageStyles } from "./Language.styles";

export const Language = () => {
  const { theme } = useTheme();
  const styles = languageStyles(theme);
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { language, setLanguage } = useI18n();

  const select = async (code: LanguageCode) => {
    if (code !== language) await setLanguage(code);
    router.back();
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + 16 }]}>
      {/* Grabber-only dismiss, like Portion/Entry sheets — no close button. */}
      {/* <Text variant="h3_bold" style={styles.title}>
        {t("languagePicker.title")}
      </Text> */}

      {LANGUAGES.map((lang, i) => {
        const selected = lang.code === language;
        return (
          <Pressable
            key={lang.code}
            onPress={() => select(lang.code)}
            style={({ pressed }) => [
              styles.row,
              i < LANGUAGES.length - 1 && styles.divider,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.flag}>{lang.flag}</Text>
            <Text
              variant="body16_medium"
              style={[styles.label, { color: theme.colors.text.primary }]}
            >
              {lang.label}
            </Text>
            {selected ? (
              <View style={styles.check}>
                <Ionicons name="checkmark" size={16} color={theme.colors.basic.black} />
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
};
