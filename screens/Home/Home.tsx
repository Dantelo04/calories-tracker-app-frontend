import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, View } from "react-native";
import * as Haptics from "expo-haptics";
import Animated from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { MealImage } from "@/components/MealImage/MealImage";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/context/ThemeContext";
import { useI18n } from "@/context/I18nProvider";
import { LOCALE_TAG } from "@/lib/i18n/languages";
import { useProfile, useUser } from "@/context/SessionProvider";
import { useNutrition } from "@/context/NutritionProvider";
import { Text } from "@/components/Text/Text";
import { Card } from "@/components/Card/Card";
import { MacroBar } from "@/components/MacroBar/MacroBar";
import { CalorieRing } from "@/components/CalorieRing/CalorieRing";
import { WeekStrip } from "@/components/WeekStrip/WeekStrip";
import { HeaderBlur } from "@/components/HeaderBlur/HeaderBlur";
import { thumbFor } from "@/lib/thumbs";
import { dailyTargets } from "@/lib/mock-data";
import { getDailySummaries, localDateToday } from "@/lib/api";
import { posthog } from "@/lib/posthog";
import { useEntrance } from "@/lib/motion";
import type { DailySummary, StreakDayState } from "@/types/food";
import { WeighInCard } from "./components/WeighInCard";
import { homeStyles } from "./Home.styles";

const DAY_LETTER = ["S", "M", "T", "W", "T", "F", "S"];
/** Hour after which a day with nothing logged puts the streak visibly at risk. */
const STREAK_RISK_HOUR = 18;
const parseDay = (s: string) => new Date(`${s}T00:00:00`);
const shiftToday = (days: number) => {
  const d = parseDay(localDateToday());
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-CA");
};

