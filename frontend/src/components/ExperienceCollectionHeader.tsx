import type {ReactNode} from 'react';
import {ExperienceCollectionNav} from './ExperienceCollectionNav.tsx';
import {RevealWords} from './RevealWords.tsx';
import {translateText as t} from '../i18n/translate.ts';
import '../experienceIndex.css';

export function ExperienceCollectionHeader({current, title, description, children}: {
  current: 'main' | 'more'; title: string; description?: string; children?: ReactNode;
}) {
  return <header className={`experience-collection-header experience-collection-header--${current}`}>
    {current === 'main' ? (
      <div className="experience-collection-heading">
        <h1>{t(title)}</h1>
        <ExperienceCollectionNav current={current}/>
      </div>
    ) : <>
    <div className="experience-collection-topline">
      <span className="experience-collection-kicker">{t('Event Planning & Project Coordination')}</span>
      <ExperienceCollectionNav current={current}/>
    </div>
    <div className="experience-collection-heading">
      <h1><RevealWords text={t(title)}/><span className="experience-title-dot" aria-hidden="true">.</span></h1>
      {description && <p>{t(description)}</p>}
    </div>
    </>}
    {children}
  </header>;
}
