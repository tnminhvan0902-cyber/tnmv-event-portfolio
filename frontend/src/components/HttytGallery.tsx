import React, {createContext, useCallback, useContext, useEffect, useId, useRef, useState} from 'react';
import {httytMedia} from '../data/httyt2026.ts';
import {cyclicSelection, swipeSelection} from '../httyt2026Interactions.ts';

export type HttytPhotograph = {id: string; caption: string; focal?: string};
const GalleryContext = createContext<((id: string, trigger: HTMLButtonElement) => void) | null>(null);
export function HttytArchiveButton({id}: {id:string}) {const open=useContext(GalleryContext);return <button type="button" className="httyt-pill" onClick={event=>open?.(id,event.currentTarget)}>Explore the Community Archive</button>;}

/** One native modal per curated sequence, shared by all of its photographs. */
export function HttytGallery({photos, label, children}: {photos: readonly HttytPhotograph[]; label: string; children: React.ReactNode}) {
  const [index, setIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const touch = useRef<{x: number; y: number} | null>(null);
  const captionId = useId();
  const open = index !== null;
  const openPhoto = useCallback((id: string, button: HTMLButtonElement) => {
    const next = photos.findIndex(photo => photo.id === id);
    if (next < 0) return;
    trigger.current = button; setIndex(next);
  }, [photos]);
  useEffect(() => {
    if (!open) return;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.current?.showModal(); closeButton.current?.focus({preventScroll: true});
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault(); event.stopPropagation(); dialog.current?.close(); return;
      }
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault(); event.stopPropagation();
      setIndex(current => current === null ? null : cyclicSelection(current, event.key, photos.length));
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true); document.body.style.overflow = oldOverflow;
      if (trigger.current?.isConnected) trigger.current.focus({preventScroll: true});
    };
  }, [open, photos.length]);
  const photo = index === null ? null : photos[index];
  const asset = photo ? httytMedia(photo.id) : null;
  const move = (key: string) => setIndex(current => current === null ? null : cyclicSelection(current, key, photos.length));
  return <GalleryContext.Provider value={openPhoto}>{children}
    {photo && asset && <dialog ref={dialog} className="httyt-lightbox" aria-label={label} aria-describedby={captionId}
      onClose={() => setIndex(null)} onCancel={event => {event.preventDefault(); dialog.current?.close();}}
      onClick={event => {if (event.target === event.currentTarget) dialog.current?.close();}}>
      <div className="httyt-lightbox-toolbar"><span>{label}</span><button ref={closeButton} className="httyt-pill" type="button" onClick={() => dialog.current?.close()}>Close image</button></div>
      <div className="httyt-lightbox-image" style={{'--httyt-native-width': `${asset.width}px`} as React.CSSProperties}
        onTouchStart={event => {const point = event.changedTouches[0]; touch.current = event.touches.length === 1 && point ? {x: point.clientX, y: point.clientY} : null;}}
        onTouchCancel={() => {touch.current = null;}}
        onTouchEnd={event => {
          const point = event.changedTouches[0];
          if (event.touches.length === 0 && touch.current && point) {const key = swipeSelection(touch.current, {x: point.clientX, y: point.clientY}); if (key) move(key);}
          touch.current = null;
        }}>
        <img key={photo.id} src={asset.src} alt={photo.caption} width={asset.width} height={asset.height}/>
      </div>
      <p id={captionId} aria-live="polite" aria-atomic="true">{photo.caption}</p>
      {photos.length > 1 && <div className="httyt-lightbox-controls"><button className="httyt-pill" type="button" onClick={() => move('ArrowLeft')}>Previous photograph</button><span aria-live="polite" aria-atomic="true">{index! + 1} / {photos.length}</span><button className="httyt-pill" type="button" onClick={() => move('ArrowRight')}>Next photograph</button></div>}
    </dialog>}
  </GalleryContext.Provider>;
}

export function HttytPhoto({id, caption, focal, className = '', priority = false}: HttytPhotograph & {className?: string; priority?: boolean}) {
  const asset = httytMedia(id);
  const openPhoto = useContext(GalleryContext);
  const [failed, setFailed] = useState(false);
  if (!openPhoto) throw new Error('HttytPhoto requires a curated HttytGallery');
  if (failed) return null;
  return <figure className={`httyt-photo ${asset.provenance === 'contact-sheet-preview' ? 'httyt-photo-preview' : ''} ${asset.height > asset.width ? 'httyt-photo-portrait' : ''} ${className}`}
    style={{'--httyt-photo-focal': focal || asset.focalPoint.desktop, '--httyt-photo-focal-mobile': focal || asset.focalPoint.mobile, '--httyt-photo-ratio': `${asset.width} / ${asset.height}`} as React.CSSProperties}>
    <button type="button" className="httyt-photo-open" aria-label={`View image: ${caption}`} onClick={event => openPhoto(id, event.currentTarget)}>
      <img src={asset.src} alt={caption} width={asset.width} height={asset.height} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} decoding="async" onError={() => setFailed(true)}/>
    </button><figcaption>{caption}</figcaption>
  </figure>;
}
