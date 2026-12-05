import { translateText as t } from "../i18n/translate.ts";
import React, {useRef} from 'react';
import type {PhotoSlotItem} from '../types.ts';
import {NBD_COPY} from '../data/nbd2026.ts';
import {EditorialMedia} from './Editorial.tsx';
import {EvidenceViewer} from './NbdEvidenceViewer.tsx';
import {NbdLuminousThread} from './NbdLuminousThread.tsx';

// Re-paragraph the six approved V2 sentences without rewriting their meaning or attribution.
const planning = NBD_COPY.planning.split(/(?<=[.!?])\s+/);

export function NbdProductionJourney({photos}: {photos: PhotoSlotItem[]}) {
  const route = useRef<HTMLDivElement>(null);
  return <div ref={route} className="nbd-production-flow">
    <NbdLuminousThread container={route}/>
    <ol className="nbd-production-steps">
      <li className="nbd-production-step nbd-production-idea">
        <div data-flow-anchor className="nbd-production-copy">
          <p className="nbd-eyebrow">{t("01 · Idea")}</p><h3>{t("Develop the Idea")}</h3>
          <ul className="nbd-production-idea-points"><li>{t("Collective brainstorming")}</li><li>{t("Concept refinement")}</li><li>{t("Alignment with the Executive Board")}</li></ul>
        </div>
      </li>
      <li className="nbd-production-step nbd-production-plan">
        <div data-flow-anchor className="nbd-production-copy case-reading">
          <p className="nbd-eyebrow">{t("02 · Planning")}</p><h3>{t("Turn Ideas into Plans")}</h3>
          <div className="nbd-body-copy"><p>{t(planning[0])}</p><p>{t(planning[1])}</p></div>
          <p className="nbd-production-focus">{t("Task tracking · Workstream assignment · Progress monitoring · Budget / checklist review")}</p>
        </div>
      </li>
      <li className="nbd-production-step nbd-production-coordinate">
        <div data-flow-anchor className="nbd-production-copy case-reading">
          <p className="nbd-eyebrow">{t("03 · Coordination")}</p><h3>{t("Prepare for Execution")}</h3>
          <div className="nbd-body-copy"><p>{t(planning[2])}</p><p>{t(planning[3])}</p></div>
        </div>
        <EvidenceViewer/>
      </li>
      <li className="nbd-production-step nbd-production-rehearse">
        <div data-flow-anchor className="nbd-production-copy nbd-production-rehearsal-intro">
          <p className="nbd-eyebrow">{t("04 · Rehearsal")}</p><h3>{t("Rehearse & Get Ready")}</h3>
          <div className="nbd-body-copy"><p>{t(planning[4])}</p><p>{t(planning[5])}</p></div>
        </div>
        <div className="nbd-preparation-photos" aria-label={t("Rehearsal and production preparation photographs")}>
          <div className="nbd-preparation-primary"><EditorialMedia slot={photos[0]}/></div>
          <div className="nbd-preparation-supporting">{photos.slice(1).map(photo => <EditorialMedia key={photo.id} slot={photo}/>)}</div>
        </div>
      </li>
      <li className="nbd-production-step nbd-production-handoff"><p data-flow-anchor className="nbd-eyebrow">{t("05 · Showtime")}</p></li>
    </ol>
  </div>;
}
