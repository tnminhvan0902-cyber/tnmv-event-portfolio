import {ExperienceCollectionNav} from './ExperienceCollectionNav.tsx';
import {translateText as t} from '../i18n/translate.ts';
import '../experienceIndex.css';

export function ExperienceCollectionHeader({current, title}: {
  current: 'main' | 'more'; title: string;
}) {
  return <header className="experience-collection-header experience-collection-header--main">
      <div className="experience-collection-heading">
        <h1>{t(title)}</h1>
        <ExperienceCollectionNav current={current}/>
      </div>
  </header>;
}
