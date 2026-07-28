import type {
  DailyTargets,
  DayTrend,
  EstimateResult,
  MealEntry,
  PackagedProduct,
  PaywallPlan,
} from "@/types/food";

export const dailyTargets: DailyTargets = {
  kcal: 2180,
  macros: { protein: 184, carbs: 205, fat: 58 },
  tdee: 2680,
  deficit: 500,
};

export const todayEntries: MealEntry[] = [
  {
    id: "1",
    name: "Greek yogurt + berries",
    time: "8:20 AM",
    kcal: 210,
    macros: { protein: 31, carbs: 18, fat: 4 },
    thumb: ["#6b4f2a", "#caa15a"],
    source: "photo",
  },
  {
    id: "2",
    name: "Black coffee",
    time: "9:05 AM",
    kcal: 5,
    macros: { protein: 0, carbs: 0, fat: 0 },
    thumb: ["#3a5a2a", "#7bb775"],
    source: "manual",
  },
];

/** kcal eaten so far today (derived from the log) */
export const eatenToday = todayEntries.reduce((sum, e) => sum + e.kcal, 0);
export const proteinToday = todayEntries.reduce((sum, e) => sum + e.macros.protein, 0);
export const carbsToday = todayEntries.reduce((sum, e) => sum + e.macros.carbs, 0);
export const fatToday = todayEntries.reduce((sum, e) => sum + e.macros.fat, 0);

export const streak = {
  count: 14,
  /** Mon-Sun: logged | today | none */
  week: ["logged", "logged", "logged", "logged", "today", "none", "none"] as const,
  nextMilestone: 30,
};

export const weeklyTrend: DayTrend[] = [
  { day: "Thursday", kcal: 2140, protein: 188, hitTarget: true, proteinNote: "188g protein · hit target" },
  { day: "Wednesday", kcal: 1980, protein: 151, hitTarget: false, proteinNote: "151g protein · 33g short" },
  { day: "Tuesday", kcal: 2205, protein: 192, hitTarget: true, proteinNote: "192g protein · hit target" },
];

export const proteinByWeekday = [
  { day: "M", value: 0.62 },
  { day: "T", value: 0.8 },
  { day: "W", value: 0.55 },
  { day: "T", value: 0.92 },
  { day: "F", value: 0.7 },
  { day: "S", value: 0.48, partial: true },
  { day: "S", value: 0.3, partial: true },
];

export const avgProtein = { value: 176, deltaVsLastWeek: 8 };

export const estimateResult: EstimateResult = {
  dish: "Chicken, rice & broccoli",
  confidence: 92,
  kcal: 612,
  macros: { protein: 58, carbs: 64, fat: 12 },
  thumb: ["#7a5a2c", "#caa15a"],
  items: [
    { id: "a", name: "Grilled chicken", grams: 180, kcal: 295, protein: 50, confidence: 94 },
    { id: "b", name: "White rice", grams: 150, kcal: 205, protein: 4, confidence: 71 },
    { id: "c", name: "Broccoli", grams: 90, kcal: 112, protein: 4, confidence: 90 },
  ],
};

export const packagedProduct: PackagedProduct = {
  name: "Optimum Nutrition Whey — Chocolate",
  servingLabel: "1 scoop = 32g",
  perServingKcal: 120,
  perServingMacros: { protein: 24, carbs: 3, fat: 1.5 },
  thumb: ["#1c3a5a", "#5AC8FA"],
};

// Display fallbacks only — real prices come from RevenueCat (lib/purchases.ts).
export const paywallPlans: PaywallPlan[] = [
  {
    id: "yearly",
    title: "Yearly",
    priceMain: "$29.99",
    priceSub: "billed yearly",
    badge: "3 DAYS FREE",
    highlight: true,
  },
  { id: "monthly", title: "Monthly", priceMain: "$9.99/mo", priceSub: "billed monthly" },
];

export const proFeatures = [
  "Unlimited photo & barcode scans",
  "Custom macro targets & trends",
  "Export your full food history",
];
