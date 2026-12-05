import React from 'react';
import { ArrowRight } from 'lucide-react';
import { PageId } from '../types.ts';

export function HomeHero({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  return (
    <section id="hero-3d-stage" className="home-theatre" aria-labelledby="home-name">
      <div className="home-theatre__content">
        <h1 id="home-name" className="home-theatre__name">
          <span>TRẦN NHƯ</span>
          <em>MINH VÂN</em>
        </h1>
        <p className="home-theatre__role">
          <span aria-hidden="true" />
          <span>Event Planning &amp; Project Coordination</span>
          <span aria-hidden="true" />
        </p>
        <p className="home-theatre__intro">
          UEH Event &amp; Leisure Management student with hands-on experience in event
          planning, project administration, and on-site coordination.
        </p>
        <div className="home-theatre__actions">
          <button type="button" className="home-theatre__primary" onClick={() => onNavigate('experience')}>
            <span>Explore My Experience</span><ArrowRight size={17} aria-hidden="true" />
          </button>
          <button type="button" className="home-theatre__secondary" onClick={() => onNavigate('about')}>
            About Me
          </button>
        </div>
      </div>
    </section>
  );
}
