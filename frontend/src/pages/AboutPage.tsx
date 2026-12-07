import { translateText as t } from "../i18n/translate.ts";
import React from 'react';
import type { PageId } from '../types.ts';
import { AboutPortrait } from '../components/AboutPortrait.tsx';
import { AboutCvAccess } from '../components/AboutCvAccess.tsx';
import { AboutType } from '../components/AboutType.tsx';
import { useLanguage } from '../i18n/LanguageProvider.tsx';
import { ABOUT_CONTENT as copy } from '../data/aboutContent.ts';
import '../about.css';

const approachLabels = ['Prepare', 'Coordinate', 'Support'];

function typeText(source: string) {
  const text = t(source);
  return <AboutType key={text} text={text} />;
}

export function AboutPage(_props: { onNavigate?: (page: PageId) => void }) {
  useLanguage();
  return (
    <div className="portfolio-editorial about-page">
      <section id="about-person" className="about-chapter about-person" aria-labelledby="about-title">
        <div className="about-chapter-inner about-person-layout">
          <header className="about-intro">
            <p className="editorial-kicker">{typeText(copy.eyebrow)}</p>
            <h1 id="about-title">{typeText("Trần Như ")}<em>{typeText("Minh Vân")}</em></h1>
            <p className="editorial-role">{typeText("Event Planning & Project Coordination")}</p>
            <h2>{typeText(copy.heading)}</h2>
            <p>{typeText(copy.introduction[0])}</p>
            <AboutCvAccess preview />
          </header>

          <AboutPortrait />

        </div>
      </section>

      <section id="about-approach" className="about-chapter about-approach" aria-labelledby="about-approach-title">
        <div className="about-chapter-inner about-approach-layout">
          <header className="about-approach-intro">
            <p className="editorial-kicker">{typeText("Why I Plan")}</p>
            <h2 id="about-approach-title">{typeText(copy.approachHeading)}</h2>
            <p>{typeText(copy.statement)}</p>
          </header>
          <ol className="about-approach-steps" role="list">
            {copy.approach.map((item, index) => (
              <li key={item.title}>
                <h3>{typeText(approachLabels[index])}</h3>
                <p>{typeText(item.body)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="about-capabilities" className="about-chapter about-capabilities" aria-labelledby="about-capabilities-title">
        <div className="about-chapter-inner">
          <h2 id="about-capabilities-title">{typeText("Professional Capabilities")}</h2>
          <div className="about-capabilities-layout">
            <div className="about-capability-groups">
              {copy.capabilities.map(group => (
                <div className="about-capability-group" key={group.title}>
                  <h3>{typeText(group.title)}</h3>
                  <ul>
                    {group.items.map(item => <li key={item}>{typeText(item)}</li>)}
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
                <figcaption>{typeText("Signal Seeker · UEH Academic Talkshow")}</figcaption>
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
                <figcaption>{typeText("UEHG Band 2025 · Event Hosting")}</figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      <section id="about-foundation" className="about-chapter about-foundation" aria-labelledby="about-foundation-title">
        <div className="about-chapter-inner">
          <h2 id="about-foundation-title">{typeText(copy.foundationHeading)}</h2>
          <div className="about-foundation-layout">
            <div className="about-education">
              <h3>{typeText("Education")}</h3>
              <p className="about-university">{typeText(copy.education.university)}</p>
              <p>{typeText(copy.education.major)}</p>
              <dl>
                <div><dt>{typeText("GPA")}</dt><dd>{typeText(copy.education.gpa)}</dd></div>
                <div><dt>{typeText("Expected Graduation")}</dt><dd>{typeText(copy.education.graduation)}</dd></div>
              </dl>
            </div>
            <div className="about-foundation-skills">
              <div>
                <h3>{typeText("Tools & Productivity")}</h3>
                <p>{typeText(copy.tools.join(' · '))}</p>
              </div>
              <div>
                <h3>{typeText(copy.certificationTitle)}</h3>
                <p>{typeText(copy.certifications.join(' · '))}</p>
              </div>
              <div>
                <h3>{typeText("Languages")}</h3>
                <p>{typeText(copy.languages.map(language => `${language.name} — ${language.level}`).join(' · '))}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="about-direction" className="about-chapter about-direction" aria-labelledby="about-direction-title">
        <div className="about-chapter-inner about-direction-layout">
          <header>
            <p className="editorial-kicker">{typeText("My Direction")}</p>
            <h2 id="about-direction-title">{typeText(copy.directionHeading)}</h2>
            <p className="about-direction-focus">{typeText("Event & Wedding Planning")}<br />{typeText("Project Coordination · Client-facing roles")}</p>
          </header>
          <div className="about-direction-reading">
            {copy.direction.map(text => <p key={text}>{typeText(text)}</p>)}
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
