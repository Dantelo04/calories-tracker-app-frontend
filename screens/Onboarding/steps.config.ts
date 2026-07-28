import type {
  ActivityLevel,
  Goal,
  MacroSplit,
  Pace,
} from "@/lib/api";
import type { OnboardingForm } from "./useOnboardingForm";

// ---- Config-driven onboarding ----
// Reorder / add / remove a step by editing this array. The renderer in
// Onboarding.tsx switches on `kind` to draw the right input. Steps can opt out
// of the flow via `showIf` (e.g. pace/target only matter when not maintaining).

export type StepKind =
  | "intro"
  | "sexAge"
  | "body"
  | "choice"
  | "pace"
  | "target"
  | "reveal";

export interface ChoiceOption<T extends string = string> {
  value: T;
  label: string;
  hint?: string;
  icon?: string; // Ionicons name
}

export interface OnboardingStep {
  key: string;
  kind: StepKind;
  title: string;
  subtitle?: string;
  // For `choice` steps: which form field this writes + the options.
  field?: keyof OnboardingForm;
  options?: ChoiceOption[];
  // Hide this step unless predicate passes (evaluated against current form).
  showIf?: (form: OnboardingForm) => boolean;
}

// label/title/subtitle fields hold i18n key paths, resolved with t() in Onboarding.tsx.
const ACTIVITY_OPTIONS: ChoiceOption<ActivityLevel>[] = [
  { value: "sedentary", label: "options.activity.sedentary.label", hint: "options.activity.sedentary.hint", icon: "bed-outline" },
  { value: "light", label: "options.activity.light.label", hint: "options.activity.light.hint", icon: "walk-outline" },
  { value: "moderate", label: "options.activity.moderate.label", hint: "options.activity.moderate.hint", icon: "bicycle-outline" },
  { value: "active", label: "options.activity.active.label", hint: "options.activity.active.hint", icon: "barbell-outline" },
  { value: "very_active", label: "options.activity.very_active.label", hint: "options.activity.very_active.hint", icon: "flame-outline" },
];

const GOAL_OPTIONS: ChoiceOption<Goal>[] = [
  { value: "cut", label: "options.goal.cut.label", hint: "options.goal.cut.hint", icon: "trending-down-outline" },
  { value: "maintain", label: "options.goal.maintain.label", hint: "options.goal.maintain.hint", icon: "remove-outline" },
  { value: "bulk", label: "options.goal.bulk.label", hint: "options.goal.bulk.hint", icon: "trending-up-outline" },
];

const SPLIT_OPTIONS: ChoiceOption<MacroSplit>[] = [
  { value: "balanced", label: "options.split.balanced.label", hint: "options.split.balanced.hint", icon: "pie-chart-outline" },
  { value: "high_protein", label: "options.split.high_protein.label", hint: "options.split.high_protein.hint", icon: "barbell-outline" },
  { value: "low_carb", label: "options.split.low_carb.label", hint: "options.split.low_carb.hint", icon: "nutrition-outline" },
];

const notMaintaining = (f: OnboardingForm) => f.goal !== "maintain";

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    key: "welcome",
    kind: "intro",
    title: "onboarding.steps.welcome.title",
    subtitle: "onboarding.steps.welcome.subtitle",
  },
  {
    key: "sexAge",
    kind: "sexAge",
    title: "onboarding.steps.sexAge.title",
    subtitle: "onboarding.steps.sexAge.subtitle",
  },
  {
    key: "body",
    kind: "body",
    title: "onboarding.steps.body.title",
    subtitle: "onboarding.steps.body.subtitle",
  },
  {
    key: "activity",
    kind: "choice",
    field: "activityLevel",
    title: "onboarding.steps.activity.title",
    subtitle: "onboarding.steps.activity.subtitle",
    options: ACTIVITY_OPTIONS,
  },
  {
    key: "goal",
    kind: "choice",
    field: "goal",
    title: "onboarding.steps.goal.title",
    subtitle: "onboarding.steps.goal.subtitle",
    options: GOAL_OPTIONS,
  },
  {
    key: "pace",
    kind: "pace",
    title: "onboarding.steps.pace.title",
    subtitle: "onboarding.steps.pace.subtitle",
    showIf: notMaintaining,
  },
  {
    key: "macroSplit",
    kind: "choice",
    field: "macroSplit",
    title: "onboarding.steps.macroSplit.title",
    subtitle: "onboarding.steps.macroSplit.subtitle",
    options: SPLIT_OPTIONS,
  },
  {
    key: "target",
    kind: "target",
    title: "onboarding.steps.target.title",
    subtitle: "onboarding.steps.target.subtitle",
    showIf: notMaintaining,
  },
  {
    key: "reveal",
    kind: "reveal",
    title: "onboarding.steps.reveal.title",
    subtitle: "onboarding.steps.reveal.subtitle",
  },
];

export function activeSteps(form: OnboardingForm): OnboardingStep[] {
  return ONBOARDING_STEPS.filter((s) => (s.showIf ? s.showIf(form) : true));
}
