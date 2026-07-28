import * as SecureStore from "expo-secure-store";
import { uploadAsync, FileSystemUploadType } from "expo-file-system/legacy";
import { authClient } from "./auth-client";
import type {
  DailySummary,
  Entry,
  EntryInput,
  EstimateResult,
  StreakInfo,
} from "@/types/food";

// ---- Profile shape (mirrors backend prisma `profile` model) ----
export type Sex = "male" | "female";
export type ActivityLevel =
  | "sedentary"
  | "light"
  | "moderate"
  | "active"
  | "very_active";
export type Goal = "cut" | "maintain" | "bulk";
export type Pace = "lean" | "moderate" | "aggressive";
export type MacroSplit = "balanced" | "high_protein" | "low_carb";

export interface ProfileInput {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goal: Goal;
  pace: Pace;
  macroSplit: MacroSplit;
  targetWeightKg?: number;
  // Manual macro override. When customMacros is true the supplied P/C/F are
  // stored as-is and calories derive from them (server skips the recompute).
  customMacros?: boolean;
  proteinG?: number;
  carbsG?: number;
  fatG?: number;
}

export interface Profile extends ProfileInput {
  id: string;
  userId: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  customMacros: boolean;
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

const APP_SCHEME = process.env.EXPO_PUBLIC_APP_SCHEME || "expotemplateapp";

// Resolve the server origin from the Better Auth env var (which may point at the
// auth base and may omit the protocol). Custom routes live at `${origin}/api/*`.
function getApiOrigin(): string {
  const raw = process.env.EXPO_PUBLIC_BETTER_AUTH_URL?.trim() || "";
  let url = /^https?:\/\//.test(raw) ? raw : `https://${raw}`;
  // Strip a trailing `/api/auth` (or `/api`) and any trailing slash.
  url = url.replace(/\/?api(\/auth)?\/?$/i, "").replace(/\/$/, "");
  return url;
}

// The Better Auth expo client persists the session cookie in SecureStore. We
// forward it so the backend's getSession (cookie + bearer plugins) validates us.
async function getAuthCookie(): Promise<string | null> {
  // Prefer the helper the expo client exposes when available.
  const helper = (authClient as any).getCookie;
  if (typeof helper === "function") {
    try {
      const c = await helper();
      if (c) return c as string;
    } catch {
      // fall through to SecureStore
    }
  }
  try {
    return await SecureStore.getItemAsync(`${APP_SCHEME}_cookie`);
  } catch {
    return null;
  }
}

async function authedFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const cookie = await getAuthCookie();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string> | undefined),
  };
  if (cookie) headers["Cookie"] = cookie;

  return fetch(`${getApiOrigin()}${path}`, {
    ...init,
    headers,
    credentials: "include",
  });
}

export async function getProfile(): Promise<Profile | null> {
  const res = await authedFetch("/api/profile/me", { method: "GET" });
  if (res.status === 401) return null;
  if (!res.ok) throw new Error(`getProfile failed: ${res.status}`);
  const data = await res.json();
  return (data?.profile ?? null) as Profile | null;
}

export async function saveProfile(input: ProfileInput): Promise<Profile> {
  const res = await authedFetch("/api/profile", {
    method: "PUT",
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`saveProfile failed: ${res.status} ${detail}`);
  }
  const data = await res.json();
  return data.profile as Profile;
}

// ---- Meal logging / vision / streak ----

/** Client's local calendar date (YYYY-MM-DD) — sent so day grouping is tz-safe. */
export function localDateToday(): string {
  return new Date().toLocaleDateString("en-CA"); // en-CA renders YYYY-MM-DD
}

// Abort the upload if it stalls. Generous because the request covers the photo
// upload *plus* the vision model round-trip (backend caps OpenRouter at 45s).
const ESTIMATE_TIMEOUT_MS = 60_000;

/** Photo (base64, no data: prefix) -> macros estimate via the vision endpoint. */
export async function estimatePhoto(
  imageBase64: string,
  hint?: string,
  lang?: string
): Promise<EstimateResult> {
  const body = JSON.stringify({ imageBase64, hint, lang });

  // One attempt with a timeout; retry once on a network/abort failure (the
  // common "request aborted" case on flaky mobile connections). HTTP errors
  // (4xx/5xx) are not retried — they won't fix themselves.
  const attempt = async (): Promise<EstimateResult> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ESTIMATE_TIMEOUT_MS);
    try {
      const res = await authedFetch("/api/vision/estimate", {
        method: "POST",
        body,
        signal: controller.signal,
      });
      if (!res.ok) {
        const detail = await res.text().catch(() => "");
        throw new Error(`estimatePhoto failed: ${res.status} ${detail}`);
      }
      const data = await res.json();
      return data.estimate as EstimateResult;
    } finally {
      clearTimeout(timer);
    }
  };

  try {
    return await attempt();
  } catch (err) {
    // Only retry transient network/timeout failures, not HTTP error responses.
    if (err instanceof Error && err.message.startsWith("estimatePhoto failed:")) {
      throw err;
    }
    return await attempt();
  }
}

