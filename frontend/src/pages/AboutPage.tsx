import React from 'react';
import type { PageId } from '../types.ts';
import { AboutPortrait } from '../components/AboutPortrait.tsx';
import { AboutCvAccess } from '../components/AboutCvAccess.tsx';
import { ABOUT_CONTENT as copy } from '../data/aboutContent.ts';
import '../about.css';

const approachLabels = ['Prepare', 'Coordinate', 'Care'];

export function AboutPage(_props: { onNavigate?: (page: PageId) => void }) {
  return (
    <div className="portfolio-editorial about-page">
      <section id="about-person" className="about-chapter about-person" aria-labelledby="about-title">
        <div className="about-chapter-inner about-person-layout">
          <header className="about-intro">
            <p className="editorial-kicker">{copy.eyebrow}</p>
            <h1 id="about-title">Trần Như <em>Minh Vân</em></h1>
            <p className="editorial-role">Event Planning &amp; Project Coordination</p>
            <h2>{copy.heading}</h2>
            <p>{copy.introduction[0]}</p>
            <AboutCvAccess />
          </header>

          <AboutPortrait />

          <div className="about-why-plan">
            <h3>Why I Plan</h3>
            {copy.introduction.slice(1).map(text => <p key={text}>{text}</p>)}
            <blockquote><p>{copy.statement}</p></blockquote>
          </div>
        </div>
      </section>

      <section id="about-approach" className="about-chapter about-approach" aria-labelledby="about-approach-title">
        <div className="about-chapter-inner">
          <p className="editorial-kicker">My Approach</p>
          <h2 id="about-approach-title">{copy.approachHeading}</h2>
          <ol className="about-approach-steps" role="list">
            {copy.approach.map((item, index) => (
              <li key={item.title}>
                <div className="about-step-label">
                  <span className="about-step-number" aria-hidden="true">0{index + 1}</span>
                  <span>{approachLabels[index]}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="about-capabilities" className="about-chapter about-capabilities" aria-labelledby="about-capabilities-title">
        <div className="about-chapter-inner">
          <h2 id="about-capabilities-title">Professional Capabilities</h2>
          <div className="about-capabilities-layout">
            <div className="about-capability-groups">
              {copy.capabilities.map(group => (
                <div className="about-capability-group" key={group.title}>
                  <h3>{group.title}</h3>
                  <ul>
                    {group.items.map(item => <li key={item}>{item}</li>)}
                  </ul>
                </div>
              ))}
            </div>

            <div className="about-hosting-photos">
              <figure>
                <img
                  src="./media/about/mc_signal_seeker_host.webp"
                  width={2048}
                  height={1364}
                  loading="lazy"
                  decoding="async"
                  alt="Minh Vân speaking into a microphone in front of the Signal Seeker talkshow screen."
                />
                <figcaption>Signal Seeker · UEH Academic Talkshow</figcaption>
              </figure>
              <figure>
                <img
                  src="./media/about/mc_uehg_band_stage.webp"
                  width={2048}
                  height={1365}
                  loading="lazy"
                  decoding="async"
                  alt="Minh Vân and another host standing under the stage lights at UEHG Band 2025."
                />
                <figcaption>UEHG Band 2025 · Event Hosting</figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      <section id="about-foundation" className="about-chapter about-foundation" aria-labelledby="about-foundation-title">
        <div className="about-chapter-inner">
          <h2 id="about-foundation-title">{copy.foundationHeading}</h2>
          <div className="about-foundation-layout">
            <div className="about-education">
              <h3>Education</h3>
              <p className="about-university">{copy.education.university}</p>
              <p>{copy.education.major}</p>
              <dl>
                <div><dt>GPA</dt><dd>{copy.education.gpa}</dd></div>
                <div><dt>Expected Graduation</dt><dd>{copy.education.graduation}</dd></div>
              </dl>
            </div>
            <div className="about-foundation-skills">
              <div>
                <h3>Tools &amp; Productivity</h3>
                <p>{copy.tools.join(' · ')}</p>
              </div>
              <div>
                <h3>{copy.certificationTitle}</h3>
                <p>{copy.certifications.join(' · ')}</p>
              </div>
              <div>
                <h3>Languages</h3>
                <p>{copy.languages.map(language => `${language.name} — ${language.level}`).join(' · ')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="about-direction" className="about-chapter about-direction" aria-labelledby="about-direction-title">
        <div className="about-chapter-inner about-direction-layout">
          <header>
            <p className="editorial-kicker">My Direction</p>
            <h2 id="about-direction-title">{copy.directionHeading}</h2>
            <p className="about-direction-focus">Event &amp; Wedding Planning<br />Project Coordination · Client-facing roles</p>
          </header>
          <div className="about-direction-reading">
            {copy.direction.map(text => <p key={text}>{text}</p>)}
            <p className="about-closing">{copy.closing}</p>
          </div>
          <nav className="about-ending" aria-label="Continue exploring">
            <a href="#/experience/main"><span aria-hidden="true">←</span> Back to Experience</a>
            <a className="about-connect" href="#/contact">Let's Connect <span aria-hidden="true">↗</span></a>
          </nav>
        </div>
      </section>
    </div>
  );
}
