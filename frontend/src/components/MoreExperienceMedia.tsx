import { translateText as t, translateFormat as tf } from "../i18n/translate.ts";
import {useEffect, useId, useRef, useState} from 'react';
import {cyclicSelection} from '../httyt2026Interactions.ts';
import media from '../data/moreExperiencesMedia.json';

type MediaId = keyof typeof media.assets;
export type MoreImage = {id: MediaId; caption: string; controlLabel?: string};

type Gallery = {label: string; images: readonly MoreImage[]};
type OpenGallery = (gallery: Gallery, image: MoreImage, opener: HTMLButtonElement) => void;

const workBreakdown: MoreImage = {id: 'BOATS-36', caption: 'Work Breakdown Structure', controlLabel: 'WBS'};
const baseCase: MoreImage = {id: 'BOATS-61', caption: 'Projected revenue and Base Case', controlLabel: 'Revenue / Base Case'};
const prototype: MoreImage = {id: 'BOATS-25', caption: 'Homepage and ticket information', controlLabel: 'Event & Tickets'};

const proposalSpotlights = [
  {image: workBreakdown, title: 'WBS', summary: 'I mapped tasks and responsibilities for the team.'},
  {image: baseCase, title: 'Financial model', summary: 'I worked on cost estimates, proposed prices and break-even.'},
  {image: prototype, title: 'Website prototype', summary: 'I defined the structure. A teammate built the prototype.'},
];
const spotlightGallery = {label: 'Selected proposal evidence', images: proposalSpotlights.map(item => item.image)};

const evidence: readonly {label: string; title: string; description: string; attribution: string; images: readonly MoreImage[]}[] = [
  {
    label: "Interplay", title: "Interplay & Introduction",
    description: "Interplay Productions was the fictional production-company concept developed for this academic project.",
    attribution: "Collaborative proposal concept.",
    images: [
      {id: 'BOATS-06', caption: "Interplay Productions introduction", controlLabel: "Interplay"},
      {id: 'BOATS-01', caption: "Official proposal cover", controlLabel: "Cover"},
    ],
  },
  {
    label: "Big Idea", title: "BOATS: The Big Idea",
    description: "A contemporary musical inspired by Vietnamese coastal culture, exploring loss, memory and letting go.",
    attribution: "Collaborative story and visual direction.",
    images: [
      {id: 'BOATS-13', caption: "Story concept and big idea", controlLabel: "Big Idea"},
      {id: 'BOATS-08', caption: "Project overview using 5W1H", controlLabel: "5W1H"},
      {id: 'BOATS-17', caption: "Key visual and graphic identity", controlLabel: "Key Visual"},
    ],
  },
  {
    label: "Merchandise", title: "Merchandise & Audience",
    description: "The proposed T-shirt, tote bag, bracelet and postcard set complement the audience journey before, during and after the show.",
    attribution: "All merchandise prices are proposed academic assumptions.",
    images: [
      {id: 'BOATS-18', caption: "Merchandise concepts and proposed prices", controlLabel: "Merchandise"},
      {id: 'BOATS-21', caption: "Proposed audience journey", controlLabel: "Audience Journey"},
    ],
  },
  {
    label: "Website", title: "Website & Ticketing",
    description: "The prototype takes visitors from an introduction and event information to ticket selection, merchandise and simulated checkout.",
    attribution: "I defined the initial website structure and briefed the team member responsible for implementation.",
    images: [
      {id: 'BOATS-24', caption: "Conceptual website introduction", controlLabel: "Introduction"},
      prototype,
      {id: 'BOATS-26', caption: "Merchandise and booking journey", controlLabel: "Booking & Merch"},
      {id: 'BOATS-29', caption: "Simulated checkout", controlLabel: "Checkout Demo"},
    ],
  },
  {
    label: "Operations", title: "Planning & Operations",
    description: "The WBS organizes task delegation and workstreams. The schedule and master layout show how the team planned timing, venue operations and staging.",
    attribution: "I developed the WBS. The Gantt chart and venue and stage planning reflect collaborative work.",
    images: [
      workBreakdown,
      {id: 'BOATS-37', caption: "Proposed schedule and Gantt chart", controlLabel: "Gantt Chart"},
      {id: 'BOATS-41', caption: "Venue master layout", controlLabel: "Master Layout"},
    ],
  },
  {
    label: "Finance", title: "Financial Feasibility",
    description: "Review estimated expenses, proposed ticket pricing and projected revenue, including the Base Case.",
    attribution: "Research and financial planning were my direct responsibilities. All figures are academic planning assumptions.",
    images: [
      {id: 'BOATS-60', caption: "Projected cost summary", controlLabel: "Cost Summary"},
      {id: 'BOATS-57', caption: "Detailed expense estimates", controlLabel: "Expenses"},
      baseCase,
      {id: 'BOATS-47', caption: "Proposed ticket pricing", controlLabel: "Ticket Pricing"},
    ],
  },
];