/**
 * Upload a local meal photo to storage and return its object key, to attach to
 * the entry. Two steps: ask the backend for a presigned PUT, then upload the
 * file straight to Storj. Returns undefined on any failure — a missing photo
 * must never block logging the meal.
 */
export async function uploadMealPhoto(uri: string): Promise<string | undefined> {
  try {
    const res = await authedFetch("/api/images/upload-url", {
      method: "POST",
      body: "{}",
    });
    if (!res.ok) throw new Error(`upload-url failed: ${res.status}`);
    const { key, uploadUrl } = (await res.json()) as {
      key: string;
      uploadUrl: string;
    };
    // Content-Type must match what the backend signed (image/jpeg), or Storj
    // rejects the PUT with a signature mismatch.
    const put = await uploadAsync(uploadUrl, uri, {
      httpMethod: "PUT",
      uploadType: FileSystemUploadType.BINARY_CONTENT,
      headers: { "Content-Type": "image/jpeg" },
    });
    if (put.status < 200 || put.status >= 300) {
      throw new Error(`photo PUT failed: ${put.status}`);
    }
    return key;
  } catch (err) {
    console.warn("uploadMealPhoto failed:", err);
    return undefined;
  }
}

export async function createEntry(input: EntryInput): Promise<Entry> {
  const res = await authedFetch("/api/entries", {
    method: "POST",
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`createEntry failed: ${res.status} ${detail}`);
  }
  const data = await res.json();
  return data.entry as Entry;
}

export async function getEntries(localDate: string): Promise<Entry[]> {
  const res = await authedFetch(`/api/entries?date=${localDate}`, {
    method: "GET",
  });
  if (!res.ok) throw new Error(`getEntries failed: ${res.status}`);
  const data = await res.json();
  return (data?.entries ?? []) as Entry[];
}

export async function getRecentEntries(limit = 5): Promise<Entry[]> {
  const res = await authedFetch(`/api/entries?recent=${limit}`, {
    method: "GET",
  });
  if (!res.ok) throw new Error(`getRecentEntries failed: ${res.status}`);
  const data = await res.json();
  return (data?.entries ?? []) as Entry[];
}

export async function getDailySummaries(
  from: string,
  to: string
): Promise<DailySummary[]> {
  const res = await authedFetch(`/api/entries/summary?from=${from}&to=${to}`, {
    method: "GET",
  });
  if (!res.ok) throw new Error(`getDailySummaries failed: ${res.status}`);
  const data = await res.json();
  return (data?.summaries ?? []) as DailySummary[];
}

export async function getStreak(today = localDateToday()): Promise<StreakInfo> {
  const res = await authedFetch(`/api/streak?today=${today}`, { method: "GET" });
  if (!res.ok) throw new Error(`getStreak failed: ${res.status}`);
  return (await res.json()) as StreakInfo;
}

export async function deleteEntry(id: string): Promise<void> {
  const res = await authedFetch(`/api/entries/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error(`deleteEntry failed: ${res.status}`);
}

// ---- Weight logging (mirrors backend prisma `weightLog` model) ----

export interface WeightLog {
  id: string;
  userId: string;
  weightKg: number;
  localDate: string; // YYYY-MM-DD
  loggedAt: string; // ISO
  createdAt: string;
}

/** All weigh-ins, oldest → newest. Optional inclusive local-date range. */
export async function getWeightLogs(
  from?: string,
  to?: string
): Promise<WeightLog[]> {
  const qs = from && to ? `?from=${from}&to=${to}` : "";
  const res = await authedFetch(`/api/weight${qs}`, { method: "GET" });
  if (!res.ok) throw new Error(`getWeightLogs failed: ${res.status}`);
  const data = await res.json();
  return (data?.logs ?? []) as WeightLog[];
}

/** Record a weigh-in. The backend mirrors the latest into profile.weightKg and
 *  recomputes macro targets unless the user has a manual macro override. */
export async function createWeightLog(
  weightKg: number,
  localDate = localDateToday(),
  loggedAt?: string
): Promise<WeightLog> {
  const res = await authedFetch("/api/weight", {
    method: "POST",
    body: JSON.stringify({ weightKg, localDate, loggedAt }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`createWeightLog failed: ${res.status} ${detail}`);
  }
  const data = await res.json();
  return data.log as WeightLog;
}

export async function deleteWeightLog(id: string): Promise<void> {
  const res = await authedFetch(`/api/weight/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error(`deleteWeightLog failed: ${res.status}`);
}
