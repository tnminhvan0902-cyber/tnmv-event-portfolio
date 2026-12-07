import { translateText as t, translateFormat as tf } from "../i18n/translate.ts";
import React, {useEffect, useRef, useState} from 'react';
import {pageIdToHash} from '../router.ts';
import {HttytAtmosphere} from '../components/HttytAtmosphere.tsx';
import {HttytKyJourney} from '../components/HttytKyJourney.tsx';
import {KY_PREPARATION, RAP_GUEST_PHOTOS, RAP_GUEST_ATTRIBUTION} from '../data/caseGuests2026.ts';
import '../caseEditorial.css';
import {HttytKyVideo} from '../components/HttytKyVideo.tsx';
import {ProfessionalSnapshot} from '../components/ProfessionalSnapshot.tsx';
import {CaseQuickLinks} from '../components/CaseQuickLinks.tsx';
import {HTTYT_SNAPSHOT} from '../data/uehgCaseSnapshots.ts';
import {NextProjectPanel} from '../components/NextProjectPanel.tsx';
import {HttytGallery, HttytPhoto} from '../components/HttytGallery.tsx';
import {calendarSpan, approximatePreparationSpan, cyclicSelection} from '../httyt2026Interactions.ts';
import {HTTYT_ACTS, HTTYT_CHAPTERS, HTTYT_CLOSING_PHOTO, HTTYT_OUTCOMES, HTTYT_RAP_WORLDS, HTTYT_REFLECTION, httytMedia, MONG_RESPONSIBILITIES, SHOW_RESPONSIBILITIES, WORKSHOP_RESPONSIBILITIES} from '../data/httyt2026.ts';
import '../httyt2026.css';
import '../caseSnapshot.css';

function goToChapter(id: string) {
  const chapter = document.getElementById(id);
  chapter?.focus({preventScroll: true});
  chapter?.scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start'});
}

function ResponsibilityGroups({groups}: {groups: typeof MONG_RESPONSIBILITIES}) {
  return <div className="httyt-responsibilities">{groups.map(group => <div key={group.title}><h4>{t(group.title)}</h4><ul>{group.items.map(item => <li key={item}>{t(item)}</li>)}</ul></div>)}</div>;
}
function ChapterNav({active}: {active: number}) {
  const [expanded, setExpanded] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!expanded) return;
    const outside = (event: PointerEvent) => {if (!nav.current?.contains(event.target as Node)) setExpanded(false);};
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [expanded]);
  return <nav ref={nav} className="httyt-chapter-nav" aria-label={t("HTTYT chapters")} data-expanded={expanded}
    onKeyDown={event => {if (event.key === 'Escape' && expanded) {setExpanded(false); toggle.current?.focus();}}}>
    <button ref={toggle} type="button" className="httyt-chapter-toggle" aria-expanded={expanded} aria-controls="httyt-chapter-list" onClick={() => setExpanded(value => !value)}>{t("Chapters · ")}{t(HTTYT_CHAPTERS[active].label)}<span aria-hidden="true">{t(expanded ? '−' : '+')}</span></button>
    <ol id="httyt-chapter-list">{HTTYT_CHAPTERS.map((chapter, index) => <li key={chapter.id}>
      <button type="button" aria-label={tf("Chapter {0}: {1}", [index + 1, chapter.label])} aria-current={active === index ? 'location' : undefined}
        aria-controls={chapter.id} onClick={() => {setExpanded(false); goToChapter(chapter.id);}}><span>{t(chapter.label)}</span><i aria-hidden="true"/></button>
    </li>)}</ol>
  </nav>;
}

