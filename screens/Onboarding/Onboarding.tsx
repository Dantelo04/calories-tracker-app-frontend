import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Platform, Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Animated, {
  FadeIn,
  FadeInUp,
  SlideInLeft,
  SlideInRight,
  useReducedMotion,
} from "react-native-reanimated";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/context/ThemeContext";
import { useSession } from "@/context/SessionProvider";
import { Text } from "@/components/Text/Text";
import { Button } from "@/components/Button/Button";
import { saveProfile, type Profile } from "@/lib/api";
import { posthog } from "@/lib/posthog";
import {
  cmToFeetInches,
  feetInchesToCm,
  kgToLb,
  lbToKg,
} from "@/lib/units";
import { onboardingStyles } from "./Onboarding.styles";
import { activeSteps, type OnboardingStep } from "./steps.config";
import {
  DEFAULT_FORM,
  toProfileInput,
  useOnboardingForm,
  type OnboardingForm,
} from "./useOnboardingForm";
import { OptionCard } from "./components/OptionCard";
import { StepProgress } from "./components/StepProgress";
import { Stepper } from "./components/Stepper";
import { CountUp } from "./components/CountUp";

// Weekly kg pace -> friendly daily kcal delta (display hint only; the server is
// the source of truth for the final numbers).
const PACE_META: { value: OnboardingForm["pace"]; label: string; weekly: number }[] = [
  { value: "lean", label: "options.pace.lean", weekly: 0.25 },
  { value: "moderate", label: "options.pace.moderate", weekly: 0.5 },
  { value: "aggressive", label: "options.pace.aggressive", weekly: 0.75 },
];

interface Props {
  mode?: "onboarding" | "edit";
  initialForm?: Partial<OnboardingForm>;
}

