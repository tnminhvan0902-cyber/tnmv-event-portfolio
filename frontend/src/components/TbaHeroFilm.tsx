import {ArrowUpRight} from 'lucide-react';
import {translateText as t} from '../i18n/translate.ts';

// The supplied Facebook player reports that this Reel cannot be embedded.
// Keep a usable poster and direct viewing link until an embeddable source is supplied.
export function TbaHeroFilm() {
  return <>
    <div className="tba-hero-image" aria-hidden="true" />
    <a className="tba-hero-film-link" href="https://www.facebook.com/reel/1622318215487632/" target="_blank" rel="noopener noreferrer">
      <span>{t('Watch event film')}</span><ArrowUpRight size={17} aria-hidden="true"/>
    </a>
  </>;
}
