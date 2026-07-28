import { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { MealImage } from "@/components/MealImage/MealImage";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/context/ThemeContext";
import { useI18n } from "@/context/I18nProvider";
import { LOCALE_TAG } from "@/lib/i18n/languages";
import { useProfile } from "@/context/SessionProvider";
import { Text } from "@/components/Text/Text";
import { Card } from "@/components/Card/Card";
import { Skeleton } from "@/components/Skeleton/Skeleton";
import { SegmentedControl } from "@/components/SegmentedControl/SegmentedControl";
import { HeaderBlur } from "@/components/HeaderBlur/HeaderBlur";
import { AreaChart } from "@/components/AreaChart/AreaChart";
import { getDailySummaries, localDateToday } from "@/lib/api";
import { dailyTargets } from "@/lib/mock-data";
import { thumbFor } from "@/lib/thumbs";
import type { DailySummary } from "@/types/food";
import { historyStyles } from "./History.styles";

const DAY_LETTER = ["S", "M", "T", "W", "T", "F", "S"];

// Session-lived cache keyed by range length so re-entering the tab (or
// switching range back) paints last-known data instantly instead of flashing
// empty while the refetch resolves.
const summaryCache = new Map<
  number,
  { cur: DailySummary[]; prev: DailySummary[] }
>();

const parseDay = (s: string) => new Date(`${s}T00:00:00`);
const shiftToday = (days: number) => {
  const d = parseDay(localDateToday());
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-CA");
};

export const History = () => {
  const { theme } = useTheme();
  const styles = historyStyles(theme);
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { language } = useI18n();
  const profile = useProfile();
  const [range, setRange] = useState("Week");
  const [headerH, setHeaderH] = useState(insets.top + 56);
  const days = range === "Week" ? 7 : 30;
  const proteinTarget = profile?.proteinG ?? dailyTargets.macros.protein;
  const kcalTarget = profile?.calories ?? dailyTargets.kcal;

  const cached = summaryCache.get(days);
  const [summaries, setSummaries] = useState<DailySummary[]>(cached?.cur ?? []);
  const [prevSummaries, setPrevSummaries] = useState<DailySummary[]>(
    cached?.prev ?? [],
  );
  // Only show the skeleton when there's no cached data to paint.
  const [loading, setLoading] = useState(!cached);

  // Re-seed from cache when range flips, so the switch is instant too.
  useEffect(() => {
    const c = summaryCache.get(days);
    setSummaries(c?.cur ?? []);
    setPrevSummaries(c?.prev ?? []);
    setLoading(!c);
  }, [days]);

  const load = useCallback(async () => {
    const today = localDateToday();
    try {
      const [cur, prev] = await Promise.all([
        getDailySummaries(shiftToday(-(days - 1)), today),
        getDailySummaries(shiftToday(-(2 * days - 1)), shiftToday(-days)),
      ]);
      summaryCache.set(days, { cur, prev });
      setSummaries(cur);
      setPrevSummaries(prev);
    } catch {
      // Keep last-known data on failure rather than blanking the screen.
    } finally {
      setLoading(false);
    }
  }, [days]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const byDate = new Map(summaries.map((s) => [s.date, s]));

  type Sel = (s: DailySummary) => number;

  // Average a field over days that actually have entries (skips empty days so a
  // missed log doesn't drag the mean toward zero).
  const avgOf = (rows: DailySummary[], sel: Sel) => {
    const logged = rows.filter((r) => r.count > 0);
    if (logged.length === 0) return 0;
    return Math.round(
      logged.reduce((sum, r) => sum + sel(r), 0) / logged.length,
    );
  };

  // avg this period + % change vs the previous period of equal length.
  const statFor = (sel: Sel) => {
    const avg = avgOf(summaries, sel);
    const prev = avgOf(prevSummaries, sel);
    const deltaPct = prev > 0 ? ((avg - prev) / prev) * 100 : 0;
    return { avg, deltaPct };
  };

  // Mini bar chart: the trailing 7 days ending today, normalized to its peak.
  const weekDates = Array.from({ length: 7 }, (_, i) => shiftToday(-6 + i));
  const barsFor = (sel: Sel) => {
    const peak = Math.max(
      1,
      ...weekDates.map((d) => {
        const s = byDate.get(d);
        return s ? sel(s) : 0;
      }),
    );
    return weekDates.map((d) => {
      const s = byDate.get(d);
      return {
        day: DAY_LETTER[parseDay(d).getDay()],
        value: (s ? sel(s) : 0) / peak,
        logged: !!s && s.count > 0,
      };
    });
  };

  const protein = statFor((s) => s.protein);
  const carbs = statFor((s) => s.carbs);
  const fat = statFor((s) => s.fat);
  const kcal = statFor((s) => s.kcal);

  // Calorie line chart: full range, oldest → newest. Unlogged days are null so
  // the line bridges gaps instead of plunging to zero.
  const rangeDates = Array.from({ length: days }, (_, i) =>
    shiftToday(-(days - 1) + i),
  );
  const kcalSeries = rangeDates.map((d) => {
    const s = byDate.get(d);
    return s && s.count > 0 ? s.kcal : null;
  });

  // Daily breakdown: logged days, most recent first.
  const breakdown = [...summaries]
    .filter((s) => s.count > 0)
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  // % change vs the previous period. Hidden when there's no prior data.
  const DeltaChip = ({ pct, small }: { pct: number; small?: boolean }) => {
    if (Math.abs(pct) < 0.05) return null;
    const up = pct > 0;
    if (small)
      return (
        <Text
          variant="body12_bold"
          style={{
            color: up ? theme.colors.accent.volt : theme.colors.danger,
          }}
        >
          {up ? "↗" : "↘"} {up ? "+" : "−"}
          {Math.abs(pct).toFixed(1)}%
        </Text>
      );
    if (!small)
      return (
        <View
          style={[
            styles.deltaChip,
            {
              backgroundColor: up
                ? theme.colors.accent.dim
                : theme.colors.surface.s3,
            },
          ]}
        >
          <Text
            variant="body12_bold"
            style={{
              color: up ? theme.colors.accent.volt : theme.colors.danger,
            }}
          >
            {up ? "↗" : "↘"} {up ? "+" : "−"}
            {Math.abs(pct).toFixed(1)}%
          </Text>
        </View>
      );
  };

  // Compact mini bar chart for a macro, normalized to the week's peak.
  const MiniBars = ({
    bars,
    color,
    small,
  }: {
    bars: ReturnType<typeof barsFor>;
    color: string;
    small?: boolean;
  }) => (
    <View style={[styles.chart, small && styles.chartSm]}>
      {bars.map((d, i) => (
        <View key={i} style={styles.barCol}>
          <View style={[styles.barTrack, small && styles.barTrackSm]}>
            <View
              style={{
                width: "100%",
                height: `${Math.max(d.value * 100, 2)}%`,
                borderRadius: 6,
                backgroundColor: d.logged ? color : theme.colors.surface.s3,
              }}
            />
          </View>
          <Text variant="body12_medium" style={styles.barLabel}>
            {d.day}
          </Text>
        </View>
      ))}
    </View>
  );

  // Compact half-width macro card (carbs / fat).
  const MacroMini = ({
    label,
    avg,
    deltaPct,
    color,
    sel,
  }: {
    label: string;
    avg: number;
    deltaPct: number;
    color: string;
    sel: Sel;
  }) => (
    <Card style={styles.miniCard}>
      <Text variant="eyebrow" style={{ color }}>
        {label}
      </Text>
      <View style={styles.miniTop}>
        <Text variant="body20_bold">{avg}g</Text>
        <DeltaChip pct={deltaPct} small/>
      </View>
      <MiniBars bars={barsFor(sel)} color={color} small />
    </Card>
  );

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: headerH + 8 }]}
        scrollIndicatorInsets={{ top: headerH }}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <Animated.View entering={FadeIn.duration(150)} style={{ gap: 16 }}>
            {/* hero placeholder */}
            <Card style={styles.hero}>
              <Skeleton width="45%" height={11} radius={4} />
              <Skeleton width={90} height={34} radius={8} />
              <View style={styles.chart}>
                {[0.5, 0.8, 0.4, 1, 0.6, 0.9, 0.55].map((h, i) => (
                  <View key={i} style={styles.barCol}>
                    <View style={styles.barTrack}>
                      <Skeleton width="100%" height={78 * h} radius={6} />
                    </View>
                    <Skeleton width={8} height={11} radius={3} />
                  </View>
                ))}
              </View>
            </Card>
            {/* carbs + fat grid placeholder */}
            <View style={styles.grid}>
              {[0, 1].map((i) => (
                <Card key={i} style={styles.miniCard}>
                  <Skeleton width="55%" height={11} radius={4} />
                  <Skeleton width={64} height={22} radius={6} />
                  <View style={styles.chartSm}>
                    {[0.6, 0.9, 0.4, 1, 0.7, 0.85, 0.5].map((h, j) => (
                      <View key={j} style={styles.barCol}>
                        <View style={styles.barTrackSm}>
                          <Skeleton width="100%" height={44 * h} radius={6} />
                        </View>
                      </View>
                    ))}
                  </View>
                </Card>
              ))}
            </View>
            {/* calorie chart placeholder */}
            <Card style={styles.hero}>
              <Skeleton width="45%" height={11} radius={4} />
              <Skeleton width={110} height={34} radius={8} />
              <Skeleton width="100%" height={96} radius={10} />
            </Card>
            <Skeleton
              width={130}
              height={16}
              radius={5}
              style={styles.sectionLabel}
            />
            <View style={{ gap: 9 }}>
              {[0, 1, 2, 3].map((i) => (
                <Card key={i} style={styles.dayCard}>
                  <Skeleton width={44} height={44} radius={10} />
                  <View style={{ flex: 1, gap: 7 }}>
                    <Skeleton width="55%" height={13} radius={4} />
                    <Skeleton width="38%" height={11} radius={4} />
                  </View>
                  <Skeleton width={42} height={14} radius={4} />
                </Card>
              ))}
            </View>
          </Animated.View>
        ) : (
          <>
            {/* avg protein hero */}
            <Animated.View entering={FadeInDown.duration(260)}>
              <Card style={styles.hero}>
                <View style={styles.heroTop}>
                  <View>
                    <Text
                      variant="eyebrow"
                      style={{ color: theme.colors.macro.protein }}
                    >
                      {t("history.avgProteinPerDay")}
                    </Text>
                    <Text variant="bigNum" style={{ marginTop: 0 }}>
                      {protein.avg}g
                    </Text>
                  </View>
                  <DeltaChip pct={protein.deltaPct} />
                </View>
                <MiniBars
                  bars={barsFor((s) => s.protein)}
                  color={theme.colors.macro.protein}
                />
              </Card>
            </Animated.View>

            {/* carbs + fat grid */}
            <Animated.View
              entering={FadeInDown.delay(60).duration(260)}
              style={styles.grid}
            >
              <MacroMini
                label={t("history.avgCarbs")}
                avg={carbs.avg}
                deltaPct={carbs.deltaPct}
                color={theme.colors.macro.carbs}
                sel={(s) => s.carbs}
              />
              <MacroMini
                label={t("history.avgFat")}
                avg={fat.avg}
                deltaPct={fat.deltaPct}
                color={theme.colors.macro.fat}
                sel={(s) => s.fat}
              />
            </Animated.View>

            {/* calorie line chart */}
            <Animated.View entering={FadeInDown.delay(120).duration(260)}>
              <Card style={styles.hero}>
                <View style={styles.heroTop}>
                  <View>
                    <Text
                      variant="eyebrow"
                      style={{ color: theme.colors.accent.volt }}
                    >
                      {t("history.avgCaloriesPerDay")}
                    </Text>
                    <Text variant="bigNum" style={{ marginTop: 4 }}>
                      {kcal.avg.toLocaleString()}
                    </Text>
                  </View>
                  <DeltaChip pct={kcal.deltaPct} />
                </View>
                <AreaChart data={kcalSeries} target={kcalTarget} height={43} />
                <View style={styles.legendRow}>
                  {/* <View style={styles.legendTick} /> */}
                  <Text variant="body12_medium" style={styles.barLabel}>
                    {t("history.targetKcal", {
                      value: kcalTarget.toLocaleString(),
                    })}
                  </Text>
                </View>
              </Card>
            </Animated.View>

            <Text variant="body16_bold" style={styles.sectionLabel}>
              {t("history.dailyBreakdown")}
            </Text>

            {breakdown.length === 0 ? (
              <Card style={styles.dayCard}>
                <Text
                  variant="body14_medium"
                  style={{ color: theme.colors.text.secondary }}
                >
                  {t("history.noMealsRange")}
                </Text>
              </Card>
            ) : (
              <View style={{ gap: 9 }}>
                {breakdown.map((day, i) => {
                  const hitTarget = day.protein >= proteinTarget;
                  const shortfall = proteinTarget - day.protein;
                  const label = parseDay(day.date).toLocaleDateString(
                    LOCALE_TAG[language],
                    {
                      weekday: "long",
                      month: "short",
                      day: "numeric",
                    },
                  );
                  const note = hitTarget
                    ? t("history.hitTarget", { grams: day.protein })
                    : t("history.short", { grams: day.protein, shortfall });
                  return (
                    <Animated.View
                      key={day.date}
                      entering={FadeInDown.delay(60 + i * 40).duration(260)}
                    >
                      <Pressable
                        onPress={() =>
                          router.push({
                            pathname: "/day-log",
                            params: { date: day.date },
                          })
                        }
                      >
                        <Card style={styles.dayCard}>
                          {day.lastPhotoUrl ? (
                            <MealImage
                              uri={day.lastPhotoUrl}
                              cacheKey={day.lastPhotoKey}
                              style={styles.thumb}
                            />
                          ) : (
                            <LinearGradient
                              colors={thumbFor(day.date)}
                              style={styles.thumb}
                            />
                          )}
                          <View style={{ flex: 1 }}>
                            <Text
                              variant="body14_bold"
                              style={{ color: theme.colors.text.primary }}
                            >
                              {label}
                            </Text>
                            <Text variant="body12_medium" style={styles.daySub}>
                              {note}
                            </Text>
                          </View>
                          {hitTarget && (
                            <Ionicons
                              name="checkmark"
                              size={18}
                              color={theme.colors.accent.volt}
                            />
                          )}
                          <Text
                            variant="body14_bold"
                            style={{
                              color: hitTarget
                                ? theme.colors.text.primary
                                : theme.colors.text.secondary,
                              fontVariant: ["tabular-nums"],
                            }}
                          >
                            {day.kcal.toLocaleString()}
                          </Text>
                        </Card>
                      </Pressable>
                    </Animated.View>
                  );
                })}
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* pinned header — content scrolls under the fading blur */}
      <Animated.View
        entering={FadeIn.duration(150)}
        onLayout={(e) => setHeaderH(e.nativeEvent.layout.height)}
        style={styles.headerWrap}
      >
        <HeaderBlur />
        <View style={[styles.headerRow, { paddingTop: insets.top + 8 }]}>
          <Text variant="screenTitle">{t("history.title")}</Text>
          <View style={{ width: 140 }}>
            <SegmentedControl
              options={["Week", "Month"]}
              value={range}
              onChange={setRange}
              getLabel={(opt) =>
                opt === "Week" ? t("history.week") : t("history.month")
              }
            />
          </View>
        </View>
      </Animated.View>
    </View>
  );
};
