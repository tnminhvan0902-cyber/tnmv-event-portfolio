import {ArrowLeft, ArrowUpRight} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {translateText as t} from '../i18n/translate.ts';
import {CASE_STUDIES} from '../data/portfolioData.ts';

export function ExperienceCaseNavigation({sections}: {sections: readonly [string, string][]}) {
  const nav = useRef<HTMLElement>(null);
  const [active, setActive] = useState('');
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const offset = (nav.current?.offsetHeight ?? 60) + 112;
      let current = '';
      for (const [id] of sections) {
        if ((document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= offset) current = id;
      }
      setActive(current);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', schedule, {passive:true});
    window.addEventListener('resize', schedule);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); };
  }, [sections]);
  return <nav ref={nav} className="case-section-links" aria-label={t('On this page')}>
    <a href="#/experience/main"><ArrowLeft size={15}/><span>{t('Main Experience')}</span></a>
    <div>{sections.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={active===id?'location':undefined} onClick={event => {
      event.preventDefault();
      const element = document.getElementById(id);
      element?.focus({preventScroll:true});
      element?.scrollIntoView({block:'start', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    }}>{t(label)}</a>)}</div>
  </nav>;
}

export function ExperienceCaseFooter({next}: {next: 'tba' | 'uehg' | 'choo'}) {
  const study = CASE_STUDIES.find(item => item.slug === next)!;
  return <nav className="case-continue" aria-label={t('Continue exploring')}>
    <a className="case-continue-project" href={`#/experience/${next}`}>
      <span><small>{t('Next Experience')}</small><strong>{t(study.company)}</strong><span>{t(study.role)}</span></span>
      <ArrowUpRight size={32} aria-hidden="true"/>
    </a>
    <div className="case-continue-links"><a href="#/experience/main">{t('All experiences')}</a><a href="#/contact">{t('Get in touch')}</a></div>
  </nav>;
}
