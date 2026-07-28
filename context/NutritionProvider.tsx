import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  createEntry,
  deleteEntry as apiDeleteEntry,
  getEntries,
  getRecentEntries,
  getStreak,
  localDateToday,
} from "@/lib/api";
import { useSession } from "./SessionProvider";
import type { Entry, EntryInput, StreakInfo } from "@/types/food";

// Shared source of truth for "today" so logging instantly updates Home + Streak.
// History fetches its own date range; it just consumes `refresh` after a log.
interface NutritionValue {
  todayEntries: Entry[];
  recentEntries: Entry[];
  streak: StreakInfo | null;
  loading: boolean;
  refresh: () => Promise<StreakInfo | null>;
  logEntry: (input: EntryInput) => Promise<StreakInfo | null>;
  removeEntry: (id: string) => Promise<void>;
}

const NutritionContext = createContext<NutritionValue | undefined>(undefined);

export const NutritionProvider = ({ children }: { children: ReactNode }) => {
  const { session, isInitialized } = useSession();
  const [todayEntries, setTodayEntries] = useState<Entry[]>([]);
  const [recentEntries, setRecentEntries] = useState<Entry[]>([]);
  const [streak, setStreak] = useState<StreakInfo | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async (): Promise<StreakInfo | null> => {
    if (!session) {
      setTodayEntries([]);
      setRecentEntries([]);
      setStreak(null);
      return null;
    }
    setLoading(true);
    try {
      const today = localDateToday();
      // allSettled, not all: one failing call must not blank the other two.
      // (A stale backend missing ?recent= used to 400 here and wipe the whole
      // Home screen — today's macros, recent list, and streak all at once.)
      const [entriesR, recentR, streakR] = await Promise.allSettled([
        getEntries(today),
        getRecentEntries(5),
        getStreak(today),
      ]);
      if (entriesR.status === "fulfilled") setTodayEntries(entriesR.value);
      if (recentR.status === "fulfilled") setRecentEntries(recentR.value);
      if (streakR.status === "fulfilled") setStreak(streakR.value);
      [entriesR, recentR, streakR].forEach((r) => {
        if (r.status === "rejected")
          console.warn("nutrition refresh (partial):", r.reason);
      });
      return streakR.status === "fulfilled" ? streakR.value : null;
    } finally {
      setLoading(false);
    }
  }, [session]);

  // Load once auth is ready and whenever the session changes.
  useEffect(() => {
    if (isInitialized) refresh();
  }, [isInitialized, refresh]);

  const logEntry = useCallback(
    async (input: EntryInput): Promise<StreakInfo | null> => {
      await createEntry(input);
      return refresh();
    },
    [refresh]
  );

  const removeEntry = useCallback(
    async (id: string) => {
      // optimistic
      setTodayEntries((prev) => prev.filter((e) => e.id !== id));
      setRecentEntries((prev) => prev.filter((e) => e.id !== id));
      try {
        await apiDeleteEntry(id);
      } finally {
        await refresh();
      }
    },
    [refresh]
  );

  const value = useMemo<NutritionValue>(
    () => ({
      todayEntries,
      recentEntries,
      streak,
      loading,
      refresh,
      logEntry,
      removeEntry,
    }),
    [todayEntries, recentEntries, streak, loading, refresh, logEntry, removeEntry]
  );

  return (
    <NutritionContext.Provider value={value}>
      {children}
    </NutritionContext.Provider>
  );
};

export function useNutrition(): NutritionValue {
  const ctx = useContext(NutritionContext);
  if (!ctx) throw new Error("useNutrition must be used within NutritionProvider");
  return ctx;
}
