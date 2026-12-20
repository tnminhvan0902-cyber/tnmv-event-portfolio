import { translateText as t, translateFormat as tf } from "../i18n/translate.ts";
import {useEffect, useRef, useState} from 'react';
import {useInView} from 'motion/react';
import {TbaProjectArchive} from '../components/TbaProjectArchive.tsx';
import {TbaDocumentWorkflow, tbaConfirmationPhoto} from '../components/TbaDocumentWorkflow.tsx';
import {CaseHeroVideo} from '../components/CaseHeroVideo.tsx';
import {CardBody, CardContainer, CardItem} from '../components/ui/3d-card.tsx';
import '../tba2026.css';
import {ExperienceCaseFooter} from '../components/ExperienceCaseNavigation.tsx';

function tbaScrollTarget(id: string) {
  return document.getElementById(id === 'productions' ? 'tba-productions-start' : id);
}

function jumpToTbaSection(id: string) {
  const section = document.getElementById(id);
  section?.focus({preventScroll: true});
  tbaScrollTarget(id)?.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start'});
}

const tbaChapters = [
  ['productions', 'Corporate events'],
  ['tba-archive', 'Project archive'],
  ['tba-process', 'Document workflow'],
] as const;

function TbaChapterNavigation() {
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);
  const [onHero, setOnHero] = useState(true);
  const nav = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sections = tbaChapters.map(([id]) => tbaScrollTarget(id));
    let frame = 0;
    const read = () => {
      frame = 0;
      const tops = sections.map(section => section?.getBoundingClientRect().top ?? Infinity);
      let current = -1;
      tops.forEach((top, index) => { if (top <= 120) current = index; });
      setActive(current);
      setOnHero(tops[0] > window.innerHeight / 2);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(read); };
    const resize = new ResizeObserver(schedule);
    const hero = document.getElementById('top');
    if (hero) resize.observe(hero);
    sections.forEach(section => { if (section) resize.observe(section); });
    read();
    window.addEventListener('scroll', schedule, {passive: true});
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (!nav.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  return (
    <nav ref={nav} className="tba-chapter-nav" data-open={open} data-on-hero={onHero}
      aria-label={t('On this page')} onKeyDown={event => {
        if (event.key !== 'Escape' || !open) return;
        setOpen(false);
        toggle.current?.focus();
      }}>
      <button ref={toggle} className="tba-chapter-toggle" type="button" aria-expanded={open}
        aria-controls="tba-chapter-list" onClick={() => setOpen(!open)}>
        {t(tbaChapters[active]?.[1] ?? 'On this page')} <span aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      <ol id="tba-chapter-list">
        {tbaChapters.map(([id, label], index) => (
          <li key={id}>
            <button type="button" aria-controls={id} aria-current={active === index ? 'location' : undefined}
              onClick={() => { setOpen(false); jumpToTbaSection(id); }}>
              {String(index + 1).padStart(2, '0')} / {t(label)}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}

const projects = [
  {
    company: 'Kim Oanh Group',
    title: 'Tri Ân Khách Hàng Legacy Central',
    event: 'Customer Appreciation · 28 March 2026',
    count: 12,
    photos: [
      {src: '/media/tba2026/kim-oanh/kim-oanh-01.webp', caption: 'Legacy Central · amber stage lighting'},
      {src: '/media/tba2026/kim-oanh/kim-oanh-04.webp', caption: 'Legacy Central · wide view of the stage'},
      {src: '/media/tba2026/kim-oanh/kim-oanh-hover.webp', caption: 'Legacy Central · a second view of the event'},
    ],
  },
  {
    company: 'Gemadept',
    title: 'Hội Nghị Sản Xuất Kinh Doanh 2026',
    event: 'Corporate Conference & Gala · 30–31 March 2026',
    venue: 'Conference · Mercure hotel / Gala Dinner · Da Lat Palace',
    count: 10,
    photos: [
      {src: '/media/tba2026/gemadept/gemadept-03.webp', caption: 'Gemadept · blue ballroom stage'},
      {src: '/media/tba2026/gemadept/gemadept-hover.webp', caption: 'Gemadept · a second view of the event'},
    ],
  },
];

function TbaProductions() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [project, setProject] = useState(0);
  const [photo, setPhoto] = useState(0);
  const photos = projects[project].photos;
  const current = photos[photo];
  const advance = (direction: number) => setPhoto(index => (index + direction + photos.length) % photos.length);

  return (
    <section className="tba-section" id="productions" tabIndex={-1} aria-labelledby="tba-productions-title">
      <div className="tba-projects">
        {projects.map(({company, title, event, venue, count, photos}, index) => (
          <article key={company} className="tba-production-scene">
            <CardContainer containerClassName="tba-production-perspective h-full items-stretch p-0" className="w-full ease-out">
              <CardBody className="tba-production h-full w-full">
                <CardItem className="w-full" translateZ={24}>
                  <button className="tba-production-photo" type="button" aria-label={tf("View photos of {0}", [company])} aria-haspopup="dialog"
                    onClick={() => { setProject(index); setPhoto(0); dialog.current?.showModal(); }}>
                    <img src={photos[0].src} alt={t(photos[0].caption)} loading="lazy" decoding="async" />
                    <img className="tba-production-alt" src={photos.at(-1)?.src} alt="" loading="lazy" decoding="async"
                      onLoad={event => { event.currentTarget.dataset.ready = 'true'; }} />
                    <span aria-hidden="true">{t("↗")}</span>
                  </button>
                </CardItem>
                <CardItem className="tba-production-copy w-full" translateZ={12}>
                  <p className="tba-kicker">{t(company)}</p>
                  <h3>{t(title)}</h3>
                  <p>{t(event)}</p>
                  {venue && <p>{t(venue)}</p>}
                  <p>{t("Project Admin · ")}{t(count)}{t(" assigned service/vendor workstreams")}</p>
                </CardItem>
              </CardBody>
            </CardContainer>
          </article>
        ))}
      </div>
      <dialog ref={dialog} className="tba-lightbox" aria-label={tf("{0} event photographs", [projects[project].company])}
        onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
        onKeyDown={event => {
          if (photos.length < 2) return;
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault();
            advance(event.key === 'ArrowRight' ? 1 : -1);
          }
        }}>
        <div className="tba-lightbox-body">
          <button className="tba-lightbox-close" type="button" autoFocus onClick={() => dialog.current?.close()}>{t("Close")}</button>
          <figure>
            <img src={current.src} alt={t("")} loading="lazy" />
            <figcaption aria-live="polite">{t(current.caption)}</figcaption>
          </figure>
          {photos.length > 1 && <div className="tba-lightbox-controls">
            <button type="button" onClick={() => advance(-1)}>{t("Previous")}</button>
            <button type="button" onClick={() => advance(1)}>{t("Next")}</button>
          </div>}
        </div>
      </dialog>
    </section>
  );
}

function highlightContractText(source: string) {
  return t(source).split('**').map((part, index) => index % 2 ? <mark key={index}>{part}</mark> : part);
}

export function TbaCaseStudyPage() {
  const contractFormats = useRef<HTMLDivElement>(null);
  const formatsInView = useInView(contractFormats, {once: true, amount: .25});

  return (
    <article className="tba-case" aria-labelledby="tba-title">
      <div className="tba-opening">
        <section className="tba-hero" id="top" tabIndex={-1}>
          <CaseHeroVideo className="tba-hero-image" toggleClassName="tba-hero-video-toggle"
            src="/media/tba2026/hero-stage.mp4" mobileSrc="/media/tba2026/hero-stage-mobile.mp4"/>
          <div className="tba-hero-copy">
            <a className="tba-hero-back" href="#/experience/main">{t("Back to Experience")}</a>
            <p className="tba-kicker">{t('Project Administration · March–June 2026')}</p>
            <h1 id="tba-title">TBA Communication</h1>
            <p className="tba-role">{t('Freelance Project Admin')}</p>
            <p className="tba-hero-focus">{t('I coordinated contract and payment documentation, followed up on approvals, and communicated with clients and vendors.')}</p>
            <div className="tba-stats"><span>{t('22 assigned workstreams')}</span><span>{t('2 corporate events')}</span></div>
            <div className="tba-hero-actions">
              <button type="button" className="tba-pill" onClick={() => jumpToTbaSection('tba-archive')}>{t('Explore the Project Archive')} <span aria-hidden="true">↓</span></button>
            </div>
          </div>
        </section>
        <div id="tba-productions-start" />
        <div className="tba-opening-caption">
          <header className="tba-section">
            <p className="tba-kicker">{t("01 / TWO PRODUCTIONS")}</p>
            <h2 id="tba-productions-title">{t("Corporate events")}</h2>
          </header>
        </div>
      </div>
      <TbaChapterNavigation />
      <TbaProductions />
      <section className="tba-section" id="tba-archive" tabIndex={-1} aria-labelledby="tba-workstreams-title">
        <header>
          <p className="tba-kicker">{t('02 / THE PROJECT ARCHIVE')}</p>
          <h2 id="tba-workstreams-title"><em>{t('Project workstreams')}</em></h2>
        </header>
        <TbaProjectArchive />
      </section>
      <TbaDocumentWorkflow />
      <section className="tba-section tba-expectations">
        <div ref={contractFormats} className="tba-templates" data-in-view={formatsInView}>
          <div>
            <header>
              <p className="tba-kicker">{t("04 / WHEN EXPECTATIONS DIFFER")}</p>
              <h2>{t("When contract formats differ.")}</h2>
              <p>{t("Vendors sometimes preferred their own contract templates; TBA Communication generally preferred its company standard.")}</p>
              <ul className="tba-template-pair" role="list">
                <li>{t("Company Standard")}</li>
                <li>{t("Vendor Template")}</li>
              </ul>
            </header>
            <div className="tba-contribution">
              <h3>{t("My contribution")}</h3>
              <p>{highlightContractText('I clarified **documentation requirements**, communicated tactfully, coordinated information and revisions, and followed up.')}</p>
              <p>{highlightContractText('Formal review remained with **Procurement / Accounting**.')}</p>
            </div>
          </div>
          <img className="tba-contribution-photo" src={tbaConfirmationPhoto.src} alt={t(tbaConfirmationPhoto.alt)}
            width={tbaConfirmationPhoto.width} height={tbaConfirmationPhoto.height} style={{objectPosition: tbaConfirmationPhoto.squareFocus}}
            loading="lazy" decoding="async"/>
        </div>
      </section>
      <ExperienceCaseFooter current="experience/tba" />
    </article>
  );
}

