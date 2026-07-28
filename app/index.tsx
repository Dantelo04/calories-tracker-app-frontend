import { Redirect } from "expo-router";
import { useSession } from "@/context/SessionProvider";

export default function Index() {
  const { session, isInitialized, isProfileLoaded, onboardingCompleted } =
    useSession();

  if (!isInitialized) return null;
  if (!session) return <Redirect href="/sign-in" />;
  // Wait for the profile so we don't flash the wrong destination.
  if (!isProfileLoaded) return null;
  if (!onboardingCompleted) return <Redirect href="/(onboarding)" />;
  // Paywall is no longer a hard gate — it's surfaced when tapping scan.
  return <Redirect href="/(tabs)/home" />;
}
