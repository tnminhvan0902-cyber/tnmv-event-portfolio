import {ArrowLeft, ArrowRight} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {translateText as t} from '../i18n/translate.ts';
import {pageIdToHash} from '../router.ts';
import type {PageId} from '../types.ts';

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

const caseSequence = [
  {page: 'experience/uehg', label: 'UEH Guitar Club'},
  {page: 'experience/uehg/nbd-2026', label: 'Nơi Bắt Đầu 2026'},
  {page: 'experience/uehg/httyt-2026', label: 'Hành Trình Trao Yêu Thương 2026'},
  {page: 'experience/choo', label: 'CHOO × PEPSI'},
  {page: 'experience/tba', label: 'TBA Communication'},
  {page: 'experience/more', label: 'More Experiences'},
] as const satisfies readonly {page: PageId; label: string}[];

export function ExperienceCaseFooter({current}: {current: Exclude<(typeof caseSequence)[number]['page'], 'experience/more'>}) {
  const index = caseSequence.findIndex(({page}) => current === page);
  const previous = caseSequence[index - 1];
  const next = caseSequence[index + 1];
  return <nav className="case-continue" aria-label={t('Continue exploring')}>
    {previous && <a className="case-continue-previous" href={pageIdToHash(previous.page)} rel="prev">
      <ArrowLeft size={16} aria-hidden="true"/>
      <span><small>{t('Previous')}</small>{t(previous.label)}</span>
    </a>}
    {next && <a className="case-continue-next" href={pageIdToHash(next.page)} rel="next">
      <span><small>{t('Next')}</small>{t(next.label)}</span>
      <ArrowRight size={16} aria-hidden="true"/>
    </a>}
  </nav>;
}
