import React, {useEffect, useRef, useState} from 'react';
import {pageIdToHash} from '../router.ts';
import {ChooCustomerJourney} from '../components/ChooCustomerJourney.tsx';
import {ChooMediaProvider, ChooPhoto} from '../components/ChooMedia.tsx';
import {NbdAtmosphere} from '../components/NbdAtmosphere.tsx';
import {CHOO_AFTERMOVIE, CHOO_CHAPTERS, CHOO_FACTS, CHOO_GIFTS, CHOO_MEDIA, CHOO_OPERATIONS, CHOO_PRESSURE_ACTIONS, CHOO_ESCALATION, CHOO_REFLECTION, CHOO_ROLE, CHOO_STAFF, chooPhoto} from '../data/choo2026.ts';
import '../choo2026.css';
import {ChooBrand} from '../components/ChooBrand.tsx';
import {ChooPhotoArchive} from '../components/ChooPhotoArchive.tsx';
import {ChooCreditRecognition} from '../components/ChooCreditRecognition.tsx';

function goToChapter(id: string) {
  const target = document.getElementById(id);
  target?.focus({preventScroll: true});
  target?.scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start'});
}

function ChapterNavigation({active}: {active: number}) {
  const [open, setOpen] = useState(false);
  const nav = useRef<HTMLElement>(null); const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {if (!nav.current?.contains(event.target as Node)) setOpen(false);};
    document.addEventListener('pointerdown', outside); return () => document.removeEventListener('pointerdown', outside);
  }, [open]);
  return <nav ref={nav} className="choo-chapter-nav" aria-label="CHOO experience chapters" data-open={open} onKeyDown={event => {if (event.key === 'Escape' && open) {setOpen(false); toggle.current?.focus({preventScroll: true});}}}>
    <button ref={toggle} className="choo-chapter-toggle" type="button" aria-expanded={open} aria-controls="choo-chapter-list" onClick={() => setOpen(value => !value)}>CHOO · {CHOO_CHAPTERS[active].label}<span aria-hidden="true">{open ? '−' : '+'}</span></button>
    <ol id="choo-chapter-list">{CHOO_CHAPTERS.map((chapter, index) => <li key={chapter.id}><button type="button" aria-current={active === index ? 'location' : undefined} aria-controls={chapter.id} onClick={() => {setOpen(false); goToChapter(chapter.id);}}>{chapter.label}<i aria-hidden="true"/></button></li>)}</ol>
  </nav>;
}

export function ChooExperiencePreview() {
  const photo = chooPhoto('hero');
  return <a className="gallery-preview-content experience-uehg-preview choo-selection-preview" href={pageIdToHash('experience/choo')}>
    {photo && <img src={photo.publicPath} alt={photo.caption} width={photo.resolution.width} height={photo.resolution.height} decoding="async"/>}
    <div className="choo-selection-copy"><ChooBrand/><p className="choo-kicker">CHOO Communications · 16–18 January 2026</p><h2>Behind the Experience.</h2><p className="choo-selection-role">Event Coordinator · Gift Redemption Zone</p><p>PEPSI — Ngàn Khoảnh Khắc Vàng, Mang Tết Về Nhà</p><p>Supervised 2 PGs + 2 helpers across a three-day activation.</p><span className="editorial-link">Explore CHOO Communications</span></div>
  </a>;
}

export function ChooAftermovie() {
  const cover = chooPhoto('activation-audience-wide');
  return <section className="choo-aftermovie" aria-labelledby="choo-aftermovie-title">
    <header><p className="choo-kicker">Campaign Film · CHOO Communications</p><h3 id="choo-aftermovie-title">The Official Aftermovie.</h3><p>PEPSI — Ngàn Khoảnh Khắc Vàng, Mang Tết Về Nhà</p></header>
    <a className="choo-film-preview" href={CHOO_AFTERMOVIE.watch} target="_blank" rel="noopener noreferrer" aria-label="Watch the Official Aftermovie on YouTube (opens in a new tab)">
      {cover && <img src={cover.publicPath} alt={cover.caption} width={cover.resolution.width} height={cover.resolution.height} loading="lazy" decoding="async"/>}
      <div className="choo-film-controls" aria-hidden="true"><span className="choo-film-play"><svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span><strong>Official Aftermovie</strong><span className="choo-film-action">Watch the Official Aftermovie ↗</span></div>
    </a>
    <div className="choo-film-description"><p className="choo-caption">The film documents the overall campaign. My assigned role focused on Gift Redemption Zone operations.</p></div>
  </section>;
}

