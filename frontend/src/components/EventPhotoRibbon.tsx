import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {ChevronLeft, ChevronRight, Pause, Play, MoveHorizontal, X} from 'lucide-react';
import {useInView} from 'motion/react';
import {useLanguage} from '../i18n/LanguageProvider.tsx';
import {HOME_PROJECTS} from '../data/homeContent.ts';
import ribbonMedia from '../data/homeRibbonMedia.json';
import './eventPhotoRibbon.css';

// The centre of the curve flattens so neighbouring prints flank the featured photo.
const path = 'M-240 172C-55 177 31 284 172 282C305 280 365 195 498 195C631 195 691 280 824 282C965 284 1051 177 1236 172';
const photos = ([
  {project: 0, en: 'Live performance', vi: 'Biểu diễn trên sân khấu'},
  {project: 2, en: 'Welcoming guests', vi: 'Đón tiếp khách tham dự'},
  {project: 3, en: 'Creative workshop', vi: 'Hoạt động workshop'},
  {project: 1, en: 'Legacy Central event', vi: 'Sự kiện Legacy Central'},
  {project: 0, en: 'Behind the scenes with the team', vi: 'Cùng ekip ở hậu trường'},
  {project: 2, en: 'PEPSI brand experience', vi: 'Trải nghiệm thương hiệu PEPSI'},
  {project: 3, en: 'Guitar Show performance', vi: 'Tiết mục Guitar Show'},
  {project: 0, en: 'The audience on show night', vi: 'Khán giả trong đêm diễn'},
  {project: 1, en: 'Gemadept event', vi: 'Sự kiện Gemadept'},
  {project: 2, en: 'The operations team', vi: 'Đội ngũ vận hành'},
  {project: 3, en: 'Community activities', vi: 'Hoạt động cộng đồng'},
  {project: 0, en: 'Stage rehearsal', vi: 'Tổng duyệt sân khấu'},
  {project: 0, en: 'Event booth activities', vi: 'Hoạt động tại booth'},
  {project: 2, en: 'PEPSI installation', vi: 'Không gian PEPSI'},
  {project: 3, en: 'Production team', vi: 'Ekip chương trình'},
  {project: 1, en: 'Conference stage', vi: 'Sân khấu hội nghị'},
  {project: 0, en: 'Show preparations', vi: 'Chuẩn bị chương trình'},
  {project: 3, en: 'Community performance', vi: 'Biểu diễn cộng đồng'},
  {project: 2, en: 'Guest assistance', vi: 'Hỗ trợ khách tham dự'},
  {project: 1, en: 'Corporate event stage', vi: 'Sân khấu sự kiện doanh nghiệp'},
  {project: 0, en: 'Building the booth', vi: 'Thi công booth'},
  {project: 3, en: 'Workshop display', vi: 'Trưng bày workshop'},
  {project: 2, en: 'Activation gateway', vi: 'Cổng trải nghiệm'},
  {project: 1, en: 'Conference moments', vi: 'Khoảnh khắc hội nghị'},
  {project: 0, en: 'Stage duet', vi: 'Tiết mục song ca'},
  {project: 3, en: 'Community gifts', vi: 'Trao quà cộng đồng'},
  {project: 2, en: 'Brand activation space', vi: 'Không gian activation'},
  {project: 1, en: 'Event highlights', vi: 'Dấu ấn sự kiện'},
  {project: 0, en: 'UEH Guitar Club team', vi: 'Ekip UEH Guitar Club'},
  {project: 3, en: 'Guitar Show audience', vi: 'Khán giả Guitar Show'},
  {project: 2, en: 'Evening operations', vi: 'Vận hành buổi tối'},
  {project: 3, en: 'Preparing the community venue', vi: 'Chuẩn bị điểm trường'},
] as const).map((photo, index) => ({
  ...photo,
  src: ribbonMedia[index].thumbnail,
  fullSrc: ribbonMedia[index].source,
}));
const view = {x: -60, y: -65, width: 1116, height: 420};
const focalPosition = .5;
const wrapIndex = (index: number) => (index + photos.length) % photos.length;

