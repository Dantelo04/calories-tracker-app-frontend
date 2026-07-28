import type { EntryInput, EstimateResult } from "@/types/food";
import { localDateToday } from "./api";

// Scale an estimate by the chosen portion multiplier into a loggable entry.
// `photoKey` is the uploaded photo's storage key, if one was uploaded.
export function entryInputFromDraft(
  draft: EstimateResult,
  mult: number,
  photoKey?: string
): EntryInput {
  return {
    name: draft.dish,
    kcal: Math.round(draft.kcal * mult),
    proteinG: Math.round(draft.macros.protein * mult),
    carbsG: Math.round(draft.macros.carbs * mult),
    fatG: Math.round(draft.macros.fat * mult),
    source: "photo",
    ...(photoKey ? { photoKey } : {}),
    localDate: localDateToday(),
    loggedAt: new Date().toISOString(),
  };
}
