"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  getTranslations,
  isSupportedLocale,
  type CivicUiStrings,
  type SupportedLocale,
} from "@votetrace/shared";

interface LocaleContextValue {
  locale: SupportedLocale;
  setLocale: (next: SupportedLocale) => void;
  t: CivicUiStrings;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: "en",
  setLocale: () => {},
  t: getTranslations("en"),
});

function readCookieLocale(): SupportedLocale | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|;\s*)vt_locale=([a-z]+)/i);
  if (match && isSupportedLocale(match[1])) return match[1];
  return null;
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<SupportedLocale>("en");

  useEffect(() => {
    const saved = readCookieLocale();
    if (saved) setLocaleState(saved);
  }, []);

  const setLocale = (next: SupportedLocale) => {
    setLocaleState(next);
    if (typeof document !== "undefined") {
      document.cookie = `vt_locale=${next}; path=/; max-age=31536000; SameSite=Lax`;
      document.documentElement.lang = next;
    }
  };

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      setLocale,
      t: getTranslations(locale),
    }),
    [locale]
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}
