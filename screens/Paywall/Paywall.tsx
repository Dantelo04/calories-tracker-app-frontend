import { useEffect, useState } from "react";
import { Alert, Linking, Pressable, ScrollView, View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/context/ThemeContext";
import { useSession } from "@/context/SessionProvider";
import { useSubscription } from "@/context/SubscriptionProvider";
import { Text } from "@/components/Text/Text";
import { Button } from "@/components/Button/Button";
import { HeaderBlur } from "@/components/HeaderBlur/HeaderBlur";
import { getOfferingPrices, type OfferingPrices, type Plan } from "@/lib/purchases";
import { scheduleTrialReminder } from "@/lib/notifications";
import { usePostHog } from "posthog-react-native";
import { paywallStyles } from "./Paywall.styles";

const PRIVACY_URL = "https://macro.app/privacy";
const TERMS_URL =
  "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/";

// Fallback prices shown until RevenueCat returns store-accurate strings (or when
// RevenueCat is unconfigured, e.g. Expo Go).
const FALLBACK = { monthly: "$9.99", yearly: "$29.99" };

const openLegal = (url: string) => Linking.openURL(url).catch(() => {});

// Timeline steps mirror the reference: unlock today, reminder day 2, billing day 3.
const TIMELINE = [
  { key: "today", icon: "lock-open" as const, filled: true },
  { key: "reminder", icon: "notifications" as const, filled: true },
  { key: "billing", icon: "crown" as const, filled: false },
] as const;

// Benefits shown for the monthly plan (no trial) in place of the trial timeline,
// so the no-trial state still communicates what a subscription unlocks.
const BENEFITS = ["scan", "log", "progress"] as const;

export const Paywall = () => {
  const { theme } = useTheme();
  const styles = paywallStyles(theme);
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { refreshProfile } = useSession();
  const { purchase, restore } = useSubscription();
  const posthog = usePostHog();

  const [selected, setSelected] = useState<Plan>("yearly");
  const [prices, setPrices] = useState<OfferingPrices>({
    monthly: null,
    yearly: null,
  });
  const [busy, setBusy] = useState(false);

  // Pull real store prices; falls back to the defaults above when unavailable.
  useEffect(() => {
    let alive = true;
    posthog.capture("paywall_viewed");
    getOfferingPrices()
      .then((p) => {
        if (alive) setPrices(p);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const monthlyPrice = prices.monthly?.priceString ?? FALLBACK.monthly;
  const yearlyPrice = prices.yearly?.priceString ?? FALLBACK.yearly;

  // Only the yearly plan carries the 3-day free trial; the monthly plan bills
  // immediately. Drive the trial-specific copy/UI off the selected plan so the
  // flow never implies a trial the monthly plan doesn't have.
  const hasTrial = selected === "yearly";

  const onBuy = async () => {
    if (busy) return;
    setBusy(true);
    posthog.capture("subscription_started", { plan: selected });
    try {
      const outcome = await purchase(selected);
      if (outcome.status === "cancelled") {
        posthog.capture("subscription_cancelled", { plan: selected });
        return;
      }
      posthog.capture("subscription_completed", { plan: selected });
      Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Success
      ).catch(() => {});
      // Trial reminder + first-run camera tour, then dismiss the paywall now that
      // the user is Pro.
      await scheduleTrialReminder(
        t("paywall.notif.title"),
        t("paywall.notif.body")
      );
      await AsyncStorage.setItem("show_camera_tour", "1");
      await refreshProfile();
      router.back();
    } catch (e) {
      const msg = e instanceof Error ? e.message : t("paywall.purchaseError");
      posthog.capture("subscription_failed", { plan: selected, error: msg });
      Alert.alert(t("paywall.purchaseErrorTitle"), msg);
    } finally {
      setBusy(false);
    }
  };

  const onRestore = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const restored = await restore();
      if (restored) {
        posthog.capture("subscription_restored");
        await refreshProfile();
        router.back();
      } else {
        Alert.alert(t("paywall.restoreNoneTitle"), t("paywall.restoreNone"));
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : t("paywall.purchaseError");
      Alert.alert(t("paywall.purchaseErrorTitle"), msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.screen}>
      <LinearGradient
        colors={[theme.colors.accent.dim, "rgba(198,255,58,0.04)", "transparent"]}
        locations={[0, 0.45, 1]}
        style={styles.glow}
        pointerEvents="none"
      />

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Dismiss — paywall is opt-in (shown on scan), so users can close it. */}
        <Pressable
          style={styles.signOut}
          onPress={() => {
            posthog.capture("paywall_dismissed");
            router.back();
          }}
          hitSlop={10}
        >
          <Ionicons name="close" size={26} color={theme.colors.text.tertiary} />
        </Pressable>

        <Text variant="h2_extraBold" style={styles.headline}>
          {hasTrial ? t("paywall.trialHeadline") : t("paywall.proHeadline")}
        </Text>

        {/* Timeline — only meaningful for the trial (yearly) plan. */}
        {hasTrial && (
        <View style={styles.timeline}>
          {TIMELINE.map((step, i) => {
            const isLast = i === TIMELINE.length - 1;
            const iconColor = step.filled
              ? theme.colors.basic.black
              : theme.colors.accent.volt;
            return (
              <View key={step.key} style={styles.stepRow}>
                <View style={styles.stepLeft}>
                  <View
                    style={[
                      styles.stepBadge,
                      step.filled ? styles.stepBadgeFilled : styles.stepBadgeHollow,
                    ]}
                  >
                    {step.icon === "crown" ? (
                      <MaterialCommunityIcons name="crown" size={20} color={iconColor} />
                    ) : (
                      <Ionicons name={step.icon} size={20} color={iconColor} />
                    )}
                  </View>
                  {!isLast && <View style={styles.stepLine} />}
                </View>

                <View style={[styles.stepBody, isLast && styles.stepBodyLast]}>
                  <Text variant="body18_bold" style={{ color: theme.colors.text.primary }}>
                    {t(`paywall.timeline.${step.key}.title` as any)}
                  </Text>
                  {!isLast && (
                    <Text variant="body14_medium" style={styles.stepSub}>
                      {t(`paywall.timeline.${step.key}.body` as any)}
                    </Text>
                  )}
                </View>
              </View>
            );
          })}
        </View>
        )}

        {/* Benefits — the monthly plan has no timeline, so surface what Pro unlocks. */}
        {!hasTrial && (
          <View style={styles.benefits}>
            {BENEFITS.map((key) => (
              <View key={key} style={styles.benefitRow}>
                <View style={styles.benefitCheck}>
                  <Ionicons
                    name="checkmark-sharp"
                    size={18}
                    color={theme.colors.basic.black}
                  />
                </View>
                <Text variant="body16_medium" style={styles.benefitText}>
                  {t(`paywall.benefits.${key}` as any)}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Plans — Monthly + Yearly side by side */}
        <View style={styles.plans}>
          <PlanCard
            styles={styles}
            theme={theme}
            active={selected === "monthly"}
            onPress={() => setSelected("monthly")}
            title={t("paywall.plans.monthly.title")}
            price={monthlyPrice}
            terms={t("paywall.plans.monthly.terms", { price: monthlyPrice })}
          />
          <PlanCard
            styles={styles}
            theme={theme}
            active={selected === "yearly"}
            onPress={() => setSelected("yearly")}
            title={t("paywall.plans.yearly.title")}
            price={yearlyPrice}
            badge={t("paywall.trialBadge")}
            terms={t("paywall.plans.yearly.terms", { price: yearlyPrice })}
          />
        </View>

        {/* No payment due — only true for the trial (yearly) plan. */}
        {hasTrial && (
          <View style={styles.noPayment}>
            <Ionicons name="checkmark-sharp" size={18} color={theme.colors.text.primary} />
            <Text variant="body16_bold" style={{ color: theme.colors.text.primary }}>
              {t("paywall.noPaymentDue")}
            </Text>
          </View>
        )}

        {/* CTA */}
        <View style={styles.ctaBlock}>
          <Button onPress={onBuy} loading={busy}>
            {hasTrial ? t("paywall.startTrialCta") : t("paywall.subscribeCta")}
          </Button>
        </View>

        {/* Footer */}
        <Pressable style={styles.alreadyRow} onPress={onRestore} disabled={busy} hitSlop={8}>
          <Text variant="body14_bold" style={{ color: theme.colors.text.secondary }}>
            {t("paywall.alreadyPurchased")}
          </Text>
        </Pressable>

        <Text variant="body12_medium" style={styles.disclaimer}>
          {hasTrial
            ? t("paywall.billingDisclaimer", { price: yearlyPrice })
            : t("paywall.monthlyDisclaimer", { price: monthlyPrice })}
        </Text>

        <View style={styles.legalRow}>
          <Pressable onPress={() => openLegal(TERMS_URL)} hitSlop={8}>
            <Text variant="body12_medium" style={styles.legalLink}>
              {t("paywall.terms")}
            </Text>
          </Pressable>
          <Text variant="body12_medium" style={styles.legalDot}>·</Text>
          <Pressable onPress={() => openLegal(PRIVACY_URL)} hitSlop={8}>
            <Text variant="body12_medium" style={styles.legalLink}>
              {t("paywall.privacy")}
            </Text>
          </Pressable>
          <Text variant="body12_medium" style={styles.legalDot}>·</Text>
          <Pressable onPress={onRestore} disabled={busy} hitSlop={8}>
            <Text variant="body12_medium" style={styles.legalLink}>
              {t("paywall.restore")}
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Pinned top blur — content fades under the status bar as it scrolls. */}
      <View
        style={[styles.headerBlur, { height: insets.top + 16 }]}
        pointerEvents="none"
      >
        <HeaderBlur />
      </View>
    </View>
  );
};

// ---------------------------------------------------------------------------

function PlanCard({
  styles,
  theme,
  active,
  onPress,
  title,
  price,
  badge,
  terms,
}: {
  styles: ReturnType<typeof paywallStyles>;
  theme: ReturnType<typeof useTheme>["theme"];
  active: boolean;
  onPress: () => void;
  title: string;
  price: string;
  badge?: string;
  terms?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.planCard, active && styles.planCardActive]}
    >
      {badge ? (
        <View style={styles.planBadge}>
          <Text variant="body12_bold" style={styles.planBadgeText}>
            {badge}
          </Text>
        </View>
      ) : null}

      <View style={styles.planHeader}>
        <Text variant="body16_bold" style={{ color: theme.colors.text.primary }}>
          {title}
        </Text>
        <View style={[styles.check, active && styles.checkActive]}>
          {active && (
            <Ionicons name="checkmark-sharp" size={13} color={theme.colors.basic.black} />
          )}
        </View>
      </View>

      <View style={styles.priceRow}>
        <Text
          variant="h3_extraBold"
          style={{ color: active ? theme.colors.accent.volt : theme.colors.text.primary }}
        >
          {price}
        </Text>
      </View>

      {terms ? (
        <Text variant="body12_medium" style={styles.planTerms}>
          {terms}
        </Text>
      ) : null}
    </Pressable>
  );
}
