import { useCallback, useState } from "react";
import { Alert, Platform, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, { FadeIn, FadeInDown, LinearTransition } from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import * as Haptics from "expo-haptics";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/context/ThemeContext";
import { useI18n } from "@/context/I18nProvider";
import { LOCALE_TAG } from "@/lib/i18n/languages";
import { useSession } from "@/context/SessionProvider";
import { Text } from "@/components/Text/Text";
import { Button } from "@/components/Button/Button";
import { Card } from "@/components/Card/Card";
import { AreaChart } from "@/components/AreaChart/AreaChart";
import { SegmentedControl } from "@/components/SegmentedControl/SegmentedControl";
import { Stepper } from "@/screens/Onboarding/components/Stepper";
import {
  createWeightLog,
  deleteWeightLog,
  getWeightLogs,
  localDateToday,
  saveProfile,
  type ProfileInput,
  type WeightLog,
} from "@/lib/api";
import { kgToLb, lbToKg } from "@/lib/units";
import type { UnitSystem } from "@/lib/units";
import { weightHistoryStyles } from "./WeightHistory.styles";

const parseDay = (s: string) => new Date(`${s}T00:00:00`);
const round1 = (n: number) => Math.round(n * 10) / 10;

// Days between two YYYY-MM-DD local dates (inclusive of both ends).
const daysBetween = (from: string, to: string) =>
  Math.round((parseDay(to).getTime() - parseDay(from).getTime()) / 86_400_000) + 1;

const shiftToday = (days: number) => {
  const d = parseDay(localDateToday());
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-CA");
};

export const WeightHistory = () => {
  const { theme } = useTheme();
  const styles = weightHistoryStyles(theme);
  const { t } = useTranslation();
  const { language } = useI18n();
  const { profile, refreshProfile } = useSession();

  const [logs, setLogs] = useState<WeightLog[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [units, setUnits] = useState<UnitSystem>("metric");
  const imperial = units === "imperial";
  const unitLabel = imperial ? t("units.lb") : t("units.kg");

  // Source-of-truth in kg; display derives from the unit toggle so flipping
  // units never changes the underlying weight.
  const [logKg, setLogKg] = useState<number | null>(null);
  const [goalKg, setGoalKg] = useState<number | null>(profile?.targetWeightKg ?? null);

  const [range, setRange] = useState("90"); // "30" | "90" | "all"
  const [saving, setSaving] = useState(false);
  const [updatingGoal, setUpdatingGoal] = useState(false);

  const toDisplay = (kg: number) => (imperial ? kgToLb(kg) : kg);
  const fromDisplay = (v: number) => round1(imperial ? lbToKg(v) : v);
  const fmt1 = (kg: number) => toDisplay(kg).toFixed(1);

  const load = useCallback(async () => {
    try {
      const rows = await getWeightLogs();
      setLogs(rows);
      setError(null);
      // Seed the logging stepper with the most recent weight (or profile weight).
      const latest = rows.length ? rows[rows.length - 1].weightKg : profile?.weightKg;
      setLogKg((prev) => prev ?? latest ?? 80);
    } catch {
      setError(t("weightHistory.loadError"));
    } finally {
      setLoaded(true);
    }
  }, [profile?.weightKg, t]);

  useFocusEffect(
    useCallback(() => {
      setGoalKg(profile?.targetWeightKg ?? null);
      load();
    }, [load, profile?.targetWeightKg])
  );

  const haptic = () => {
    if (Platform.OS === "ios") Haptics.selectionAsync();
  };

  // ---- derived: current weight + trend since the first weigh-in ----
  const latest = logs.length ? logs[logs.length - 1] : null;
  const first = logs.length ? logs[0] : null;
  const currentKg = latest?.weightKg ?? profile?.weightKg ?? null;
  const diffKg = latest && first ? latest.weightKg - first.weightKg : 0;

  // Color the trend toward the goal: moving closer = volt, away = danger.
  const goalForTrend = profile?.targetWeightKg ?? null;
  let trendColor = theme.colors.text.tertiary;
  if (goalForTrend != null && first && latest && Math.abs(diffKg) >= 0.05) {
    const before = Math.abs(first.weightKg - goalForTrend);
    const after = Math.abs(latest.weightKg - goalForTrend);
    trendColor = after < before ? theme.colors.accent.volt : theme.colors.danger;
  }

  // ---- chart series: one value per day over the selected range ----
  const span =
    range === "all"
      ? first
        ? Math.max(daysBetween(first.localDate, localDateToday()), 2)
        : 30
      : Number(range);
  // Last value wins for a day with multiple weigh-ins.
  const byDate = new Map(logs.map((l) => [l.localDate, l.weightKg]));
  const rangeDates = Array.from({ length: span }, (_, i) => shiftToday(-(span - 1) + i));
  const series = rangeDates.map((d) => byDate.get(d) ?? null);
  const hasSeries = series.some((v) => v != null);

  // ---- goal weight ----
  const goalDirty = round1(goalKg ?? 0) !== round1(profile?.targetWeightKg ?? 0);
  const goalDisplayKg = goalKg ?? profile?.weightKg ?? 80;
  let goalCaption = t("weightHistory.noGoal");
  if (goalKg != null && currentKg != null) {
    const toGo = Math.abs(currentKg - goalKg);
    goalCaption =
      toGo < 0.1
        ? t("weightHistory.atGoal")
        : t("weightHistory.toGoal", { value: fmt1(toGo), unit: unitLabel });
  }

  const logWeight = async () => {
    if (logKg == null) return;
    setSaving(true);
    setError(null);
    try {
      await createWeightLog(round1(logKg));
      if (Platform.OS === "ios")
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await Promise.all([load(), refreshProfile()]);
    } catch {
      setError(t("weightHistory.logError"));
    } finally {
      setSaving(false);
    }
  };

  const updateGoal = async () => {
    if (!profile) return;
    setUpdatingGoal(true);
    setError(null);
    const base: ProfileInput = {
      sex: profile.sex,
      age: profile.age,
      heightCm: profile.heightCm,
      weightKg: profile.weightKg,
      activityLevel: profile.activityLevel,
      goal: profile.goal,
      pace: profile.pace,
      macroSplit: profile.macroSplit,
      ...(goalKg != null ? { targetWeightKg: round1(goalKg) } : {}),
      ...(profile.customMacros
        ? {
            customMacros: true,
            proteinG: profile.proteinG,
            carbsG: profile.carbsG,
            fatG: profile.fatG,
          }
        : { customMacros: false }),
    };
    try {
      await saveProfile(base);
      if (Platform.OS === "ios")
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await refreshProfile();
    } catch {
      setError(t("weightHistory.logError"));
    } finally {
      setUpdatingGoal(false);
    }
  };

  const confirmDelete = (log: WeightLog) => {
    Alert.alert(t("weightHistory.deleteTitle"), t("weightHistory.deleteBody"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("common.delete"),
        style: "destructive",
        onPress: async () => {
          // Optimistic remove; reconcile against the server + profile after.
          setLogs((prev) => prev.filter((l) => l.id !== log.id));
          try {
            await deleteWeightLog(log.id);
            await Promise.all([load(), refreshProfile()]);
          } catch {
            setError(t("weightHistory.logError"));
            load();
          }
        },
      },
    ]);
  };

  // Newest-first for the list; pair each with the prior (older) weigh-in's delta.
  const listRows = [...logs].reverse().map((l, i, arr) => {
    const older = arr[i + 1];
    return { log: l, delta: older ? l.weightKg - older.weightKg : null };
  });

  const logDisplay = logKg != null ? Number(fmt1(logKg)) : 0;

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="chevron-back" size={20} color={theme.colors.text.primary} />
        </Pressable>
        <Text variant="h3_extraBold" style={styles.topTitle}>
          {t("weightHistory.title")}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* unit toggle */}
        <View style={styles.unitToggle}>
          {(["metric", "imperial"] as const).map((u) => {
            const active = units === u;
            return (
              <Pressable
                key={u}
                onPress={() => {
                  haptic();
                  setUnits(u);
                }}
                style={[styles.unitOption, active && styles.unitOptionActive]}
              >
                <Text
                  variant="body14_bold"
                  style={{ color: active ? theme.colors.basic.black : theme.colors.text.secondary }}
                >
                  {u === "metric" ? t("units.kg") : t("units.lb")}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* current weight hero */}
        <Animated.View entering={FadeInDown.duration(260)} style={styles.section}>
          <Text variant="eyebrow" style={styles.sectionLabel}>
            {t("weightHistory.currentWeight")}
          </Text>
          <Card style={styles.heroCard}>
            <View style={styles.heroValueRow}>
              <Text variant="bigNum">
                {currentKg != null ? fmt1(currentKg) : "—"}
              </Text>
              <Text variant="body16_medium" style={styles.heroUnit}>
                {unitLabel}
              </Text>
            </View>
            {Math.abs(diffKg) >= 0.05 ? (
              <View style={[styles.trendChip, { backgroundColor: theme.colors.surface.s3 }]}>
                <Text variant="body12_bold" style={{ color: trendColor }}>
                  {diffKg < 0 ? "↓" : "↑"} {Math.abs(toDisplay(diffKg)).toFixed(1)}{" "}
                  {unitLabel} · {t("weightHistory.sinceStart")}
                </Text>
              </View>
            ) : (
              <Text variant="body12_medium" style={{ color: theme.colors.text.tertiary }}>
                {t("weightHistory.noChange")}
              </Text>
            )}
          </Card>
        </Animated.View>

        {/* trend chart */}
        <Animated.View entering={FadeInDown.delay(60).duration(260)} style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text variant="eyebrow" style={styles.sectionLabel}>
              {t("weightHistory.trend")}
            </Text>
            <View style={{ width: 168 }}>
              <SegmentedControl
                options={["30", "90", "all"]}
                value={range}
                onChange={setRange}
                getLabel={(o) =>
                  o === "30"
                    ? t("weightHistory.range30")
                    : o === "90"
                      ? t("weightHistory.range90")
                      : t("weightHistory.rangeAll")
                }
              />
            </View>
          </View>
          <Card style={styles.chartCard}>
            {hasSeries ? (
              <AreaChart data={series} target={profile?.targetWeightKg} height={120} />
            ) : (
              <View style={{ height: 120, alignItems: "center", justifyContent: "center" }}>
                <Text variant="body14_medium" style={{ color: theme.colors.text.tertiary }}>
                  {t("weightHistory.noLogs")}
                </Text>
              </View>
            )}
            {profile?.targetWeightKg != null && hasSeries ? (
              <View style={styles.chartCaptionRow}>
                <View style={styles.targetTick} />
                <Text variant="body12_medium" style={{ color: theme.colors.text.tertiary }}>
                  {t("weightHistory.goalWeight")}: {fmt1(profile.targetWeightKg)} {unitLabel}
                </Text>
              </View>
            ) : null}
          </Card>
        </Animated.View>

        {/* goal weight */}
        <Animated.View entering={FadeInDown.delay(120).duration(260)} style={styles.section}>
          <Text variant="eyebrow" style={styles.sectionLabel}>
            {t("weightHistory.goalWeight")}
          </Text>
          <Card style={styles.goalCard}>
            {imperial ? (
              <Stepper
                value={Math.round(kgToLb(goalDisplayKg))}
                unit={t("units.lb")}
                min={66}
                max={660}
                onChange={(lb) => setGoalKg(lbToKg(lb))}
              />
            ) : (
              <Stepper
                value={Math.round(goalDisplayKg)}
                unit={t("units.kg")}
                min={30}
                max={300}
                onChange={(kg) => setGoalKg(kg)}
              />
            )}
            <View style={styles.goalCaptionRow}>
              <Text variant="body12_medium" style={{ color: theme.colors.text.secondary }}>
                {goalCaption}
              </Text>
              {goalKg != null ? (
                <Pressable onPress={() => setGoalKg(null)} hitSlop={8}>
                  <Text variant="body12_bold" style={{ color: theme.colors.text.tertiary }}>
                    {t("editGoals.clearGoalWeight")}
                  </Text>
                </Pressable>
              ) : null}
            </View>
            {goalDirty ? (
              <Pressable
                onPress={updateGoal}
                disabled={updatingGoal}
                style={styles.updateBtn}
              >
                <Text variant="body14_bold" style={{ color: theme.colors.accent.volt }}>
                  {updatingGoal ? t("common.saving") : t("weightHistory.updateGoal")}
                </Text>
              </Pressable>
            ) : null}
          </Card>
        </Animated.View>

        {/* log a weigh-in */}
        <Animated.View entering={FadeInDown.delay(180).duration(260)} style={styles.section}>
          <Text variant="eyebrow" style={styles.sectionLabel}>
            {t("weightHistory.logTitle")}
          </Text>
          <Card style={styles.logCard}>
            <Stepper
              value={logDisplay}
              unit={unitLabel}
              step={imperial ? 0.2 : 0.1}
              min={imperial ? 66 : 30}
              max={imperial ? 660 : 300}
              format={(v) => v.toFixed(1)}
              onChange={(v) => setLogKg(fromDisplay(v))}
            />
          </Card>
        </Animated.View>

        {/* all weigh-ins */}
        <Animated.View entering={FadeInDown.delay(240).duration(260)} style={styles.section}>
          <Text variant="eyebrow" style={styles.sectionLabel}>
            {t("weightHistory.allEntries")}
          </Text>
          {loaded && listRows.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Text
                variant="body14_medium"
                style={{ color: theme.colors.text.secondary, textAlign: "center" }}
              >
                {t("weightHistory.noLogs")}
              </Text>
            </Card>
          ) : (
            <View style={styles.entriesList}>
              {listRows.map(({ log, delta }) => {
                const label = parseDay(log.localDate).toLocaleDateString(
                  LOCALE_TAG[language],
                  { weekday: "short", month: "short", day: "numeric" }
                );
                const deltaColor =
                  delta == null || Math.abs(delta) < 0.05
                    ? theme.colors.text.tertiary
                    : delta < 0
                      ? theme.colors.accent.volt
                      : theme.colors.macro.fat;
                return (
                  <Animated.View key={log.id} layout={LinearTransition} entering={FadeIn.duration(180)}>
                    <Card>
                      <View style={styles.entryRow}>
                        <Text
                          variant="body14_bold"
                          style={[styles.entryDate, { color: theme.colors.text.primary }]}
                        >
                          {label}
                        </Text>
                        {delta != null && Math.abs(delta) >= 0.05 ? (
                          <Text variant="body12_bold" style={[styles.entryDelta, { color: deltaColor }]}>
                            {delta < 0 ? "−" : "+"}
                            {Math.abs(toDisplay(delta)).toFixed(1)}
                          </Text>
                        ) : null}
                        <Text variant="body14_bold" style={styles.entryWeight}>
                          {fmt1(log.weightKg)} {unitLabel}
                        </Text>
                        <Pressable
                          style={styles.deleteBtn}
                          onPress={() => confirmDelete(log)}
                          hitSlop={6}
                        >
                          <Ionicons name="trash-outline" size={15} color={theme.colors.danger} />
                        </Pressable>
                      </View>
                    </Card>
                  </Animated.View>
                );
              })}
            </View>
          )}
        </Animated.View>

        {error ? (
          <Text variant="body12_medium" style={styles.error} selectable>
            {error}
          </Text>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        <Button onPress={logWeight} disabled={saving || logKg == null}>
          {saving
            ? t("common.saving")
            : t("weightHistory.logToday", { value: logDisplay.toFixed(1), unit: unitLabel })}
        </Button>
      </View>
    </SafeAreaView>
  );
};
