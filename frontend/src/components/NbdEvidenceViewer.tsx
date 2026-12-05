import { translateText as t, translateFormat as tf } from "../i18n/translate.ts";
import React, {useEffect, useRef, useState} from 'react';
import {NBD_EVIDENCE} from '../data/nbd2026Evidence.ts';
import {cyclicSelection} from '../httyt2026Interactions.ts';

export function EvidenceViewer() {
  const [selected, setSelected] = useState(0);
  const [inspect, setInspect] = useState(false);
  const [segment, setSegment] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [size, setSize] = useState({width: 0, height: 0});
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const pointers = useRef(new Map<number, {x: number; y: number}>());
  const drag = useRef<{x: number; y: number; left: number; top: number} | null>(null);
  const pinch = useRef<{distance: number; zoom: number} | null>(null);
  const item = NBD_EVIDENCE[selected];
  const page = item.pages[segment] || item.pages[0];
  const fit = Math.min(size.width, size.height * page.width / page.height, page.width);
  const width = fit * zoom;
  const height = width * page.height / page.width;
  const scale = (value: number) => setZoom(Math.min(8, Math.max(1, value)));
  const reset = () => {setZoom(1); viewport.current?.scrollTo(0, 0);};
  const changePage = (index: number) => {setSegment(index); reset();};
  const open = (button: HTMLButtonElement) => {trigger.current = button; setSegment(0); setZoom(1); setInspect(true);};

  useEffect(() => {
    if (!inspect) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.current?.showModal(); close.current?.focus({preventScroll: true});
    const node = viewport.current;
    const measure = () => {if (node) setSize({width: node.clientWidth, height: node.clientHeight});};
    measure(); const observer = new ResizeObserver(measure); if (node) observer.observe(node);
    return () => {
      observer.disconnect(); pointers.current.clear(); drag.current = null; pinch.current = null;
      document.body.style.overflow = overflow;
      if (trigger.current?.isConnected) trigger.current.focus({preventScroll: true});
    };
  }, [inspect]);

  return <div className="nbd-evidence nbd-production-evidence">
    <div className="nbd-evidence-head"><div className="nbd-selectors" role="tablist" aria-label={t("Production planning evidence")} onKeyDown={event => {
      const current = tabs.current.indexOf(event.target as HTMLButtonElement);
      if (current < 0) return;
      const next = cyclicSelection(current, event.key === 'ArrowDown' ? 'ArrowRight' : event.key === 'ArrowUp' ? 'ArrowLeft' : event.key, NBD_EVIDENCE.length);
      if (next === null) return;
      event.preventDefault(); setSelected(next); tabs.current[next]?.focus({preventScroll: true});
    }}>{NBD_EVIDENCE.map((evidence, index) => <button ref={node => {tabs.current[index] = node;}} type="button" key={evidence.id}
      id={`nbd-evidence-tab-${evidence.id}`} role="tab" aria-selected={selected === index} tabIndex={selected === index ? 0 : -1}
      aria-controls="nbd-evidence-panel" onFocus={() => setSelected(index)} onClick={() => setSelected(index)}>{t(evidence.tab)}</button>)}</div></div>
    <div id="nbd-evidence-panel" role="tabpanel" tabIndex={0} aria-labelledby={`nbd-evidence-tab-${item.id}`} className="nbd-evidence-panel nbd-document-panel">
      <figure className="nbd-document-preview"><button type="button" aria-label={tf("Inspect Full Document: {0}", [item.title])} onClick={event => open(event.currentTarget)}>
        <img src={item.preview.src} alt={t(item.preview.alt)} width={item.preview.width} height={item.preview.height} loading="lazy" decoding="async"/>
      </button><figcaption>{t("Full supplied screenshot · ")}{t(item.pages.length === 1 ? item.context : `${item.pages.length} segments in one document`)}</figcaption></figure>
      <div className="nbd-document-explanation"><p className="nbd-document-attribution">{t(item.attribution)}</p><h3>{t(item.title)}</h3>
        <dl><div><dt>{t("What It Shows")}</dt><dd>{t(item.description)}</dd></div>
          <div><dt>{t("What It Demonstrates")}</dt><dd><ul>{item.demonstrates.map(skill => <li key={skill}>{t(skill)}</li>)}</ul></dd></div>
          <div><dt>{t("My Involvement")}</dt><dd>{t(item.involvement)}</dd></div></dl>
        <button className="nbd-explore" type="button" onClick={event => open(event.currentTarget)}>{t("Inspect Full Document ")}<span aria-hidden="true">{t("↗")}</span></button>
      </div><p className="nbd-document-caveat">{t(item.caveat)}</p>
    </div>
    {inspect && <dialog ref={dialog} className="nbd-evidence-dialog" aria-labelledby="nbd-inspect-title" aria-describedby="nbd-inspect-note"
      onClose={() => setInspect(false)} onCancel={event => {event.preventDefault(); dialog.current?.close();}}
      onClick={event => {if (event.target === event.currentTarget) dialog.current?.close();}}
      onKeyDown={event => {
        if (event.key === 'Escape') {event.preventDefault(); dialog.current?.close(); return;}
        if (event.key === '+' || event.key === '=') {event.preventDefault(); scale(zoom + .5);}
        else if (event.key === '-') {event.preventDefault(); scale(zoom - .5);}
        else if (event.key === '0') {event.preventDefault(); reset();}
        else if (item.pages.length > 1 && event.target !== viewport.current) {
          const next = cyclicSelection(segment, event.key === 'PageDown' ? 'ArrowRight' : event.key === 'PageUp' ? 'ArrowLeft' : event.key, item.pages.length);
          if (next !== null) {event.preventDefault(); changePage(next);}
        }
      }}>
      <header><div><p className="nbd-eyebrow">{t("Full available document · ")}{t(page.label)}</p><h3 id="nbd-inspect-title">{t(item.title)}</h3></div>
        <button ref={close} type="button" onClick={() => dialog.current?.close()}>{t("Close document")}</button></header>
      <div className="nbd-inspect-toolbar">
        {item.pages.length > 1 && <nav className="nbd-document-pages" aria-label={t("Document segments")}>
          <button type="button" onClick={() => changePage((segment + item.pages.length - 1) % item.pages.length)}>{t("Previous segment")}</button>
          <span aria-live="polite">{t(segment + 1)}{t(" / ")}{t(item.pages.length)}</span>
          <button type="button" onClick={() => changePage((segment + 1) % item.pages.length)}>{t("Next segment")}</button>
        </nav>}
        <div className="nbd-inspect-controls" role="group" aria-label={t("Document zoom")}>
          <button type="button" disabled={zoom <= 1} onClick={() => scale(zoom - .5)}>{t("Zoom out")}</button>
          <output aria-live="polite">{t(Math.round(zoom * 100))}{t("% of fit")}</output>
          <button type="button" disabled={zoom >= 8} onClick={() => scale(zoom + .5)}>{t("Zoom in")}</button>
          <button type="button" onClick={reset}>{t("Reset / Fit")}</button>
        </div>
      </div>
      <div ref={viewport} className="nbd-inspect-viewport" tabIndex={0} role="region" aria-label={t("Document image; drag to pan, pinch or use zoom controls")}
        onPointerDown={event => {
          if (event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          pointers.current.set(event.pointerId, {x: event.clientX, y: event.clientY});
          const points = [...pointers.current.values()];
          if (points.length === 2) {pinch.current = {distance: Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y), zoom}; drag.current = null;}
          else drag.current = {x: event.clientX, y: event.clientY, left: event.currentTarget.scrollLeft, top: event.currentTarget.scrollTop};
        }} onPointerMove={event => {
          if (!pointers.current.has(event.pointerId)) return;
          pointers.current.set(event.pointerId, {x: event.clientX, y: event.clientY});
          const points = [...pointers.current.values()];
          if (points.length === 2 && pinch.current?.distance) scale(pinch.current.zoom * Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y) / pinch.current.distance);
          else if (drag.current && zoom > 1) {event.currentTarget.scrollLeft = drag.current.left - (event.clientX - drag.current.x); event.currentTarget.scrollTop = drag.current.top - (event.clientY - drag.current.y);}
        }} onPointerUp={event => {pointers.current.delete(event.pointerId); drag.current = null; pinch.current = null;}}
        onPointerCancel={() => {pointers.current.clear(); drag.current = null; pinch.current = null;}}>
        <div className="nbd-inspect-surface" style={{width: Math.max(size.width, width), height: Math.max(size.height, height)}}>
          <img src={page.src} alt={t(page.alt)} width={page.width} height={page.height} draggable={false} style={{width, height}}/>
        </div>
      </div><p id="nbd-inspect-note">{t(item.caveat)}</p>
    </dialog>}
  </div>;
}
