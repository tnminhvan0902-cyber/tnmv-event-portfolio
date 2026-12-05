import { translateText as t } from "../i18n/translate.ts";
import React from 'react';
import { ArrowRight } from 'lucide-react';
import { PageId } from '../types.ts';

export function HomeHero({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  return (
    <section id="hero-3d-stage" className="home-theatre" aria-labelledby="home-name">
      <div className="home-theatre__content">
        <h1 id="home-name" className="home-theatre__name">
          <span>{t("TRẦN NHƯ")}</span>
          <em>{t("MINH VÂN")}</em>
        </h1>
        <p className="home-theatre__role">
          <span aria-hidden="true" />
          <span>{t("Event Planning & Project Coordination")}</span>
          <span aria-hidden="true" />
        </p>
        <p className="home-theatre__intro">{t("UEH Event & Leisure Management student with hands-on experience in event planning, project administration, and on-site coordination.")}</p>
        <div className="home-theatre__actions">
          <button type="button" className="home-theatre__primary" onClick={() => onNavigate('experience')}>
            <span>{t("Explore My Experience")}</span><ArrowRight size={17} aria-hidden="true" />
          </button>
          <button type="button" className="home-theatre__secondary" onClick={() => onNavigate('about')}>{t("About Me")}</button>
        </div>
      </div>
    </section>
  );
}
