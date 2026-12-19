import {useRef, useState} from 'react';
import {useInView} from 'motion/react';
import {Pause, Play} from 'lucide-react';
import {translateText as t} from '../i18n/translate.ts';

const brands = [
  {name: 'TBA Communication', logo: '/media/home-brands/tba.png', relationship: 'Event agency', dark: true},
  {name: 'CHOO Communications', logo: '/media/choo2026/brand/choo-red-transparent.png', relationship: 'Event agency'},
  {name: 'PEPSI', logo: '/media/choo2026/brand/Pepsi_2023.svg', relationship: 'Campaign via CHOO'},
  {name: 'Kim Oanh Group', logo: '/media/home-brands/kim-oanh.svg', relationship: 'Event via TBA'},
  {name: 'Gemadept', logo: '/media/home-brands/gemadept.webp', relationship: 'Event via TBA'},
  {name: 'UEH Guitar Club', logo: '/media/home-brands/uehg.webp', relationship: 'University club', dark: true},
];

export function HomeBrandRibbon() {
  const section = useRef<HTMLElement>(null);
  const visible = useInView(section, {amount: .2});
  const [paused, setPaused] = useState(false);
  return (
    <section ref={section} className="home-brand-ribbon" aria-labelledby="home-brands-title" data-playing={visible && !paused}>
      <header>
        <h2 id="home-brands-title">{t('Teams & event brands')}</h2>
        <button type="button" onClick={() => setPaused(value => !value)} aria-label={t(paused ? 'Play logo ribbon' : 'Pause logo ribbon')}>
          {paused ? <Play size={16} aria-hidden="true"/> : <Pause size={16} aria-hidden="true"/>}
        </button>
      </header>
      <div className="home-brand-viewport">
        <div className="home-brand-track">
          {[false, true].map(duplicate => (
            <ul key={String(duplicate)} className="home-brand-items" aria-hidden={duplicate || undefined} role="list">
              {brands.map(brand => (
                <li key={brand.name}>
                  <div className="home-brand-mark" data-dark={brand.dark || undefined}>
                    <img src={brand.logo} alt={duplicate ? '' : brand.name} loading="lazy" decoding="async"/>
                  </div>
                  <small>{t(brand.relationship)}</small>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
