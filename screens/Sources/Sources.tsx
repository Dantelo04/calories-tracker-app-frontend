import { Linking, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/context/ThemeContext";
import { Text } from "@/components/Text/Text";
import { Card } from "@/components/Card/Card";
import { sourcesStyles } from "./Sources.styles";

// Each computed health value maps to a published source. Citation text is i18n
// (sources.items.<key>.title / .cite); URLs are not translated.
const SOURCES: { key: string; url: string }[] = [
  { key: "bmr", url: "https://pubmed.ncbi.nlm.nih.gov/2305711/" },
  { key: "activity", url: "https://www.fao.org/3/y5686e/y5686e00.htm" },
  { key: "energyBalance", url: "https://pubmed.ncbi.nlm.nih.gov/13594881/" },
  { key: "protein", url: "https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0177-8" },
  { key: "macros", url: "https://www.ncbi.nlm.nih.gov/books/NBK56068/" },
];

export const Sources = () => {
  const { theme } = useTheme();
  const styles = sourcesStyles(theme);
  const { t } = useTranslation();

  const open = (url: string) => Linking.openURL(url).catch(() => {});

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="chevron-back" size={20} color={theme.colors.text.primary} />
        </Pressable>
        <Text variant="h3_extraBold" style={styles.topTitle}>
          {t("sources.title")}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* medical disclaimer — required for App Store guideline 1.4.1 */}
        <Card style={styles.disclaimerCard}>
          <View style={styles.disclaimerHead}>
            <Ionicons name="information-circle-outline" size={18} color={theme.colors.text.secondary} />
            <Text variant="body14_bold" style={{ color: theme.colors.text.primary }}>
              {t("sources.disclaimerTitle")}
            </Text>
          </View>
          <Text variant="body14_medium" style={styles.disclaimerBody}>
            {t("sources.disclaimer")}
          </Text>
        </Card>

        <Text variant="body14_medium" style={styles.intro}>
          {t("sources.intro")}
        </Text>

        {SOURCES.map((s) => (
          <Pressable key={s.key} onPress={() => open(s.url)}>
            <Card style={styles.sourceCard}>
              <View style={{ flex: 1, gap: 6 }}>
                <Text variant="body14_bold" style={{ color: theme.colors.text.primary }}>
                  {t(`sources.items.${s.key}.title` as any)}
                </Text>
                <Text variant="body12_medium" style={styles.cite}>
                  {t(`sources.items.${s.key}.cite` as any)}
                </Text>
                <View style={styles.linkRow}>
                  <Ionicons name="open-outline" size={13} color={theme.colors.accent.volt} />
                  <Text variant="body12_bold" style={{ color: theme.colors.accent.volt }}>
                    {t("sources.viewSource")}
                  </Text>
                </View>
              </View>
            </Card>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};