function SourceImage({image, priority, inspect, previewSrc}: {image: MoreImage; priority?: boolean; inspect?: boolean; previewSrc?: string}) {
  const {src, width, height} = media.assets[image.id];
  return <img src={previewSrc ?? src} width={width} height={height} alt={t(image.caption)}
    loading={priority || inspect ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} decoding="async" />;
}

export function MoreMediaFrame({image, caption, className = '', priority, previewSrc, onOpen}: {
  image: MoreImage; caption?: string; className?: string; priority?: boolean; previewSrc?: string; onOpen: (opener: HTMLButtonElement) => void;
}) {
  return (
    <figure className={`more-media-frame ${className}`}>
      <button type="button" aria-haspopup="dialog" aria-label={tf("Inspect image: {0}", [image.caption])} onClick={event => onOpen(event.currentTarget)}>
        <SourceImage key={image.id} image={image} priority={priority} previewSrc={previewSrc} />
        <span className="more-media-expand" aria-hidden="true">{t("↗")}</span>
      </button>
      {caption && <figcaption>{t(caption)}</figcaption>}
    </figure>
  );
}

export function useMoreGallery() {
  const [selection, setSelection] = useState<(Gallery & {index: number}) | null>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const open: OpenGallery = (gallery, image, button) => {
    const index = gallery.images.indexOf(image);
    if (index < 0) return;
    opener.current = button;
    setSelection({...gallery, index});
  };
  const dialog = selection && <MoreLightbox gallery={selection} initial={selection.index} onClose={() => {
    setSelection(null);
    opener.current?.focus({preventScroll: true});
  }} />;
  return {open, dialog};
}

export function ProposalSpotlights({open}: {open: OpenGallery}) {
  return <section className="more-proposal-spotlights" aria-labelledby="boats-spotlights-title">
    <h3 id="boats-spotlights-title">{t(spotlightGallery.label)}</h3>
    <div className="more-proposal-grid">
      {proposalSpotlights.map(({image, title, summary}) => (
        <div key={image.id}>
          <MoreMediaFrame image={image} previewSrc={`/media/more-experiences/boats/preview-${image.id.toLowerCase()}.webp`}
            className="more-document" onOpen={opener => open(spotlightGallery, image, opener)} />
          <h4>{t(title)}</h4><p>{t(summary)}</p>
        </div>
      ))}
    </div>
  </section>;
}

function MoreLightbox({gallery, initial, onClose}: {gallery: Gallery; initial: number; onClose: () => void}) {
  const [index, setIndex] = useState(initial);
  const dialog = useRef<HTMLDialogElement>(null);
  const captionId = useId();
  const {images, label} = gallery;
  const image = images[index];
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.current?.showModal();
    return () => { document.body.style.overflow = previous; };
  }, []);
  const move = (key: string) => setIndex(current => cyclicSelection(current, key, images.length) ?? current);

  return (
    <dialog className="more-lightbox" ref={dialog} aria-label={t(label)} aria-describedby={captionId} onClose={onClose}
      onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
      onKeyDown={event => {
        if (images.length > 1 && cyclicSelection(index, event.key, images.length) !== null) {
          event.preventDefault();
          move(event.key);
        }
      }}>
      <div className="more-lightbox-body">
        <header><span>{t(label)}</span><button type="button" className="more-pill" autoFocus onClick={() => dialog.current?.close()}>{t("Close")}</button></header>
        <SourceImage key={image.id} image={image} inspect />
        <p id={captionId} aria-live="polite">{t(image.caption)}</p>
        {images.length > 1 && <footer>
          <button type="button" className="more-pill" onClick={() => move('ArrowLeft')}>{t("Previous")}</button>
          <span aria-live="polite">{t(index + 1)}{t(" / ")}{t(images.length)}</span>
          <button type="button" className="more-pill" onClick={() => move('ArrowRight')}>{t("Next")}</button>
        </footer>}
      </div>
    </dialog>
  );
}

