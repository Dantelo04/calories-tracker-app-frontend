import { useEffect, useRef, useState } from "react";
import { Alert, Pressable, ScrollView, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MealImage } from "@/components/MealImage/MealImage";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/context/ThemeContext";
import { useI18n } from "@/context/I18nProvider";
import { LOCALE_TAG } from "@/lib/i18n/languages";
import { useNutrition } from "@/context/NutritionProvider";
import { Text } from "@/components/Text/Text";
import { Card } from "@/components/Card/Card";
import { MacroStats } from "@/components/MacroStats/MacroStats";
import { thumbFor } from "@/lib/thumbs";
import { entryDetailStyles } from "./EntryDetail.styles";

export const EntryDetail = () => {
  const { theme } = useTheme();
  const styles = entryDetailStyles(theme);
  const { t } = useTranslation();
  const { language } = useI18n();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { todayEntries, recentEntries, removeEntry } = useNutrition();
  const [deleting, setDeleting] = useState(false);

  // Recent uploads include past days, which never appear in `todayEntries`.
  // Look there too so tapping an older meal opens instead of bouncing back.
  const entry =
    todayEntries.find((e) => e.id === id) ??
    recentEntries.find((e) => e.id === id);

  // Entry vanished (deleted, or sheet reopened without it) — close out.
  const dismissed = useRef(false);
  useEffect(() => {
    if (!entry && !dismissed.current) {
      dismissed.current = true;
      router.back();
    }
  }, [entry]);
  if (!entry) return null;

  const time = new Date(entry.loggedAt).toLocaleTimeString(LOCALE_TAG[language], {
    hour: "numeric",
    minute: "2-digit",
  });

  const confirmDelete = () => {
    Alert.alert(
      t("entryDetail.deleteTitle"),
      t("entryDetail.deleteTodayBody", { name: entry.name }),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("common.delete"),
          style: "destructive",
          onPress: async () => {
            if (deleting) return;
            setDeleting(true);
            dismissed.current = true; // we're leaving on purpose
            router.back();
            try {
              await removeEntry(entry.id);
            } catch {
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {entry.photoUrl ? (
        <MealImage
          uri={entry.photoUrl}
          cacheKey={entry.photoKey}
          style={styles.photo}
        />
      ) : (
        <LinearGradient colors={thumbFor(entry.id)} style={styles.photo} />
      )}

      <View style={styles.titleBlock}>
        <Text variant="h3_bold" style={styles.title}>
          {entry.name}
        </Text>
        <Text variant="body14_medium" style={styles.sub}>
          {time}
        </Text>
      </View>

      <Card style={styles.totalCard}>
        <View style={styles.totalTop}>
          <Text variant="bigNum">{entry.kcal}</Text>
          <Text variant="eyebrow" style={styles.caloriesLabel}>{t("entryDetail.calories")}</Text>
        </View>
        <MacroStats
          macros={{
            protein: entry.proteinG,
            carbs: entry.carbsG,
            fat: entry.fatG,
          }}
          variant="cards"
        />
      </Card>

      <Pressable
        style={styles.deleteBtn}
        onPress={confirmDelete}
        disabled={deleting}
      >
        <Ionicons name="trash-outline" size={18} color={theme.colors.danger} />
        <Text variant="button" style={styles.deleteText}>
          {t("entryDetail.deleteMeal")}
        </Text>
      </Pressable>
    </View>
  );
};
