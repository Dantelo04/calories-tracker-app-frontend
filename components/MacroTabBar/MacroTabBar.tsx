import React from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { usePostHog } from "posthog-react-native";
import { useTheme } from "@/context/ThemeContext";
import { useSubscription } from "@/context/SubscriptionProvider";
import { useNutrition } from "@/context/NutritionProvider";
import { localDateToday } from "@/lib/api";
import { Text } from "../Text/Text";

const ICONS: Record<string, { active: keyof typeof Ionicons.glyphMap; label: string }> = {
  home: { active: "home", label: "Home" },
  history: { active: "time", label: "History" },
  streak: { active: "flame", label: "Streak" },
  profile: { active: "person", label: "Profile" },
};

export function MacroTabBar({ state, navigation }: BottomTabBarProps) {
  const { theme } = useTheme();
  const { isPro } = useSubscription();
  const { todayEntries } = useNutrition();
  const posthog = usePostHog();
  const insets = useSafeAreaInsets();

  const renderTab = (routeName: string) => {
    const routeIndex = state.routes.findIndex((r) => r.name === routeName);
    const route = state.routes[routeIndex];
    if (!route) return null;
    const focused = state.index === routeIndex;
    const meta = ICONS[routeName];
    const color = focused ? theme.colors.text.primary : theme.colors.text.tertiary;

    return (
      <Pressable
        key={routeName}
        style={{ flex: 1, alignItems: "center", gap: 3 }}
        onPress={() => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        }}
      >
        <Ionicons
          name={meta.active}
          size={23}
          color={focused ? theme.colors.accent.volt : theme.colors.text.tertiary}
        />
        <Text variant="body12_bold" style={{ fontSize: 10, color }}>
          {meta.label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: theme.colors.background.secondary,
        borderTopWidth: 1,
        borderTopColor: theme.colors.border.primary,
        paddingTop: 12,
        paddingBottom: insets.bottom + 8,
        paddingHorizontal: 14,
      }}
    >
      {renderTab("home")}
      {renderTab("history")}

      {/* Center capture FAB */}
      <View style={{ flex: 1, alignItems: "center" }}>
        <Pressable
          onPress={() => {
            if (process.env.EXPO_OS === "ios") {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            }
            // Scan is the gated action. Free users get 1 photo log per day;
            // once today's photo entry exists, non-Pro taps hit the paywall.
            // Filter by localDate (not just todayEntries.length) so stale
            // entries from before midnight don't consume the new day.
            const today = localDateToday();
            const usedFreeScan = todayEntries.some(
              (e) => e.source === "photo" && e.localDate === today
            );
            if (isPro || !usedFreeScan) {
              router.push("/camera");
            } else {
              posthog.capture("scan_gate_hit", { reason: "daily_free_used" });
              router.push("/paywall");
            }
          }}
          style={{
            width: 72,
            height: 72,
            borderRadius: 36,
            marginTop: -28,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: theme.colors.background.primary,
          }}
        >
          <View
            style={{
              width: 60,
              height: 60,
              borderRadius: 30,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: theme.colors.accent.volt,
            }}
          >
            <Ionicons name="camera" size={32} color={theme.colors.basic.black} />
          </View>
        </Pressable>
      </View>

      {renderTab("streak")}
      {renderTab("profile")}
    </View>
  );
}
