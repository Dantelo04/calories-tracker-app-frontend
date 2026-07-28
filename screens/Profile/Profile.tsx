import { Alert, Linking, Modal, Pressable, View } from "react-native";
import { useState } from "react";
import Animated from "react-native-reanimated";
import { Image } from "expo-image";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/context/ThemeContext";
import { useI18n } from "@/context/I18nProvider";
import { LANGUAGES } from "@/lib/i18n/languages";
import { Text } from "@/components/Text/Text";
import { Card } from "@/components/Card/Card";
import { Button } from "@/components/Button/Button";
import { HeaderBlur } from "@/components/HeaderBlur/HeaderBlur";
import { useSession } from "@/context/SessionProvider";
import { useSubscription } from "@/context/SubscriptionProvider";
import { dailyTargets } from "@/lib/mock-data";
import { useEntrance } from "@/lib/motion";
import { SettingsRow } from "./components/SettingsRow";
import { profileStyles } from "./Profile.styles";

const SUPPORT_EMAIL = "danterivadi.work@gmail.com";
// Keep in sync with screens/Paywall/Paywall.tsx.
const TERMS_URL =
  "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/";
const PRIVACY_URL = "https://macro.app/privacy";

export const Profile = () => {
  const { theme } = useTheme();
  const styles = profileStyles(theme);
  const { t } = useTranslation();
  const { language } = useI18n();
  const languageLabel = LANGUAGES.find((l) => l.code === language)?.label;
  const { user, profile, signOut, deleteAccount, isLoading } = useSession();
  const { isPro } = useSubscription();
  const { section, entranceKey, containerStyle } = useEntrance();
  const insets = useSafeAreaInsets();
  const [headerH, setHeaderH] = useState(insets.top + 50);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const targets = {
    kcal: profile?.calories ?? dailyTargets.kcal,
    protein: profile?.proteinG ?? dailyTargets.macros.protein,
    carbs: profile?.carbsG ?? dailyTargets.macros.carbs,
    fat: profile?.fatG ?? dailyTargets.macros.fat,
  };

  const mailTo = (subject: string) =>
    Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`);

  const comingSoon = (feature: string) =>
    Alert.alert(feature, t("profile.comingSoon"));

  const openLegal = (url: string) => Linking.openURL(url).catch(() => {});

  const targetRows = [
    { label: t("editGoals.calories"), value: `${targets.kcal.toLocaleString()} kcal`, color: theme.colors.text.primary },
    { label: t("macros.protein"), value: `${targets.protein}g`, color: theme.colors.macro.protein },
    { label: t("macros.carbs"), value: `${targets.carbs}g`, color: theme.colors.macro.carbs },
    { label: t("macros.fat"), value: `${targets.fat}g`, color: theme.colors.macro.fat },
  ];

  return (
    <View style={styles.screen}>
      <Animated.ScrollView
        style={[containerStyle]}
        contentContainerStyle={[styles.content, { paddingTop: headerH + 8 }]}
        scrollIndicatorInsets={{ top: headerH }}
        showsVerticalScrollIndicator={false}
      >
      <View key={entranceKey} style={{ gap: 14 }}>
      {/* user — taps into personal details */}
      <Animated.View entering={section(1)}>
      <Pressable onPress={() => router.push("/personal-details")}>
        <Card style={styles.userCard}>
          {user?.image ? (
            <Image source={{ uri: user.image }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <Ionicons name="person" size={26} color={theme.colors.basic.black} />
            </View>
          )}
          <View style={{ flex: 1 }}>
            <View style={styles.nameRow}>
              <Text variant="body16_bold" style={{ color: theme.colors.text.primary }}>
                {user?.name ?? t("profile.athlete")}
              </Text>
              {isPro && (
                <View style={styles.proBadge}>
                  <Text variant="body12_bold" style={{ color: theme.colors.basic.black }}>
                    PRO
                  </Text>
                </View>
              )}
            </View>
            <Text variant="body12_medium" selectable style={{ marginTop: 2 }}>
              {user?.email ?? ""}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={theme.colors.text.tertiary} />
        </Card>
      </Pressable>
      </Animated.View>

      {/* upgrade */}
      {!isPro && (
      <Animated.View entering={section(2)}>
        <Pressable onPress={() => router.push("/paywall")}>
          <Card accent style={styles.upgradeCard}>
            <View style={styles.upgradeIcon}>
              <MaterialCommunityIcons name="crown" size={18} color={theme.colors.basic.black} />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="body14_bold" style={{ color: theme.colors.text.primary }}>
                {t("profile.upgradeTitle")}
              </Text>
              <Text variant="body12_medium" style={{ marginTop: 2 }}>
                {t("profile.upgradeSub")}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.colors.text.secondary} />
          </Card>
        </Pressable>
      </Animated.View>
      )}

      {/* daily targets summary */}
      {/* <Animated.View entering={section(3)} style={styles.sectionHeaderRow}>
        <Text variant="eyebrow" style={styles.sectionLabel}>
          DAILY TARGETS
        </Text>
        <Pressable onPress={() => router.push("/edit-goals")} hitSlop={8}>
          <Text variant="body12_bold" style={{ color: theme.colors.accent.volt }}>
            Edit goals
          </Text>
        </Pressable>
      </Animated.View>
      <Animated.View entering={section(3)}>
        <Card style={styles.targetsCard}>
          {targetRows.map((row, i) => (
            <View
              key={row.label}
              style={[styles.targetRow, i < targetRows.length - 1 && styles.targetDivider]}
            >
              <Text variant="body14_medium" style={{ color: theme.colors.text.secondary }}>
                {row.label}
              </Text>
              <Text
                variant="body14_bold"
                style={{ color: row.color, fontVariant: ["tabular-nums"] }}
              >
                {row.value}
              </Text>
            </View>
          ))}
        </Card>
      </Animated.View> */}

      {/* account */}
      <Animated.View entering={section(3)}>
        <Text variant="eyebrow" style={styles.sectionLabel}>{t("profile.account")}</Text>
        <Card style={styles.groupCard}>
          <SettingsRow icon="person-outline" label={t("profile.personalDetails")} onPress={() => router.push("/personal-details")} />
          <SettingsRow icon="options-outline" label={t("profile.preferences")} onPress={() => comingSoon(t("profile.preferences"))} />
          <SettingsRow icon="language-outline" label={t("profile.language")} value={languageLabel} onPress={() => router.push("/language")} last />
        </Card>
      </Animated.View>

      {/* goals & tracking */}
      <Animated.View entering={section(4)}>
        <Text variant="eyebrow" style={styles.sectionLabel}>{t("profile.goalsTracking")}</Text>
        <Card style={styles.groupCard}>
          <SettingsRow icon="restaurant-outline" label={t("profile.editNutrition")} onPress={() => router.push("/edit-goals")} />
          <SettingsRow icon="time-outline" label={t("profile.weightHistory")} onPress={() => router.push("/weight-history")} last />
        </Card>
      </Animated.View>

      {/* support */}
      <Animated.View entering={section(5)}>
        <Text variant="eyebrow" style={styles.sectionLabel}>{t("profile.support")}</Text>
        <Card style={styles.groupCard}>
          <SettingsRow icon="bulb-outline" label={t("profile.requestFeature")} onPress={() => mailTo("Feature request")} />
          <SettingsRow icon="mail-outline" label={t("profile.supportEmail")} onPress={() => mailTo("Support")} last />
        </Card>
      </Animated.View>

      {/* about */}
      <Animated.View entering={section(6)}>
        <Text variant="eyebrow" style={styles.sectionLabel}>{t("profile.about")}</Text>
        <Card style={styles.groupCard}>
          <SettingsRow icon="library-outline" label={t("profile.sources")} onPress={() => router.push("/sources")} />
          <SettingsRow icon="document-text-outline" label={t("profile.terms")} onPress={() => openLegal(TERMS_URL)} />
          <SettingsRow icon="shield-checkmark-outline" label={t("profile.privacy")} onPress={() => openLegal(PRIVACY_URL)} last />
        </Card>
      </Animated.View>

      {/* account actions */}
      <Animated.View entering={section(7)}>
        <Text variant="eyebrow" style={styles.sectionLabel}>{t("profile.accountActions")}</Text>
        <Card style={styles.groupCard}>
          <SettingsRow icon="log-out-outline" label={t("profile.logout")} chevron={false} onPress={signOut} />
          <SettingsRow icon="person-remove-outline" label={t("profile.deleteAccount")} chevron={false} danger onPress={() => setShowDeleteConfirm(true)} last />
        </Card>
      </Animated.View>

      <Modal
        visible={showDeleteConfirm}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDeleteConfirm(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <Text variant="body16_bold" style={{ color: theme.colors.text.primary, textAlign: "center" }}>
              {t("profile.deleteAccountTitle")}
            </Text>
            <Text variant="body14_medium" style={{ color: theme.colors.text.secondary, textAlign: "center", marginTop: 8 }}>
              {t("profile.deleteAccountBody")}
            </Text>
            <View style={styles.modalActions}>
              <Button variant="ghost" onPress={() => setShowDeleteConfirm(false)} style={{ flex: 1 }}>
                {t("common.cancel")}
              </Button>
              <Pressable
                onPress={async () => {
                  setShowDeleteConfirm(false);
                  await deleteAccount();
                }}
                style={[styles.deleteConfirmBtn, { flex: 1 }]}
                disabled={isLoading}
              >
                <Text variant="body14_medium" style={{ color: theme.colors.danger }}>
                  {t("common.delete")}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
      </View>
      </Animated.ScrollView>

      {/* pinned header — content scrolls under the fading blur */}
      <Animated.View
        entering={section(0)}
        onLayout={(e) => setHeaderH(e.nativeEvent.layout.height)}
        style={styles.headerWrap}
      >
        <HeaderBlur />
        <View style={[styles.headerRow, { paddingTop: insets.top + 8 }]}>
          <Text variant="screenTitle">{t("profile.title")}</Text>
        </View>
      </Animated.View>
    </View>
  );
};
