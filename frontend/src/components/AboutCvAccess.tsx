import React from 'react';
import { translateText as t } from '../i18n/translate.ts';
import { CV_DOCUMENTS } from './cvDocument.ts';
export function AboutCvAccess({preview = false}: {preview?: boolean}) {
  if (preview) {
    const [english, vietnamese] = CV_DOCUMENTS;
    return <div className="about-cv-previews">
      <a className="about-cv-preview" href={english.url} target="_blank" rel="noopener noreferrer" aria-label={t(english.accessibleLabel)}>
        <img src="/documents/previews/minh-van-cv-en.webp" width={715} height={1011} alt={t('English CV preview')} />
        <span>{t('English CV')} <small>PDF ↗</small></span>
      </a>
      <a className="about-cv-language-option" href={vietnamese.url} target="_blank" rel="noopener noreferrer" aria-label={t(vietnamese.accessibleLabel)}>{t('Vietnamese CV')} <small>PDF ↗</small></a>
    </div>;
  }
  return <div className="about-cv-access">
    {CV_DOCUMENTS.map(document => <a key={document.language} className={document.language === 'en' ? 'about-cv-pill' : 'about-cv-secondary'} href={document.url} target="_blank" rel="noopener noreferrer" aria-label={t(document.accessibleLabel)}>{t(document.label)} <span className="about-cv-filetype">PDF ↗</span></a>)}
  </div>;
}