export function Choo2026Page() {
  const [active, setActive] = useState(0);
  const hero = chooPhoto('hero');
  const atmosphere = chooPhoto(['hero', 'activation-avenue-wide', 'personal-contribution', 'peak-redemption-night-secondary', 'peak-redemption', 'operations-team'][active]);
  useEffect(() => {
    const sections = CHOO_CHAPTERS.map(chapter => document.getElementById(chapter.id));
    let frame = 0, previous = -1;
    const read = () => {frame = 0; let current = 0; const offset = window.innerWidth <= 1200 ? 150 : 120; sections.forEach((section, index) => {if (section && section.getBoundingClientRect().top <= offset) current = index;}); if (current !== previous) {previous = current; setActive(current);}};
    const schedule = () => {if (!frame) frame = requestAnimationFrame(read);};
    read(); window.addEventListener('scroll', schedule, {passive: true}); window.addEventListener('resize', schedule);
    return () => {cancelAnimationFrame(frame); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule);};
  }, []);
  return <article className="choo-page" aria-labelledby="choo-title" data-chapter={active}><ChooMediaProvider>
    {atmosphere && <NbdAtmosphere fixed src={atmosphere.publicPath}/>}
    <ChapterNavigation active={active}/>
    <section id="choo-opening" tabIndex={-1} className="choo-opening" data-has-photo={!!hero} aria-labelledby="choo-title">
      {hero && <img className="choo-hero-image" src={hero.publicPath} alt="" width={hero.resolution.width} height={hero.resolution.height} fetchPriority="high" loading="eager" decoding="async" style={{'--choo-focal': hero.focalPoint.desktop, '--choo-focal-mobile': hero.focalPoint.mobile} as React.CSSProperties}/>}
      <div className="choo-shell"><a className="choo-link" href={pageIdToHash('experience/main')}>Back to Experience</a>
        <div className="choo-hero-grid"><header className="choo-hero-copy"><p className="choo-kicker choo-selected-label">Selected Experience / Brand Activation / 2026</p><ChooBrand variant="hero"/>
          <h1 id="choo-title">Behind the<br/><em>Experience.</em></h1><p className="choo-hero-line">Making every interaction count.</p><p className="choo-hero-role">Event Coordinator · Gift Redemption Zone</p>
          <button type="button" className="choo-pill" onClick={() => goToChapter('choo-campaign')}>Explore the Experience</button>
        </header><div className="choo-hero-context"><p className="choo-campaign-name">PEPSI — Ngàn Khoảnh Khắc Vàng, Mang Tết Về Nhà</p>
          <p className="choo-hero-date">16–18 January 2026 · Ho Chi Minh City</p><p className="choo-hero-categories">Brand Activation / Customer Experience / On-site Operations</p>
        </div></div>
        <dl className="choo-hero-facts"><div><dt>3 days</dt><dd>On-site activation operations</dd></div><div><dt>4 staff</dt><dd>2 PGs + 2 helpers under my supervision</dd></div><div><dt>2,800</dt><dd>Originally planned giveaway items distributed<span>Collective outcome</span></dd></div></dl>
      </div>
    </section>

    <section id="choo-campaign" tabIndex={-1} className="choo-section choo-campaign" aria-labelledby="choo-campaign-title"><div className="choo-shell">
      <div className="choo-campaign-layout"><div className="choo-copy"><p className="choo-kicker">The Campaign</p><h2 id="choo-campaign-title">A Celebration<br/>of <em>Golden Moments.</em></h2>
        <p>PEPSI’s Tết brand activation took place at Nguyễn Huệ Walking Street from 16–18 January 2026.</p><p>The campaign brought together interactive experiences, branded installations, promotional activities and a live music event.</p><p>Visitors could engage with the campaign’s experience journey and take part in reward redemption after meeting the applicable conditions.</p>
        <div className="choo-program"><p className="choo-kicker">3 days · Nguyễn Huệ Walking Street</p><ol className="choo-event-days"><li><time dateTime="2026-01-16">16–17 January</time><span>Brand Activation</span></li><li><time dateTime="2026-01-18">18 January</time><span>Brand Activation<br/>Evening Music Event</span></li></ol><p className="choo-caption">The evening concert belongs to the overall event context.</p></div>
      </div><div className="choo-campaign-feature"><ChooPhoto id="campaign-identity"/><div className="choo-campaign-assignment"><p className="choo-scope-note">My work was specifically assigned to <strong>Gift Redemption Zone operations.</strong></p><ul className="choo-campaign-scope"><li>Gift Redemption Zone</li><li>2 PGs + 2 helpers</li><li>Reporting to the activation lead</li></ul></div></div></div>
    </div></section>

    <section id="choo-experience" tabIndex={-1} className="choo-section choo-experience" aria-labelledby="choo-role-title"><div className="choo-shell">
      <header className="choo-section-heading"><p className="choo-kicker">Managing the Experience</p><h2 id="choo-role-title">One Zone.<br/><em>Four Staff.</em></h2></header>
      <div className="choo-role-layout">
        <div className="choo-role-copy"><div className="choo-role-intro">{CHOO_ROLE.map(text => <p key={text}>{text}</p>)}</div><dl className="choo-staff">{CHOO_STAFF.map(group => <div key={group.title}><dt>{group.title}</dt><dd>{group.text}</dd></div>)}</dl></div>
        <div className="choo-role-photography"><ChooPhoto id="personal-contribution"/><div className="choo-role-supporting"><ChooPhoto id="redemption-zone"/><ChooPhoto id="guest-experience"/></div><p className="choo-caption">Supporting campaign and redemption context.</p></div>
      </div><ChooCustomerJourney/>
    </div></section>

    <section id="choo-booth" tabIndex={-1} className="choo-section choo-booth" aria-labelledby="choo-booth-title"><div className="choo-shell">
      <header className="choo-section-heading"><p className="choo-kicker">Behind the Booth</p><h2 id="choo-booth-title">Keeping Every Detail<br/><em>Accounted For.</em></h2></header>
      <ol className="choo-process-strip" aria-label="Operational process">{CHOO_OPERATIONS.map((step,index)=><li key={step.title}><span className="choo-process-marker" aria-hidden="true">{String(index+1).padStart(2,'0')}</span><span>{step.title}</span></li>)}</ol>
      <div className="choo-operational-editorial"><ChooPhoto id="peak-redemption-night-secondary"/><div className="choo-operational-copy"><section><h3>Inventory receiving &amp; quantity checks</h3><p>{CHOO_OPERATIONS[0].text} {CHOO_OPERATIONS[1].text}</p></section><section><h3>Stock-custodian reconciliation</h3><p>{CHOO_OPERATIONS[2].text}</p></section><section><h3>Redemption operations &amp; issue reporting</h3><p>{CHOO_OPERATIONS[3].text}</p><p>{CHOO_OPERATIONS[4].text}</p></section></div></div>
      <div className="choo-allocation"><header><p className="choo-kicker">Originally planned gift allocation</p><p><strong>{CHOO_FACTS.plannedGifts.toLocaleString('en-US')}</strong> giveaway items</p></header><div className="choo-allocation-detail"><div className="choo-allocation-bar" aria-hidden="true">{CHOO_GIFTS.map(gift => <span key={gift.label} style={{width: `${gift.quantity / CHOO_FACTS.plannedGifts * 100}%`}}/>)}</div><dl>{CHOO_GIFTS.map(gift => <div key={gift.label}><dt>{gift.quantity.toLocaleString('en-US')}</dt><dd>{gift.label}</dd></div>)}</dl></div></div>
    </div></section>

    <section id="choo-pressure" tabIndex={-1} className="choo-section choo-pressure" aria-labelledby="choo-pressure-title"><div className="choo-shell">
      <header className="choo-section-heading"><p className="choo-kicker">Under Pressure</p><h2 id="choo-pressure-title">When the<br/><em>Crowd Arrived.</em></h2></header>
      <div className="choo-pressure-layout"><ChooPhoto id="peak-redemption"/><div className="choo-pressure-situation"><p>As the evening concert approached, significantly more visitors gathered around the Gift Redemption Zone.</p><p>Concert-related tickets were among the available promotional rewards, increasing demand at the counter.</p><p>The growing crowd created operational pressure on the existing staff and redemption process.</p></div></div>
      <dl className="choo-pressure-actions">{CHOO_PRESSURE_ACTIONS.map(action => <div key={action.title}><dt>{action.title}</dt><dd>{action.text}</dd></div>)}</dl><p className="choo-escalation"><strong>Escalation.</strong> {CHOO_ESCALATION}</p>
      <aside className="choo-debrief" aria-labelledby="choo-debrief-title"><h3 id="choo-debrief-title">The daily debrief.</h3><div><p>After each activation day, the team gathered to discuss issues experienced during operation, feedback from team members, and practical adjustments for subsequent sessions.</p></div></aside>
    </div></section>

    <section id="choo-reflection" tabIndex={-1} className="choo-section choo-reflection" aria-labelledby="choo-reflection-title"><div className="choo-shell">
      <header className="choo-section-heading"><p className="choo-kicker">Outcomes &amp; Reflection</p><h2 id="choo-reflection-title">The People<br/><em>Behind the Experience.</em></h2></header>
      <div className="choo-closing-layout"><div><dl className="choo-outcomes"><div><dt>2,800</dt><dd>Originally planned giveaway items distributed<span>Collective outcome</span></dd></div><div><dt>4</dt><dd>Assigned activation staff supervised</dd></div><div><dt>3 days</dt><dd>On-site activation operations</dd></div></dl><p className="choo-caption">Additional giveaway stock was needed to respond to demand.</p></div>
        <div className="choo-reflection-copy">{CHOO_REFLECTION.map(text => <p key={text}>{text}</p>)}<p className="choo-takeaway">Preparation · Adaptability · Communication · Continuous Improvement</p></div>
      </div><div className="choo-team-resolution"><ChooPhoto id="operations-team"/><div><p className="choo-kicker">Team &amp; Closing</p><p className="choo-team-line">Every detail matters.</p><p className="choo-caption">The campaign team gathered at the stage.</p></div></div>
      <ChooCreditRecognition/>
      <ChooPhotoArchive/>
      <ChooAftermovie/>
      <nav className="choo-closing-links" aria-label="Continue exploring"><a className="choo-pill" href={pageIdToHash('experience/main')}>Back to Experience</a><a className="choo-link" href={pageIdToHash('experience/uehg/nbd-2026')}>Explore Nơi Bắt Đầu 2026</a><a className="choo-link" href={pageIdToHash('contact')}>Get in touch</a></nav>
    </div></section>
  </ChooMediaProvider></article>;
}
