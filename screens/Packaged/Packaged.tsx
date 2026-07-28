import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/context/ThemeContext";
import { Text } from "@/components/Text/Text";
import { Card } from "@/components/Card/Card";
import { Button } from "@/components/Button/Button";
import { MacroStats } from "@/components/MacroStats/MacroStats";
import { ConfidenceBadge } from "@/components/ConfidenceBadge/ConfidenceBadge";
import { packagedProduct } from "@/lib/mock-data";
import { usePostHog } from "posthog-react-native";
import { packagedStyles } from "./Packaged.styles";

export const Packaged = () => {
  const { theme } = useTheme();
  const styles = packagedStyles(theme);
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const posthog = usePostHog();
  const [servings, setServings] = useState(1);
  const p = packagedProduct;

  const kcal = Math.round(p.perServingKcal * servings);
  const macros = {
    protein: Math.round(p.perServingMacros.protein * servings),
    carbs: Math.round(p.perServingMacros.carbs * servings * 10) / 10,
    fat: Math.round(p.perServingMacros.fat * servings * 10) / 10,
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <ConfidenceBadge confidence={100} label={t("packaged.verified")} />
          <Pressable onPress={() => router.back()}>
            <Ionicons name="close" size={22} color={theme.colors.text.secondary} />
          </Pressable>
        </View>

        <Card style={styles.productCard}>
          <LinearGradient colors={p.thumb} style={styles.productThumb} />
          <View style={{ flex: 1 }}>
            <Text variant="body16_bold" style={{ color: theme.colors.text.primary }}>
              {p.name}
            </Text>
            <Text variant="body12_medium" style={{ marginTop: 3 }}>
              {p.servingLabel}
            </Text>
          </View>
        </Card>

        {/* stepper */}
        <Card style={styles.stepperCard}>
          <View>
            <Text variant="eyebrow">{t("packaged.servings")}</Text>
            <Text variant="body12_medium" style={{ marginTop: 2 }}>
              {p.servingLabel}
            </Text>
          </View>
          <View style={styles.stepper}>
            <Pressable
              style={styles.stepBtn}
              onPress={() => setServings((s) => Math.max(1, s - 1))}
            >
              <Ionicons name="remove" size={20} color={theme.colors.text.secondary} />
            </Pressable>
            <Text variant="body18_bold" style={styles.stepCount}>
              {servings}
            </Text>
            <Pressable
              style={[styles.stepBtn, styles.stepBtnAdd]}
              onPress={() => setServings((s) => s + 1)}
            >
              <Ionicons name="add" size={20} color={theme.colors.basic.black} />
            </Pressable>
          </View>
        </Card>

        <Card style={styles.macroCard}>
          <View style={styles.macroTop}>
            <Text variant="eyebrow">
              {servings === 1
                ? t("packaged.perServing")
                : t("packaged.servingsCount", { count: servings })}
            </Text>
            <Text variant="bigNum">{kcal}</Text>
          </View>
          <MacroStats macros={macros} variant="cards" />
        </Card>

        <View style={{ marginTop: 4 }}>
          <Button
            onPress={() => {
              posthog.capture("packaged_meal_logged", {
                product_name: p.name,
                servings,
                kcal,
                protein: macros.protein,
                carbs: macros.carbs,
                fat: macros.fat,
              });
              router.replace("/(tabs)/home");
            }}
          >
            {t("packaged.logItKcal", { kcal })}
          </Button>
        </View>
      </ScrollView>
    </View>
  );
};
