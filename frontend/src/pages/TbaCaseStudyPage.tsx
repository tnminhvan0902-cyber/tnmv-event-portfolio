import { translateText as t, translateFormat as tf } from "../i18n/translate.ts";
import {useEffect, useId, useLayoutEffect, useRef, useState} from 'react';
import {useInView} from 'motion/react';
import {TbaProjectArchive} from '../components/TbaProjectArchive.tsx';
import '../tba2026.css';
import {ExperienceCaseFooter} from '../components/ExperienceCaseNavigation.tsx';
const flows=[['Prepare and submit.','Collect project and vendor information, complete the required paperwork and submit it for relevant review.','Project Admin → Project Lead / relevant teams'],['Project Lead confirmation.','The Project Lead confirms the assigned workstream scope and commercial details.','Project Lead / Account'],['Procurement review.','Procurement reviews the relevant costs and documentation; I follow up on missing information or requested corrections.','Procurement'],['Sign and record.','Coordinate contract signing and required hard-copy tracking after authorized review.','Authorized signatories · Project Admin coordinates records'],['Close and follow through.','Follow acceptance and liquidation documents, invoices and payment-related records as applicable. Sequence and timing can differ by workstream.','Project Admin coordinates · Accounting / authorized parties review']];

function jumpToTbaSection(id: string) {
  const section = document.getElementById(id);
  section?.focus({preventScroll: true});
  section?.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start'});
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
    const sections = tbaChapters.map(([id]) => document.getElementById(id));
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
    <section className="tba-section" id="productions" tabIndex={-1}>
      <header>
        <p className="tba-kicker">{t("01 / TWO PRODUCTIONS")}</p>
        <h2>{t("Corporate events")}</h2>
      </header>
      <div className="tba-projects">
        {projects.map(({company, title, event, venue, count, photos}, index) => (
          <article key={company} className="tba-production">
            <button className="tba-production-photo" type="button" aria-label={tf("View photos of {0}", [company])} aria-haspopup="dialog"
              onClick={() => { setProject(index); setPhoto(0); dialog.current?.showModal(); }}>
              <img src={photos[0].src} alt={t(photos[0].caption)} loading="lazy" decoding="async" />
              <span aria-hidden="true">{t("↗")}</span>
            </button>
            <div className="tba-production-copy">
              <p className="tba-kicker">{t(company)}</p>
              <h3>{t(title)}</h3>
              <p>{t(event)}</p>
              {venue && <p>{t(venue)}</p>}
              <p>{t("Project Admin · ")}{t(count)}{t(" assigned service/vendor workstreams")}</p>
            </div>
          </article>
        ))}
      </div>
      <p className="tba-note">{t("Event photographs document the productions; personal responsibility was administrative coordination, not stage production.")}</p>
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

function TbaProcess() {
  const [step, setStep] = useState(0);
  const workflow = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLElement>(null);
  const filterId = useId();
  const [tabBounds, setTabBounds] = useState<{x: number; y: number; width: number; panelY: number}>();
  const [title, description, authority] = flows[step];

  useLayoutEffect(() => {
    const nav = tabs.current;
    const active = nav?.querySelector<HTMLButtonElement>('[aria-selected="true"]');
    const frame = workflow.current;
    if (!nav || !active || !frame) return;
    const measure = () => {
      const origin = frame.getBoundingClientRect();
      const tab = active.getBoundingClientRect();
      setTabBounds({x: tab.left - origin.left, y: tab.top - origin.top, width: tab.width, panelY: nav.getBoundingClientRect().bottom - origin.top});
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    observer.observe(active);
    return () => observer.disconnect();
  }, [step]);

  return (
    <section className="tba-section" id="tba-process" tabIndex={-1}>
      <header>
        <p className="tba-kicker">{t("03 / THE APPROVAL PROCESS")}</p>
        <h2>{t("Document workflow")}</h2>
        <p>{t("I prepared, submitted and followed up on documentation; approval and financial authority remained with the designated teams.")}</p>
      </header>
      <div className="tba-process" ref={workflow} data-gooey-ready={!!tabBounds}>
        <svg className="tba-gooey-definition" width="0" height="0" aria-hidden="true" focusable="false">
          <defs>
            <filter id={filterId} colorInterpolationFilters="sRGB">
              <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
              <feColorMatrix in="blur" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="goo" />
              <feComposite in="SourceGraphic" in2="goo" operator="atop" />
            </filter>
          </defs>
        </svg>
        {tabBounds && <div className="tba-workflow-goo" aria-hidden="true" style={{filter: `url(#${filterId})`}}>
          <span className="tba-workflow-goo-panel" style={{top: tabBounds.panelY}} />
          <span className="tba-workflow-goo-tab" style={{width: tabBounds.width, height: tabBounds.panelY - tabBounds.y + 9, transform: `translate3d(${tabBounds.x}px, ${tabBounds.y}px, 0)`}} />
        </div>}
        <nav ref={tabs} role="tablist" aria-label={t("Document coordination flow")} onKeyDown={event => {
          const offsets = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1};
          const offset = offsets[event.key as keyof typeof offsets];
          let next = step;
          if (offset) next = (step + offset + flows.length) % flows.length;
          else if (event.key === 'Home') next = 0;
          else if (event.key === 'End') next = flows.length - 1;
          else return;
          event.preventDefault();
          setStep(next);
          event.currentTarget.querySelectorAll('button')[next]?.focus();
        }}>
          {flows.map(([label], index) => (
            <button type="button" role="tab" id={`tba-routing-${index}`} aria-controls="tba-routing-panel"
              aria-selected={step === index} tabIndex={step === index ? 0 : -1} onClick={() => setStep(index)} key={label}>
              <span className="tba-step-number" aria-hidden="true">0{index + 1}</span><span className="tba-step-label">{t(label.replace(/\.$/, ''))}</span>
            </button>
          ))}
        </nav>
        <div className="tba-routing-panel" id="tba-routing-panel" role="tabpanel" aria-labelledby={`tba-routing-${step}`} tabIndex={0}>
          <p className="tba-kicker">{t("DOCUMENT ROUTING / 0")}{t(step + 1)}</p>
          <h3>{t(title)}</h3>
          <p>{t(description)}</p>
          <dl><dt>{t("Handoff / Authority")}</dt><dd>{t(authority)}</dd></dl>
          <small>{t("Signing, invoicing and payment timing may differ by workstream.")}</small>
        </div>
      </div>
    </section>
  );
}

function highlightContractText(source: string) {
  return t(source).split('**').map((part, index) => index % 2 ? <mark key={index}>{part}</mark> : part);
}

export function TbaCaseStudyPage() {
  const contractFormats = useRef<HTMLDivElement>(null);
  const formatsInView = useInView(contractFormats, {once: true, amount: .3});
  return (
    <article className="tba-case" aria-labelledby="tba-title">
      <section className="tba-hero" id="top" tabIndex={-1}>
        <div className="tba-hero-image" aria-hidden="true" />
        <div className="tba-hero-copy">
          <a className="tba-hero-back" href="#/experience/main">{t("Back to Experience")}</a>
          <p className="tba-kicker">{t('Project Administration')} · {t('March–June 2026')}</p>
          <h1 id="tba-title">TBA Communication</h1>
          <p className="tba-role">{t('Freelance Project Admin')}</p>
          <p className="tba-hero-focus">{t('I coordinated contracts, approvals, vendor communication and document follow-up.')}</p>
          <div className="tba-stats"><span>{t('22 assigned workstreams')}</span><span>{t('2 corporate events')}</span></div>
          <div className="tba-hero-actions">
            <button type="button" className="tba-pill" onClick={() => jumpToTbaSection('tba-archive')}>{t('Explore the Project Archive')} <span aria-hidden="true">↓</span></button>
          </div>
        </div>
      </section>
      <TbaChapterNavigation />
      <TbaProductions />
      <section className="tba-section" id="tba-archive" tabIndex={-1} aria-label={t("Project archive")}>
        <TbaProjectArchive />
      </section>
      <TbaProcess />
      <section className="tba-section tba-expectations">
        <div className="tba-templates" ref={contractFormats} data-in-view={formatsInView}>
          <header>
            <p className="tba-kicker">{t("04 / WHEN EXPECTATIONS DIFFER")}</p>
            <h2>{highlightContractText('When **contract formats differ.**')}</h2>
            <p>{t("Vendors sometimes preferred their own contract templates; TBA Communication generally preferred its company standard.")}</p>
          </header>
          <div className="tba-template-pair">
            <p>{t("Company Standard")}</p>
            <p>{t("Vendor Template")}</p>
          </div>
          <div>
            <h3>{t("My contribution")}</h3>
            <p>{highlightContractText('I clarified **documentation requirements**, communicated tactfully, coordinated information and revisions, and followed up.')}</p>
            <p>{highlightContractText('Formal review remained with **Procurement / Accounting**.')}</p>
          </div>
        </div>
      </section>
      <ExperienceCaseFooter current="experience/tba" />
    </article>
  );
}

