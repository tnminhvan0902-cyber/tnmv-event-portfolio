import { translateText as t, translateFormat as tf } from "../i18n/translate.ts";
import React, {createContext, useContext, useEffect, useId, useRef, useState} from 'react';
import {CHOO_MEDIA, chooPhoto} from '../data/choo2026.ts';
import {cyclicSelection, swipeSelection} from '../httyt2026Interactions.ts';

const MediaContext = createContext<((id: string, trigger: HTMLButtonElement) => void) | null>(null);
export function useChooGallery() {return useContext(MediaContext);}
export function ChooArchiveButton({id}: {id:string}) {const open=useContext(MediaContext);return <button type="button" className="choo-pill" onClick={event=>open?.(id,event.currentTarget)}>{t("Explore the Photo Archive")}</button>;}

export function ChooMediaProvider({children}: {children: React.ReactNode}) {
  const photos = CHOO_MEDIA.filter(item => item.renderInGallery).map(item => chooPhoto(item.id)).filter((item): item is NonNullable<typeof item> => !!item);
  const [index, setIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const close = useRef<HTMLButtonElement>(null);
  const touch = useRef<{x: number; y: number} | null>(null);
  const captionId = useId();
  const open = index !== null;
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; dialog.current?.showModal(); close.current?.focus({preventScroll: true});
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {event.preventDefault(); event.stopPropagation(); dialog.current?.close(); return;}
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault(); event.stopPropagation(); setIndex(value => value === null ? null : cyclicSelection(value, event.key, photos.length));
    };
    window.addEventListener('keydown', keydown, true);
    return () => {window.removeEventListener('keydown', keydown, true); document.body.style.overflow = previousOverflow; if (trigger.current?.isConnected) trigger.current.focus({preventScroll: true});};
  }, [open, photos.length]);
  const photo = index === null ? null : photos[index];
  return <MediaContext.Provider value={(id, button) => {const next = photos.findIndex(item => item.id === id); if (next >= 0) {trigger.current = button; setIndex(next);}}}>{t(children)}
    {photo && <dialog ref={dialog} className="choo-lightbox" data-credit={photo.id === 'event-credits'} aria-label={t("CHOO event photographs")} aria-describedby={captionId} onClose={() => setIndex(null)} onCancel={event => {event.preventDefault(); dialog.current?.close();}} onClick={event => {if (event.target === event.currentTarget) dialog.current?.close();}}>
      <header><span>{t("CHOO Communications · PEPSI 2026")}</span><button ref={close} type="button" className="choo-pill" onClick={() => dialog.current?.close()}>{t("Close image")}</button></header>
      <div className="choo-lightbox-image" style={{'--choo-native-width': `${photo.resolution.width}px`} as React.CSSProperties}
        onTouchStart={event => {const point = event.changedTouches[0]; touch.current = event.touches.length === 1 && point ? {x: point.clientX, y: point.clientY} : null;}}
        onTouchCancel={() => {touch.current = null;}} onTouchEnd={event => {const point = event.changedTouches[0]; if (!event.touches.length && touch.current && point) {const key = swipeSelection(touch.current, {x: point.clientX, y: point.clientY}); if (key) setIndex(value => value === null ? null : cyclicSelection(value, key, photos.length));} touch.current = null;}}>
        <img key={photo.id} src={photo.publicPath} alt={t(photo.caption)} width={photo.resolution.width} height={photo.resolution.height}/>
      </div><p id={captionId} aria-live="polite" aria-atomic="true">{t(photo.caption)}</p>
      {photos.length > 1 && <footer><button className="choo-pill" type="button" onClick={() => setIndex(value => cyclicSelection(value!, 'ArrowLeft', photos.length))}>{t("Previous photograph")}</button><span>{t(index! + 1)}{t(" / ")}{t(photos.length)}</span><button className="choo-pill" type="button" onClick={() => setIndex(value => cyclicSelection(value!, 'ArrowRight', photos.length))}>{t("Next photograph")}</button></footer>}
    </dialog>}
  </MediaContext.Provider>;
}

export function ChooPhoto({id, className = ''}: {id: string; className?: string}) {
  const photo = chooPhoto(id); const openPhoto = useContext(MediaContext); const [failed, setFailed] = useState(false);
  if (!photo || failed) return null;
  if (!openPhoto) throw new Error('ChooPhoto requires ChooMediaProvider');
  return <figure className={`choo-photo ${photo.publicPath.includes('branded-photo-frame') ? 'choo-photo-composite' : ''} ${className}`} style={{'--choo-photo-ratio': `${photo.resolution.width} / ${photo.resolution.height}`, '--choo-focal': photo.focalPoint.desktop, '--choo-focal-mobile': photo.focalPoint.mobile, '--choo-native-width': `${photo.resolution.width}px`} as React.CSSProperties}>
    <button type="button" aria-label={tf("View image: {0}", [photo.caption])} onClick={event => openPhoto(id, event.currentTarget)}><img src={photo.publicPath} alt={t(photo.caption)} width={photo.resolution.width} height={photo.resolution.height} loading="lazy" decoding="async" onError={() => setFailed(true)}/></button><figcaption>{t(photo.caption)}</figcaption>
  </figure>;
}
