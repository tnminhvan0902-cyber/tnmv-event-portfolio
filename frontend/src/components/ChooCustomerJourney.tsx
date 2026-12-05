import { translateText as t } from "../i18n/translate.ts";
import React, {useReducer, useRef} from 'react';
import {galleryReducer, previewId} from './galleryState.ts';
import {CHOO_JOURNEY,chooPhoto} from '../data/choo2026.ts';
import {ChooJourneyVisual} from './ChooJourneyVisual.tsx';
import {cyclicSelection} from '../httyt2026Interactions.ts';

export function ChooCustomerJourney() {
  const [state, dispatch] = useReducer(galleryReducer, {locked: 'verification', transient: null, origin: null});
  const controls = useRef<Array<HTMLButtonElement | null>>([]);
  const selected = CHOO_JOURNEY.find(step => step.id === state.locked) || CHOO_JOURNEY[2];
  return <section className="choo-journey" aria-labelledby="choo-journey-title">
    <header><p className="choo-kicker">{t("A Guided Redemption Journey")}</p><h3 id="choo-journey-title">{t("People, Processes & Participant Flow.")}</h3><p>{t("My operational focus begins at verification and redemption.")}</p></header>
    <div className="choo-journey-steps" role="group" aria-label={t("Explore the participant journey")} onKeyDown={event => {
      const current = controls.current.indexOf(event.target as HTMLButtonElement);
      if (current < 0) return;
      const next = cyclicSelection(current, event.key === 'ArrowDown' ? 'ArrowRight' : event.key === 'ArrowUp' ? 'ArrowLeft' : event.key, CHOO_JOURNEY.length);
      if (next === null) return;
      event.preventDefault(); controls.current[next]?.focus({preventScroll: true});
    }} onPointerLeave={() => dispatch({type: 'clear', origin: 'pointer'})} onBlur={event => {if (!event.currentTarget.contains(event.relatedTarget as Node)) dispatch({type: 'clear', origin: 'focus'});}}>
      {CHOO_JOURNEY.map((step, index) => <button key={step.id} ref={node => {controls.current[index] = node;}} id={`choo-step-${step.id}`} type="button"
        aria-pressed={selected.id === step.id} aria-controls="choo-journey-explanation" data-highlight={previewId(state) === step.id} data-operational={step.operational}
        onPointerEnter={event => {if (event.pointerType !== 'touch') dispatch({type: 'preview', id: step.id, origin: 'pointer'});}}
        onFocus={() => dispatch({type: 'preview', id: step.id, origin: 'focus'})} onClick={() => dispatch({type: 'lock', id: step.id})}>
        <span className="choo-step-count" aria-hidden="true">{t("0")}{t(index + 1)}</span><span>{t(step.title)}</span>{step.operational && <small>{t("My operational focus")}</small>}
      </button>)}
    </div>
    <div className="choo-journey-presentation"><ChooJourneyVisual step={selected.id}/><div id="choo-journey-explanation" className="choo-journey-explanation" role="region" aria-labelledby={`choo-step-${selected.id}`} aria-live="polite" aria-atomic="true"><p className="choo-kicker">{t(selected.id==='participation'||selected.id==='eligibility'?'Campaign Context':'Gift Redemption Operations')}</p><h4>{t(selected.title)}</h4><p>{t(selected.text)}</p><p className="choo-caption">{t(selected.id==='verification'||selected.id==='completion'?'Explanatory illustration · no internal application screens.':chooPhoto(selected.id==='participation'?'activation-avenue-wide':selected.id==='eligibility'?'campaign-identity':'redemption-zone')!.caption)}</p></div></div>
    <p className="choo-caption">{t("Simplified explanatory workflow for public viewing.")}</p>
  </section>;
}