export function ProposalHighlights({open}: {open: OpenGallery}) {
  const id = useId();
  const [tab, setTab] = useState(0);
  const [page, setPage] = useState(0);
  const category = evidence[tab];
  const image = category.images[page];
  const asset = media.assets[image.id];
  const pageNumber = 'proposalPage' in asset ? asset.proposalPage : null;
  function select(next: number) {
    if (next === tab) return;
    setTab(next);
    setPage(0);
  }

  return (
    <section className="more-evidence" aria-labelledby="boats-evidence">
      <h3 id="boats-evidence">{t("Browse the proposal")}</h3>
      <div className="more-evidence-shell">
        <div className="more-evidence-tabs" role="tablist" aria-label={t("Proposal chapters")} onKeyDown={event => {
          const next = cyclicSelection(tab, event.key, evidence.length);
          if (next === null) return;
          event.preventDefault();
          select(next);
          event.currentTarget.querySelectorAll('button')[next]?.focus();
        }}>
          {evidence.map(({title, label}, index) => <button key={title} type="button" role="tab" id={`${id}-${index}`}
            aria-controls={`${id}-panel`} aria-selected={index === tab} tabIndex={index === tab ? 0 : -1}
            onClick={() => select(index)}><span aria-hidden="true">{t(String(index + 1).padStart(2, '0'))}</span>{t(label)}</button>)}
        </div>
        <div className="more-evidence-panel" id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${tab}`}>
          <MoreMediaFrame className="more-document more-evidence-frame" image={image}
            caption={tf("Proposal page {0} · {1}", [pageNumber, image.caption])}
            onOpen={opener => open({label: category.title, images: category.images}, image, opener)} />
          <div className="more-evidence-notes">
            {evidence.map(({title, description, attribution, images}, categoryIndex) => (
              <div key={title} className="more-evidence-copy" inert={categoryIndex !== tab} aria-hidden={categoryIndex !== tab}>
                <p className="more-kicker">{t("Chapter ")}{t(String(categoryIndex + 1).padStart(2, '0'))}{t(" / 06")}</p><h4>{t(title)}</h4>
                <p>{t(description)}</p>
                <p className="more-attribution">{t(attribution)}</p>
                {images.length > 1 && <div className="more-source-buttons" role="group" aria-label={t("Proposal pages in this category")}>
                  {images.map((item, index) => <button key={item.id} className="more-pill" type="button"
                    aria-pressed={page === index} onClick={() => setPage(index)}>
                    {t(item.controlLabel ?? item.caption)}
                  </button>)}
                </div>}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="more-journey-controls" aria-label={t("Move between proposal chapters")}>
        <button type="button" className="more-pill" disabled={tab === 0} onClick={() => select(tab - 1)}>{t("← Previous chapter")}</button>
        <button type="button" className="more-pill" disabled={tab === evidence.length - 1} onClick={() => select(tab + 1)}>{t("Next chapter →")}</button>
      </div>
      <div className="more-pdf">
        <a href={media.pdf.src} target="_blank" rel="noopener noreferrer">{t("View Selected Proposal Pages")}<span aria-hidden="true">{t("↗")}</span><span className="editorial-sr-only">{t(" (opens in a new tab)")}</span>
        </a>
        <p>{t(media.pdf.proposalPages.length)}{t(" selected pages · Academic Event Proposal · PDF")}</p>
      </div>
    </section>
  );
}
