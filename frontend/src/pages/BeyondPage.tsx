import {useEffect, useRef, useState} from 'react';
import {MoreMediaFrame, ProposalHighlights, useMoreGallery, type MoreImage} from '../components/MoreExperienceMedia.tsx';
import '../moreExperiences.css';
import {ExperienceCollectionNav} from '../components/ExperienceCollectionNav.tsx';

const chapters = [
  {id: 'beyond-boats', title: 'BOATS'},
  {id: 'beyond-tsmt', title: 'Tiếp Sức'},
  {id: 'beyond-xdv', title: 'Pathfinder'},
];

const cover: MoreImage = {id: 'BOATS-01', caption: 'Original BOATS The Musical proposal cover'};
const volunteerGallery = {
  label: 'Tiếp Sức Mùa Thi 2025 photographs',
  images: [
    {id: 'TSMT-02', caption: 'The volunteer team cheers to encourage candidates.'},
    {id: 'TSMT-03', caption: 'Volunteers assist candidates in heavy rain.'},
    {id: 'TSMT-01', caption: 'Volunteers support candidates outside the examination venue.'},
  ] satisfies MoreImage[],
};
const pathfinderGallery = {
  label: 'The Pathfinder photographs',
  images: [
    {id: 'XDV-02', caption: 'Front view of The Pathfinder stage and presentation.'},
    {id: 'XDV-01', caption: 'Wide group photograph at The Pathfinder.'},
    {id: 'XDV-03', caption: 'Angled stage view with presenters and participants.'},
  ] satisfies MoreImage[],
};

const leadership = [
  ['Project Leadership', 'Allocated tasks, organized meetings, monitored deadlines, coordinated team progress and consolidated the final proposal.'],
  ['Research & Financial Planning', 'Researched venues and suppliers, estimated staffing, rental and production costs, and developed budgets, proposed pricing and break-even considerations.'],
  ['Production Planning & Coordination', 'Personally developed the WBS, defined the website structure and briefed the assigned team member, and helped the team finalize the proposed stage concept.'],
];
function Capabilities({items}: {items: string[]}) {
  return <ul className="more-capabilities" role="list" aria-label="Key capabilities">{items.map(item => <li key={item}>{item}</li>)}</ul>;
}

