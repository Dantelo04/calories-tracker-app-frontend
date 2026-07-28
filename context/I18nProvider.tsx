import React, {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Localization from "expo-localization";
import { I18nextProvider } from "react-i18next";
import i18n from "@/lib/i18n";
import { isSupported, type LanguageCode } from "@/lib/i18n/languages";

const STORAGE_KEY = "@language";

type I18nContextType = {
  language: LanguageCode;
  setLanguage: (code: LanguageCode) => Promise<void>;
};

const I18nContext = createContext<I18nContextType | undefined>(undefined);

// Resolve the startup language: a previously-saved choice wins; otherwise follow
// the device locale; otherwise fall back to English.
function resolveDeviceLanguage(): LanguageCode {
  const deviceCode = Localization.getLocales()[0]?.languageCode;
  return isSupported(deviceCode) ? deviceCode : "en";
}

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [language, setLanguageState] = useState<LanguageCode>(
    () => (isSupported(i18n.language) ? i18n.language : "en"),
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let resolved: LanguageCode;
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        resolved = isSupported(saved) ? saved : resolveDeviceLanguage();
      } catch {
        resolved = resolveDeviceLanguage();
      }
      if (cancelled) return;
      if (i18n.language !== resolved) await i18n.changeLanguage(resolved);
      setLanguageState(resolved);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const setLanguage = useCallback(async (code: LanguageCode) => {
    await i18n.changeLanguage(code);
    setLanguageState(code);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, code);
    } catch {
      // Persistence is best-effort; the in-memory switch already took effect.
    }
  }, []);

  const value = useMemo(() => ({ language, setLanguage }), [language, setLanguage]);

  return (
    <I18nContext.Provider value={value}>
      <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
    </I18nContext.Provider>
  );
};

export const useI18n = (): I18nContextType => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return context;
};
