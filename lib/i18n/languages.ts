// Languages shown in the picker. Only fully-translated languages belong here —
// add a new entry once its locale dictionary exists.
export type LanguageCode = "en" | "es";

export interface LanguageOption {
  code: LanguageCode;
  /** Native name, shown in the picker + Profile row. */
  label: string;
  flag: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: "en", label: "English", flag: "🇺🇸" },
  { code: "es", label: "Español", flag: "🇪🇸" },
];

// BCP-47 tag per language, used for Intl date/number formatting.
export const LOCALE_TAG: Record<LanguageCode, string> = {
  en: "en-US",
  es: "es-ES",
};

export const SUPPORTED_CODES = LANGUAGES.map((l) => l.code);

export const isSupported = (code?: string | null): code is LanguageCode =>
  !!code && SUPPORTED_CODES.includes(code as LanguageCode);
