import { useCallback, useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { MealImage } from "@/components/MealImage/MealImage";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/context/ThemeContext";
import { useI18n } from "@/context/I18nProvider";
import { LOCALE_TAG } from "@/lib/i18n/languages";
import { Text } from "@/components/Text/Text";
import { Card } from "@/components/Card/Card";
import { getEntries, deleteEntry } from "@/lib/api";
import { thumbFor } from "@/lib/thumbs";
import type { Entry } from "@/types/food";
import { dayLogStyles } from "./DayLog.styles";

export const DayLog = () => {
  const { theme } = useTheme();
  const styles = dayLogStyles(theme);
  const { t } = useTranslation();
  const { language } = useI18n();
  const { date } = useLocalSearchParams<{ date: string }>();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!date) return;
    try {
      const data = await getEntries(date);
      setEntries(data);
    } catch {
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    load();
  }, [load]);

  const label = date
    ? new Date(`${date}T00:00:00`).toLocaleDateString(LOCALE_TAG[language], {
        weekday: "long",
        month: "long",
        day: "numeric",
      })
    : "";

  const totalKcal = entries.reduce((s, e) => s + e.kcal, 0);
  const totalProtein = entries.reduce((s, e) => s + e.proteinG, 0);
  const totalCarbs = entries.reduce((s, e) => s + e.carbsG, 0);
  const totalFat = entries.reduce((s, e) => s + e.fatG, 0);

  const confirmDelete = (entry: Entry) => {
    Alert.alert(
      t("dayLog.deleteTitle"),
      t("dayLog.deleteDayBody", { name: entry.name }),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("common.delete"),
          style: "destructive",
          onPress: async () => {
            try {
              await deleteEntry(entry.id);
              setEntries((prev) => prev.filter((e) => e.id !== entry.id));
            } catch {
              Alert.alert(t("common.error"), t("dayLog.couldNotDelete"));
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={20} color={theme.colors.text.primary} />
          </Pressable>
          <Text variant="screenTitle">{label}</Text>
        </View>

        {!loading && entries.length > 0 && (
          <Animated.View entering={FadeInDown.delay(60).duration(300)}>
          <Card style={styles.summaryCard}>
            <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 6 }}>
              <Text variant="bigNum">{totalKcal.toLocaleString()}</Text>
              <Text
                variant="body14_medium"
                style={{ color: theme.colors.text.secondary, marginBottom: 6 }}
              >
                {t("dayLog.kcal")}
              </Text>
            </View>
            <View style={styles.macroRow}>
              {[
                { label: t("macros.protein"), value: totalProtein, color: theme.colors.macro.protein },
                { label: t("macros.carbs"), value: totalCarbs, color: theme.colors.macro.carbs },
                { label: t("macros.fat"), value: totalFat, color: theme.colors.macro.fat },
              ].map((m) => (
                <View key={m.label} style={styles.macroChip}>
                  <Text
                    variant="body12_bold"
                    style={{ color: m.color, fontVariant: ["tabular-nums"] }}
                  >
                    {m.value}g
                  </Text>
                  <Text
                    variant="body12_medium"
                    style={{ color: theme.colors.text.tertiary }}
                  >
                    {m.label}
                  </Text>
                </View>
              ))}
            </View>
          </Card>
          </Animated.View>
        )}

        <Text
          variant="body16_bold"
          style={{ color: theme.colors.text.primary, marginHorizontal: 2 }}
        >
          {t("home.meals", { count: entries.length })}
        </Text>

        {loading ? (
          <Card style={styles.empty}>
            <Text variant="body14_medium" style={{ color: theme.colors.text.secondary }}>
              {t("common.loading")}
            </Text>
          </Card>
        ) : entries.length === 0 ? (
          <Card style={styles.empty}>
            <Text variant="body14_medium" style={{ color: theme.colors.text.secondary }}>
              {t("dayLog.noMealsDay")}
            </Text>
          </Card>
        ) : (
          <View style={{ gap: 10 }}>
            {entries.map((entry, i) => {
              const time = new Date(entry.loggedAt).toLocaleTimeString(LOCALE_TAG[language], {
                hour: "numeric",
                minute: "2-digit",
              });
              return (
                <Animated.View key={entry.id} entering={FadeInDown.delay(80 + i * 50).duration(280)}>
                <Card style={styles.mealCard}>
                  {entry.photoUrl ? (
                    <MealImage
                      uri={entry.photoUrl}
                      cacheKey={entry.photoKey}
                      style={styles.thumb}
                    />
                  ) : (
                    <LinearGradient colors={thumbFor(entry.id)} style={styles.thumb} />
                  )}
                  <View style={{ flex: 1 }}>
                    <Text variant="body14_bold" style={{ color: theme.colors.text.primary }}>
                      {entry.name}
                    </Text>
                    <Text
                      variant="body12_medium"
                      style={{
                        color: theme.colors.text.tertiary,
                        marginTop: 2,
                        fontVariant: ["tabular-nums"],
                      }}
                    >
                      {time} · {t("common.proteinShort", { grams: entry.proteinG })}
                    </Text>
                  </View>
                  <Text variant="body16_bold" style={styles.mealKcal}>
                    {entry.kcal}
                  </Text>
                  <Pressable
                    style={styles.deleteBtn}
                    onPress={() => confirmDelete(entry)}
                    hitSlop={8}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={15}
                      color={theme.colors.danger}
                    />
                  </Pressable>
                </Card>
                </Animated.View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};