export function EventPhotoRibbon({active, reduced, paused: ambientPaused}: {active: boolean; reduced: boolean; paused: boolean}) {
  const {language} = useLanguage();
  const root = useRef<HTMLDivElement>(null);
  const inView = useInView(root, {amount: .1});
  const curve = useRef<SVGPathElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const offset = useRef(0);
  const hovered = useRef(false);
  const focused = useRef(false);
  const drag = useRef<{id: number; x: number; y: number; origin: number; moved: boolean} | null>(null);
  const suppressClick = useRef(false);
  const draw = useRef<() => void>(() => {});
  const reveal = useRef<(index: number) => void>(() => {});
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [inspected, setInspected] = useState<number | null>(null);
  const vi = language === 'vi';
  const selected = inspected === null ? null : photos[inspected];
  const caption = (photo: typeof photos[number]) => `${photo[language]} — ${HOME_PROJECTS[photo.project].title}`;
  const inspectLabel = (photo: typeof photos[number]) => `${vi ? 'Mở ảnh' : 'Inspect photo'}: ${caption(photo)}`;

  useLayoutEffect(() => {
    if (inspected !== null && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [inspected]);

  const inspecting = inspected !== null;
  useEffect(() => {
    const panel = dialog.current;
    if (!inspecting || !panel) return;
    const stopScroll = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
    };
    panel.addEventListener('wheel', stopScroll, {passive: false});
    panel.addEventListener('touchmove', stopScroll, {passive: false});
    return () => {
      panel.removeEventListener('wheel', stopScroll);
      panel.removeEventListener('touchmove', stopScroll);
    };
  }, [inspecting]);

  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    update();
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  useLayoutEffect(() => {
    const surface = track.current;
    if (reduced || !curve.current || !surface) return;
    const length = curve.current.getTotalLength();
    // A longer offscreen cycle keeps all 32 photos unique within the visible strip.
    const cycle = Math.max(length + 140, photos.length * 70);
    const spacing = cycle / photos.length;
    const samples = Array.from({length: 1025}, (_, i) => curve.current!.getPointAtLength(i / 1024 * length));
    const tiles = [...surface.querySelectorAll<HTMLButtonElement>('.event-ribbon-tile')];
    const focusDistance = length * focalPosition;
    let pixelsPerUnit = surface.clientWidth / view.width;
    draw.current = () => {
      tiles.forEach((tile, i) => {
        const distance = ((offset.current + i * spacing) % cycle + cycle) % cycle;
        const outside = distance > length;
        tile.style.opacity = outside ? '0' : '1';
        tile.style.pointerEvents = outside ? 'none' : '';
        if (outside) return;
        const t = distance / length * 1024;
        const index = Math.min(1023, Math.floor(t));
        const a = samples[index], b = samples[index + 1], f = t - index;
        const x = a.x + (b.x - a.x) * f;
        const y = a.y + (b.y - a.y) * f;
        const gap = (distance - focusDistance) / spacing;
        const emphasis = Math.exp(-.5 * (gap / .96) ** 2);
        const scale = 1 + 1.8 * emphasis;
        const spread = 32 * gap * Math.exp(-.5 * (gap / 1.65) ** 2);
        const angle = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
        // Keep the most prominent photograph above the adjacent prints at crossings.
        tile.style.transform = `translate3d(${(x + spread - view.x) * pixelsPerUnit}px, ${(y - view.y) * pixelsPerUnit}px, 0) translate(-50%, -50%) rotate(${angle * (1 - emphasis * .82)}deg) scale(${scale})`;
        tile.style.zIndex = String(Math.round(emphasis * 100));
      });
    };
    draw.current();
    reveal.current = index => { offset.current = focusDistance - index * spacing; draw.current(); };
    const resize = new ResizeObserver(() => {
      pixelsPerUnit = surface.clientWidth / view.width;
      draw.current();
    });
    resize.observe(surface);
    return () => {
      resize.disconnect();
      draw.current = () => {};
      reveal.current = () => {};
    };
  }, [reduced]);

  useEffect(() => {
    if (!active || !inView || reduced || paused || ambientPaused || !visible || inspected !== null) return;
    let frame = 0, last = 0;
    const tick = (now: number) => {
      if (last && !drag.current && !focused.current) {
        offset.current += Math.min((now - last) / 1000, .064) * 38 * (hovered.current ? .2 : 1);
        draw.current();
      }
      last = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); drag.current = null; };
  }, [active, inView, reduced, paused, ambientPaused, visible, inspected]);

  const endDrag = () => {
    if (!drag.current) return;
    suppressClick.current = !!drag.current?.moved;
    drag.current = null;
    root.current?.removeAttribute('data-dragging');
  };

  return <div className="event-photo-ribbon" ref={root}>
    {reduced ? <div className="event-ribbon-static" aria-label={vi ? 'Ảnh sự kiện' : 'Event photographs'}>
      {photos.map((photo, index) => <button type="button" key={photo.src} onClick={() => setInspected(index)} aria-haspopup="dialog" aria-label={inspectLabel(photo)}>
        <img src={photo.src} alt="" loading="lazy" width="200" height="200" />
      </button>)}
    </div> : <>
    <div className="event-ribbon-viewport"
      onPointerEnter={() => { hovered.current = true; }} onPointerLeave={() => {
        hovered.current = false;
        if (drag.current && !drag.current.moved) drag.current = null;
      }}
      onFocusCapture={() => { focused.current = true; }}
      onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) focused.current = false; }}
      onPointerDown={e => {
        if (e.button !== 0 || !active) return;
        suppressClick.current = false;
        drag.current = {id: e.pointerId, x: e.clientX, y: e.clientY, origin: offset.current, moved: false};
      }}
      onPointerMove={e => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId || !track.current) return;
        const dx = e.clientX - d.x, dy = e.clientY - d.y;
        if (!d.moved && (Math.abs(dx) < 6 || Math.abs(dy) > Math.abs(dx))) return;
        if (!d.moved) { d.moved = true; e.currentTarget.setPointerCapture(e.pointerId); }
        e.preventDefault();
        root.current?.setAttribute('data-dragging', 'true');
        offset.current = d.origin + dx * view.width / track.current.getBoundingClientRect().width;
        draw.current();
      }}
      onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}
      onClickCapture={e => {
        if (suppressClick.current && e.detail > 0) {
          suppressClick.current = false;
          e.preventDefault();
          e.stopPropagation();
        }
      }}
      onKeyDown={e => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        const tiles = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('.event-ribbon-tile'));
        const index = tiles.indexOf(e.target as HTMLButtonElement);
        if (index < 0) return;
        e.preventDefault();
        tiles[wrapIndex(index + (e.key === 'ArrowRight' ? 1 : -1))].focus({preventScroll: true});
      }}>
      <div ref={track} className="event-ribbon-track" role="group" aria-label={vi ? 'Dải ảnh sự kiện. Kéo ngang hoặc dùng phím mũi tên trái, phải.' : 'Event photo ribbon. Drag horizontally or use the left and right arrow keys.'}>
        <svg className="event-ribbon-curve" aria-hidden="true"><path ref={curve} d={path} /></svg>
        {photos.map((photo, index) => <button key={photo.src} className="event-ribbon-tile" type="button"
          onFocus={e => { if (e.currentTarget.matches(':focus-visible')) reveal.current(index); }}
          onClick={() => setInspected(index)} aria-haspopup="dialog" aria-label={inspectLabel(photo)}>
          <img src={photo.src} alt="" width="62" height="70" draggable={false} />
        </button>)}
      </div>
    </div>
    <div className="event-ribbon-controls">
      <span><MoveHorizontal size={15} aria-hidden="true" />{vi ? 'Kéo để khám phá' : 'Drag to explore'}</span>
      <button type="button" onClick={() => setPaused(value => !value)} aria-pressed={paused} disabled={ambientPaused}
        aria-label={vi ? (paused ? 'Tiếp tục dải ảnh' : 'Tạm dừng dải ảnh') : (paused ? 'Play photo ribbon' : 'Pause photo ribbon')}>
        {paused || ambientPaused ? <Play size={14} /> : <Pause size={14} />}
      </button>
    </div>
    </>}
    <dialog ref={dialog} className="event-inspector" aria-label={vi ? 'Xem ảnh sự kiện' : 'Inspect event photo'}
      onClose={() => setInspected(null)}
      onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
      onKeyDown={e => {
        if (['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown'].includes(e.key)) e.preventDefault();
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        setInspected(index => wrapIndex((index ?? 0) + (e.key === 'ArrowRight' ? 1 : -1)));
      }}>
      {selected && <div className="event-inspector-content">
        <button className="event-inspector-close" type="button" autoFocus aria-label={vi ? 'Đóng ảnh' : 'Close photo'} onClick={() => dialog.current?.close()}><X aria-hidden="true" /></button>
        <figure className="event-inspector-frame">
          <img src={selected.fullSrc} alt={selected[language]} />
          <figcaption aria-live="polite">{caption(selected)}</figcaption>
        </figure>
        <nav className="event-inspector-controls" aria-label={vi ? 'Điều hướng ảnh' : 'Photo navigation'}>
          <button type="button" aria-label={vi ? 'Ảnh trước' : 'Previous photo'} onClick={() => setInspected(index => index === null ? null : wrapIndex(index - 1))}><ChevronLeft aria-hidden="true" /></button>
          <button type="button" aria-label={vi ? 'Ảnh sau' : 'Next photo'} onClick={() => setInspected(index => index === null ? null : wrapIndex(index + 1))}><ChevronRight aria-hidden="true" /></button>
        </nav>
      </div>}
    </dialog>
  </div>;
}
