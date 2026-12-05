import { translateText as t } from "../i18n/translate.ts";
import React, {useEffect, useRef, useState} from 'react';
import type {PhotoSlotItem} from '../types.ts';
import {EditorialMedia} from './Editorial.tsx';
import {cyclicSelection} from '../httyt2026Interactions.ts';

/** Selection changes only the photograph; stage, caption and controls keep their geometry. */
export function NbdProjectGallery({id, label, photos}: {id: string; label: string; photos: PhotoSlotItem[]}) {
  const [selected, setSelected] = useState(0);
  const [frames, setFrames] = useState({current: photos[0], previous: null as PhotoSlotItem | null});
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const gallery = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {setNearViewport(true); return;}
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {setNearViewport(true); observer.disconnect();}
    }, {rootMargin: '400px 0px'});
    if (gallery.current) observer.observe(gallery.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!nearViewport) return;
    let cancelled = false;
    const image = new Image(); image.src = photos[selected].src!;
    image.decode().then(() => {
      if (!cancelled) setFrames(old => old.current.id === photos[selected].id ? old : {current: photos[selected], previous: old.current});
    }).catch(() => {});
    return () => {cancelled = true;};
  }, [selected, photos, nearViewport]);
  return <div ref={gallery} className="nbd-gallery" data-gallery={id}>
    <div id={id} className="nbd-gallery-stage" aria-describedby={`${id}-caption`}>
      {[frames.previous, frames.current].filter((photo): photo is PhotoSlotItem => !!photo).map(photo => {
        const current = photo.id === frames.current.id;
        return <div key={photo.id} className={`nbd-gallery-frame ${current ? 'nbd-gallery-current' : 'nbd-gallery-previous'}`} aria-hidden={!current} inert={!current}
          onAnimationEnd={event => {if (current && event.target === event.currentTarget) setFrames(old => ({...old, previous: null}));}}>
          <img className="nbd-gallery-fill" src={photo.src} alt={t("")} aria-hidden="true" loading="lazy"/>
          <EditorialMedia slot={photo}/>
        </div>;
      })}
    </div>
    <p id={`${id}-caption`} className="nbd-gallery-caption" aria-live="polite" aria-atomic="true">{t(frames.current.caption || frames.current.label)}</p>
    <div className="nbd-selectors" role="group" aria-label={t(label)} onKeyDown={event => {
      const current = buttons.current.indexOf(event.target as HTMLButtonElement);
      const next = cyclicSelection(current, event.key === 'ArrowDown' ? 'ArrowRight' : event.key === 'ArrowUp' ? 'ArrowLeft' : event.key, photos.length);
      if (current < 0 || next === null) return;
      event.preventDefault(); setSelected(next); buttons.current[next]?.focus({preventScroll: true});
    }}>
      {photos.map((photo, index) => <button ref={node => {buttons.current[index] = node;}} type="button" key={photo.id}
        aria-pressed={selected === index} aria-controls={id} onClick={() => setSelected(index)} onFocus={() => setSelected(index)}
        onPointerEnter={event => {if (event.pointerType === 'mouse') setSelected(index);}}>{t(photo.label)}</button>)}
    </div>
  </div>;
}
