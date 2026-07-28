import { useLocalSearchParams } from "expo-router";
import { Onboarding } from "@/screens/Onboarding/Onboarding";
import { useSession } from "@/context/SessionProvider";
import type { OnboardingForm } from "@/screens/Onboarding/useOnboardingForm";

export default function OnboardingRoute() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const { profile } = useSession();
  const isEdit = mode === "edit";

  // When editing from Profile, prefill the form from the saved profile.
  const initialForm: Partial<OnboardingForm> | undefined =
    isEdit && profile
      ? {
          sex: profile.sex,
          age: profile.age,
          heightCm: profile.heightCm,
          weightKg: profile.weightKg,
          activityLevel: profile.activityLevel,
          goal: profile.goal,
          pace: profile.pace,
          macroSplit: profile.macroSplit,
          targetWeightKg: profile.targetWeightKg ?? null,
          customMacros: profile.customMacros,
          customProteinG: profile.customMacros ? profile.proteinG : null,
          customCarbsG: profile.customMacros ? profile.carbsG : null,
          customFatG: profile.customMacros ? profile.fatG : null,
        }
      : undefined;

  return <Onboarding mode={isEdit ? "edit" : "onboarding"} initialForm={initialForm} />;
}
