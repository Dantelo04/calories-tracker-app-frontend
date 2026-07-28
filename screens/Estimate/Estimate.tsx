import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/context/ThemeContext";
import { useLogDraft } from "@/context/LogDraftContext";
import { useNutrition } from "@/context/NutritionProvider";
import { entryInputFromDraft } from "@/lib/draft";
import { uploadMealPhoto } from "@/lib/api";
import { usePostHog } from "posthog-react-native";
import { Text } from "@/components/Text/Text";
import { Card } from "@/components/Card/Card";
import { Button } from "@/components/Button/Button";
import { MacroStats } from "@/components/MacroStats/MacroStats";
import { ConfidenceBadge } from "@/components/ConfidenceBadge/ConfidenceBadge";
import { StreakCelebration } from "@/components/StreakCelebration/StreakCelebration";
import { estimateStyles } from "./Estimate.styles";

export const Estimate = () => {
  const { theme } = useTheme();
  const styles = estimateStyles(theme);
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { draft, portionMult, photoUri, reset } = useLogDraft();
  const { logEntry, streak } = useNutrition();
  const posthog = usePostHog();
  const [saving, setSaving] = useState(false);
  // When the first log of the day extends the streak, hold this screen and play
  // the celebration before going home.
  const [celebrate, setCelebrate] = useState<{ from: number; to: number } | null>(
    null
  );
  const finished = useRef(false);
  const finish = () => {
    if (finished.current) return; // tap + auto-dismiss can both fire
    finished.current = true;
    reset();
    router.replace("/(tabs)/home");
  };

  // No draft (e.g. reloaded straight onto this route) — bounce home.
  useEffect(() => {
    if (!draft) router.replace("/(tabs)/home");
  }, [draft]);
  if (!draft) return null;
  const r = draft;

  const logIt = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const prevCount = streak?.count ?? 0;
      // Upload the photo now (best-effort — a failed upload still logs the meal).
      const photoKey = photoUri ? await uploadMealPhoto(photoUri) : undefined;
      const input = entryInputFromDraft(draft, portionMult, photoKey);
      const newStreak = await logEntry(input);
      posthog.capture("meal_logged", {
        dish: draft?.dish,
        kcal: draft?.kcal,
        portion_multiplier: portionMult,
        has_photo: !!photoUri,
        streak_count: newStreak?.count ?? prevCount,
      });
      // First log of the day bumps the streak — celebrate before leaving.
      if (newStreak && newStreak.count > prevCount) {
        setCelebrate({ from: prevCount, to: newStreak.count });
        return;
      }
      finish();
    } catch {
      setSaving(false);
    }
  };

  return (
    <View style={styles.screen}>
      {/* Hero photo bleeds down the screen, then a long scrim fades it into the bg.
          Show the captured photo; fall back to the gradient if none was kept. */}
      {photoUri ? (
        <Image source={{ uri: photoUri }} style={styles.photo} contentFit="cover" />
      ) : (
        <LinearGradient colors={r.thumb} style={styles.photo} />
      )}
      <LinearGradient
        colors={[
          "transparent",
          "transparent",
          "rgba(14,15,18,0.55)",
          theme.colors.background.primary,
        ]}
        locations={[0, 0.32, 0.62, 0.92]}
        style={styles.photoScrim}
      />

      <Pressable style={[styles.closeBtn, { top: insets.top + 8 }]} onPress={() => router.back()}>
        <Ionicons name="close" size={22} color="#fff" />
      </Pressable>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 210, paddingBottom: insets.bottom + 132 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.titleRow}>
          <ConfidenceBadge confidence={r.confidence} verbose />
          {/* <View style={styles.aiChip}>
            <Text variant="body12_bold" style={{ color: theme.colors.text.secondary }}>
              {t("estimate.aiEstimate")}
            </Text>
          </View> */}
        </View>
        <Text variant="h3_bold" style={styles.dish}>
          {r.dish}
        </Text>

        {/* total */}
        <Card style={styles.totalCard}>
          <View style={styles.totalTop}>
            <Text variant="bigNum">{r.kcal}</Text>
            <Text variant="eyebrow">{t("estimate.total")}</Text>
          </View>
          <MacroStats macros={r.macros} />
        </Card>

        <Text variant="body14_bold" style={styles.perItemLabel}>
          {t("estimate.perItem")}
        </Text>

        <View style={{ gap: 8 }}>
          {r.items.map((item) => (
            <Pressable key={item.id} onPress={() => router.push("/portion")}>
              <Card style={styles.itemCard}>
                <View style={{ flex: 1 }}>
                  <Text variant="body14_bold" style={{ color: theme.colors.text.primary }}>
                    {item.name}
                  </Text>
                  <Text variant="body12_medium" style={styles.itemSub}>
                    {item.grams}g · {t("common.proteinShort", { grams: item.protein })}
                  </Text>
                </View>
                {/* <ConfidenceBadge confidence={item.confidence} /> */}
                <Text variant="body14_bold" style={styles.itemKcal}>
                  {item.kcal}
                </Text>
              </Card>
            </Pressable>
          ))}
        </View>

      </ScrollView>

      {/* Pinned footer — fades into bg so scrolled content slides cleanly under it. */}
      <LinearGradient
        colors={["transparent", theme.colors.background.primary]}
        style={[styles.footerScrim, { height: insets.bottom + 112 }]}
        pointerEvents="none"
      />
      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <View style={{ flex: 1 }}>
          <Button variant="ghost" onPress={() => router.push("/portion")}>
            {t("estimate.adjustPortion")}
          </Button>
        </View>
        <View style={{ flex: 1.2 }}>
          <Button onPress={logIt} disabled={saving}>
            {saving ? t("common.logging") : t("estimate.logIt")}
          </Button>
        </View>
      </View>

      <StreakCelebration
        visible={!!celebrate}
        from={celebrate?.from ?? 0}
        to={celebrate?.to ?? 0}
        onDone={finish}
      />
    </View>
  );
};
