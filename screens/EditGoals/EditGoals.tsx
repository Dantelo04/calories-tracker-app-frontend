import { useState } from "react";
import { Platform, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/context/ThemeContext";
import { useSession } from "@/context/SessionProvider";
import { Text } from "@/components/Text/Text";
import { usePostHog } from "posthog-react-native";
import { Button } from "@/components/Button/Button";
import { Card } from "@/components/Card/Card";
import {
  saveProfile,
  type ActivityLevel,
  type Goal,
  type MacroSplit,
  type Pace,
  type ProfileInput,
} from "@/lib/api";
import { kgToLb, lbToKg } from "@/lib/units";
import type { UnitSystem } from "@/lib/units";
import { OptionCard } from "@/screens/Onboarding/components/OptionCard";
import { Stepper } from "@/screens/Onboarding/components/Stepper";
import { editGoalsStyles } from "./EditGoals.styles";

interface ChoiceOption<T extends string> {
  value: T;
  label: string;
  hint: string;
  icon: string;
}

// label/hint hold i18n key paths, resolved with t() at render.
const GOAL_OPTIONS: ChoiceOption<Goal>[] = [
  { value: "cut", label: "options.goal.cut.label", hint: "options.goal.cut.hint", icon: "trending-down-outline" },
  { value: "maintain", label: "options.goal.maintain.label", hint: "options.goal.maintain.hint", icon: "remove-outline" },
  { value: "bulk", label: "options.goal.bulk.label", hint: "options.goal.bulk.hint", icon: "trending-up-outline" },
];

const ACTIVITY_OPTIONS: ChoiceOption<ActivityLevel>[] = [
  { value: "sedentary", label: "options.activity.sedentary.label", hint: "options.activity.sedentary.hint", icon: "bed-outline" },
  { value: "light", label: "options.activity.light.label", hint: "options.activity.light.hint", icon: "walk-outline" },
  { value: "moderate", label: "options.activity.moderate.label", hint: "options.activity.moderate.hint", icon: "bicycle-outline" },
  { value: "active", label: "options.activity.active.label", hint: "options.activity.active.hint", icon: "barbell-outline" },
  { value: "very_active", label: "options.activity.very_active.label", hint: "options.activity.very_active.hint", icon: "flame-outline" },
];

const SPLIT_OPTIONS: ChoiceOption<MacroSplit>[] = [
  { value: "balanced", label: "options.split.balanced.label", hint: "options.split.balanced.hint", icon: "pie-chart-outline" },
  { value: "high_protein", label: "options.split.high_protein.label", hint: "options.split.high_protein.hint", icon: "barbell-outline" },
  { value: "low_carb", label: "options.split.low_carb.label", hint: "options.split.low_carb.hint", icon: "nutrition-outline" },
];

const PACE_OPTIONS: { value: Pace; label: string; weekly: number }[] = [
  { value: "lean", label: "options.pace.lean", weekly: 0.25 },
  { value: "moderate", label: "options.pace.moderate", weekly: 0.5 },
  { value: "aggressive", label: "options.pace.aggressive", weekly: 0.75 },
];

export const EditGoals = () => {
  const { theme } = useTheme();
  const styles = editGoalsStyles(theme);
  const { t } = useTranslation();
  const { profile, refreshProfile } = useSession();
  const posthog = usePostHog();

  // Levers (seeded from the saved profile; body metrics stay as-is and ride along).
  const [goal, setGoal] = useState<Goal>(profile?.goal ?? "cut");
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(
    profile?.activityLevel ?? "moderate"
  );
  const [pace, setPace] = useState<Pace>(profile?.pace ?? "moderate");
  const [macroSplit, setMacroSplit] = useState<MacroSplit>(
    profile?.macroSplit ?? "high_protein"
  );
  const [targetWeightKg, setTargetWeightKg] = useState<number | null>(
    profile?.targetWeightKg ?? null
  );
  const [units, setUnits] = useState<UnitSystem>("metric");

  // Manual macro override.
  const [custom, setCustom] = useState(profile?.customMacros ?? false);
  const [grams, setGrams] = useState({
    p: profile?.proteinG ?? 180,
    c: profile?.carbsG ?? 200,
    f: profile?.fatG ?? 70,
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const maintaining = goal === "maintain";
  const imperial = units === "imperial";
  const targetKg = targetWeightKg ?? profile?.weightKg ?? 80;
  const derivedCalories = grams.p * 4 + grams.c * 4 + grams.f * 9;

  const haptic = () => {
    if (Platform.OS === "ios") Haptics.selectionAsync();
  };

  const toggleCustom = () => {
    haptic();
    setCustom((c) => !c);
  };

  const save = async () => {
    if (!profile) return;
    setSaving(true);
    setError(null);

    const base: ProfileInput = {
      sex: profile.sex,
      age: profile.age,
      heightCm: profile.heightCm,
      weightKg: profile.weightKg,
      activityLevel,
      goal,
      pace,
      macroSplit,
      ...(targetWeightKg != null && !maintaining
        ? { targetWeightKg: Math.round(targetWeightKg * 10) / 10 }
        : {}),
    };
    const input: ProfileInput = custom
      ? { ...base, customMacros: true, proteinG: grams.p, carbsG: grams.c, fatG: grams.f }
      : { ...base, customMacros: false };

    try {
      await saveProfile(input);
      posthog.capture("goals_updated", {
        goal,
        activity_level: activityLevel,
        pace,
        macro_split: macroSplit,
        custom_macros: custom,
      });
      await refreshProfile();
      if (Platform.OS === "ios")
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch {
      setSaving(false);
      setError(t("editGoals.saveError"));
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="chevron-back" size={20} color={theme.colors.text.primary} />
        </Pressable>
        <Text variant="h3_extraBold" style={styles.topTitle}>
          {t("editGoals.title")}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* goal */}
        <View style={styles.section}>
          <Text variant="eyebrow" style={styles.sectionLabel}>
            {t("editGoals.goal")}
          </Text>
          <View style={styles.optionList}>
            {GOAL_OPTIONS.map((opt, i) => (
              <OptionCard
                key={opt.value}
                label={t(opt.label as any)}
                hint={t(opt.hint as any)}
                icon={opt.icon}
                index={i}
                selected={goal === opt.value}
                onPress={() => setGoal(opt.value)}
              />
            ))}
          </View>
        </View>

        {/* pace (cut/bulk only) */}
        {!maintaining && (
          <View style={styles.section}>
            <Text variant="eyebrow" style={styles.sectionLabel}>
              {t("editGoals.pace")}
            </Text>
            <View style={styles.optionList}>
              {PACE_OPTIONS.map((p, i) => {
                const delta = Math.round((p.weekly * 7700) / 7);
                const sign = goal === "bulk" ? "+" : "−";
                return (
                  <OptionCard
                    key={p.value}
                    label={t(p.label as any)}
                    hint={t("editGoals.paceHint", { weekly: p.weekly, sign, delta })}
                    icon="speedometer-outline"
                    index={i}
                    selected={pace === p.value}
                    onPress={() => setPace(p.value)}
                  />
                );
              })}
            </View>
          </View>
        )}

        {/* activity */}
        <View style={styles.section}>
          <Text variant="eyebrow" style={styles.sectionLabel}>
            {t("editGoals.activityLevel")}
          </Text>
          <View style={styles.optionList}>
            {ACTIVITY_OPTIONS.map((opt, i) => (
              <OptionCard
                key={opt.value}
                label={t(opt.label as any)}
                hint={t(opt.hint as any)}
                icon={opt.icon}
                index={i}
                selected={activityLevel === opt.value}
                onPress={() => setActivityLevel(opt.value)}
              />
            ))}
          </View>
        </View>

        {/* macro split */}
        <View style={styles.section}>
          <Text variant="eyebrow" style={styles.sectionLabel}>
            {t("editGoals.macroSplit")}
          </Text>
          <View style={styles.optionList}>
            {SPLIT_OPTIONS.map((opt, i) => (
              <OptionCard
                key={opt.value}
                label={t(opt.label as any)}
                hint={t(opt.hint as any)}
                icon={opt.icon}
                index={i}
                selected={macroSplit === opt.value}
                onPress={() => setMacroSplit(opt.value)}
              />
            ))}
          </View>
        </View>

        {/* goal weight (cut/bulk only) */}
        {!maintaining && (
          <View style={styles.section}>
            <Text variant="eyebrow" style={styles.sectionLabel}>
              {t("editGoals.goalWeight")}
            </Text>
            <View style={styles.unitToggle}>
              {(["metric", "imperial"] as const).map((u) => {
                const active = units === u;
                return (
                  <Pressable
                    key={u}
                    onPress={() => setUnits(u)}
                    style={[styles.unitOption, active && styles.unitOptionActive]}
                  >
                    <Text
                      variant="body14_bold"
                      style={{
                        color: active ? theme.colors.basic.black : theme.colors.text.secondary,
                      }}
                    >
                      {u === "metric" ? t("units.kg") : t("units.lb")}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {imperial ? (
              <Stepper
                value={Math.round(kgToLb(targetKg))}
                unit={t("units.lb")}
                min={66}
                max={660}
                onChange={(lb) => setTargetWeightKg(lbToKg(lb))}
              />
            ) : (
              <Stepper
                value={Math.round(targetKg)}
                unit={t("units.kg")}
                min={30}
                max={300}
                onChange={(kg) => setTargetWeightKg(kg)}
              />
            )}
            <Pressable onPress={() => setTargetWeightKg(null)} style={styles.clearLink}>
              <Text variant="body14_medium" style={{ color: theme.colors.text.tertiary }}>
                {targetWeightKg == null ? t("editGoals.noGoalWeight") : t("editGoals.clearGoalWeight")}
              </Text>
            </Pressable>
          </View>
        )}

        {/* custom macros override */}
        <View style={styles.section}>
          <Text variant="eyebrow" style={styles.sectionLabel}>
            {t("editGoals.dailyTargets")}
          </Text>
          <Card style={styles.macroToggleCard}>
            <View style={styles.macroToggleText}>
              <Text variant="body14_bold" style={{ color: theme.colors.text.primary }}>
                {t("editGoals.setManually")}
              </Text>
              <Text variant="body12_medium" style={{ marginTop: 2 }}>
                {custom ? t("editGoals.usedAsIs") : t("editGoals.autoCalc")}
              </Text>
            </View>
            <Pressable
              onPress={toggleCustom}
              style={[styles.toggle, custom ? styles.toggleOn : styles.toggleOff]}
            >
              <View style={[styles.toggleKnob, { alignSelf: custom ? "flex-end" : "flex-start" }]} />
            </Pressable>
          </Card>

          {custom && (
            <Card style={styles.macroEditCard}>
              <Stepper
                label={t("macros.protein")}
                value={grams.p}
                unit={t("units.g")}
                step={5}
                min={0}
                max={1000}
                onChange={(p) => setGrams((g) => ({ ...g, p }))}
              />
              <Stepper
                label={t("macros.carbs")}
                value={grams.c}
                unit={t("units.g")}
                step={5}
                min={0}
                max={1000}
                onChange={(c) => setGrams((g) => ({ ...g, c }))}
              />
              <Stepper
                label={t("macros.fat")}
                value={grams.f}
                unit={t("units.g")}
                step={5}
                min={0}
                max={1000}
                onChange={(f) => setGrams((g) => ({ ...g, f }))}
              />
              <View style={styles.derivedRow}>
                <Text variant="body14_medium" style={{ color: theme.colors.text.secondary }}>
                  {t("editGoals.calories")}
                </Text>
                <Text
                  variant="body16_bold"
                  style={{ color: theme.colors.accent.volt, fontVariant: ["tabular-nums"] }}
                >
                  {derivedCalories.toLocaleString()} kcal
                </Text>
              </View>
            </Card>
          )}
        </View>

        {error ? (
          <Text variant="body14_medium" style={styles.error}>
            {error}
          </Text>
        ) : null}

        <Pressable style={styles.disclaimer} onPress={() => router.push("/sources")}>
          <Text variant="body12_medium" style={{ color: theme.colors.text.tertiary, textAlign: "center" }}>
            {t("editGoals.disclaimer")}{" "}
            <Text variant="body12_bold" style={{ color: theme.colors.accent.volt }}>
              {t("editGoals.disclaimerLink")}
            </Text>
          </Text>
        </Pressable>
      </ScrollView>

      <View style={styles.footer}>
        <Button onPress={save} disabled={saving || !profile}>
          {saving ? t("common.saving") : t("editGoals.saveGoals")}
        </Button>
      </View>
    </SafeAreaView>
  );
};
