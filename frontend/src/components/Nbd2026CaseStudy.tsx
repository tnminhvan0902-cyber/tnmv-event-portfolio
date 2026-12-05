import React, {useEffect, useRef, useState} from 'react';
import {motion, useReducedMotion} from 'motion/react';
import type {PhotoSlotItem} from '../types.ts';
import {NBD_COPY} from '../data/nbd2026.ts';
import {pageIdToHash} from '../router.ts';
import {EditorialMedia} from './Editorial.tsx';
import {NbdAtmosphere} from './NbdAtmosphere.tsx';
import {NbdProductionJourney} from './NbdProductionJourney.tsx';
import {ProfessionalSnapshot} from './ProfessionalSnapshot.tsx';
import {NBD_SNAPSHOT} from '../data/uehgCaseSnapshots.ts';
import {NbdProjectGallery} from './NbdProjectGallery.tsx';
import {NBD_GUESTS, NBD_GUEST_ATTRIBUTION, nbdGuestPoster} from '../data/caseGuests2026.ts';
import '../caseEditorial.css';
import {NextProjectPanel} from './NextProjectPanel.tsx';
import '../nbd2026.css';
import '../caseSnapshot.css';

const chapters = [
  ['nbd-stage', 'STAGE'],
  ['nbd-vision', 'VISION'],
  ['nbd-booth', 'BOOTH'],
  ['nbd-planning', 'PLAN'],
  ['nbd-showtime', 'SHOW'],
  ['nbd-lessons', 'LEARN'],
] as const;

function ChapterNavigation({onNavigate, onActiveChapter}: {onNavigate: (id: string) => void; onActiveChapter: (index: number) => void}) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sections = chapters.map(([id]) => document.getElementById(id));
    const supportsObserver = typeof IntersectionObserver !== 'undefined';
    let observer: IntersectionObserver | undefined;
    const readChapter = () => {
      let current = 0;
      sections.forEach((section, index) => {
        if (section && section.getBoundingClientRect().top <= 113) current = index;
      });
      setActive(current);
      onActiveChapter(current);
    };
    const observe = () => {
      observer?.disconnect();
      readChapter();
      if (!supportsObserver) return;
      observer = new IntersectionObserver(readChapter, {
        rootMargin: `-112px 0px -${Math.max(0, window.innerHeight - 113)}px 0px`,
        threshold: 0,
      });
      sections.forEach(section => {if (section) observer?.observe(section);});
    };
    observe();
    window.addEventListener('resize', observe);
    if (!supportsObserver) window.addEventListener('scroll', readChapter, {passive: true});
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', observe);
      window.removeEventListener('scroll', readChapter);
    };
  }, [onActiveChapter]);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (!nav.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  return (
    <nav ref={nav} className="nbd-chapter-nav" data-open={open} aria-label="Nơi Bắt Đầu 2026 chapters" onKeyDown={event => {
      if (event.key === 'Escape') {setOpen(false); toggle.current?.focus();}
    }}>
      <button ref={toggle} className="nbd-chapter-toggle" type="button" aria-expanded={open} aria-controls="nbd-chapter-list" onClick={() => setOpen(!open)}>
        {String(active + 1).padStart(2, '0')} / 06 — {chapters[active][1]} <span aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      <ol id="nbd-chapter-list">
        {chapters.map(([id, label], index) => (
          <li key={id}><button type="button" aria-current={active === index ? 'location' : undefined} aria-controls={id} onClick={() => {
            setOpen(false);
            onNavigate(id);
          }}>{String(index + 1).padStart(2, '0')} / {label}</button></li>
        ))}
      </ol>
    </nav>
  );
}

function eventPhoto(file: string, label: string, alt: string, aspectRatio: PhotoSlotItem['aspectRatio'] = '16:9', source = 'Owner-supplied NBD2026 Complete Handoff'): PhotoSlotItem {
  return {
    id: `nbd-${file}`,
    src: `/media/nbd2026/${file}.webp`,
    label,
    caption: label,
    aspectRatio,
    metadata: {
      source,
      event: 'Nơi Bắt Đầu 2026 — Ngược Dòng',
      year: '2026',
      publicationPermission: 'confirmed',
      alt,
      focalPosition: '50% 50%',
    },
  };
}

