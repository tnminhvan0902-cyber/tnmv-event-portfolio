import {useEffect, useRef, type CSSProperties} from 'react';
import {ArrowUpRight} from 'lucide-react';
import type {CaseStudyData} from '../types.ts';
import {NBD_TEAM_PHOTO} from '../data/nbd2026.ts';
import {chooPhoto} from '../data/choo2026.ts';
import {publishableSource} from './mediaPolicy.ts';
import {pageIdToHash} from '../router.ts';
import {translateText as t} from '../i18n/translate.ts';
import {RevealWords} from './RevealWords.tsx';

const presentation = {
  tba: {name: 'TBA Communication', category: 'Corporate events', alt: 'The Legacy Central customer appreciation event stage under amber lights.', summary: 'As a freelance Project Admin, I coordinated contracts, vendor communication and administrative follow-through across 22 service/vendor workstreams for two corporate events. My work included preparing records for review, following approval and signing processes, and tracking acceptance, invoices and payment-related documentation.'},
  uehg: {name: 'UEH Guitar Club', category: 'Live music & community', alt: 'UEH Guitar Club team at Nơi Bắt Đầu 2026.', summary: 'I progressed from Event Department Member to Head of Event Department, leading 26 members during my headship. My work across two featured productions in 2026 included planning, task allocation, staff coordination and collaboration with the Executive Board and other departments.'},
  choo: {name: 'CHOO Communications', category: 'Brand activation', alt: 'Visitors at the PEPSI activation on Nguyen Hue Walking Street.', summary: 'For PEPSI’s three-day activation, I supervised two PGs and two helpers at the Gift Redemption Zone under the overall activation lead. I coordinated giveaway inventory, guest support and operational updates, supporting the planned distribution of 2,800 gifts.'},
};

export function ExperienceWorkCard({study, index}: {study: CaseStudyData; index: number}) {
  const row = useRef<HTMLElement>(null);
  const content = presentation[study.slug as keyof typeof presentation];
  const slot = study.slug === 'uehg' ? NBD_TEAM_PHOTO : study.heroSlot;
  const campaign = study.slug === 'choo' ? chooPhoto('hero') : undefined;
  const source = campaign?.publicPath ?? publishableSource(slot);
  const focal = campaign?.focalPoint.desktop ?? slot.metadata?.focalPosition;
  const href = pageIdToHash(study.pageId);

  useEffect(() => {
    const element = row.current;
    if (!element) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    if (preference.matches || !('IntersectionObserver' in window) || element.getBoundingClientRect().top < innerHeight * .8) return;
    element.dataset.entry = 'armed';
    const reveal = () => { element.dataset.entry = 'shown'; observer.disconnect(); };
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) reveal();
    }, {threshold: .08, rootMargin: '0px 0px -6% 0px'});
    observer.observe(element);
    element.addEventListener('focusin', reveal);
    preference.addEventListener('change', reveal);
    return () => { observer.disconnect(); element.removeEventListener('focusin', reveal); preference.removeEventListener('change', reveal); };
  }, []);

  return <article ref={row} id={`experience-work-${study.slug}`} tabIndex={-1}
    className="experience-work" data-work={study.slug} aria-labelledby={`experience-title-${study.slug}`}
    style={{'--work-order': index} as CSSProperties}>
    <div className="experience-work-overline"><span>{String(index + 1).padStart(2, '0')} / 03</span><span>{t(content.category)}</span><span>{t(study.period)}</span></div>
    <a className="experience-work-image" href={href} aria-label={`${t('Explore Experience')}: ${t(content.name)}`}>
      <img src={source} alt={t(content.alt)} width={1600} height={1100} loading={index === 0 ? 'eager' : 'lazy'} fetchPriority={index === 0 ? 'high' : 'auto'} decoding="async" style={{objectPosition: focal}}/>
      <span className="experience-image-arrow" aria-hidden="true"><ArrowUpRight size={23}/></span>
    </a>
    <div className="experience-work-copy">
      <h2 id={`experience-title-${study.slug}`}><a href={href}><RevealWords text={t(content.name)}/></a></h2>
      <p className="experience-work-role">{t(study.role)}</p>
      <p className="experience-work-summary">{t(content.summary)}</p>
      <a className="experience-work-cta" href={href}>{t('Explore Experience')}<ArrowUpRight size={17} aria-hidden="true"/></a>
      {study.slug === 'uehg' && <nav className="experience-productions" aria-label={t('Selected productions')}>
        <span>{t('Selected productions')}</span>
        <a href="#/experience/uehg/nbd-2026"><span><strong>Nơi Bắt Đầu 2026</strong><small>Ngược Dòng</small></span><ArrowUpRight size={17} aria-hidden="true"/></a>
        <a href="#/experience/uehg/httyt-2026"><span><strong>Hành Trình Trao Yêu Thương 2026</strong><small>Mộng Rạp Ký</small></span><ArrowUpRight size={17} aria-hidden="true"/></a>
      </nav>}
    </div>
  </article>;
}
