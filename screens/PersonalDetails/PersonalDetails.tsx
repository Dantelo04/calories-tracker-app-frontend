import { useState } from "react";
import { Platform, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/context/ThemeContext";
import { useSession } from "@/context/SessionProvider";
import { authClient } from "@/lib/auth-client";
import { Text } from "@/components/Text/Text";
import { Button } from "@/components/Button/Button";
import { Card } from "@/components/Card/Card";
import { Input } from "@/components/Input/Input";
import { saveProfile, type ProfileInput } from "@/lib/api";
import { feetInchesToCm } from "@/lib/units";
import type { UnitSystem } from "@/lib/units";
import { Stepper } from "@/screens/Onboarding/components/Stepper";
import { personalDetailsStyles } from "./PersonalDetails.styles";

export const PersonalDetails = () => {
  const { theme } = useTheme();
  const styles = personalDetailsStyles(theme);
  const { t } = useTranslation();
  const { user, profile, refreshProfile, refreshSession } = useSession();

  const [name, setName] = useState(user?.name ?? "");
  const [age, setAge] = useState(profile?.age ?? 25);
  const [heightCm, setHeightCm] = useState(profile?.heightCm ?? 175);
  const [units, setUnits] = useState<UnitSystem>("metric");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const imperial = units === "imperial";

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const trimmed = name.trim();
      if (trimmed && trimmed !== user?.name) {
        await authClient.updateUser({ name: trimmed });
      }
      if (profile) {
        const input: ProfileInput = {
          sex: profile.sex,
          age,
          heightCm: Math.round(heightCm),
          weightKg: profile.weightKg,
          activityLevel: profile.activityLevel,
          goal: profile.goal,
          pace: profile.pace,
          macroSplit: profile.macroSplit,
          ...(profile.targetWeightKg != null ? { targetWeightKg: profile.targetWeightKg } : {}),
          ...(profile.customMacros
            ? {
                customMacros: true,
                proteinG: profile.proteinG,
                carbsG: profile.carbsG,
                fatG: profile.fatG,
              }
            : { customMacros: false }),
        };
        await saveProfile(input);
      }
      await Promise.all([refreshProfile(), refreshSession()]);
      if (Platform.OS === "ios")
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch {
      setSaving(false);
      setError(t("personalDetails.saveError"));
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="chevron-back" size={20} color={theme.colors.text.primary} />
        </Pressable>
        <Text variant="h3_extraBold" style={styles.topTitle}>
          {t("personalDetails.title")}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* name */}
        <View style={styles.section}>
          <Text variant="eyebrow" style={styles.sectionLabel}>{t("personalDetails.name")}</Text>
          <Input
            value={name}
            onChangeText={setName}
            placeholder={t("personalDetails.namePlaceholder")}
            autoCapitalize="words"
            returnKeyType="done"
          />
        </View>

        {/* email (read-only) */}
        <View style={styles.section}>
          <Text variant="eyebrow" style={styles.sectionLabel}>{t("personalDetails.email")}</Text>
          <Card style={styles.readonlyRow}>
            <Text variant="body14_medium" style={{ color: theme.colors.text.secondary }} selectable>
              {user?.email ?? "—"}
            </Text>
          </Card>
        </View>

        {/* body */}
        <View style={styles.section}>
          <Text variant="eyebrow" style={styles.sectionLabel}>{t("personalDetails.body")}</Text>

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
                    style={{ color: active ? theme.colors.basic.black : theme.colors.text.secondary }}
                  >
                    {u === "metric" ? t("units.cm") : t("units.ftIn")}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Card style={styles.stepperCard}>
            <Stepper label={t("personalDetails.age")} value={age} unit={t("units.yrs")} min={13} max={100} onChange={setAge} />
          </Card>

          <Card style={styles.stepperCard}>
            {imperial ? (
              <Stepper
                label={t("personalDetails.height")}
                value={Math.round(heightCm / 2.54)}
                step={1}
                min={48}
                max={96}
                format={(totalIn) => `${Math.floor(totalIn / 12)}'${totalIn % 12}"`}
                onChange={(totalIn) =>
                  setHeightCm(feetInchesToCm(Math.floor(totalIn / 12), totalIn % 12))
                }
              />
            ) : (
              <Stepper
                label={t("personalDetails.height")}
                value={Math.round(heightCm)}
                unit={t("units.cm")}
                min={120}
                max={250}
                onChange={setHeightCm}
              />
            )}
          </Card>
        </View>

        {error ? (
          <Text variant="body12_medium" style={{ color: theme.colors.danger, marginHorizontal: 2 }}>
            {error}
          </Text>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        <Button onPress={save} disabled={saving}>
          {saving ? t("common.saving") : t("common.save")}
        </Button>
      </View>
    </SafeAreaView>
  );
};