const boothPhotos = [
  eventPhoto('booth-activity', 'Student activities', 'Students participating in an activity at the promotional booth'),
  eventPhoto('booth-overview', 'Booth overview', 'Students gathered around the Nơi Bắt Đầu promotional booth', '3:4'),
  eventPhoto('booth-construction', 'Construction', 'Team members preparing salmon-themed booth decorations'),
  eventPhoto('booth-engagement', 'Student engagement', 'Students interacting with the promotional booth team'),
  eventPhoto('booth-concept', 'Ngược Dòng · Promotional visual', 'Club members holding the blue Ngược Dòng promotional visual'),
];

const showPhotos = [
  eventPhoto('stage-duet', 'Live performance', 'Two singers performing on the Nơi Bắt Đầu stage'),
  eventPhoto('showtime-staff', 'Show-day staff', 'Staff members at the side of the stage during the production'),
  // The supplied audience filename depicts a production gathering, not an audience headcount.
  eventPhoto('showtime-audience', 'Production gathering', 'A group gathering in front of the live stage'),
  eventPhoto('stage-title', 'Ngược Dòng · Stage identity', 'The blue Ngược Dòng identity displayed on the event stage'),
];

const publicityCaption = 'Original promotional artwork, published before the event was rescheduled from 24 to 25 January 2026.';
const posterPhoto = {
  ...eventPhoto('nbd-official-poster', 'Ngược Dòng · Official promotional poster', 'Original Ngược Dòng promotional poster showing the earlier date, 24 January 2026', '3:4', 'Owner-supplied UEHG/NBD supplemental media pack'),
  caption: publicityCaption,
};

// Scan-friendly excerpts preserve the approved sentences verbatim.
const challengeSentences = NBD_COPY.challenges.split(/(?<=[.!?])\s+/);
const lessonSentences = NBD_COPY.lessons.split(/(?<=[.!?])\s+/);
const reflectionGroups = [
  {title: 'The Challenge', excerpts: [challengeSentences[0], challengeSentences[2], challengeSentences[3]]},
  {title: 'The Response', excerpts: [challengeSentences[1]]},
  {title: 'The Learning', excerpts: [challengeSentences[4], ...lessonSentences]},
];
const venuePhoto = eventPhoto('behind-venue', 'Venue Preparation', 'Team members preparing materials beside the stage');

