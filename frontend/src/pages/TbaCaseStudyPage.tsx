import { translateText as t, translateFormat as tf } from "../i18n/translate.ts";
import {useRef, useState} from 'react';
import {pageIdToHash}from'../router.ts';
import {TbaProjectArchive} from '../components/TbaProjectArchive.tsx';
import '../tba2026.css';
const flows=[['Prepare and submit.','Collect project and vendor information, complete the required paperwork and submit it for relevant review.','Project Admin → Project Lead / relevant teams'],['Project Lead confirmation.','The Project Lead confirms the assigned workstream scope and commercial details.','Project Lead / Account'],['Procurement review.','Procurement reviews the relevant costs and documentation; I follow up on missing information or requested corrections.','Procurement'],['Sign and record.','Coordinate contract signing and required hard-copy tracking after authorized review.','Authorized signatories · Project Admin coordinates records'],['Close and follow through.','Follow acceptance and liquidation documents, invoices and payment-related records as applicable. Sequence and timing can differ by workstream.','Project Admin coordinates · Accounting / authorized parties review']];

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
    <section className="tba-section" id="productions">
      <header>
        <p className="tba-kicker">{t("01 / TWO PRODUCTIONS")}</p>
        <h2>{t("Two productions.")}<br /><em>{t("One administrative thread.")}</em></h2>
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
  const [title, description, authority] = flows[step];
  return (
    <section className="tba-section" id="tba-process">
      <header>
        <p className="tba-kicker">{t("03 / THE APPROVAL PROCESS")}</p>
        <h2>{t("Documents move")}<br /><em>{t("through people.")}</em></h2>
        <p>{t("I prepared, submitted and followed up on documentation; approval and financial authority remained with the designated teams.")}</p>
      </header>
      <div className="tba-process">
        <nav role="tablist" aria-label={t("Document coordination flow")} onKeyDown={event => {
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

export function TbaCaseStudyPage() {
  return (
    <article className="tba-case">
      <section className="tba-hero" id="top"><div className="tba-hero-image"/><div className="tba-hero-copy"><p className="tba-kicker">{t("TBA COMMUNICATION / SELECTED EXPERIENCE / 2026")}</p><h1>{t("Behind the")}<br/><em>{t("Spotlight.")}</em></h1><p>{t("The project administration work that keeps events moving.")}</p><p>{t("Freelance Project Admin coordinating contracts, approvals, vendor communication and administrative follow-through.")}</p><div className="tba-stats"><span>{t("Freelance Project Admin")}</span><span>{t("March–June 2026")}</span><span>{t("22 workstreams")}</span><span>{t("2 corporate events")}</span></div><a className="tba-pill" href="#tba-archive" onClick={(event)=>{event.preventDefault();document.getElementById('tba-archive')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}}>{t("Explore the Project Archive")}</a></div><aside className="tba-file"><div className="tba-file-face"><small>{t("TBA / ADMINISTRATIVE RECORDS / 2026")}</small><h2>{t("Project")}<br/>{t("Records.")}</h2><p>{t("Contracts & quotations · Approval & document review · Acceptance & liquidation · Payment follow-through")}</p></div></aside></section>
      <TbaProductions />
      <section className="tba-section" id="tba-archive">
        <header>
          <p className="tba-kicker">{t("02 / THE PROJECT ARCHIVE")}</p>
          <h2>{t("Inside each event,")}<br /><em>{t("many moving parts.")}</em></h2>
          <p>{t("A record of assigned service/vendor workstreams followed through administrative processes.")}</p>
        </header>
        <TbaProjectArchive />
      </section>
      <TbaProcess />
      <section className="tba-section tba-expectations">
        <div className="tba-templates">
          <header>
            <p className="tba-kicker">{t("04 / WHEN EXPECTATIONS DIFFER")}</p>
            <h2>{t("When contract formats differ.")}</h2>
            <p>{t("Vendors sometimes preferred their own contract templates; TBA Communication generally preferred its company standard.")}</p>
          </header>
          <div className="tba-template-pair">
            <p>{t("Company Standard")}</p>
            <p>{t("Vendor Template")}</p>
          </div>
          <div>
            <h3>{t("My contribution")}</h3>
            <p>{t("I clarified documentation requirements, communicated tactfully, coordinated information and revisions, and followed up.")}</p>
            <p>{t("Formal review remained with Procurement / Accounting.")}</p>
          </div>
        </div>
      </section>
      <section className="tba-section tba-close">
        <p className="tba-kicker">{t("05 / CLOSING THE FILE")}</p>
        <h2>{t("The visible event is only")}<br /><em>{t("half the story.")}</em></h2>
        <p>{t("22 workstreams. Two corporate events. Documentation accuracy, stakeholder communication and administrative follow-through supported the work behind both productions.")}</p>
        <a href={pageIdToHash('experience/main')}>{t("Back to Main Experience")}</a>
      </section>
    </article>
  );
}

