import React, { createContext, useContext, useLayoutEffect, useMemo, useState } from 'react';
import { currentLanguage, LANGUAGE_KEY, readLanguage, setTranslationLanguage, type Language } from './translate.ts';
interface LanguageContextValue { language: Language; setLanguage: (language: Language) => void }
const LanguageContext = createContext<LanguageContextValue>({ language: 'en', setLanguage: () => undefined });
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, update] = useState<Language>(() => {
    let value: Language = 'en';
    try { value = readLanguage(localStorage); } catch { /* Storage may be blocked. */ }
    setTranslationLanguage(value);
    return value;
  });
  const value = useMemo(() => ({ language, setLanguage(next: Language) {
    setTranslationLanguage(next); update(next);
    try { localStorage.setItem(LANGUAGE_KEY, next); } catch { /* Reading mode still works. */ }
  } }), [language]);
  useLayoutEffect(() => { document.documentElement.lang = currentLanguage(); }, [language]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
export function useLanguage() { return useContext(LanguageContext); }