export const Onboarding = ({ mode = "onboarding", initialForm }: Props) => {
  const { theme } = useTheme();
  const styles = onboardingStyles(theme);
  const reduced = useReducedMotion();
  const { t } = useTranslation();
  const { refreshProfile } = useSession();

  const { form, set } = useOnboardingForm(initialForm);
  const isEdit = mode === "edit";

  // Analytics fire only during first-run onboarding, never when the same flow
  // is reused from Profile to edit goals (keeps the funnel clean).
  const track = (event: string, props?: Record<string, string | number | boolean | null | undefined>) => {
    if (!isEdit) posthog.capture(event, props);
  };

  const steps = useMemo(() => activeSteps(form), [form]);
  // Skip the welcome screen when editing from Profile.
  const [index, setIndex] = useState(isEdit ? 1 : 0);
  const prevIndex = useRef(index);

  // Keep index in range if the active steps shrink (e.g. picking "maintain").
  useEffect(() => {
    if (index > steps.length - 1) setIndex(steps.length - 1);
  }, [steps.length, index]);

  const current = steps[Math.min(index, steps.length - 1)];
  const forward = index >= prevIndex.current;
  prevIndex.current = index;

  // Top of the funnel — once when the flow first mounts.
  useEffect(() => {
    track("onboarding_started");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Per-step view event for drop-off analysis.
  useEffect(() => {
    track("onboarding_step_viewed", {
      step: current.key,
      kind: current.kind,
      index,
      total: steps.length,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current.key]);

  const haptic = () => {
    if (Platform.OS === "ios") Haptics.selectionAsync();
  };

  const canAdvance = (step: OnboardingStep): boolean => {
    if (step.kind === "sexAge") return form.sex !== null;
    return true;
  };

  const goNext = () => {
    haptic();
    setIndex((i) => Math.min(steps.length - 1, i + 1));
  };

  const goBack = () => {
    haptic();
    if (index <= (isEdit ? 1 : 0)) {
      if (isEdit) router.back();
      return;
    }
    track("onboarding_back", { from: current.key, index });
    setIndex((i) => i - 1);
  };

  // ---- entering animation per step ----
  // Skip the animation on the very first render: running a layout animation
  // while the screen itself is still mounting makes the body measure before
  // the top bar has laid out, leaving it shifted up over the header.
  const firstRender = useRef(true);
  const entering =
    reduced || firstRender.current
      ? undefined
      : (forward ? SlideInRight : SlideInLeft).duration(280);
  useEffect(() => {
    firstRender.current = false;
  }, []);

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      {/* top bar */}
      <View style={styles.topBar}>
        <Pressable style={styles.backBtn} onPress={goBack} hitSlop={8}>
          <Ionicons name="chevron-back" size={20} color={theme.colors.text.primary} />
        </Pressable>
        <StepProgress progress={(index + 1) / steps.length} />
        <Text variant="body12_bold" style={styles.stepCount}>
          {index + 1}/{steps.length}
        </Text>
      </View>

      {/* step body (re-mounts per step to replay entrance animation) */}
      <Animated.View key={current.key} entering={entering} style={styles.body}>
        <StepHeader step={current} styles={styles} />
        <StepContent
          step={current}
          form={form}
          set={set}
          styles={styles}
          theme={theme}
          isEdit={isEdit}
          refreshProfile={refreshProfile}
          track={track}
        />
      </Animated.View>

      {/* footer CTA (reveal renders its own) */}
      {current.kind !== "reveal" && (
        <View style={styles.footer}>
          <Button onPress={goNext} disabled={!canAdvance(current)}>
            {current.kind === "intro" ? t("onboarding.getStarted") : t("common.continue")}
          </Button>
        </View>
      )}
    </SafeAreaView>
  );
};

// ---------------------------------------------------------------------------

function StepHeader({
  step,
  styles,
}: {
  step: OnboardingStep;
  styles: ReturnType<typeof onboardingStyles>;
}) {
  const { t } = useTranslation();
  return (
    <>
      <Text variant="eyebrow" style={styles.eyebrow}>
        {step.kind === "reveal" ? t("onboarding.allSet") : t("onboarding.stepLabel")}
      </Text>
      <Text variant="h2_extraBold" style={styles.title}>
        {t(step.title as any)}
      </Text>
      {step.subtitle ? (
        <Text variant="body16_medium" style={styles.subtitle}>
          {t(step.subtitle as any)}
        </Text>
      ) : null}
    </>
  );
}

// ---------------------------------------------------------------------------

function StepContent({
  step,
  form,
  set,
  styles,
  theme,
  isEdit,
  refreshProfile,
  track,
}: {
  step: OnboardingStep;
  form: OnboardingForm;
  set: (patch: Partial<OnboardingForm>) => void;
  styles: ReturnType<typeof onboardingStyles>;
  theme: ReturnType<typeof useTheme>["theme"];
  isEdit: boolean;
  refreshProfile: () => Promise<void>;
  track: (event: string, props?: Record<string, string | number | boolean | null | undefined>) => void;
}) {
  const { t } = useTranslation();
  switch (step.kind) {
    case "intro":
      return (
        <View style={styles.introIconWrap}>
          <View style={styles.introBadge}>
            <Ionicons name="barbell" size={44} color={theme.colors.accent.volt} />
          </View>
        </View>
      );

    case "sexAge":
      return (
        <View>
          <View style={styles.segRow}>
            {(["male", "female"] as const).map((s) => {
              const selected = form.sex === s;
              return (
                <Pressable
                  key={s}
                  onPress={() => {
                    set({ sex: s });
                    track("onboarding_option_selected", { step: "sexAge", field: "sex", value: s });
                  }}
                  style={[styles.sexCard, selected && styles.sexCardSelected]}
                >
                  <Ionicons
                    name={s === "male" ? "male" : "female"}
                    size={26}
                    color={selected ? theme.colors.accent.volt : theme.colors.text.secondary}
                  />
                  <Text variant="body14_bold" style={{ color: theme.colors.text.primary }}>
                    {s === "male" ? t("onboarding.male") : t("onboarding.female")}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Stepper
            label={t("onboarding.age")}
            value={form.age}
            unit={t("units.yrs")}
            min={13}
            max={100}
            onChange={(age) => set({ age })}
          />
        </View>
      );

    case "body":
      return <BodyStep form={form} set={set} styles={styles} theme={theme} />;

    case "choice":
      return (
        <View style={styles.optionList}>
          {step.options?.map((opt, i) => (
            <OptionCard
              key={opt.value}
              label={t(opt.label as any)}
              hint={opt.hint ? t(opt.hint as any) : undefined}
              icon={opt.icon}
              index={i}
              selected={(form as any)[step.field as string] === opt.value}
              onPress={() => {
                set({ [step.field as string]: opt.value } as any);
                track("onboarding_option_selected", {
                  step: step.key,
                  field: step.field,
                  value: opt.value,
                });
              }}
            />
          ))}
        </View>
      );

    case "pace":
      return (
        <View style={styles.optionList}>
          {PACE_META.map((p, i) => {
            const delta = Math.round((p.weekly * 7700) / 7);
            const sign = form.goal === "bulk" ? "+" : "−";
            return (
              <OptionCard
                key={p.value}
                label={t(p.label as any)}
                hint={t("editGoals.paceHint", { weekly: p.weekly, sign, delta })}
                icon="speedometer-outline"
                index={i}
                selected={form.pace === p.value}
                onPress={() => {
                  set({ pace: p.value });
                  track("onboarding_option_selected", { step: "pace", field: "pace", value: p.value });
                }}
              />
            );
          })}
        </View>
      );

    case "target":
      return <TargetStep form={form} set={set} styles={styles} theme={theme} />;

    case "reveal":
      return (
        <RevealStep
          form={form}
          set={set}
          styles={styles}
          theme={theme}
          isEdit={isEdit}
          refreshProfile={refreshProfile}
          track={track}
        />
      );

    default:
      return null;
  }
}

// ---- body (height + weight with unit toggle) ----
function BodyStep({
  form,
  set,
  styles,
  theme,
}: {
  form: OnboardingForm;
  set: (patch: Partial<OnboardingForm>) => void;
  styles: ReturnType<typeof onboardingStyles>;
  theme: ReturnType<typeof useTheme>["theme"];
}) {
  const { t } = useTranslation();
  const imperial = form.units === "imperial";

  return (
    <View>
      <View style={styles.unitToggle}>
        {(["metric", "imperial"] as const).map((u) => {
          const active = form.units === u;
          return (
            <Pressable
              key={u}
              onPress={() => set({ units: u })}
              style={[styles.unitOption, active && styles.unitOptionActive]}
            >
              <Text
                variant="body14_bold"
                style={{ color: active ? theme.colors.basic.black : theme.colors.text.secondary }}
              >
                {u === "metric" ? t("units.kgCm") : t("units.lbFtIn")}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {imperial ? (
        <Stepper
          label={t("onboarding.height")}
          value={Math.round(form.heightCm / 2.54)}
          step={1}
          min={48}
          max={96}
          format={(totalIn) => {
            const ft = Math.floor(totalIn / 12);
            return `${ft}'${totalIn % 12}"`;
          }}
          onChange={(totalIn) =>
            set({ heightCm: feetInchesToCm(Math.floor(totalIn / 12), totalIn % 12) })
          }
        />
      ) : (
        <Stepper
          label={t("onboarding.height")}
          value={Math.round(form.heightCm)}
          unit={t("units.cm")}
          min={120}
          max={250}
          onChange={(cm) => set({ heightCm: cm })}
        />
      )}

      {imperial ? (
        <Stepper
          label={t("onboarding.weight")}
          value={Math.round(kgToLb(form.weightKg))}
          unit={t("units.lb")}
          min={66}
          max={660}
          onChange={(lb) => set({ weightKg: lbToKg(lb) })}
        />
      ) : (
        <Stepper
          label={t("onboarding.weight")}
          value={Math.round(form.weightKg)}
          unit={t("units.kg")}
          min={30}
          max={300}
          onChange={(kg) => set({ weightKg: kg })}
        />
      )}
    </View>
  );
}

// ---- optional goal weight ----
function TargetStep({
  form,
  set,
  styles,
  theme,
}: {
  form: OnboardingForm;
  set: (patch: Partial<OnboardingForm>) => void;
  styles: ReturnType<typeof onboardingStyles>;
  theme: ReturnType<typeof useTheme>["theme"];
}) {
  const { t } = useTranslation();
  const imperial = form.units === "imperial";
  const targetKg = form.targetWeightKg ?? form.weightKg;

  return (
    <View>
      {imperial ? (
        <Stepper
          label={t("onboarding.goalWeight")}
          value={Math.round(kgToLb(targetKg))}
          unit={t("units.lb")}
          min={66}
          max={660}
          onChange={(lb) => set({ targetWeightKg: lbToKg(lb) })}
        />
      ) : (
        <Stepper
          label={t("onboarding.goalWeight")}
          value={Math.round(targetKg)}
          unit={t("units.kg")}
          min={30}
          max={300}
          onChange={(kg) => set({ targetWeightKg: kg })}
        />
      )}
      <Pressable onPress={() => set({ targetWeightKg: null })} style={{ alignSelf: "center", paddingVertical: 8 }}>
        <Text variant="body14_medium" style={{ color: theme.colors.text.tertiary }}>
          {form.targetWeightKg == null ? t("onboarding.noGoalWeight") : t("onboarding.clearGoalWeight")}
        </Text>
      </Pressable>
    </View>
  );
}

// ---- reveal (saves to backend, shows + lets you hand-edit the targets) ----
function RevealStep({
  form,
  set,
  styles,
  theme,
  isEdit,
  refreshProfile,
  track,
}: {
  form: OnboardingForm;
  set: (patch: Partial<OnboardingForm>) => void;
  styles: ReturnType<typeof onboardingStyles>;
  theme: ReturnType<typeof useTheme>["theme"];
  isEdit: boolean;
  refreshProfile: () => Promise<void>;
  track: (event: string, props?: Record<string, string | number | boolean | null | undefined>) => void;
}) {
  const { t } = useTranslation();
  const [result, setResult] = useState<Profile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [finishing, setFinishing] = useState(false);

  // Editable macro state (grams). `custom` flips on once the user edits.
  const [editing, setEditing] = useState(false);
  const [custom, setCustom] = useState(false);
  const [grams, setGrams] = useState<{ p: number; c: number; f: number } | null>(null);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    saveProfile(toProfileInput(form))
      .then((p) => {
        if (!cancelled) {
          setResult(p);
          setGrams({ p: p.proteinG, c: p.carbsG, f: p.fatG });
          setCustom(p.customMacros);
          if (Platform.OS === "ios") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError(t("onboarding.saveTargetsError"));
          track("onboarding_save_failed", { stage: "reveal_load" });
        }
      });
    return () => {
      cancelled = true;
    };
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const editMacro = (patch: Partial<{ p: number; c: number; f: number }>) => {
    if (!custom) track("onboarding_macros_edited");
    setCustom(true);
    setGrams((g) => (g ? { ...g, ...patch } : g));
  };

  // Reset to the server-computed recommendation (round-trips with customMacros off).
  const resetRecommended = () => {
    saveProfile({ ...toProfileInput(form), customMacros: false })
      .then((p) => {
        setResult(p);
        setGrams({ p: p.proteinG, c: p.carbsG, f: p.fatG });
        setCustom(false);
        if (Platform.OS === "ios") Haptics.selectionAsync();
      })
      .catch(() => setError(t("onboarding.resetError")));
  };

  const finish = async () => {
    setFinishing(true);
    // Persist the latest (possibly hand-edited) targets, then leave.
    const input =
      custom && grams
        ? { ...toProfileInput(form), customMacros: true, proteinG: grams.p, carbsG: grams.c, fatG: grams.f }
        : { ...toProfileInput(form), customMacros: false };
    try {
      await saveProfile(input);
      // Keep the form in sync so a back-and-forward doesn't lose the edit.
      if (custom && grams) {
        set({ customMacros: true, customProteinG: grams.p, customCarbsG: grams.c, customFatG: grams.f });
      } else {
        set({ customMacros: false, customProteinG: null, customCarbsG: null, customFatG: null });
      }
      if (isEdit) {
        await refreshProfile();
        router.back();
      } else {
        // First-run: flip onboardingCompleted, which lands the user on Home,
        // where the empty state prompts the first scan.
        posthog.capture("onboarding_completed", {
          goal: form.goal,
          activity_level: form.activityLevel,
          macro_split: form.macroSplit,
          custom_macros: custom,
        });
        await refreshProfile();
      }
    } catch {
      setFinishing(false);
      setError(t("onboarding.saveTargetsError"));
      track("onboarding_save_failed", { stage: "finish" });
    }
  };

  if (error) {
    return (
      <View style={{ alignItems: "center", gap: 16, paddingTop: 20 }}>
        <Ionicons name="cloud-offline-outline" size={40} color={theme.colors.danger} />
        <Text variant="body16_medium" style={{ color: theme.colors.text.secondary, textAlign: "center" }}>
          {error}
        </Text>
        <Button
          onPress={() => {
            setError(null);
            saveProfile(toProfileInput(form))
              .then((p) => {
                setResult(p);
                setGrams({ p: p.proteinG, c: p.carbsG, f: p.fatG });
                setCustom(p.customMacros);
              })
              .catch(() => setError(t("onboarding.stillFailing")));
          }}
        >
          {t("common.retry")}
        </Button>
      </View>
    );
  }

  if (!result || !grams) {
    return (
      <View style={{ alignItems: "center", paddingTop: 40, gap: 14 }}>
        <ActivityIndicator color={theme.colors.accent.volt} size="large" />
        <Text variant="body14_medium">{t("onboarding.crunching")}</Text>
      </View>
    );
  }

  // Calories are derived from macros once the user takes over editing.
  const derivedCalories = grams.p * 4 + grams.c * 4 + grams.f * 9;
  const calories = custom ? derivedCalories : result.calories;

  const macros = [
    { key: "p" as const, label: t("macros.protein"), value: grams.p, color: theme.colors.macro.protein },
    { key: "c" as const, label: t("macros.carbs"), value: grams.c, color: theme.colors.macro.carbs },
    { key: "f" as const, label: t("macros.fat"), value: grams.f, color: theme.colors.macro.fat },
  ];

  return (
    <View style={{ flex: 1 }}>
      <Animated.View entering={FadeInUp.duration(400)} style={styles.revealHero}>
        <Text variant="eyebrow" style={{ color: theme.colors.text.secondary }}>
          {t("onboarding.dailyCalories")}
        </Text>
        {custom ? (
          <Text variant="display_800" style={styles.revealKcal}>
            {calories.toLocaleString()}
          </Text>
        ) : (
          <CountUp value={calories} variant="display_800" style={styles.revealKcal} />
        )}
        <Text variant="body14_medium">{t("onboarding.kcalPerDay")}</Text>
      </Animated.View>

      {editing ? (
        <View>
          <Text variant="body12_medium" style={styles.editHint}>
            {t("onboarding.editHint")}
          </Text>
          {macros.map((m) => (
            <Stepper
              key={m.key}
              label={m.label}
              value={m.value}
              unit={t("units.g")}
              step={5}
              min={0}
              max={1000}
              onChange={(v) => editMacro({ [m.key]: v })}
            />
          ))}
          <View style={{ flexDirection: "row", justifyContent: "center", gap: 18 }}>
            <Pressable style={styles.resetLink} onPress={resetRecommended}>
              <Text variant="body14_medium" style={{ color: theme.colors.text.tertiary }}>
                {t("onboarding.resetRecommended")}
              </Text>
            </Pressable>
            <Pressable style={styles.resetLink} onPress={() => setEditing(false)}>
              <Text variant="body14_bold" style={{ color: theme.colors.accent.volt }}>
                {t("common.done")}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <>
          <View style={styles.macroGrid}>
            {macros.map((m, i) => (
              <Animated.View
                key={m.key}
                entering={FadeIn.delay(250 + i * 120).duration(400)}
                style={styles.macroChip}
              >
                <View style={[styles.macroDot, { backgroundColor: m.color }]} />
                {custom ? (
                  <Text variant="h3_extraBold" style={{ color: theme.colors.text.primary }}>
                    {m.value}g
                  </Text>
                ) : (
                  <CountUp
                    value={m.value}
                    delay={300 + i * 120}
                    duration={800}
                    variant="h3_extraBold"
                    suffix="g"
                    style={{ color: theme.colors.text.primary }}
                  />
                )}
                <Text variant="body12_medium" style={{ marginTop: 2 }}>
                  {m.label}
                </Text>
              </Animated.View>
            ))}
          </View>
          <Pressable style={styles.adjustBtn} onPress={() => setEditing(true)}>
            <Ionicons name="create-outline" size={18} color={theme.colors.text.secondary} />
            <Text variant="body14_bold" style={styles.adjustBtnText}>
              {custom ? t("onboarding.editMacros") : t("onboarding.adjustMacros")}
            </Text>
          </Pressable>
        </>
      )}

      <View style={{ flex: 1 }} />
      <Pressable
        style={{ paddingVertical: 8, paddingHorizontal: 8, marginBottom: 4 }}
        onPress={() => router.push("/sources")}
      >
        <Text variant="body12_medium" style={{ color: theme.colors.text.tertiary, textAlign: "center" }}>
          {t("editGoals.disclaimer")}{" "}
          <Text variant="body12_bold" style={{ color: theme.colors.accent.volt }}>
            {t("editGoals.disclaimerLink")}
          </Text>
        </Text>
      </Pressable>
      <Button onPress={finish} disabled={finishing}>
        {isEdit ? t("onboarding.saveTargets") : t("onboarding.startTracking")}
      </Button>
    </View>
  );
}
