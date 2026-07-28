import { useCallback, useEffect, useState, type ComponentProps } from "react";
import { Platform, Pressable, View } from "react-native";
import Animated from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/context/ThemeContext";
import { useSession } from "@/context/SessionProvider";
import { Text } from "@/components/Text/Text";
import { Card } from "@/components/Card/Card";
import { Button } from "@/components/Button/Button";
import { Stepper } from "@/screens/Onboarding/components/Stepper";
import { createWeightLog, getWeightLogs, localDateToday } from "@/lib/api";
import { posthog } from "@/lib/posthog";
import { weighInCardStyles } from "./WeighInCard.styles";

/** Days since the last weigh-in before the card offers itself again. */
const NUDGE_AFTER_DAYS = 7;
/** "Not now" hides the card on Home for this long. */
const SNOOZE_DAYS = 7;
/** Local date (YYYY-MM-DD) before which the card stays hidden on Home. */
const SNOOZE_KEY = "weighin_card_snoozed_until";

const round1 = (n: number) => Math.round(n * 10) / 10;
const parseDay = (s: string) => new Date(`${s}T00:00:00`);
const daysSince = (localDate: string) =>
  Math.round(
    (parseDay(localDateToday()).getTime() - parseDay(localDate).getTime()) /
      86_400_000,
  );
const shiftToday = (days: number) => {
  const d = parseDay(localDateToday());
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-CA");
};

/**
 * Weekly weigh-in nudge. Renders nothing unless the user is due (no weigh-in in
 * the last week), so Home stays quiet for anyone already weighing in regularly.
 *
 * Weight is entered in kg — every other screen defaults to metric too, and the
 * lb/kg toggle lives on the full weight-history screen this links out to.
 */
interface Props {
  /** Reanimated entering animation, applied to the card's own wrapper. */
  entering?: ComponentProps<typeof Animated.View>["entering"];
}

export const WeighInCard = ({ entering }: Props) => {
  const { theme } = useTheme();
  const styles = weighInCardStyles(theme);
  const { t } = useTranslation();
  const { profile, refreshProfile } = useSession();

  // null = still loading; the card must not flash in before we know the answer.
  const [sinceDays, setSinceDays] = useState<number | null>(null);
  const [weightKg, setWeightKg] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const [saved, setSaved] = useState(false);
  // undefined = snooze not read yet; null = not snoozed.
  const [snoozedUntil, setSnoozedUntil] = useState<string | null | undefined>();

  const load = useCallback(async () => {
    try {
      const logs = await getWeightLogs();
      const latest = logs.length ? logs[logs.length - 1] : null;
      setSinceDays(latest ? daysSince(latest.localDate) : Infinity);
      setWeightKg((prev) => prev ?? latest?.weightKg ?? profile?.weightKg ?? 80);
    } catch {
      // A failed fetch must never render a wrong nudge — stay hidden.
      setSinceDays(null);
    }
  }, [profile?.weightKg]);

  useEffect(() => {
    load();
    AsyncStorage.getItem(SNOOZE_KEY)
      .then((v) => setSnoozedUntil(v))
      .catch(() => setSnoozedUntil(null));
  }, [load]);

  const snoozed = snoozedUntil === undefined ||
    (snoozedUntil != null && localDateToday() < snoozedUntil);
  const due = sinceDays != null && sinceDays >= NUDGE_AFTER_DAYS && !snoozed;

  useEffect(() => {
    if (!due || saved) return;
    // Infinity isn't JSON — send null for "never weighed in".
    posthog.capture("weighin_card_shown", {
      since_days: Number.isFinite(sinceDays) ? sinceDays : null,
      ever_weighed: Number.isFinite(sinceDays),
    });
  }, [due, saved, sinceDays]);

  if (!due || saved || weightKg == null) return null;

  const save = async () => {
    setSaving(true);
    setError(false);
    try {
      await createWeightLog(round1(weightKg));
      posthog.capture("weighin_submitted", { source: "home_card" });
      if (Platform.OS === "ios")
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      // Weigh-ins recompute macro targets server-side; pull the new ones.
      await refreshProfile();
      setSaved(true);
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  };

  // "Not now" only hides the card on Home — weight tracking itself is untouched,
  // and the nudge comes back after a week rather than being gone for good.
  const dismiss = async () => {
    const until = shiftToday(SNOOZE_DAYS);
    posthog.capture("weighin_card_dismissed", {
      since_days: Number.isFinite(sinceDays) ? sinceDays : null,
      until,
    });
    if (Platform.OS === "ios") Haptics.selectionAsync();
    setSnoozedUntil(until);
    AsyncStorage.setItem(SNOOZE_KEY, until).catch(() => {});
  };

  return (
    <Animated.View entering={entering}>
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons
            name="trending-up"
            size={16}
            color={theme.colors.accent.volt}
          />
          <Text variant="body16_bold" style={{ color: theme.colors.text.primary }}>
            {t("home.weighInTitle")}
          </Text>
        </View>
        <Pressable
          onPress={() => router.push("/weight-history")}
          hitSlop={8}
          style={styles.trendLink}
        >
          <Text variant="body12_medium" style={{ color: theme.colors.text.tertiary }}>
            {t("home.weighInTrend")}
          </Text>
          <Ionicons
            name="chevron-forward"
            size={12}
            color={theme.colors.text.tertiary}
          />
        </Pressable>
      </View>

      <Text variant="body12_medium" style={styles.sub}>
        {sinceDays === Infinity
          ? t("home.weighInNever")
          : t("home.weighInSince", { count: sinceDays as number })}
      </Text>

      <Stepper
        value={weightKg}
        unit={t("units.kg")}
        step={0.1}
        min={30}
        max={300}
        format={(v) => v.toFixed(1)}
        onChange={(v) => setWeightKg(round1(v))}
      />

      {error ? (
        <Text variant="error" style={styles.error}>
          {t("home.weighInError")}
        </Text>
      ) : null}

      <View style={styles.actions}>
        <Button onPress={save} loading={saving}>
          {saving ? t("common.saving") : t("home.weighInSave")}
        </Button>
        <Button variant="ghost" onPress={dismiss} disabled={saving}>
          {t("home.weighInDismiss")}
        </Button>
      </View>
    </Card>
    </Animated.View>
  );
};