function MoreChapterNavigation() {
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const sections = chapters.map(({id}) => document.getElementById(id));
    let frame = 0;
    const read = () => {
      frame = 0;
      const marker = window.innerHeight * .37;
      setActive(sections.reduce((current, section, index) =>
        section && section.getBoundingClientRect().top <= marker ? index : current, 0));
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', queue, {passive: true});
    window.addEventListener('resize', queue);
    return () => {
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      cancelAnimationFrame(frame);
    };
  }, []);

  function go(index: number) {
    const section = document.getElementById(chapters[index].id);
    setExpanded(false);
    section?.focus({preventScroll: true});
    section?.scrollIntoView({block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }

  return (
    <>
      <div className="more-atmosphere" aria-hidden="true" data-chapter={active}>
        <div /><div /><div />
      </div>
      <nav className="more-chapters" aria-label="Experience chapters" data-expanded={expanded}
        onKeyDown={event => {
          if (event.key === 'Escape' && expanded) {
            setExpanded(false);
            toggle.current?.focus();
          }
        }}>
        <button ref={toggle} type="button" className="more-chapter-toggle" aria-expanded={expanded}
          aria-controls="more-chapter-list" onClick={() => setExpanded(value => !value)}>
          Chapters · {chapters[active].title} <span aria-hidden="true">⌄</span>
        </button>
        <ol id="more-chapter-list">
          {chapters.map(({id, title}, index) => (
            <li key={id}><button type="button" aria-current={active === index ? 'location' : undefined}
              onClick={() => go(index)}>{String(index + 1).padStart(2, '0')} / {title}</button></li>
          ))}
        </ol>
      </nav>
    </>
  );
}


export function MoreExperiences() {
  const {open, dialog} = useMoreGallery();
  const [cheering, rain] = volunteerGallery.images;
  const [stage, group] = pathfinderGallery.images;

  return (
    <article className="portfolio-editorial more-journal">
      <div className="more-opening">
        <ExperienceCollectionNav current="more" />
        <div className="more-intro">
          <header>
            <p className="more-kicker">More Experiences / 2024–2026</p>
            <h1>Beyond the <em>Main Stage.</em></h1>
            <p className="more-deck">The experiences that shaped how I plan, coordinate, and work with people.</p>
            <p>Beyond my main professional experiences, these projects helped me develop practical skills in team leadership, event planning, guest reception, and on-site coordination.</p>
          </header>
        </div>
      </div>

      <MoreChapterNavigation />
      <section className="more-story more-boats" id="beyond-boats" tabIndex={-1} aria-labelledby="boats-title">
        <div className="more-feature">
          <header>
            <p className="more-kicker">01 / Featured Academic Project</p>
            <h2 id="boats-title">BOATS The Musical</h2>
            <p className="more-deck">From Research to Proposal.</p>
            <p className="more-meta"><strong>Academic Event Project · Team Leader</strong> · 2026<br />
              Introduction to Events &amp; Entertainment<br />University of Economics Ho Chi Minh City</p>
            <p>BOATS The Musical was an academic event-planning project proposing a contemporary musical inspired by Vietnamese coastal culture.</p>
            <p>Working with an eight-member team, we developed an integrated proposal integrating creative direction, audience experience, operations, market research, and financial feasibility.</p>
            <p className="more-scope">Academic proposal · Not a live production</p>
          </header>
          <MoreMediaFrame image={cover} priority className="more-document more-cover"
            caption="BOATS The Musical · Proposal cover · Page 1"
            onOpen={opener => open({label: 'BOATS proposal cover', images: [cover]}, cover, opener)} />
        </div>

        <section className="more-leadership" aria-labelledby="boats-role">
          <h3 id="boats-role">My Role — Leading the Work Behind the Proposal</h3>
          <p>As Team Leader, I coordinated the proposal development process while taking direct responsibility for several core planning deliverables.</p>
          <dl className="more-leadership-list">
            {leadership.map(([title, description]) => <div key={title}><dt>{title}</dt><dd>{description}</dd></div>)}
          </dl>
        </section>

        <ProposalHighlights open={open} />

        <div className="more-deliverable">
          <h3>A 66-page Academic Event Proposal</h3>
          <div>
            <p>Developed collaboratively by the team.</p>
            <Capabilities items={['Project Leadership', 'WBS', 'Financial Planning', 'Market Research', 'Team Coordination']} />
          </div>
        </div>
      </section>

      <section className="more-story more-volunteer" id="beyond-tsmt" tabIndex={-1} aria-labelledby="tsmt-title">
        <header className="more-story-heading">
          <p className="more-kicker">02 / Volunteer Experience</p>
          <h2 lang="vi" id="tsmt-title">Tiếp Sức Mùa Thi 2025</h2>
          <p className="more-deck">Supporting People. Coordinating Teams.</p>
          <p className="more-meta"><strong>Volunteer Deputy Site Leader</strong> · June 2025 · Examination support campaign</p>
        </header>
        <div className="more-feature more-field-feature">
          <MoreMediaFrame image={cheering} caption={cheering.caption} onOpen={opener => open(volunteerGallery, cheering, opener)} />
          <div className="more-field-copy">
            <p>Participated in Tiếp Sức Mùa Thi 2025, supporting students during the examination period through volunteer coordination and on-site assistance.</p>
            <h3>My Contributions</h3>
            <ul className="more-contributions">
              <li>Coordinated communication between organizing units and the on-site volunteer team.</li>
              <li>Assigned volunteer tasks, monitored progress, and supported preparation and logistics.</li>
              <li>Assisted candidates through guidance, encouragement and gift distribution.</li>
            </ul>
            <MoreMediaFrame className="more-rain-photo" image={rain} caption={rain.caption} onOpen={opener => open(volunteerGallery, rain, opener)} />
          </div>
        </div>
        <Capabilities items={['Volunteer Coordination', 'Task Allocation', 'Communication', 'On-site Support']} />
      </section>

      <section className="more-story more-pathfinder" id="beyond-xdv" tabIndex={-1} aria-labelledby="xdv-title">
        <div className="more-feature more-field-feature">
          <div className="more-field-copy">
            <header className="more-story-heading">
              <p className="more-kicker">03 / Front-of-House Experience</p>
              <h2 id="xdv-title"><span lang="vi">Xích Đạo Vuông</span> — The Pathfinder</h2>
              <p className="more-deck">Creating a Welcoming Experience.</p>
              <p className="more-meta"><strong>Event Receptionist</strong> · Travel Group UEH<br />23 December 2024 · Academic Competition</p>
            </header>
            <p>Supported guest reception and front-of-house activities for The Pathfinder, an academic competition related to hospitality, tourism and travel.</p>
            <h3>My Contributions</h3>
            <ul className="more-contributions">
              <li>Managed guest check-in and registration.</li>
              <li>Guided guests to their designated seating areas.</li>
              <li>Coordinated audience seating and supported reception activities throughout the event.</li>
            </ul>
          </div>
          <div>
            <MoreMediaFrame image={stage} caption={stage.caption} onOpen={opener => open(pathfinderGallery, stage, opener)} />
            <MoreMediaFrame className="more-group-photo" image={group} caption={group.caption} onOpen={opener => open(pathfinderGallery, group, opener)} />
          </div>
        </div>
        <Capabilities items={['Guest Reception', 'Registration', 'Front-of-House Operations', 'Audience Coordination']} />
      </section>

      <section className="more-closing" aria-labelledby="more-closing-title">
        <h2 id="more-closing-title">Every Experience Adds to the Way I Work.</h2>
        <p>From developing an event proposal to coordinating volunteers and welcoming guests, these experiences strengthened my approach to planning, collaboration, and people-centered event delivery.</p>
        <a className="more-pill" href="#/experience/main">← Back to Main Experience</a>
      </section>
      {dialog}
    </article>
  );
}

