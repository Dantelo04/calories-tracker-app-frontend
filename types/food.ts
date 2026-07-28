export interface MacroSet {
  protein: number;
  carbs: number;
  fat: number;
}

export type EntrySource = "photo" | "barcode" | "manual";

export interface MealEntry {
  id: string;
  name: string;
  time: string;
  kcal: number;
  macros: MacroSet;
  /** gradient endpoints used as a stand-in for the food thumbnail */
  thumb: [string, string];
  source: EntrySource;
}

/** A logged meal as persisted by the backend (`entry` model). */
export interface Entry {
  id: string;
  name: string;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  source: "photo" | "manual";
  photoKey?: string | null; // S3 (Storj) object key, if a photo was stored
  photoUrl?: string | null; // short-lived presigned GET URL the backend attaches
  localDate: string; // YYYY-MM-DD
  loggedAt: string; // ISO
  createdAt: string;
}

/** Body for POST /api/entries. */
export interface EntryInput {
  name: string;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  source: "photo" | "manual";
  photoKey?: string; // key returned by POST /api/images/upload-url after upload
  localDate: string;
  loggedAt?: string;
}

/** Per-day aggregate from GET /api/entries/summary (History). */
export interface DailySummary {
  date: string; // YYYY-MM-DD
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  count: number;
  lastPhotoKey?: string | null;
  lastPhotoUrl?: string | null;
}

export type StreakDayState = "logged" | "today" | "none";

/** One cell of the Home "This week" strip. */
export interface WeekStripDay {
  label: string; // "M" | "T" | ...
  state: StreakDayState;
  /** Calorie progress that day, kcal / goal (0..1+). */
  progress: number;
  /** Streak kept alive that day -> show the light-green inner disc. */
  kept: boolean;
}

export interface StreakInfo {
  count: number;
  week: StreakDayState[]; // Mon..Sun
  nextMilestone: number;
}

export interface EstimateItem {
  id: string;
  name: string;
  grams: number;
  kcal: number;
  protein: number;
  confidence: number;
}

export interface EstimateResult {
  dish: string;
  confidence: number;
  kcal: number;
  macros: MacroSet;
  items: EstimateItem[];
  thumb: [string, string];
}

export interface PackagedProduct {
  name: string;
  servingLabel: string;
  perServingKcal: number;
  perServingMacros: MacroSet;
  thumb: [string, string];
}

export interface DailyTargets {
  kcal: number;
  macros: MacroSet;
  tdee: number;
  deficit: number;
}

export interface DayTrend {
  day: string;
  kcal: number;
  protein: number;
  hitTarget: boolean;
  proteinNote: string;
}

export interface PaywallPlan {
  id: string;
  title: string;
  /** Dominant price, e.g. "$5/mo" — the number the eye lands on. */
  priceMain: string;
  /** Supporting billing detail, e.g. "$59.99 billed yearly". */
  priceSub: string;
  badge?: string;
  /** Visually promote this plan as the recommended option. */
  highlight?: boolean;
}
