import { translateText as t } from "../i18n/translate.ts";
import React, { useRef } from 'react';
import { useInView } from 'motion/react';
import type { PageId } from '../types.ts';
import { AboutPortrait } from '../components/AboutPortrait.tsx';
import { AboutWorkPhotos } from '../components/AboutWorkPhotos.tsx';
import { AboutCvAccess } from '../components/AboutCvAccess.tsx';
import { useLanguage } from '../i18n/LanguageProvider.tsx';
import { ABOUT_CONTENT as copy } from '../data/aboutContent.ts';
import '../about.css';

const approachLabels = ['Prepare', 'Coordinate', 'Support'];

function highlightText(source: string) {
  return t(source).split('**').map((part, index) =>
    index % 2 ? <mark key={index}>{part}</mark> : part,
  );
}

export function AboutPage(_props: { onNavigate?: (page: PageId) => void }) {
  useLanguage();
  const directionRef = useRef<HTMLDivElement>(null);
  const directionInView = useInView(directionRef, { once: true, amount: 0.25 });
  return (
    <div className="portfolio-editorial about-page">
      <section id="about-person" className="about-chapter about-person" aria-labelledby="about-title">
        <div className="about-chapter-inner about-person-layout">
          <header className="about-intro">
            <h1 id="about-title">{t("Trần Như ")}<em>{t("Minh Vân")}</em></h1>
            <p className="editorial-role">{t("Event Planning & Project Coordination")}</p>
            <h2>{t(copy.heading)}</h2>
            <p>{t(copy.introduction[0])}</p>
            <AboutCvAccess preview />
          </header>

          <div className="about-portrait-composition">
            <AboutPortrait />
            <ul className="about-portrait-traits" lang="en" role="list">
              {['Aesthetic-minded', 'Collaborative', 'Attentive', 'Adaptable'].map(trait => <li key={trait}>{trait}</li>)}
            </ul>
          </div>

        </div>
      </section>

      <section id="about-approach" className="about-chapter about-approach" aria-labelledby="about-approach-title">
        <div className="about-chapter-inner about-approach-layout">
          <div className="about-approach-copy">
            <h2 id="about-approach-title">{t(copy.approachHeading)}</h2>
            <ol className="about-approach-steps" role="list">
              {copy.approach.map((item, index) => (
                <li key={item.title}>
                  <h3>{t(approachLabels[index])}</h3>
                  <p>{highlightText(item.body)}</p>
                </li>
              ))}
            </ol>
          </div>
          <AboutWorkPhotos />
        </div>
      </section>

      <section id="about-capabilities" className="about-chapter about-capabilities" aria-labelledby="about-capabilities-title">
        <div className="about-chapter-inner">
          <h2 id="about-capabilities-title">{t("Professional Capabilities")}</h2>
          <div className="about-capabilities-layout">
            <div className="about-capability-groups">
              {copy.capabilities.map(group => (
                <div className="about-capability-group" key={group.title}>
                  <h3>{t(group.title)}</h3>
                  <ul>
                    {group.items.map(item => <li key={item}>{t(item)}</li>)}
                  </ul>
                </div>
              ))}
            </div>

            <div className="about-hosting-photos">
              <figure>
                <img
                  src="/media/about/mc_signal_seeker_host.webp"
                  width={2048}
                  height={1364}
                  loading="lazy"
                  decoding="async"
                  alt={t("Minh Vân speaking into a microphone in front of the Signal Seeker talkshow screen.")}
                />
                <figcaption>{t("Signal Seeker · UEH Academic Talkshow")}</figcaption>
              </figure>
              <figure>
                <img
                  src="/media/about/mc_uehg_band_stage.webp"
                  width={2048}
                  height={1365}
                  loading="lazy"
                  decoding="async"
                  alt={t("Minh Vân and another host standing under the stage lights at UEHG Band 2025.")}
                />
                <figcaption>{t("UEHG Band 2025 · Event Hosting")}</figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      <section id="about-foundation" className="about-chapter about-foundation" aria-labelledby="about-foundation-title">
        <div className="about-chapter-inner">
          <h2 id="about-foundation-title">{t(copy.foundationHeading)}</h2>
          <div className="about-foundation-layout">
            <div className="about-education">
              <h3>{t("Education")}</h3>
              <p className="about-university">{t(copy.education.university)}</p>
              <p>{t(copy.education.major)}</p>
              <dl>
                <div className="about-education-gpa"><dt>{t("GPA")}</dt><dd>{t(copy.education.gpa)}</dd></div>
                <div><dt>{t("Expected Graduation")}</dt><dd>{t(copy.education.graduation)}</dd></div>
              </dl>
            </div>
            <div className="about-foundation-skills">
              <div>
                <h3>{t("Tools & Productivity")}</h3>
                <ul className="about-foundation-list" role="list">
                  {copy.tools.map(tool => <li key={tool}>{t(tool)}</li>)}
                </ul>
              </div>
              <div>
                <h3>{t(copy.certificationTitle)}</h3>
                <p className="about-certification-status"><span aria-hidden="true">✓</span> {t('Certifications earned')}</p>
                <ul className="about-foundation-list" role="list">
                  {copy.certifications.map(certification => <li key={certification}>{t(certification)}</li>)}
                </ul>
              </div>
              <div>
                <h3>{t("Languages")}</h3>
                <dl className="about-language-list">
                  {copy.languages.map(({name, level}) => <div key={name}><dt>{t(name)}</dt><dd>{t(level)}</dd></div>)}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="about-direction" className="about-chapter about-direction" aria-labelledby="about-direction-title">
        <div className="about-chapter-inner about-direction-layout">
          <header>
            <h2 id="about-direction-title">{t(copy.directionHeading)}</h2>
            <p className="about-direction-focus">{t("Event & Wedding Planning")}<br />{t("Project Coordination · Client-facing roles")}</p>
          </header>
          <div className="about-direction-reading" ref={directionRef} data-in-view={directionInView}>
            {copy.direction.map(text => <p key={text}>{highlightText(text)}</p>)}
          </div>
          <nav className="about-ending" aria-label={t("Continue exploring")}>
            <a href="#/experience/main"><span aria-hidden="true">{t("←")}</span>{t(" Back to Experience")}</a>
            <a className="about-connect" href="#/contact">{t("Let's Connect ")}<span aria-hidden="true">{t("↗")}</span></a>
          </nav>
        </div>
      </section>
    </div>
  );
}
