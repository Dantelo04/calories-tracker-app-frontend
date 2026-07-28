import { useCallback, useState } from "react";
import { View } from "react-native";
import Animated from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect } from "expo-router";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/context/ThemeContext";
import { useNutrition } from "@/context/NutritionProvider";
import { getDailySummaries, localDateToday } from "@/lib/api";
import { Text } from "@/components/Text/Text";
import { Card } from "@/components/Card/Card";
import { HeaderBlur } from "@/components/HeaderBlur/HeaderBlur";
import { useEntrance } from "@/lib/motion";
import { streakStyles } from "./Streak.styles";

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];
const EMPTY_WEEK = ["none", "none", "none", "none", "none", "none", "none"] as const;
const DAY_MS = 86_400_000;

interface Stats {
  best: number;
  totalDays: number;
}

/** Longest consecutive run of logged days + total logged days, from summaries. */
function computeStats(loggedDates: string[]): Stats {
  if (loggedDates.length === 0) return { best: 0, totalDays: 0 };
  const sorted = [...new Set(loggedDates)].sort();
  let best = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = Date.parse(`${sorted[i - 1]}T00:00:00`);
    const cur = Date.parse(`${sorted[i]}T00:00:00`);
    run = cur - prev === DAY_MS ? run + 1 : 1;
    if (run > best) best = run;
  }
  return { best, totalDays: sorted.length };
}

function yearAgo(): string {
  const d = new Date();
  d.setDate(d.getDate() - 365);
  return d.toLocaleDateString("en-CA");
}

export const Streak = () => {
  const { theme } = useTheme();
  const styles = streakStyles(theme);
  const { t } = useTranslation();
  const { streak, refresh } = useNutrition();
  const insets = useSafeAreaInsets();
  const [stats, setStats] = useState<Stats>({ best: 0, totalDays: 0 });
  const { section, entranceKey, containerStyle } = useEntrance();

  useFocusEffect(
    useCallback(() => {
      refresh();
      getDailySummaries(yearAgo(), localDateToday())
        .then((days) =>
          setStats(computeStats(days.filter((d) => d.count > 0).map((d) => d.date)))
        )
        .catch(() => {});
    }, [refresh])
  );

  const count = streak?.count ?? 0;
  const nextMilestone = streak?.nextMilestone ?? 7;
  const week = streak?.week ?? EMPTY_WEEK;
  const toGo = nextMilestone - count;
  const weekLogged = week.filter((s) => s === "logged").length;
  const best = Math.max(stats.best, count);

  return (
    <View style={styles.screen}>
      <LinearGradient
        pointerEvents="none"
        style={styles.glow}
        colors={["rgba(198,255,58,0.22)", "rgba(198,255,58,0.04)", "rgba(198,255,58,0)"]}
        locations={[0, 0.55, 1]}
      />

      <Animated.ScrollView
        style={[styles.scroll, containerStyle]}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
      <View key={entranceKey} style={{ alignSelf: "stretch", alignItems: "center" }}>
      <Animated.View entering={section(0)} style={styles.ring}>
        <Ionicons name="flame" size={58} color={theme.colors.accent.volt} />
      </Animated.View>

      <Animated.View entering={section(0)} style={{ alignItems: "center" }}>
        <Text variant="display_800" style={styles.count}>
          {count}
        </Text>
        <Text variant="body18_bold" style={{ color: theme.colors.text.primary }}>
          {t("streak.dayStreak")}
        </Text>
        <Text variant="body14_medium" style={styles.subtitle}>
          {count === 0 ? t("streak.keepAliveZero") : t("streak.keepAlive")}
        </Text>
      </Animated.View>

      {/* week heat row */}
      <Animated.View entering={section(1)} style={styles.week}>
        {week.map((state, i) => (
          <View key={i} style={styles.dayCol}>
            <View
              style={[
                styles.daySquare,
                state === "logged" && { backgroundColor: theme.colors.accent.volt },
                state === "today" && {
                  backgroundColor: theme.colors.accent.dim,
                  borderWidth: 1.5,
                  borderColor: theme.colors.accent.volt,
                  borderStyle: "dashed",
                },
              ]}
            />
            <Text
              variant="body12_medium"
              style={{
                color:
                  state === "today"
                    ? theme.colors.accent.volt
                    : theme.colors.text.tertiary,
              }}
            >
              {DAYS[i]}
            </Text>
          </View>
        ))}
      </Animated.View>

      {/* stat tiles */}
      <Animated.View entering={section(2)} style={styles.statRow}>
        <View style={styles.statTile}>
          <Text variant="h3_extraBold" style={styles.statValue}>
            {best}
          </Text>
          <Text variant="body12_medium" style={styles.statLabel}>
            {t("streak.bestStreak")}
          </Text>
        </View>
        <View style={styles.statTile}>
          <Text variant="h3_extraBold" style={styles.statValue}>
            {stats.totalDays}
          </Text>
          <Text variant="body12_medium" style={styles.statLabel}>
            {t("streak.daysLogged")}
          </Text>
        </View>
        <View style={styles.statTile}>
          <Text variant="h3_extraBold" style={styles.statValue}>
            {weekLogged}/7
          </Text>
          <Text variant="body12_medium" style={styles.statLabel}>
            {t("streak.thisWeek")}
          </Text>
        </View>
      </Animated.View>

      <Animated.View entering={section(3)}>
      <Card style={styles.milestone}>
        <View style={styles.milestoneIcon}>
          <Ionicons name="star" size={20} color={theme.colors.macro.fat} />
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="body14_bold" style={{ color: theme.colors.text.primary }}>
            {t("streak.nextMilestone", { count: nextMilestone })}
          </Text>
          <Text variant="body12_medium" style={{ marginTop: 2 }}>
            {t("streak.toGo", { count: toGo })}
          </Text>
        </View>
      </Card>
      </Animated.View>
      </View>
      </Animated.ScrollView>

      {/* top blur strip — content dissolves under the status bar */}
      <View
        pointerEvents="none"
        style={[styles.topBlur, { height: insets.top + 26 }]}
      >
        <HeaderBlur fadeStart={0.35} />
      </View>
    </View>
  );
};
