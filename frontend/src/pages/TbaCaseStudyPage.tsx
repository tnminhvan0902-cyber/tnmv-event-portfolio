import { translateText as t, translateFormat as tf } from "../i18n/translate.ts";
import {useId, useLayoutEffect, useRef, useState} from 'react';
import {useInView} from 'motion/react';
import {TbaProjectArchive} from '../components/TbaProjectArchive.tsx';
import '../tba2026.css';
import {ExperienceCaseNavigation, ExperienceCaseFooter} from '../components/ExperienceCaseNavigation.tsx';
import {TbaHeroFilm} from '../components/TbaHeroFilm.tsx';
const flows=[['Prepare and submit.','Collect project and vendor information, complete the required paperwork and submit it for relevant review.','Project Admin → Project Lead / relevant teams'],['Project Lead confirmation.','The Project Lead confirms the assigned workstream scope and commercial details.','Project Lead / Account'],['Procurement review.','Procurement reviews the relevant costs and documentation; I follow up on missing information or requested corrections.','Procurement'],['Sign and record.','Coordinate contract signing and required hard-copy tracking after authorized review.','Authorized signatories · Project Admin coordinates records'],['Close and follow through.','Follow acceptance and liquidation documents, invoices and payment-related records as applicable. Sequence and timing can differ by workstream.','Project Admin coordinates · Accounting / authorized parties review']];

function jumpToTbaSection(id: string) {
  const section = document.getElementById(id);
  section?.focus({preventScroll: true});
  section?.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start'});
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
  const tabs = useRef<HTMLElement>(null);
  const filterId = useId();
  const [tabBounds, setTabBounds] = useState<{x: number; y: number; width: number; height: number}>();
  const [title, description, authority] = flows[step];

  useLayoutEffect(() => {
    const nav = tabs.current;
    const active = nav?.querySelector<HTMLButtonElement>('[aria-selected="true"]');
    if (!nav || !active) return;
    const measure = () => setTabBounds({x: active.offsetLeft, y: active.offsetTop, width: active.offsetWidth, height: active.offsetHeight});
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
      <div className="tba-process">
        <nav ref={tabs} role="tablist" aria-label={t("Document coordination flow")} data-gooey-ready={!!tabBounds} onKeyDown={event => {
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
          <svg className="tba-gooey-definition" width="0" height="0" aria-hidden="true" focusable="false">
            <defs>
              <filter id={filterId} colorInterpolationFilters="sRGB">
                <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
                <feColorMatrix in="blur" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="goo" />
                <feComposite in="SourceGraphic" in2="goo" operator="atop" />
              </filter>
            </defs>
          </svg>
          {tabBounds && <div className="tba-workflow-goo" aria-hidden="true" style={{filter: `url(#${filterId})`}}>
            <span className="tba-workflow-goo-pill" style={{width: tabBounds.width, height: tabBounds.height, transform: `translate3d(${tabBounds.x}px, ${tabBounds.y}px, 0)`}} />
            <span className="tba-workflow-goo-trail" style={{transform: `translate3d(${tabBounds.x + tabBounds.width / 2 - 17}px, ${tabBounds.y + tabBounds.height - 8}px, 0)`}} />
          </div>}
          {flows.map(([label], index) => (
            <button type="button" role="tab" id={`tba-routing-${index}`} aria-controls="tba-routing-panel"
              aria-selected={step === index} tabIndex={step === index ? 0 : -1} onClick={() => setStep(index)} key={label}>
              <span>{t("0")}{t(index + 1)}</span>{t(label.replace(/\.$/, ''))}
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
            <TbaHeroFilm />
          </div>
        </div>
      </section>
      <ExperienceCaseNavigation sections={[['productions','Corporate events'],['tba-archive','Project archive'],['tba-process','Document workflow']]} />
      <TbaProductions />
      <section className="tba-section" id="tba-archive" tabIndex={-1} aria-label={t("Project archive")}>
        <div className="tba-archive-layout">
          <aside className="tba-workflow-summary" aria-labelledby="tba-archive-workflow">
            <h2 id="tba-archive-workflow">{t('Document workflow')}</h2>
            <ol><li>{t('Prepare and submit')}</li><li>{t('Coordinate reviews')}</li><li>{t('Record and follow up')}</li></ol>
            <p>{t('I prepared, submitted and followed up on documentation; approval and financial authority remained with the designated teams.')}</p>
            <button type="button" onClick={() => jumpToTbaSection('tba-process')}>{t('View workflow details')} <span aria-hidden="true">↓</span></button>
          </aside>
          <TbaProjectArchive />
        </div>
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