export function RapWorlds({world, setWorld}: {world: 'workshop' | 'show'; setWorld: (value: 'workshop' | 'show') => void}) {
  const switches = useRef<Array<HTMLButtonElement | null>>([]);
  const select = (next: 'workshop' | 'show') => {
    if (next === world) return;
    setWorld(next);
  };
  return <div className="httyt-rap-worlds" data-world={world}>
    <div className="httyt-world-switch" role="tablist" aria-label={t("Choose the Rạp experience")} onKeyDown={event => {
      const current = switches.current.indexOf(event.target as HTMLButtonElement);
      if (current < 0) return;
      const next = cyclicSelection(current, event.key, 2);
      if (next === null) return;
      event.preventDefault();
      select(next === 0 ? 'workshop' : 'show'); switches.current[next]?.focus({preventScroll: true});
    }}>
      {(['workshop', 'show'] as const).map((item, index) => <button
        ref={element => {switches.current[index] = element;}} type="button" key={item}
        id={`httyt-tab-${item}`} role="tab" className="httyt-world-tab" aria-selected={world === item} tabIndex={world === item ? 0 : -1} aria-controls={`httyt-world-${item}`}
        onClick={() => select(item)}>{t(item === 'workshop' ? 'Workshop' : 'Guitar Show')}</button>)}
    </div>
    <div className="httyt-active-stage">
      {(['workshop', 'show'] as const).map(item => {
        const scene = HTTYT_RAP_WORLDS[item];
        const groups = item === 'workshop' ? WORKSHOP_RESPONSIBILITIES : SHOW_RESPONSIBILITIES;
        const supporting = item === 'show' ? [{id: 'httyt-rap-live-stage-side', caption: 'Live stage · Rạp Guitar Show'}, scene.supporting[1]] : scene.supporting;
        const supportingMedia = <div className="httyt-supporting-frames" data-rap-anchor="supporting"><div className="httyt-media-rail">{supporting.map(photo => <HttytPhoto key={photo.id} {...photo}/>)}</div></div>;
        return <section id={`httyt-world-${item}`} key={item} role="tabpanel" tabIndex={world === item ? 0 : -1} className={`httyt-stage-layer httyt-world-${item}`}
          data-active={world === item} aria-hidden={world !== item} inert={world !== item}
          aria-labelledby={`httyt-tab-${item}`}>
          <HttytGallery photos={[scene.primary, ...supporting, ...(item === 'show' ? RAP_GUEST_PHOTOS : [])]} label={t(item === 'workshop' ? 'Workshop photographs' : 'Guitar Show photographs')}>
          <header className="httyt-world-heading" data-rap-anchor="intro">
            <div><h3 id={`httyt-world-title-${item}`}>{t(scene.title)}</h3><p>{t(scene.line)}</p></div>
            {item === 'show' && <p className="httyt-sold-out"><strong>{t("SOLD OUT")}</strong><span>{t("Guitar Show · Collective program result")}</span></p>}
          </header>
          <div className="httyt-world-body"><div className="httyt-stage-media" data-rap-anchor="photography">
            <HttytPhoto {...scene.primary} className="httyt-primary-photo"/>
            {t(supportingMedia)}
          </div>
          <div className="httyt-workshop-side"><div className={`httyt-world-contribution ${item === 'workshop' ? 'httyt-contribution-strip' : 'case-reading'}`} data-rap-anchor="contribution"><p className="httyt-eyebrow">{t("My contribution · Event Department")}</p><ResponsibilityGroups groups={groups}/></div></div></div>
          {item === 'show' && <aside className="httyt-rap-guests" aria-labelledby="httyt-rap-guests-title">
            <header><p className="httyt-eyebrow">{t("Sharing the Stage")}</p><h3 id="httyt-rap-guests-title">{t("Guest Performers & Collaborators")}</h3></header>
            <div className="httyt-rap-guest-photos">{RAP_GUEST_PHOTOS.map(photo => <HttytPhoto key={photo.id} {...photo}/>)}</div>
            <p className="httyt-guest-attribution">{t(RAP_GUEST_ATTRIBUTION)}</p>
          </aside>}
          </HttytGallery>
        </section>;
      })}
    </div>
  </div>;
}

