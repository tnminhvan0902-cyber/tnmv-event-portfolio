import {ArrowDown, ArrowUpRight} from 'lucide-react';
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
const projectLabels = {uehg: 'UEH Guitar Club', choo: 'CHOO × PEPSI', tba: 'TBA'} as const;

function MainExperience() {
  return <div className="experience-index-page"><ExperienceScrollAtmosphere/><div className="experience-index-shell">
    <ExperienceCollectionHeader current="main" title="Main Experience"/>
    <nav className="experience-project-jumps" aria-label={t('Jump to a project')}>
      {mainExperiences.map(study => {
        const id = `experience-work-${study.slug}`;
        const href = `#/experience/main?project=${id}`;
        return <a key={id} href={href} onClick={event => {
          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || window.location.hash !== href) return;
          event.preventDefault();
          const card = document.getElementById(id);
          card?.focus({preventScroll: true});
          card?.scrollIntoView({block: 'start', behavior: 'instant'});
        }}>{t(projectLabels[study.slug])}<ArrowDown size={13} aria-hidden="true" /></a>;
      })}
    </nav>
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
