import React from 'react';
import {KY_VIDEO, httytMedia} from '../data/httyt2026.ts';

export function HttytKyVideo() {
  const artwork = httytMedia('ky-team-activities');
  return <section className="httyt-recap" aria-labelledby="httyt-recap-title">
    <header className="httyt-recap-heading"><p className="httyt-eyebrow">The Final Act · Campaign Film</p><h3 id="httyt-recap-title">Ký — The Official Recap</h3>
      <p>Hành Trình Trao Yêu Thương 2026 · Final Act</p></header>
    <a className="httyt-recap-cover" href={KY_VIDEO.watch} target="_blank" rel="noopener noreferrer" aria-label="Watch the Official Recap on YouTube (opens in a new tab)">
      <img className="httyt-recap-photograph" src={artwork.src} width={artwork.width} height={artwork.height} alt="Organizing Team members leading community activities with students at Ký" loading="lazy" decoding="async"/>
      <span className="httyt-recap-controls" aria-hidden="true"><span className="httyt-recap-label">Ký / Official Recap</span>
        <span className="httyt-recap-play"><svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span>
        <span className="httyt-recap-action">Watch the Official Recap</span></span>
    </a>
    <p className="httyt-recap-scope">Ký program photography used as the video cover.</p>
  </section>;
}
