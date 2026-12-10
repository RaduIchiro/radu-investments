import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { COPY, SETTINGS, type Copy, type Lang, type Theme } from "../content";
import { storage } from "../lib/storage";
import { PORTFOLIO } from "../data/portfolio";
import type { IndexId } from "../data/types";

interface Prefs {
  lang: Lang;
  theme: Theme;
  /** User paused the looping animations. */
  paused: boolean;
  /** Index the portfolio is compared with. Not remembered: each visit opens on the default of the month. */
  index: IndexId;
  setIndex: (id: IndexId) => void;
  t: Copy;
  toggleLang: () => void;
  toggleTheme: () => void;
  togglePaused: () => void;
}

const PrefsContext = createContext<Prefs | null>(null);

const readLang = (): Lang => (storage.get("lang") === "fr" ? "fr" : storage.get("lang") === "en" ? "en" : SETTINGS.defaultLang);
const readTheme = (): Theme => (storage.get("theme") === "light" ? "light" : storage.get("theme") === "dark" ? "dark" : SETTINGS.defaultTheme);

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(readLang);
  const [theme, setTheme] = useState<Theme>(readTheme);
  const [paused, setPaused] = useState<boolean>(() => storage.get("paused") === "1");
  const [index, setIndex] = useState<IndexId>(PORTFOLIO.defaultIndex);

  useEffect(() => {
    document.documentElement.lang = lang;
    storage.set("lang", lang);
  }, [lang]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    storage.set("theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.paused = paused ? "true" : "false";
    storage.set("paused", paused ? "1" : "0");
  }, [paused]);

  const toggleLang = useCallback(() => setLang((l) => (l === "en" ? "fr" : "en")), []);
  const toggleTheme = useCallback(() => setTheme((t) => (t === "dark" ? "light" : "dark")), []);
  const togglePaused = useCallback(() => setPaused((p) => !p), []);

  const value = useMemo<Prefs>(
    () => ({ lang, theme, paused, index, setIndex, t: COPY[lang], toggleLang, toggleTheme, togglePaused }),
    [lang, theme, paused, index, toggleLang, toggleTheme, togglePaused]
  );

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs(): Prefs {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error("usePrefs must be used inside <PrefsProvider>");
  return ctx;
}
