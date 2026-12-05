import React, { useEffect, useRef } from 'react';
import { portraitMotion } from './portraitMotion.ts';
import { translateText as t } from '../i18n/translate.ts';
export function AboutPortrait() {
  const root = useRef<HTMLElement>(null);
  const frame = useRef(0);
  const glint = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const reset = () => {
    cancelAnimationFrame(frame.current);
    const element = root.current;
    if (!element) return;
    for (const name of ['rx', 'ry', 'px', 'py', 'lx', 'ly']) element.style.removeProperty('--portrait-' + name);
    element.dataset.active = 'false';
  };
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const changed = () => { reset(); if (root.current) root.current.dataset.glint = 'false'; };
    media.addEventListener('change', changed); window.addEventListener('blur', reset);
    return () => { reset(); clearTimeout(glint.current); media.removeEventListener('change', changed); window.removeEventListener('blur', reset); };
  }, []);
  const move = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse' || !matchMedia('(hover:hover) and (pointer:fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const { clientX, clientY } = event;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const element = root.current; if (!element) return;
      const rect = element.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width, y = (clientY - rect.top) / rect.height;
      const pose = portraitMotion(x, y);
      element.dataset.active = 'true';
      Object.entries({rx:pose.rotateX+'deg',ry:pose.rotateY+'deg',px:pose.translateX+'px',py:pose.translateY+'px',lx:x*100+'%',ly:y*100+'%'}).forEach(([key,value]) => element.style.setProperty('--portrait-'+key,value));
    });
  };
  const highlight = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !root.current) return;
    clearTimeout(glint.current);root.current.dataset.glint = 'true';
    glint.current = setTimeout(() => { if(root.current)root.current.dataset.glint = 'false'; },650);
  };
  return <figure ref={root} className="about-portrait" onPointerMove={move} onPointerLeave={reset} onPointerCancel={reset} onClick={highlight}>
    <img src="/media/about/portrait_gallery_dark.webp" width={2048} height={1376} fetchPriority="high" alt={t('Portrait of Trần Như Minh Vân in a dimly lit gallery.')} />
  </figure>;
}
