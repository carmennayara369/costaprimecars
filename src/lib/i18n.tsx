'use client';

import React, { createContext, useContext, useState } from 'react';
import { DATA_TEXTS } from './i18n-data';
import { LANG_COOKIE, Lang } from './lang';

const LangContext = createContext<{ lang: Lang; setLang: (lang: Lang) => void }>({
  lang: 'fr',
  setLang: () => {},
});

export function LangProvider({ initial, children }: { initial: Lang; children: React.ReactNode }) {
  const [lang, setState] = useState(initial);
  const setLang = (next: Lang) => {
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = next;
    setState(next);
  };
  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}

export function useI18n() {
  const { lang, setLang } = useContext(LangContext);
  /** Texte de l'interface : français, espagnol, anglais. */
  const t = (fr: string, es: string, en: string) => ({ fr, es, en })[lang];
  /** Texte venant des données (saisi en français). Inconnu : affiché tel quel. */
  const d = (text?: string) => {
    if (!text) return '';
    if (lang === 'fr') return text;
    return DATA_TEXTS[text]?.[lang === 'es' ? 0 : 1] ?? text;
  };
  return { lang, setLang, t, d };
}
