import { useRef, useState } from "react";
import { Pressable, View } from "react-native";
import Slider from "@react-native-community/slider";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/context/ThemeContext";
import { useLogDraft } from "@/context/LogDraftContext";
import { useNutrition } from "@/context/NutritionProvider";
import { entryInputFromDraft } from "@/lib/draft";
import { uploadMealPhoto } from "@/lib/api";
import { Text } from "@/components/Text/Text";
import { Card } from "@/components/Card/Card";
import { Button } from "@/components/Button/Button";
import { StreakCelebration } from "@/components/StreakCelebration/StreakCelebration";
import { portionStyles } from "./Portion.styles";

const PRESETS = [0.5, 1, 1.5, 2];

export const Portion = () => {
  const { theme } = useTheme();
  const styles = portionStyles(theme);
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { draft, portionMult, photoUri, setPortionMult, reset } = useLogDraft();
  const { logEntry, streak } = useNutrition();
  const [mult, setMult] = useState(portionMult);
  const [saving, setSaving] = useState(false);
  // When the first log of the day extends the streak, hold the screen and play
  // the celebration before dismissing back to Home.
  const [celebrate, setCelebrate] = useState<{ from: number; to: number } | null>(
    null
  );
  const finished = useRef(false);
  const finish = () => {
    if (finished.current) return; // tap + auto-dismiss can both fire
    finished.current = true;
    reset();
    router.dismissAll();
  };

  // Guard AFTER all hooks so hook order stays stable when `finish` clears the
  // draft (clearing it triggers a re-render that would otherwise skip hooks).
  if (!draft) {
    router.dismissAll();
    return null;
  }

  const baseGrams = draft.items.reduce((sum, it) => sum + it.grams, 0) || 100;
  const kcal = Math.round(draft.kcal * mult);
  const protein = Math.round(draft.macros.protein * mult);
  const carbs = Math.round(draft.macros.carbs * mult);
  const grams = Math.round(baseGrams * mult);

  const save = async () => {
    if (saving) return;
    setSaving(true);
    try {
      setPortionMult(mult);
      const prevCount = streak?.count ?? 0;
      // Upload the photo now (best-effort — a failed upload still logs the meal).
      const photoKey = photoUri ? await uploadMealPhoto(photoUri) : undefined;
      const newStreak = await logEntry(entryInputFromDraft(draft, mult, photoKey));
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
    <View style={[styles.container, { paddingBottom: insets.bottom + 20 }]}>
      <Text variant="h3_bold">{t("portion.title")}</Text>
      <Text variant="body14_medium" style={styles.subtitle}>
        {t("portion.subtitle")}
      </Text>

      <View style={styles.presets}>
        {PRESETS.map((p) => {
          const active = Math.abs(p - mult) < 0.01;
          return (
            <Pressable
              key={p}
              style={[styles.preset, active && styles.presetActive]}
              onPress={() => setMult(p)}
            >
              <Text
                variant="body14_bold"
                style={{ color: active ? theme.colors.basic.black : theme.colors.text.secondary }}
              >
                {p === 1 ? "1×" : `${p}×`}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Slider
        style={{ marginTop: 18 }}
        minimumValue={0.25}
        maximumValue={2.5}
        step={0.05}
        value={mult}
        onValueChange={setMult}
        minimumTrackTintColor={theme.colors.accent.volt}
        maximumTrackTintColor={theme.colors.surface.s3}
        thumbTintColor="#ffffff"
      />
      <Text variant="body14_medium" style={styles.servingLabel}>
        {t("portion.serving", { mult: mult.toFixed(1), grams })}
      </Text>

      <Card level={2} style={styles.updated}>
        <View>
          <Text variant="eyebrow">{t("portion.updated")}</Text>
          <Text variant="bigNum" style={{ marginTop: 2 }}>
            {kcal} kcal
          </Text>
        </View>
        <View style={styles.updatedMacros}>
          <View style={{ alignItems: "flex-end" }}>
            <Text variant="body14_bold" style={{ color: theme.colors.macro.protein }}>
              {protein}g
            </Text>
            <Text variant="body12_medium" style={{ color: theme.colors.text.tertiary }}>
              {t("macros.proteinLower")}
            </Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text variant="body14_bold" style={{ color: theme.colors.macro.carbs }}>
              {carbs}g
            </Text>
            <Text variant="body12_medium" style={{ color: theme.colors.text.tertiary }}>
              {t("macros.carbsLower")}
            </Text>
          </View>
        </View>
      </Card>

      <View style={{ marginTop: 16 }}>
        <Button onPress={save} disabled={saving}>
          {saving ? t("common.logging") : t("portion.saveLog")}
        </Button>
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
