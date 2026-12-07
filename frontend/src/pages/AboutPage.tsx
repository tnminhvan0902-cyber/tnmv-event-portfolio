import { translateText as t } from "../i18n/translate.ts";
import React from 'react';
import type { PageId } from '../types.ts';
import { AboutPortrait } from '../components/AboutPortrait.tsx';
import { AboutCvAccess } from '../components/AboutCvAccess.tsx';
import { useLanguage } from '../i18n/LanguageProvider.tsx';
import { ABOUT_CONTENT as copy } from '../data/aboutContent.ts';
import '../about.css';

const workExamples = [
  {title: 'Production planning', example: 'Nơi Bắt Đầu 2026 — Ngược Dòng', link: '#/experience/uehg/nbd-2026'},
  {title: 'Gift redemption operations', example: 'CHOO × PEPSI Tết 2026', link: '#/experience/choo'},
  {title: 'Document workflow', example: 'TBA Communication', link: '#/experience/tba'},
] as const;

export function AboutPage(_props: { onNavigate?: (page: PageId) => void }) {
  useLanguage();
  return (
    <div className="portfolio-editorial about-page">
      <section id="about-person" className="about-chapter about-person" aria-labelledby="about-title">
        <div className="about-chapter-inner about-person-layout">
          <header className="about-intro">
            <h1 id="about-title">{t("Trần Như ")}<em>{t("Minh Vân")}</em></h1>
            <p className="editorial-role">{t("Event Planning & Project Coordination")}</p>
            <p>{t('I study Event & Leisure Management at UEH. My experience includes planning live events, coordinating project paperwork and running operations on site.')}</p>
          </header>

          <div className="about-portrait-composition">
            <AboutPortrait />
            <ul className="about-portrait-traits" role="list">
              {['Aesthetic-minded', 'Collaborative', 'Attentive', 'Adaptable'].map(trait => <li key={trait} lang="en">{trait}</li>)}
            </ul>
          </div>
          <AboutCvAccess preview />
        </div>
      </section>

      <section id="about-capabilities" className="about-chapter" aria-labelledby="about-capabilities-title">
        <div className="about-chapter-inner">
          <h2 id="about-capabilities-title">{t('Skills & Responsibilities')}</h2>
          <div className="about-capability-groups">
            {copy.capabilities.map(group => (
              <div className="about-capability-group" key={group.title}>
                <h3>{t(group.title)}</h3>
                <ul>{group.items.map(item => <li key={item}>{t(item)}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="about-approach" className="about-chapter" aria-labelledby="about-project-examples">
        <div className="about-chapter-inner about-work-details">
            <div>
              <h2 id="about-project-examples">{t('Project examples')}</h2>
              <ul className="about-work-links" role="list">
                {workExamples.map(({title,example,link}) => (
                  <li key={link}><a href={link}><span>{t(title)}<small>{t(example)}</small></span><span aria-hidden="true">↗</span></a></li>
                ))}
              </ul>
            </div>
            <div className="about-hosting-photos">
              <figure>
                <img src="/media/about/mc_signal_seeker_host.webp" width={2048} height={1364} loading="lazy" decoding="async" alt={t('Minh Vân speaking into a microphone in front of the Signal Seeker talkshow screen.')} />
                <figcaption>{t('Signal Seeker · UEH Academic Talkshow')}</figcaption>
              </figure>
              <figure>
                <img src="/media/about/mc_uehg_band_stage.webp" width={2048} height={1365} loading="lazy" decoding="async" alt={t('Minh Vân and another host standing under the stage lights at UEHG Band 2025.')} />
                <figcaption>{t('UEHG Band 2025 · Event Hosting')}</figcaption>
              </figure>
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
                <div><dt>{t("GPA")}</dt><dd>{t(copy.education.gpa)}</dd></div>
                <div><dt>{t("Expected Graduation")}</dt><dd>{t(copy.education.graduation)}</dd></div>
              </dl>
            </div>
            <div className="about-foundation-skills">
              <div>
                <h3>{t("Tools & Productivity")}</h3>
                <p>{t(copy.tools.join(' · '))}</p>
              </div>
              <div>
                <h3>{t(copy.certificationTitle)}</h3>
                <p>{t(copy.certifications.join(' · '))}</p>
              </div>
              <div>
                <h3>{t("Languages")}</h3>
                <p>{t(copy.languages.map(language => `${language.name} — ${language.level}`).join(' · '))}</p>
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
          <div className="about-direction-reading">
            {copy.direction.map(text => <p key={text}>{t(text)}</p>)}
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
