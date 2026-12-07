import {useEffect, useRef, useState} from 'react';
import {Pause, Play, MoveHorizontal} from 'lucide-react';
import {useLanguage} from '../i18n/LanguageProvider.tsx';
import {HOME_PROJECTS} from '../data/homeContent.ts';
import './eventPhotoRibbon.css';

// The curve supplied in the design reference. Positions are sampled once,
// keeping SVG geometry queries and React renders out of the animation loop.
const path = 'M-240 110L1 209.434C58.5872 255.935 387.926 325.938 482.583 209.434C600.905 63.8051 525.516 -43.2211 427.332 19.9613C329.149 83.1436 352.902 242.723 515.041 267.302C644.752 286.966 943.56 181.94 995 156.5L1240 35';
const photos = [
  {src: '/media/home-ribbon/01.webp', project: 0, en: 'Live performance', vi: 'Biểu diễn trên sân khấu'},
  {src: '/media/home-ribbon/02.webp', project: 2, en: 'Welcoming guests', vi: 'Đón tiếp khách tham dự'},
  {src: '/media/home-ribbon/03.webp', project: 3, en: 'Creative workshop', vi: 'Hoạt động workshop'},
  {src: '/media/home-ribbon/04.webp', project: 1, en: 'Legacy Central event', vi: 'Sự kiện Legacy Central'},
  {src: '/media/home-ribbon/05.webp', project: 0, en: 'Behind the scenes with the team', vi: 'Cùng ekip ở hậu trường'},
  {src: '/media/home-ribbon/06.webp', project: 2, en: 'PEPSI brand experience', vi: 'Trải nghiệm thương hiệu PEPSI'},
  {src: '/media/home-ribbon/07.webp', project: 3, en: 'Guitar Show performance', vi: 'Tiết mục Guitar Show'},
  {src: '/media/home-ribbon/08.webp', project: 0, en: 'The audience on show night', vi: 'Khán giả trong đêm diễn'},
  {src: '/media/home-ribbon/09.webp', project: 1, en: 'Gemadept event', vi: 'Sự kiện Gemadept'},
  {src: '/media/home-ribbon/10.webp', project: 2, en: 'The operations team', vi: 'Đội ngũ vận hành'},
  {src: '/media/home-ribbon/11.webp', project: 3, en: 'Community activities', vi: 'Hoạt động cộng đồng'},
  {src: '/media/home-ribbon/12.webp', project: 0, en: 'Stage rehearsal', vi: 'Tổng duyệt sân khấu'},
  {src: '/media/home-ribbon/13.webp', project: 0, en: 'Event booth activities', vi: 'Hoạt động tại booth'},
  {src: '/media/home-ribbon/14.webp', project: 2, en: 'PEPSI installation', vi: 'Không gian PEPSI'},
  {src: '/media/home-ribbon/15.webp', project: 3, en: 'Production team', vi: 'Ekip chương trình'},
  {src: '/media/home-ribbon/16.webp', project: 1, en: 'Conference stage', vi: 'Sân khấu hội nghị'},
  {src: '/media/home-ribbon/17.webp', project: 0, en: 'Show preparations', vi: 'Chuẩn bị chương trình'},
  {src: '/media/home-ribbon/18.webp', project: 3, en: 'Community performance', vi: 'Biểu diễn cộng đồng'},
  {src: '/media/home-ribbon/19.webp', project: 2, en: 'Guest assistance', vi: 'Hỗ trợ khách tham dự'},
  {src: '/media/home-ribbon/20.webp', project: 1, en: 'Corporate event stage', vi: 'Sân khấu sự kiện doanh nghiệp'},
  {src: '/media/home-ribbon/21.webp', project: 0, en: 'Building the booth', vi: 'Thi công booth'},
  {src: '/media/home-ribbon/22.webp', project: 3, en: 'Workshop display', vi: 'Trưng bày workshop'},
  {src: '/media/home-ribbon/23.webp', project: 2, en: 'Activation gateway', vi: 'Cổng trải nghiệm'},
  {src: '/media/home-ribbon/24.webp', project: 1, en: 'Conference moments', vi: 'Khoảnh khắc hội nghị'},
  {src: '/media/home-ribbon/25.webp', project: 0, en: 'Stage duet', vi: 'Tiết mục song ca'},
  {src: '/media/home-ribbon/26.webp', project: 3, en: 'Community gifts', vi: 'Trao quà cộng đồng'},
  {src: '/media/home-ribbon/27.webp', project: 2, en: 'Brand activation space', vi: 'Không gian activation'},
  {src: '/media/home-ribbon/28.webp', project: 1, en: 'Event highlights', vi: 'Dấu ấn sự kiện'},
  {src: '/media/home-ribbon/29.webp', project: 0, en: 'UEH Guitar Club team', vi: 'Ekip UEH Guitar Club'},
  {src: '/media/home-ribbon/30.webp', project: 3, en: 'Guitar Show audience', vi: 'Khán giả Guitar Show'},
  {src: '/media/home-ribbon/31.webp', project: 2, en: 'Evening operations', vi: 'Vận hành buổi tối'},
  {src: '/media/home-ribbon/32.webp', project: 3, en: 'Preparing the community venue', vi: 'Chuẩn bị điểm trường'},
] as const;
const ribbon = photos;

