import {ArrowUpRight} from 'lucide-react';
import {translateText as t} from '../i18n/translate.ts';

export function TbaHeroFilm() {
  return (
    <a className="tba-hero-film-link" href="https://www.facebook.com/share/v/1CfKda1Ljn/" target="_blank" rel="noopener noreferrer">
      <span>{t('Watch event film')}</span><ArrowUpRight size={17} aria-hidden="true"/>
    </a>
  );
}
