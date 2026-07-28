import { useReducer } from "react";
import type {
  ActivityLevel,
  Goal,
  MacroSplit,
  Pace,
  ProfileInput,
  Sex,
} from "@/lib/api";
import type { UnitSystem } from "@/lib/units";

// Mutable onboarding answers. Body metrics are stored canonical (kg / cm); the
// unit fields only affect how inputs are displayed/edited.
export interface OnboardingForm {
  sex: Sex | null;
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goal: Goal;
  pace: Pace;
  macroSplit: MacroSplit;
  targetWeightKg: number | null;
  units: UnitSystem;
  // Manual macro override (set from the reveal step). When customMacros is true
  // the custom P/C/F are persisted verbatim and calories derive from them.
  customMacros: boolean;
  customProteinG: number | null;
  customCarbsG: number | null;
  customFatG: number | null;
}

export const DEFAULT_FORM: OnboardingForm = {
  sex: null,
  age: 25,
  heightCm: 178,
  weightKg: 80,
  activityLevel: "moderate",
  goal: "cut",
  pace: "moderate",
  macroSplit: "high_protein",
  targetWeightKg: null,
  units: "metric",
  customMacros: false,
  customProteinG: null,
  customCarbsG: null,
  customFatG: null,
};

type Action =
  | { type: "set"; patch: Partial<OnboardingForm> }
  | { type: "reset"; form: OnboardingForm };

function reducer(state: OnboardingForm, action: Action): OnboardingForm {
  switch (action.type) {
    case "set":
      return { ...state, ...action.patch };
    case "reset":
      return action.form;
    default:
      return state;
  }
}

export function useOnboardingForm(initial?: Partial<OnboardingForm>) {
  const [form, dispatch] = useReducer(reducer, {
    ...DEFAULT_FORM,
    ...initial,
  });

  const set = (patch: Partial<OnboardingForm>) =>
    dispatch({ type: "set", patch });
  const reset = (f: OnboardingForm) => dispatch({ type: "reset", form: f });

  return { form, set, reset };
}

// Maps the form to the backend payload (drops UI-only fields, nulls -> omitted).
export function toProfileInput(form: OnboardingForm): ProfileInput {
  return {
    sex: form.sex ?? "male",
    age: form.age,
    heightCm: Math.round(form.heightCm),
    weightKg: Math.round(form.weightKg * 10) / 10,
    activityLevel: form.activityLevel,
    goal: form.goal,
    pace: form.pace,
    macroSplit: form.macroSplit,
    ...(form.targetWeightKg != null
      ? { targetWeightKg: Math.round(form.targetWeightKg * 10) / 10 }
      : {}),
    ...(form.customMacros &&
    form.customProteinG != null &&
    form.customCarbsG != null &&
    form.customFatG != null
      ? {
          customMacros: true,
          proteinG: form.customProteinG,
          carbsG: form.customCarbsG,
          fatG: form.customFatG,
        }
      : { customMacros: false }),
  };
}
