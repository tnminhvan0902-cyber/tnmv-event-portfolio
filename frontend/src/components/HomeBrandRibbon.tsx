import {useEffect, useId, useRef, useState, type CSSProperties} from 'react';
import {useInView} from 'motion/react';
import {Pause, Play} from 'lucide-react';
import {translateText as t} from '../i18n/translate.ts';

const brands: readonly {name: string; logo: string; relationship: string; ink?: 'knockout' | 'light'}[] = [
  {name: 'TBA Communication', logo: '/media/home-brands/tba.png', relationship: 'Event agency'},
  {name: 'CHOO Communications', logo: '/media/choo2026/brand/choo-red-transparent.png', relationship: 'Event agency'},
  {name: 'PEPSI', logo: '/media/choo2026/brand/Pepsi_2023.svg', relationship: 'Campaign via CHOO', ink: 'knockout'},
  {name: 'Kim Oanh Group', logo: '/media/home-brands/kim-oanh.svg', relationship: 'Event via TBA'},
  {name: 'Gemadept', logo: '/media/home-brands/gemadept.webp', relationship: 'Event via TBA', ink: 'knockout'},
  {name: 'UEH Guitar Club', logo: '/media/home-brands/uehg.webp', relationship: 'University club', ink: 'light'},
];

export function HomeBrandRibbon() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const firstLap = useRef<HTMLUListElement>(null);
  const filterId = useId();
  const visible = useInView(section, {amount: .2});
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const list = firstLap.current;
    const movingTrack = track.current;
    if (!list || !movingTrack) return;
    const measure = () => {
      movingTrack.style.setProperty('--brand-lap', `${list.getBoundingClientRect().width / 38}s`);
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(list);
    return () => resize.disconnect();
  }, []);

  return (
    <section ref={section} className="home-brand-ribbon" aria-labelledby="home-brands-title" data-playing={visible && !paused}>
      <h2 id="home-brands-title" className="sr-only">{t('Teams & event brands')}</h2>
      <svg className="home-brand-filters" width="0" height="0" aria-hidden="true">
        <defs>
          <filter id={`${filterId}-knockout`} colorInterpolationFilters="sRGB">
            <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -.7 -2 -.3 0 3" result="ink"/>
            <feComposite in="ink" in2="SourceAlpha" operator="in"/>
          </filter>
          <filter id={`${filterId}-light`} colorInterpolationFilters="sRGB">
            <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .6 1.8 .3 0 -1.1"/>
          </filter>
        </defs>
      </svg>
      <div className="home-brand-viewport">
        <div className="home-brand-track" ref={track}>
          {[false, true].map(duplicate => (
            <ul key={String(duplicate)} ref={duplicate ? undefined : firstLap} className="home-brand-items" aria-hidden={duplicate || undefined} role="list">
              {brands.map(brand => (
                <li key={brand.name}>
                  <img className="home-brand-mark" src={brand.logo} alt={duplicate ? '' : brand.name} loading="lazy" decoding="async"
                    style={brand.ink ? {'--brand-filter': `url(#${filterId}-${brand.ink})`} as CSSProperties : undefined}/>
                  <small>{t(brand.relationship)}</small>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <button type="button" onClick={() => setPaused(value => !value)} aria-label={t(paused ? 'Play logo ribbon' : 'Pause logo ribbon')}>
        {paused ? <Play size={14} aria-hidden="true"/> : <Pause size={14} aria-hidden="true"/>}
      </button>
    </section>
  );
}