export function EventPhotoRibbon({active, reduced, paused: ambientPaused}: {active: boolean; reduced: boolean; paused: boolean}) {
  const {language} = useLanguage();
  const root = useRef<HTMLDivElement>(null);
  const curve = useRef<SVGPathElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const offset = useRef(0);
  const hovered = useRef(false);
  const focused = useRef(false);
  const drag = useRef<{id: number; x: number; y: number; origin: number; moved: boolean} | null>(null);
  const suppressClick = useRef(false);
  const draw = useRef<() => void>(() => {});
  const reveal = useRef<(index: number) => void>(() => {});
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const vi = language === 'vi';

  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    update();
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  useEffect(() => {
    if (reduced || !curve.current || !root.current) return;
    const length = curve.current.getTotalLength();
    // A longer offscreen cycle keeps all 32 photos unique within the visible strip.
    const cycle = Math.max(length + 140, photos.length * 70);
    const spacing = cycle / photos.length;
    const samples = Array.from({length: 1025}, (_, i) => curve.current!.getPointAtLength(i / 1024 * length));
    const tiles = [...root.current.querySelectorAll<SVGAElement>('.event-ribbon-tile')];
    draw.current = () => {
      tiles.forEach((tile, i) => {
        const distance = ((offset.current + i * spacing) % cycle + cycle) % cycle;
        tile.style.opacity = distance > length ? '0' : '1';
        tile.style.pointerEvents = distance > length ? 'none' : '';
        if (distance > length) return;
        const t = distance / length * 1024;
        const index = Math.min(1023, Math.floor(t));
        const a = samples[index], b = samples[index + 1], f = t - index;
        const angle = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
        tile.setAttribute('transform', `translate(${a.x + (b.x - a.x) * f} ${a.y + (b.y - a.y) * f}) rotate(${angle})`);
      });
    };
    draw.current();
    reveal.current = index => { offset.current = length * .43 - index * spacing; draw.current(); };
    return () => { draw.current = () => {}; reveal.current = () => {}; };
  }, [reduced]);

  useEffect(() => {
    if (!active || reduced || paused || ambientPaused || !visible) return;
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
  }, [active, reduced, paused, ambientPaused, visible]);

  const endDrag = () => {
    if (!drag.current) return;
    suppressClick.current = !!drag.current?.moved;
    drag.current = null;
    root.current?.removeAttribute('data-dragging');
  };

  if (reduced) return <div className="event-ribbon-static" aria-label={vi ? 'Ảnh sự kiện' : 'Event photographs'}>
    {photos.map(photo => <a key={photo.src} href={HOME_PROJECTS[photo.project].href}>
      <img src={photo.src} alt={`${photo[language]} — ${HOME_PROJECTS[photo.project].title}`} loading="lazy" width="200" height="200" />
    </a>)}
  </div>;

  return <div className="event-photo-ribbon" ref={root}>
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
        if (!d || d.id !== e.pointerId || !svg.current) return;
        const dx = e.clientX - d.x, dy = e.clientY - d.y;
        if (!d.moved && (Math.abs(dx) < 6 || Math.abs(dy) > Math.abs(dx))) return;
        if (!d.moved) { d.moved = true; e.currentTarget.setPointerCapture(e.pointerId); }
        e.preventDefault();
        root.current?.setAttribute('data-dragging', 'true');
        offset.current = d.origin + dx * 1116 / svg.current.getBoundingClientRect().width;
        draw.current();
      }}
      onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}
      onClickCapture={e => { if (suppressClick.current) { e.preventDefault(); e.stopPropagation(); } }}
      onKeyDown={e => {
        if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
        e.preventDefault(); offset.current += e.key === 'ArrowRight' ? 65 : -65; draw.current();
      }}>
      <svg ref={svg} viewBox="-60 -65 1116 420" role="group" aria-label={vi ? 'Dải ảnh sự kiện. Kéo ngang hoặc dùng phím mũi tên trái, phải.' : 'Event photo ribbon. Drag horizontally or use the left and right arrow keys.'}>
        <path ref={curve} d={path} fill="none" stroke="none" />
        {ribbon.map((photo, i) => <a key={i} className="event-ribbon-tile" href={HOME_PROJECTS[photo.project].href}
          onFocus={e => { if (e.currentTarget.matches(':focus-visible')) reveal.current(i); }}
          tabIndex={i < photos.length ? 0 : -1} aria-hidden={i >= photos.length || undefined}
          aria-label={`${photo[language]} — ${HOME_PROJECTS[photo.project].title}`}>
          <g className="event-ribbon-photo">
            <rect x="-31" y="-35" width="62" height="70" fill="#e8ddc9" />
            <image href={photo.src} x="-29" y="-33" width="58" height="66" preserveAspectRatio="xMidYMid slice" />
          </g>
        </a>)}
      </svg>
    </div>
    <div className="event-ribbon-controls">
      <span><MoveHorizontal size={15} aria-hidden="true" />{vi ? 'Kéo để khám phá' : 'Drag to explore'}</span>
      <button type="button" onClick={() => setPaused(value => !value)} aria-pressed={paused} disabled={ambientPaused}
        aria-label={vi ? (paused ? 'Tiếp tục dải ảnh' : 'Tạm dừng dải ảnh') : (paused ? 'Play photo ribbon' : 'Pause photo ribbon')}>
        {paused || ambientPaused ? <Play size={14} /> : <Pause size={14} />}
      </button>
    </div>
  </div>;
}