// Paragraph breaks only: retain every approved sentence in its original order.
function EditorialCopy({text}: {text: string}) {
  const sentences = text.split(/(?<=[.!?])\s+/);
  return <div className="nbd-body-copy">{sentences.reduce<string[]>((result, sentence, index) => {
    if (index % 2 === 0) result.push(sentence);
    else result[result.length - 1] += ` ${sentence}`;
    return result;
  }, []).map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>;
}
function BoothContribution() {
  const sentences = NBD_COPY.booth.split(/(?<=[.!?])\s+/);
  return <div className="nbd-body-copy nbd-booth-responsibilities"><p>{sentences[0]}</p><h4>Planning &amp; Operational Responsibilities</h4>
    <ul>{sentences[1].split(/(?<=;)\s+/).map(clause => <li key={clause}>{clause}</li>)}</ul>
    <p className="nbd-team-result">{sentences.slice(2).join(' ')}</p></div>;
}

const chapterBackgrounds = ['hero-live', 'nbd-campaign-timeline', 'booth-engagement', 'behind-rehearsal', 'showtime-staff', 'uehg-team'];

export function Nbd2026CaseStudy() {
  const [activeChapter, setActiveChapter] = useState(0);
  const reducedMotion = useReducedMotion();
  const reveal = {
    initial: reducedMotion ? false as const : {opacity: 0.8, y: 12},
    whileInView: {opacity: 1, y: 0},
    viewport: {once: true, amount: 0.1},
    transition: {duration: reducedMotion ? 0 : 0.45},
  };

  function goToChapter(id: string) {
    const chapter = document.getElementById(id);
    chapter?.focus({preventScroll: true});
    chapter?.scrollIntoView({behavior: reducedMotion ? 'instant' : 'smooth', block: 'start'});
  }

  return (
    <article id="nbd-2026" className="portfolio-editorial nbd-case-study" aria-labelledby="nbd-title" tabIndex={-1}>
      <NbdAtmosphere fixed src={`/media/nbd2026/${chapterBackgrounds[activeChapter]}.webp`}/>
      <ChapterNavigation onNavigate={goToChapter} onActiveChapter={setActiveChapter}/>
      <div className="nbd-page-entry nbd-inner"><a href={pageIdToHash('experience/uehg')}>Back to UEHG</a></div>

      <section id="nbd-stage" className="nbd-stage" aria-label="The Stage" data-nbd-chapter tabIndex={-1}>
        <div className="nbd-hero">
          <div className="nbd-hero-visual"><img className="nbd-hero-image" src="/media/nbd2026/hero-live.webp" alt="Live performance under red and magenta lighting at Nơi Bắt Đầu 2026" width={1920} height={1279} loading="eager" fetchPriority="high"/></div>
          <div className="nbd-hero-content">
            <p className="nbd-eyebrow">01 / The Stage · UEH Guitar Club</p>
            <h1 id="nbd-title">Nơi Bắt Đầu <span>2026 — <em>Ngược Dòng</em></span></h1>
            <p className="nbd-featured-statement">{NBD_COPY.statement}</p>
            <dl className="nbd-metadata">
              <div><dt>Organizer</dt><dd>UEH Guitar Club</dd></div>
              <div><dt>Date</dt><dd><time dateTime="2026-01-25">25 January 2026</time></dd></div>
              <div><dt>My role</dt><dd>Head of Event Department</dd></div>
            </dl>
          </div>
        </div>
        <div className="nbd-stage-summary nbd-inner">
          <ProfessionalSnapshot content={NBD_SNAPSHOT}/>
          <div className="nbd-project-overview case-reading"><h2>Project Overview</h2><EditorialCopy text={NBD_COPY.overview}/></div>
        </div>
      </section>

      <section id="nbd-vision" className="nbd-chapter nbd-vision" aria-labelledby="nbd-vision-title" data-nbd-chapter tabIndex={-1}>
        <div className="nbd-inner">
          <p className="nbd-eyebrow">02 / The Vision</p>
          <div className="nbd-vision-grid">
            <div>
              <h2 id="nbd-vision-title">One idea.<br/><em>One direction.</em></h2>
              <h3 className="nbd-vision-subtitle">Concept Development</h3>
              <EditorialCopy text={NBD_COPY.vision}/>
              <ol className="nbd-vision-steps">
                <li>Collaborative Ideation</li>
                <li>Executive Review</li>
                <li>Creative Finalization</li>
              </ol>
            </div>
            <motion.div {...reveal} className="nbd-vision-artifact"><EditorialMedia slot={posterPhoto}/></motion.div>
          </div>
        </div>
      </section>

      <section id="nbd-booth" className="nbd-chapter nbd-booth" aria-labelledby="nbd-booth-title" data-nbd-chapter tabIndex={-1}>
        <div className="nbd-inner">
          <p className="nbd-eyebrow">03 / Beyond the Stage</p>
          <div className="nbd-chapter-heading">
            <h2 id="nbd-booth-title">Bringing the<br/><em>idea closer.</em></h2>

          </div>
          <div className="nbd-booth-layout">
            <motion.div {...reveal}><NbdProjectGallery id="nbd-booth-photo" label="Promotional booth photographs" photos={boothPhotos}/><aside className="nbd-booth-result" aria-label="Collective booth campaign outcomes"><p>Collective booth campaign outcome</p><dl><div><dt>700+</dt><dd>Promotional engagements</dd></div><div><dt>Approximately 100</dt><dd>Additional ticket sales through booth activity</dd></div></dl></aside></motion.div>
            <div className="case-reading"><h3>Leading the Promotional Experience</h3><BoothContribution/></div>
          </div>
        </div>
      </section>

      <section id="nbd-planning" className="nbd-chapter nbd-planning" aria-labelledby="nbd-planning-title" data-nbd-chapter tabIndex={-1}>
        <div className="nbd-inner">
          <p className="nbd-eyebrow">04 / Behind the Scenes</p>
          <h2 id="nbd-planning-title">The Work<br/><em>Behind the Show.</em></h2>
          <p className="nbd-evidence-label">Production Planning / Coordination / Evidence</p>
          <NbdProductionJourney photos={[
            eventPhoto('behind-rehearsal', 'Rehearsal & Production Preparation', 'The auditorium and stage during production rehearsal'),
            eventPhoto('behind-team', 'Team Preparation', 'Team members preparing materials and discussing work in the auditorium'),
            venuePhoto,
          ]}/>
        </div>
      </section>

      <section id="nbd-showtime" className="nbd-chapter nbd-showtime" aria-labelledby="nbd-showtime-title" data-nbd-chapter tabIndex={-1}>
        <div className="nbd-inner">
          <p className="nbd-eyebrow">05 / Showtime</p>
          <h2 id="nbd-showtime-title">When preparation<br/><em>becomes real.</em></h2>
        </div>
        <motion.div {...reveal} className="nbd-showtime-gallery"><NbdProjectGallery id="nbd-showtime-photo" label="Showtime photographs" photos={showPhotos}/><aside className="nbd-attendance-context"><strong>900+</strong><span>Attendees at the live music event<small>Collective event outcome · Concert atmosphere</small></span></aside></motion.div>
        <div className="nbd-inner nbd-showtime-copy">
          <h3>Lead Show-day<br/>Staff Coordinator</h3>
          <EditorialCopy text={NBD_COPY.showtime}/>
        </div>
        <div className="nbd-inner nbd-guests" aria-labelledby="nbd-guests-title">
          <header><p className="nbd-eyebrow">Sharing the stage</p><h3 id="nbd-guests-title">Guest Performers &amp; Collaborators</h3></header>
          <div className="nbd-guest-layout">
            <article className="nbd-guest-group nbd-guest-architecture" aria-labelledby="nbd-guest-architecture-title">
              <p className="nbd-guest-number">Guest 01</p><h4 id="nbd-guest-architecture-title">{NBD_GUESTS[0].name}</h4>
              <div className="nbd-guest-appreciation"><EditorialMedia slot={{...eventPhoto('guests/nbd-architecture-arts-team-appreciation', 'Stage Appreciation', 'The visiting arts team receiving flowers and an appreciation letter on the NBD stage'), metadata: {source: 'Owner-supplied 26 November 2026 delta handoff', publicationPermission: 'confirmed', alt: 'Stage appreciation for the visiting University of Architecture arts team'}}}/></div>
            </article>
            <article className="nbd-guest-group nbd-guest-tri" aria-labelledby="nbd-guest-tri-title">
              <p className="nbd-guest-number">Guest 02</p><h4 id="nbd-guest-tri-title">{NBD_GUESTS[1].name}</h4>
              <div className="nbd-guest-primary-poster"><EditorialMedia slot={{...nbdGuestPoster(NBD_GUESTS[1]), caption: 'Official Guest Poster'}}/></div>
            </article>
          </div><p className="case-reading nbd-guest-attribution">{NBD_GUEST_ATTRIBUTION}</p>
        </div>
      </section>

      <section id="nbd-lessons" className="nbd-chapter nbd-lessons" aria-labelledby="nbd-lessons-title" data-nbd-chapter tabIndex={-1}>
        <div className="nbd-inner">
          <p className="nbd-eyebrow">06 / Lessons to Action</p>
          <h2 id="nbd-lessons-title">Lessons we<br/><em>carried forward.</em></h2>
          <div className="nbd-reflection-summary">
            {reflectionGroups.map(group => <div key={group.title}>
              <h3>{group.title}</h3>
              <div className="nbd-reflection-copy">{group.excerpts.map(excerpt => <p key={excerpt}>{excerpt}</p>)}</div>
            </div>)}
          </div>
          <div className="nbd-closing-photo"><EditorialMedia slot={eventPhoto('uehg-team', 'Nơi Bắt Đầu 2026 · A collective production moment', 'Club members gathered in front of the Nơi Bắt Đầu 2026 stage')}/></div><div className="case-ending">
            <a className="nbd-footer-back" href={pageIdToHash('experience/uehg')}>Back to UEHG</a>
            <NextProjectPanel page="experience/uehg/httyt-2026" title="Hành Trình Trao Yêu Thương 2026 — Mộng Rạp Ký" image="/media/httyt2026/rap-show/rap-show-stage-rehearsal.webp"/>
          </div>
        </div>
      </section>
    </article>
  );
}
