import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { EstimateResult } from "@/types/food";

// Holds the in-progress estimate as the user moves Camera -> Estimate -> Portion.
// `portionMult` scales the whole estimate; the final logged entry is draft × mult.
// `photoUri` is the local captured image — previewed on Estimate, uploaded on log.
interface LogDraftValue {
  draft: EstimateResult | null;
  portionMult: number;
  photoUri: string | null;
  setDraft: (draft: EstimateResult | null, photoUri?: string | null) => void;
  setPortionMult: (mult: number) => void;
  reset: () => void;
}

const LogDraftContext = createContext<LogDraftValue | undefined>(undefined);

export const LogDraftProvider = ({ children }: { children: ReactNode }) => {
  const [draft, setDraft] = useState<EstimateResult | null>(null);
  const [portionMult, setPortionMult] = useState(1);
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  const value = useMemo<LogDraftValue>(
    () => ({
      draft,
      portionMult,
      photoUri,
      setDraft: (d, uri = null) => {
        setDraft(d);
        setPhotoUri(uri);
        setPortionMult(1); // fresh estimate starts at 1×
      },
      setPortionMult,
      reset: () => {
        setDraft(null);
        setPhotoUri(null);
        setPortionMult(1);
      },
    }),
    [draft, portionMult, photoUri]
  );

  return <LogDraftContext.Provider value={value}>{children}</LogDraftContext.Provider>;
};

export function useLogDraft(): LogDraftValue {
  const ctx = useContext(LogDraftContext);
  if (!ctx) throw new Error("useLogDraft must be used within LogDraftProvider");
  return ctx;
}