export const Home = () => {
  const { theme } = useTheme();
  const styles = homeStyles(theme);
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { language } = useI18n();
  const profile = useProfile();
  const user = useUser();
  const { todayEntries, recentEntries, streak, refresh, loading } = useNutrition();
  const { section, entranceKey, containerStyle } = useEntrance();

  // Pinned header sits absolute over the scroll content; measure its height so
  // the content starts just below it (estimate avoids a first-frame jump).
  const [headerH, setHeaderH] = useState(insets.top + 62);

  // Per-day kcal for the current Mon..Sun week, used to fill the week rings.
  const [weekSummaries, setWeekSummaries] = useState<DailySummary[]>([]);

  // Keep today's log + this week's rings fresh when the tab regains focus.
  // `home_viewed` waits for that refresh to land (see below) so its properties
  // describe what the user actually sees, not the pre-fetch state.
  const viewPending = useRef(false);
  const wasLoading = useRef(false);

  useFocusEffect(
    useCallback(() => {
      viewPending.current = true;
      refresh();
      getDailySummaries(shiftToday(-6), localDateToday())
        .then(setWeekSummaries)
        .catch(() => {});
    }, [refresh]),
  );

  const openCamera = (source: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    posthog.capture("first_scan_prompted", { source });
    router.push("/camera");
  };

  // Targets come from the user's onboarding profile; fall back to defaults
  // until a profile exists.
  const targets = {
    kcal: profile?.calories ?? dailyTargets.kcal,
    protein: profile?.proteinG ?? dailyTargets.macros.protein,
    carbs: profile?.carbsG ?? dailyTargets.macros.carbs,
    fat: profile?.fatG ?? dailyTargets.macros.fat,
  };

  // Today's intake derived from the logged entries.
  const eatenToday = todayEntries.reduce((s, e) => s + e.kcal, 0);
  const proteinToday = todayEntries.reduce((s, e) => s + e.proteinG, 0);
  const carbsToday = todayEntries.reduce((s, e) => s + e.carbsG, 0);
  const fatToday = todayEntries.reduce((s, e) => s + e.fatG, 0);

  // Under target -> "left"; past it -> "over". Both are the same distance, but
  // the label has to flip or the hero reads "CALORIES LEFT  -320".
  const caloriesLeft = targets.kcal - eatenToday;
  const overKcal = -caloriesLeft;
  const isOver = overKcal > 0;

  // Build the trailing 7-day strip ending today: ring = day's calorie progress,
  // state derived per-date from logged entries (works across week boundaries).
  const today = localDateToday();
  const countByDate = new Map(weekSummaries.map((s) => [s.date, s.count]));
  const kcalByDate = new Map(weekSummaries.map((s) => [s.date, s.kcal]));
  const proteinByDate = new Map(weekSummaries.map((s) => [s.date, s.protein]));

  // Today's summary can lag a meal logged seconds ago (the strip and the live
  // entry list are two different fetches), so today always reads from entries.
  const countFor = (date: string) =>
    date === today ? todayEntries.length : (countByDate.get(date) ?? 0);
  const kcalFor = (date: string) =>
    date === today ? eatenToday : (kcalByDate.get(date) ?? 0);
  const proteinFor = (date: string) =>
    date === today ? proteinToday : (proteinByDate.get(date) ?? 0);

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const date = shiftToday(-6 + i);
    const isToday = date === today;
    const logged = countFor(date) > 0;
    const state: StreakDayState = isToday ? "today" : logged ? "logged" : "none";
    // Streak kept = a past logged day, or today once anything is logged.
    const kept = logged;
    return {
      date,
      label: DAY_LETTER[parseDay(date).getDay()],
      state,
      progress: targets.kcal > 0 ? kcalFor(date) / targets.kcal : 0,
      kept,
    };
  });

  // Week adherence caption: averages count only days that were actually logged,
  // otherwise a fresh week reads as a string of 0-kcal failures.
  const loggedDays = weekDays.filter((d) => countFor(d.date) > 0);
  const avgKcal = loggedDays.length
    ? Math.round(
        loggedDays.reduce((s, d) => s + kcalFor(d.date), 0) / loggedDays.length,
      )
    : 0;
  const proteinHits = targets.protein
    ? loggedDays.filter((d) => proteinFor(d.date) >= targets.protein).length
    : 0;

  // Streak is on the line: evening, nothing logged today, and a run to lose.
  const streakAtRisk =
    (streak?.count ?? 0) > 0 &&
    todayEntries.length === 0 &&
    new Date().getHours() >= STREAK_RISK_HOUR;

  // Fire once per focus, on the loading true -> false edge, so the properties
  // reflect the refreshed data rather than whatever was on screen beforehand.
  useEffect(() => {
    if (loading) {
      wasLoading.current = true;
      return;
    }
    if (!viewPending.current || !wasLoading.current) return;
    viewPending.current = false;
    wasLoading.current = false;
    posthog.capture("home_viewed", {
      has_logged_today: todayEntries.length > 0,
      entries_today: todayEntries.length,
      kcal_today: eatenToday,
      streak_count: streak?.count ?? 0,
      streak_at_risk: streakAtRisk,
      has_ever_logged: recentEntries.length > 0,
      days_since_signup: user?.createdAt
        ? Math.floor(
            (Date.now() - new Date(user.createdAt).getTime()) / 86_400_000,
          )
        : null,
    });
  }, [
    loading,
    todayEntries.length,
    eatenToday,
    streak?.count,
    streakAtRisk,
    recentEntries.length,
    user?.createdAt,
  ]);

  const remainingLabel = (grams: number, over: boolean) =>
    over
      ? t("common.gramsOver", { grams })
      : t("common.gramsLeft", { grams });

  const dateLabel = new Date().toLocaleDateString(LOCALE_TAG[language], {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  return (
    <View style={styles.screen}>
      <Animated.ScrollView
        style={containerStyle}
        contentContainerStyle={[styles.content, { paddingTop: headerH + 8 }]}
        scrollIndicatorInsets={{ top: headerH }}
        showsVerticalScrollIndicator={false}
      >
      <View key={entranceKey} style={{ gap: 16 }}>
      {/* hero */}
      <Animated.View entering={section(1)}>
        <View style={styles.hero}>
          <View style={styles.ringWrap}>
            <CalorieRing
              progress={targets.kcal > 0 ? eatenToday / targets.kcal : 0}
              size={200}
            >
              <Text
                variant="eyebrow"
                style={{ color: theme.colors.text.secondary }}
              >
                {isOver ? t("home.caloriesOver") : t("home.caloriesLeft")}
              </Text>
              <Text
                variant="display_800"
                style={[
                  styles.heroNumber,
                  isOver && { color: theme.colors.danger },
                ]}
              >
                {(isOver ? overKcal : caloriesLeft).toLocaleString()}
              </Text>
              <Text variant="body12_medium" style={styles.tab}>
                {eatenToday} / {targets.kcal.toLocaleString()}
              </Text>
            </CalorieRing>
          </View>
          <View style={styles.bars}>
            <MacroBar
              label={t("macros.protein")}
              current={proteinToday}
              goal={targets.protein}
              color={theme.colors.macro.protein}
              remainingLabel={remainingLabel}
            />
            <MacroBar
              label={t("macros.carbs")}
              current={carbsToday}
              goal={targets.carbs}
              color={theme.colors.macro.carbs}
              remainingLabel={remainingLabel}
            />
            <MacroBar
              label={t("macros.fat")}
              current={fatToday}
              goal={targets.fat}
              color={theme.colors.macro.fat}
              remainingLabel={remainingLabel}
            />
          </View>
        </View>
      </Animated.View>

      {/* this week */}
      <Animated.View entering={section(2)} style={[styles.sectionHeader, {paddingTop: 16}]}>
        <Text
          variant="body16_bold"
          style={{ color: theme.colors.text.primary }}
        >
          {t("home.thisWeek")}
        </Text>
        {streak?.nextMilestone ? (
          <View style={styles.milestone}>
            <Ionicons name="flame" size={13} color={theme.colors.accent.volt} />
            <Text variant="body12_medium" style={styles.tab}>
              {t("home.streakToGo", {
                count: streak.nextMilestone - (streak.count ?? 0),
                milestone: streak.nextMilestone,
              })}
            </Text>
          </View>
        ) : null}
      </Animated.View>
      <Animated.View entering={section(3)}>
        <Card style={styles.weekCard}>
          <WeekStrip days={weekDays} />
          {loggedDays.length > 0 ? (
            <View style={styles.weekCaption}>
              <Text variant="body12_medium" style={styles.tab}>
                {t("home.weekSummary", {
                  count: loggedDays.length,
                  days: loggedDays.length,
                  kcal: avgKcal.toLocaleString(),
                })}
              </Text>
              {proteinHits > 0 ? (
                <Text
                  variant="body12_bold"
                  style={{ color: theme.colors.macro.protein }}
                >
                  {t("home.weekProteinHits", { hits: proteinHits })}
                </Text>
              ) : null}
            </View>
          ) : null}
        </Card>
      </Animated.View>

      {/* Weekly weigh-in nudge — self-hides unless the user is due, and stays
          out of the way entirely until they've logged at least one meal.
          It owns its entering animation so a hidden card leaves no gap. */}
      {recentEntries.length > 0 ? <WeighInCard entering={section(4)} /> : null}

      {/* recent uploads */}
      <Animated.View entering={section(5)} style={styles.sectionHeader}>
        <Text
          variant="body16_bold"
          style={{ color: theme.colors.text.primary }}
        >
          {t("home.recentUploads")}
        </Text>
        <Text variant="body12_medium" style={styles.tab}>
          {t("home.meals", { count: recentEntries.length })}
        </Text>
      </Animated.View>

      {recentEntries.length === 0 ? (
        // Empty state is the app's highest-leverage surface: half of all users
        // who never logged a meal were last seen here. Make scanning the only
        // thing to do, rather than a sentence telling them to look elsewhere.
        <Animated.View entering={section(6)}>
          <Pressable
            onPress={() => openCamera("empty_state_cta")}
            style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
          >
            <Card accent style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <Ionicons
                  name="camera"
                  size={26}
                  color={theme.colors.basic.black}
                />
              </View>
              <Text variant="body16_bold" style={styles.emptyTitle}>
                {t("home.firstScanTitle")}
              </Text>
              <Text variant="body12_medium" style={styles.emptySub}>
                {t("home.firstScanSub")}
              </Text>
              <View style={styles.emptyCta}>
                <Text variant="body14_bold" style={styles.emptyCtaLabel}>
                  {t("home.firstScanCta")}
                </Text>
                <Ionicons
                  name="arrow-forward"
                  size={16}
                  color={theme.colors.basic.black}
                />
              </View>
            </Card>
          </Pressable>
        </Animated.View>
      ) : (
        <View style={{ gap: 10 }}>
          {recentEntries.map((entry, i) => {
            const logged = new Date(entry.loggedAt);
            const isToday =
              logged.toDateString() === new Date().toDateString();
            const time = isToday
              ? logged.toLocaleTimeString(LOCALE_TAG[language], {
                  hour: "numeric",
                  minute: "2-digit",
                })
              : logged.toLocaleDateString(LOCALE_TAG[language], {
                  month: "short",
                  day: "numeric",
                });
            return (
              <Animated.View key={entry.id} entering={section(6 + i)}>
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: "/entry",
                      params: { id: entry.id },
                    })
                  }
                >
                  <Card style={styles.mealCard}>
                    {entry.photoUrl ? (
                      <MealImage
                        uri={entry.photoUrl}
                        cacheKey={entry.photoKey}
                        style={styles.thumb}
                      />
                    ) : (
                      <LinearGradient
                        colors={thumbFor(entry.id)}
                        style={styles.thumb}
                      />
                    )}
                    <View style={{ flex: 1 }}>
                      <Text
                        variant="body14_bold"
                        style={{ color: theme.colors.text.primary }}
                      >
                        {entry.name}
                      </Text>
                      <Text
                        variant="body12_medium"
                        style={[styles.tab, { marginTop: 2 }]}
                      >
                        {time} · {t("common.proteinShort", { grams: entry.proteinG })}
                      </Text>
                    </View>
                    <Text variant="body16_bold" style={styles.mealKcal}>
                      {entry.kcal}
                    </Text>
                  </Card>
                </Pressable>
              </Animated.View>
            );
          })}
        </View>
      )}

      
      </View>
      </Animated.ScrollView>

      {/* pinned header — stays put while the content scrolls under the blur */}
      <Animated.View
        entering={section(0)}
        onLayout={(e) => setHeaderH(e.nativeEvent.layout.height)}
        style={styles.headerWrap}
      >
        <HeaderBlur />
        <View style={[styles.headerRow, { paddingTop: insets.top + 8 }]}>
          <View>
            <Text variant="body14_medium">{dateLabel}</Text>
            <Text variant="screenTitle">{t("home.today")}</Text>
          </View>
          {/* Amber + "Keep N" once the evening arrives with nothing logged —
              a static number gives no reason to act before midnight. */}
          <View style={[styles.streakChip, streakAtRisk && styles.streakChipRisk]}>
            <Ionicons
              name={streakAtRisk ? "flame-outline" : "flame"}
              size={18}
              color={
                streakAtRisk
                  ? theme.colors.semantic.warning
                  : theme.colors.accent.volt
              }
            />
            <Text
              variant="body16_bold"
              style={{
                color: streakAtRisk
                  ? theme.colors.semantic.warning
                  : theme.colors.accent.volt,
              }}
            >
              {streakAtRisk
                ? t("home.keepStreak", { days: streak?.count ?? 0 })
                : (streak?.count ?? 0)}
            </Text>
          </View>
        </View>
      </Animated.View>
    </View>
  );
};
