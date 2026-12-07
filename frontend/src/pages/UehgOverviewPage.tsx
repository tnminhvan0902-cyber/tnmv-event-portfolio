import { translateText as t } from "../i18n/translate.ts";
import React, {useEffect, useState} from 'react';
import {CASE_STUDIES} from '../data/portfolioData.ts';
import type {PhotoSlotItem} from '../types.ts';
import {NbdAtmosphere} from '../components/NbdAtmosphere.tsx';
import {EditorialMedia} from '../components/Editorial.tsx';
import {pageIdToHash} from '../router.ts';
import '../uehg.css';
import {ExperienceCaseNavigation, ExperienceCaseFooter} from '../components/ExperienceCaseNavigation.tsx';

const groupPhoto: PhotoSlotItem = {
  id: 'uehg-group-monochrome',
  src: '/media/uehg-overview/uehg-group-monochrome.webp',
  label: 'UEHG · Club group photograph',
  caption: 'UEHG · Club group photograph',
  aspectRatio: '16:9',
  metadata: {
    source: 'Owner-supplied UEHG/NBD supplemental media pack',
    publicationPermission: 'confirmed',
    alt: 'Black and white club group photograph on stage',
    focalPosition: '50% 50%',
  },
};
const sceneIds = ['uehg-stage', 'uehg-journey', 'uehg-featured'];
const sceneBackgrounds = ['uehg-stage-purple', 'uehg-stage-red', 'uehg-crowd-spotlight'];

export function UehgOverviewPage() {
  const study = CASE_STUDIES.find(item => item.slug === 'uehg')!;
  const [background, setBackground] = useState(0);

  useEffect(() => {
    const scenes = sceneIds.map(id => document.getElementById(id));
    let observer: IntersectionObserver | undefined;
    const readScene = () => {
      const marker = Math.round(window.innerHeight * .36);
      let current = 0;
      scenes.forEach((scene, index) => {
        if (scene && scene.getBoundingClientRect().top <= marker) current = index;
      });
      setBackground(current);
    };
    const observe = () => {
      observer?.disconnect();
      readScene();
      if (typeof IntersectionObserver === 'undefined') return;
      const marker = Math.round(window.innerHeight * .36);
      observer = new IntersectionObserver(readScene, {
        rootMargin: `-${marker}px 0px -${Math.max(0, window.innerHeight - marker - 1)}px 0px`,
      });
      scenes.forEach(scene => {if (scene) observer?.observe(scene);});
    };
    observe();
    window.addEventListener('resize', observe);
    if (typeof IntersectionObserver === 'undefined') window.addEventListener('scroll', readScene, {passive: true});
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', observe);
      window.removeEventListener('scroll', readScene);
    };
  }, []);

  return (
    <article className="portfolio-editorial uehg-overview" data-scene={background}>
      <NbdAtmosphere fixed src={`/media/uehg-overview/${sceneBackgrounds[background]}.webp`}/>
      <ExperienceCaseNavigation sections={[["uehg-stage", "Overview"], ["uehg-journey", "Team leadership"], ["uehg-featured", "Featured Projects"]]} />
      <section id="uehg-stage" tabIndex={-1} className="uehg-scene uehg-stage" aria-labelledby="uehg-title">
        <div className="uehg-scene-inner">
          <div className="uehg-introduction">
            <header>
              <p className="editorial-kicker">{t("Main Experience · ")}{t(study.period)}</p>
              <h1 id="uehg-title">{t("UEH Guitar Club")}</h1>
              <p className="uehg-role">{t('Head of Event Department')} <span>· {t('Led a team of 26.')}</span></p>
              <nav className="uehg-project-shortcuts" aria-label={t('Featured Projects')}>
                <a href={pageIdToHash('experience/uehg/nbd-2026')}>Nơi Bắt Đầu 2026 <span aria-hidden="true">↗</span></a>
                <a href={pageIdToHash('experience/uehg/httyt-2026')}>Hành Trình Trao Yêu Thương 2026 <span aria-hidden="true">↗</span></a>
              </nav>
            </header>
            <div className="uehg-group-photo"><EditorialMedia slot={groupPhoto} priority/></div>
          </div>
        </div>
      </section>

      <section id="uehg-journey" tabIndex={-1} className="uehg-scene uehg-journey" aria-labelledby="uehg-journey-title">
        <div className="uehg-scene-inner uehg-leadership-grid">
          <div><h2 id="uehg-journey-title">{t("Team leadership")}</h2><p className="uehg-progression">{t(study.role)}</p></div>
          <div className="uehg-leadership-copy">
            <ul aria-label={t("Leadership responsibilities")}>
              <li>{t("Planning")}</li><li>{t("Task delegation")}</li><li>{t("Progress monitoring")}</li><li>{t("Coordination")}</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="uehg-featured" tabIndex={-1} className="uehg-scene uehg-featured" aria-labelledby="uehg-featured-title">
        <div className="uehg-scene-inner">
          <h2 id="uehg-featured-title">{t("Featured Projects")}</h2>
          <div className="uehg-projects">
            <a className="uehg-project uehg-project-open uehg-project-nbd" href={pageIdToHash('experience/uehg/nbd-2026')}>
              <img src="/media/nbd2026/stage-title.webp" alt={t("Ngược Dòng identity on the Nơi Bắt Đầu stage")} width={1920} height={1279} loading="lazy" decoding="async"/>
              <div className="uehg-project-copy">
                <h3>{t("Nơi Bắt Đầu 2026")}</h3>
                <p>{t("Ngược Dòng")}</p>
                <span className="uehg-project-link">{t("Explore Case Study ")}<span aria-hidden="true">{t("↗")}</span></span>
              </div>
            </a>
            <a className="uehg-project uehg-project-open uehg-project-httyt" href={pageIdToHash('experience/uehg/httyt-2026')}>
              <img src="/media/httyt2026/rap-show/rap-show-stage-rehearsal.webp" alt={t("HTTYT stage with Mộng Rạp Ký artwork")} width={1200} height={800} loading="lazy" decoding="async"/>
              <div className="uehg-project-copy">
                <h3>{t("Hành Trình Trao Yêu Thương 2026")}</h3>
                <p>{t("Mộng Rạp Ký")}</p>
                <span className="uehg-project-link">{t("Explore Case Study ")}<span aria-hidden="true">{t("↗")}</span></span>
              </div>
            </a>
          </div>
        </div>
      </section>
      <ExperienceCaseFooter next="choo" />
    </article>
  );
}
