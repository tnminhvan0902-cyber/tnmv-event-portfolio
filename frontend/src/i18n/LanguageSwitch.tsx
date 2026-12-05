import React from 'react';
import { useLanguage } from './LanguageProvider.tsx';
import { translateKey } from './translate.ts';
import './language.css';
export function LanguageSwitch() {
  const { language, setLanguage } = useLanguage();
  return <div className="language-switch" role="group" aria-label={translateKey('Language')}>
    {(['en', 'vi'] as const).map(locale => <button key={locale} type="button" lang={locale} aria-pressed={language === locale} onClick={() => setLanguage(locale)}>{locale.toUpperCase()}</button>)}
  </div>;
}
