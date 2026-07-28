import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useFonts } from "expo-font";
import { Stack, router, usePathname, useGlobalSearchParams } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useRef, useState } from "react";
import { PostHogProvider } from "posthog-react-native";
import AnimatedSplash from "@/components/AnimatedSplash/AnimatedSplash";
import { SessionProvider, useSession } from "@/context/SessionProvider";
import { SubscriptionProvider } from "@/context/SubscriptionProvider";
import { ThemeProvider } from "@/context/ThemeContext";
import { I18nProvider } from "@/context/I18nProvider";
import { NutritionProvider } from "@/context/NutritionProvider";
import { LogDraftProvider } from "@/context/LogDraftContext";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { enableScreens } from "react-native-screens";
import { posthog } from "@/lib/posthog";

export { ErrorBoundary } from "expo-router";

export const unstable_settings = {
  initialRouteName: "(tabs)",
};

SplashScreen.preventAutoHideAsync();

SplashScreen.setOptions({
  duration: 500,
  fade: true,
});

enableScreens(true);

export default function RootLayout() {
  const [loaded, error] = useFonts({
    "Figtree-Regular": require("../assets/fonts/Figtree-Regular.ttf"),
    "Figtree-Medium": require("../assets/fonts/Figtree-Medium.ttf"),
    "Figtree-SemiBold": require("../assets/fonts/Figtree-SemiBold.ttf"),
    "Figtree-Bold": require("../assets/fonts/Figtree-Bold.ttf"),
    "Figtree-ExtraBold": require("../assets/fonts/Figtree-ExtraBold.ttf"),
    ...FontAwesome.font,
  });

  const pathname = usePathname();
  const params = useGlobalSearchParams();
  const previousPathname = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  // Manual screen tracking for Expo Router
  useEffect(() => {
    if (previousPathname.current !== pathname) {
      posthog.screen(pathname, { previous_screen: previousPathname.current ?? null, ...params });
      previousPathname.current = pathname;
    }
  }, [pathname, params]);

  if (!loaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PostHogProvider
        client={posthog}
        autocapture={{
          captureScreens: false,
          captureTouches: true,
          propsToCapture: ["testID"],
          maxElementsCaptured: 20,
        }}
      >
        <SessionProvider>
          <SubscriptionProvider>
            <ThemeProvider>
              <I18nProvider>
                <NutritionProvider>
                  <LogDraftProvider>
                    <RootLayoutNav />
                  </LogDraftProvider>
                </NutritionProvider>
              </I18nProvider>
            </ThemeProvider>
            <SplashGate />
          </SubscriptionProvider>
        </SessionProvider>
      </PostHogProvider>
    </GestureHandlerRootView>
  );
}

// Renders the animated splash overlay on top of the app until the boot
// animation finishes. Sits inside SessionProvider so it can react to
// `isInitialized` (set once auth/session bootstrapping completes), at which
// point the native splash has already handed off to this overlay.
function SplashGate() {
  const { isInitialized } = useSession();
  const [done, setDone] = useState(false);

  if (done) return null;

  return <AnimatedSplash ready={isInitialized} onFinish={() => setDone(true)} />;
}

function RootLayoutNav() {
  const { session, isInitialized, isProfileLoaded, onboardingCompleted } =
    useSession();
  const prevDecisionRef = useRef<string | undefined>(undefined);

  // Resolve where the user belongs given session + onboarding. The paywall is
  // no longer a hard gate — it's surfaced on demand when tapping scan.
  const decision: string | null = !isInitialized
    ? null
    : !session
    ? "/sign-in"
    : !isProfileLoaded
    ? null // still loading profile — don't move yet
    : !onboardingCompleted
    ? "/(onboarding)"
    : "/(tabs)/home";

  useEffect(() => {
    if (decision === null) return;
    const prev = prevDecisionRef.current;
    prevDecisionRef.current = decision;

    // Skip the very first resolution (initial load — index.tsx handles it).
    if (prev === undefined) return;
    if (decision !== prev) {
      router.replace(decision as any);
    }
  }, [decision]);

  return (
    <>
      <StatusBar style="light" backgroundColor="transparent" translucent />
      <Stack
        screenOptions={{
          headerShown: false,
          title: "",
          contentStyle: { backgroundColor: "#0E0F12" },
        }}
      >
        <Stack.Protected guard={!!session}>
          <Stack.Screen name="(onboarding)" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="camera"
            options={{ headerShown: false, presentation: "fullScreenModal" }}
          />
          <Stack.Screen name="estimate" options={{ headerShown: false }} />
          <Stack.Screen
            name="portion"
            options={{
              presentation: "formSheet",
              headerShown: false,
              sheetGrabberVisible: true,
              sheetAllowedDetents: [0.6, 1.0],
            }}
          />
          <Stack.Screen
            name="entry"
            options={{
              presentation: "formSheet",
              headerShown: false,
              sheetGrabberVisible: false,
              sheetAllowedDetents: "fitToContents",
              // Paint the sheet (incl. the bottom safe-area inset) the card
              // surface so it doesn't seam against the darker root background.
              contentStyle: { backgroundColor: "#17191F" },
            }}
          />
          <Stack.Screen name="packaged" options={{ headerShown: false }} />
          <Stack.Screen name="day-log" options={{ headerShown: false }} />
          <Stack.Screen
            name="language"
            options={{
              presentation: "formSheet",
              headerShown: false,
              sheetGrabberVisible: true,
              sheetAllowedDetents: "fitToContents",
              // Paint the sheet (incl. bottom safe-area inset) the card surface
              // so it doesn't seam against the darker root background.
              contentStyle: { backgroundColor: "#17191F" },
            }}
          />
          <Stack.Screen name="edit-goals" options={{ headerShown: false }} />
          <Stack.Screen name="weight-history" options={{ headerShown: false }} />
          <Stack.Screen name="personal-details" options={{ headerShown: false }} />
          <Stack.Screen
            name="paywall"
            options={{ headerShown: false, presentation: "fullScreenModal" }}
          />
        </Stack.Protected>
        <Stack.Screen name="sign-in" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}
