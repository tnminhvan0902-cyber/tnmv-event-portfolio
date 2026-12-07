import {ArrowUpRight} from 'lucide-react';
import {translateText as t} from '../i18n/translate.ts';
import {CASE_STUDIES} from '../data/portfolioData.ts';
import {ExperienceCollectionHeader} from '../components/ExperienceCollectionHeader.tsx';
import {ExperienceWorkCard} from '../components/ExperienceWorkCard.tsx';
import {ExperienceScrollAtmosphere} from '../components/ExperienceScrollAtmosphere.tsx';
import {HOME_PROOF_POINTS} from '../components/ExperienceHighlights.tsx';
import {MoreExperiences} from './BeyondPage.tsx';
import '../experience.css';
import '../experienceIndex.css';

const mainExperiences = ['uehg', 'choo', 'tba'].map(slug => CASE_STUDIES.find(study => study.slug === slug)!);

function MainExperience() {
  return <div className="experience-index-page"><ExperienceScrollAtmosphere/><div className="experience-index-shell">
    <ExperienceCollectionHeader current="main" title="Main Experience" description="Agency work and live productions."/>
    <section className="experience-work-list" aria-label={t('Main Experience')}>
      {mainExperiences.map((study, index) => <ExperienceWorkCard key={study.id} study={study} index={index}/>)}
    </section>
    <section className="experience-proof-strip" aria-label={t('Experience at a glance')}>
      <dl>{HOME_PROOF_POINTS.map(point => <div key={point.label}><dt>{t(point.label)}</dt><dd><a href={point.href}>{point.value}</a></dd><dd>{t(point.context)}</dd></div>)}</dl>
    </section>
    <a className="experience-next-collection" href="#/experience/more"><span><small>{t('Next collection')}</small><strong>{t('More Experiences')}</strong></span><span className="experience-next-arrow" aria-hidden="true"><ArrowUpRight size={30}/></span></a>
  </div></div>;
}

export function ExperiencePage({group}: {group: 'main' | 'more'}) {
  return group === 'more' ? <MoreExperiences/> : <MainExperience/>;
}