export function Httyt2026Page() {
  const [active, setActive] = useState(0);
  const [world, setWorld] = useState<'workshop' | 'show'>('workshop');
  const page = useRef<HTMLElement>(null);
  useEffect(() => {
    const header = document.querySelector<HTMLElement>('.theatre-header');
    if (!header) return;
    const measure = () => page.current?.style.setProperty('--httyt-header-height', `${header.getBoundingClientRect().height}px`);
    const observer = new ResizeObserver(measure); observer.observe(header); measure();
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const scenes = HTTYT_CHAPTERS.map(item => document.getElementById(item.id));
    let frame = 0, lastActive = -1;
    const read = () => {
      frame = 0; let current = 0;
      scenes.forEach((scene, index) => {if (scene && scene.getBoundingClientRect().top <= window.innerHeight * .35) current = index;});
      if (current !== lastActive) {lastActive = current; setActive(current);}
    };
    const schedule = () => {if (!frame) frame = requestAnimationFrame(read);};
    read(); window.addEventListener('scroll', schedule, {passive: true}); window.addEventListener('resize', schedule);
    return () => {cancelAnimationFrame(frame); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule);};
  }, []);
  const poster = httytMedia('httyt-official-poster');
  const openingScene = httytMedia('rap-show-stage-rehearsal');
  const playbill = {id: poster.id, caption: 'Official Mộng Rạp Ký playbill'};
  const atmosphere = httytMedia(active < 2 ? openingScene.id : active === 2 ? poster.id : active === 4 || active === 5 ? 'ky-outdoor-games' : active === 6 ? HTTYT_CLOSING_PHOTO.id : world === 'show' ? 'httyt-rap-live-stage-side' : 'rap-workshop-welcome-sign');
  return <article ref={page} className="httyt-page" data-chapter={active} data-world={world}>
    <HttytAtmosphere scene={{src: atmosphere.src, tone: active === 4 || active === 5 ? 'community' : active === 2 ? 'amber' : 'stage', focal: atmosphere.focalPoint.desktop, mobileFocal: atmosphere.focalPoint.mobile}}/>
    <ChapterNav active={active}/>
    <section id="httyt-opening" tabIndex={-1} className="httyt-opening" aria-labelledby="httyt-title">
      <div className="httyt-opening-visual" aria-hidden="true"><img className="httyt-opening-scene" src={openingScene.src} width={openingScene.width} height={openingScene.height} alt={t("")} loading="eager" fetchPriority="high" decoding="async"/></div>
      <div className="httyt-shell httyt-opening-inner">
        <a className="httyt-back" href={pageIdToHash('experience/uehg')}>{t("Back to UEHG")}</a>
        <header className="httyt-opening-copy">
          <p className="httyt-eyebrow">{t("UEH Guitar Club · 2026")}</p>
          <p className="httyt-project-name">{t("Hành Trình Trao Yêu Thương 2026")}</p>
          <h1 id="httyt-title">{t("Mộng")}<br/><em>{t("Rạp Ký.")}</em></h1>
          <p className="httyt-deck">{t("A Theatre of Three Acts")}</p>
        </header>
        <div className="httyt-playbill"><HttytGallery photos={[playbill]} label={t("Official playbill")}><HttytPhoto {...playbill} priority/></HttytGallery></div>
        <div className="httyt-hero-scope">
          <div><p className="httyt-role">{t("Head of Event Department")}</p><p className="httyt-hero-context">{t("April–June 2026 ")}<span>{t("Multi-stage charity initiative")}</span></p></div>
          <CaseQuickLinks items={[['case-overview','Professional Snapshot'],['httyt-mong','Project evidence']]}/>
        </div>

      </div>
    </section>

    <div className="httyt-shell httyt-snapshot-wrap"><ProfessionalSnapshot content={HTTYT_SNAPSHOT}/></div>

    <section id="httyt-story" tabIndex={-1} className="httyt-section httyt-story" aria-labelledby="httyt-story-title">
      <div className="httyt-shell">
        <div className="httyt-story-intro"><header><p className="httyt-eyebrow">{t("The Story")}</p><h2 id="httyt-story-title">{t("More than an event.")}</h2></header>
          <div className="httyt-story-context case-reading"><p>{t("Organized by UEH Guitar Club, Hành Trình Trao Yêu Thương 2026 connects product-based fundraising, a workshop and Guitar Show, and charitable outreach through Mộng, Rạp and Ký.")}</p>
          <p>{t("As Head of Event Department, my contribution covered research, planning, task allocation, progress monitoring and coordination within the department’s scope.")}</p></div>
        </div>
        <div className="httyt-timeline" aria-label={t("Three acts on a shared April–June calendar")}><div className="httyt-timeline-axis" aria-hidden="true"><span>{t("11 April")}</span><span>{t("May")}</span><span>{t("June")}</span><span>{t("12 June")}</span></div>{HTTYT_ACTS.map(act => {
          const span = calendarSpan(act.start, act.end);
          const preparation = span.point ? approximatePreparationSpan(act.end) : null;
          return <button type="button" key={act.id} data-act={act.id} aria-current={HTTYT_CHAPTERS[active].id === act.id ? 'step' : undefined} onClick={() => goToChapter(act.id)}>
            <span className="httyt-timeline-name">{t(act.name)}<small>{t(act.purpose)}</small><span className="httyt-timeline-date">{t(span.point ? 'Community Day · 12 June 2026' : act.dates)}</span>{span.point && <span className="httyt-preparation-duration">{t(KY_PREPARATION.duration)}{t(" of preparation beforehand")}</span>}</span>
            <span className="httyt-timeline-track" aria-hidden="true"><i className={preparation ? 'httyt-estimated-duration' : undefined} style={{left: `${preparation?.left ?? span.left}%`, width: `${preparation?.width ?? span.width}%`}}/></span><span className="httyt-timeline-action">{t("Explore ")}{t(act.name)}</span>
          </button>;
        })}</div><p className="httyt-note httyt-calendar-note">{t("Mộng and Rạp overlapped in the program calendar.")}</p>
      </div>
    </section>

    <section id="httyt-mong" tabIndex={-1} className="httyt-section httyt-mong" aria-labelledby="httyt-mong-title">
      <div className="httyt-shell httyt-market">
        <header className="httyt-market-copy">
          <p className="httyt-eyebrow">{t("Mộng · 11 April – 17 May 2026")}</p>
          <h2 id="httyt-mong-title">{t("From Planning")}<br/><em>{t("to Purpose.")}</em></h2>
          <div className="httyt-profit httyt-fundraising-note"><p className="httyt-eyebrow">{t("Collective fundraising outcome")}</p><strong><span>{t("VND")}</span> {t(HTTYT_OUTCOMES.fundraisingSalesProfit.toLocaleString('en-US'))}</strong><p>{t("Recorded fundraising sales profit")}</p><small>{t("Mộng · Product-based fundraising")}</small></div>
        </header>
        <div className="httyt-workstreams case-reading"><p className="httyt-eyebrow">{t("My contribution · Fundraising strategy")}</p><ol>{MONG_RESPONSIBILITIES.map((group, index) => <li key={group.title}><span className="httyt-workstream-step" aria-hidden="true">{t(String(index + 1).padStart(2, '0'))}</span><div><h3>{t(index === 2 ? 'Performance Tracking' : group.title)}</h3><ul>{group.items.map(item => <li key={item}>{t(item)}</li>)}</ul></div></li>)}</ol></div>
      </div>
    </section>

    <section id="httyt-rap" tabIndex={-1} className="httyt-section httyt-rap" aria-labelledby="httyt-rap-title">
      <div className="httyt-shell"><header className="httyt-section-heading"><p className="httyt-eyebrow">{t("Rạp · 24 April – 23 May 2026")}</p>
        <h2 id="httyt-rap-title">{t("Two Worlds,")}<br/><em>{t("One Production.")}</em></h2></header>
        <RapWorlds world={world} setWorld={setWorld}/>
      </div>
    </section>

    <section id="httyt-ky" tabIndex={-1} className="httyt-ky" aria-labelledby="httyt-ky-title">
      <header className="httyt-shell httyt-ky-opening"><p className="httyt-eyebrow">{t("Ký · Community Day · 12 June 2026")}</p><h2 id="httyt-ky-title">{t("The purpose,")}<br/><em>{t("beyond the production.")}</em></h2></header>
      <div className="httyt-shell httyt-documentary"><HttytKyJourney/><HttytKyVideo/></div>
    </section>

    <section id="httyt-reflection" tabIndex={-1} className="httyt-section httyt-reflection" aria-labelledby="httyt-reflection-title">
      <div className="httyt-shell httyt-reflection-inner"><header><p className="httyt-eyebrow">{t("Professional Reflection")}</p><h2 id="httyt-reflection-title">{t("From lessons")}<br/><em>{t("to action.")}</em></h2><a className="httyt-text-link" href={pageIdToHash('experience/uehg/nbd-2026')}>{t("Previous experience · Nơi Bắt Đầu 2026")}</a></header>
        <div className="httyt-reflection-copy case-reading">{HTTYT_REFLECTION.map(paragraph => <p key={paragraph}>{t(paragraph)}</p>)}</div>
      </div>
    </section>

    <section id="httyt-final-bow" tabIndex={-1} className="httyt-section httyt-final-bow" aria-labelledby="httyt-final-title">
      <div className="httyt-shell"><div className="httyt-closing">
        <HttytGallery photos={[HTTYT_CLOSING_PHOTO]} label={t("HTTYT production photograph")}><HttytPhoto {...HTTYT_CLOSING_PHOTO}/></HttytGallery>
        <div className="httyt-closing-copy case-reading"><p className="httyt-eyebrow">{t("Final Bow · Collective outcomes")}</p><h2 id="httyt-final-title">{t("From making it happen")}<br/><em>{t("to making it matter.")}</em></h2>
        <p className="httyt-closing-takeaway">{t("Structured preparation, effective delegation, and the ability to connect people and resources toward a shared purpose.")}</p>
        <dl className="httyt-final-highlights"><div><dt>{t("16.6M ")}<small>{t("VND")}</small></dt><dd>{t("Fundraising sales profit")}<span>{t("VND 16,614,000 · Collective outcome")}</span></dd></div>
        <div><dt>{t("SOLD OUT")}</dt><dd>{t("Guitar Show")}<span>{t("Collective program result")}</span></dd></div>
        <div><dt>{t("388")}</dt><dd>{t("Recorded educational support gift packages")}<span>{t("80 support + 308 encouragement packages")}</span></dd></div>
      </dl>
      </div></div>
      <div className="case-ending"><a className="httyt-back" href={pageIdToHash('experience/uehg')}>{t("Back to UEHG")}</a><NextProjectPanel page="experience/uehg/nbd-2026" title={t("Nơi Bắt Đầu 2026 — Ngược Dòng")} image="/media/nbd2026/stage-title.webp"/></div>
      </div>
    </section>
  </article>;
}
