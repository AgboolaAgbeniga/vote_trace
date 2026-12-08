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

function readStoredLocale(): SupportedLocale | null {
  if (typeof document !== "undefined") {
    const match = document.cookie.match(/(?:^|;\s*)vt_locale=([a-z]+)/i);
    if (match && isSupportedLocale(match[1])) return match[1];
  }
  if (typeof window !== "undefined") {
    try {
      const ls = window.localStorage.getItem("vt_locale");
      if (isSupportedLocale(ls)) return ls;
    } catch {
      // Ignore storage access restrictions
    }
  }
  return null;
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<SupportedLocale>("en");

  useEffect(() => {
    const saved = readStoredLocale();
    if (saved) {
      setLocaleState(saved);
      document.documentElement.lang = saved;
    } else {
      document.documentElement.lang = "en";
    }
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  const setLocale = (next: SupportedLocale) => {
    setLocaleState(next);
    if (typeof document !== "undefined") {
      document.cookie = `vt_locale=${next}; path=/; max-age=31536000; SameSite=Lax`;
      document.documentElement.lang = next;
    }
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem("vt_locale", next);
      } catch {
        // Ignore storage errors
      }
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
