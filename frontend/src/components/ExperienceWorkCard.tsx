import type {CSSProperties} from 'react';
import {ArrowUpRight} from 'lucide-react';
import type {CaseStudyData} from '../types.ts';
import {NBD_TEAM_PHOTO} from '../data/nbd2026.ts';
import {chooPhoto} from '../data/choo2026.ts';
import {publishableSource} from './mediaPolicy.ts';
import {pageIdToHash} from '../router.ts';
import {translateText as t} from '../i18n/translate.ts';

const presentation = {
  uehg: {
    name: 'UEH Guitar Club',
    category: 'Live music & community',
    alt: 'UEH Guitar Club team at Nơi Bắt Đầu 2026.',
    role: 'Head of Event Department',
    highlight: 'Led a team of 26.',
  },
  choo: {
    name: 'CHOO × PEPSI',
    category: 'Brand activation',
    alt: 'Visitors at the PEPSI activation on Nguyen Hue Walking Street.',
    role: 'Event Coordinator',
    highlight: 'Coordinated the Gift Redemption Zone.',
  },
  tba: {
    name: 'TBA Communication',
    category: 'Corporate events',
    alt: 'The Legacy Central customer appreciation event stage under amber lights.',
    role: 'Freelance Project Admin',
    highlight: 'Coordinated documentation for 22 workstreams.',
  },
};

export function ExperienceWorkCard({study, index}: {study: CaseStudyData; index: number}) {
  const content = presentation[study.slug as keyof typeof presentation];
  const slot = study.slug === 'uehg' ? NBD_TEAM_PHOTO : study.heroSlot;
  const campaign = study.slug === 'choo' ? chooPhoto('hero') : undefined;
  const source = study.slug === 'tba'
    ? '/media/tba2026/kim-oanh/kim-oanh-01.webp'
    : campaign?.publicPath ?? publishableSource(slot);
  const focal = campaign?.focalPoint.desktop ?? slot.metadata?.focalPosition;
  const href = pageIdToHash(study.pageId);
  const titleId = `experience-title-${study.slug}`;

  return (
    <article
      id={`experience-work-${study.slug}`}
      tabIndex={-1}
      className="experience-work"
      data-work={study.slug}
      aria-labelledby={titleId}
      style={{'--work-order': index} as CSSProperties}
    >
      <div className="experience-work-copy">
        <p className="experience-work-category">{t(content.category)}</p>
        <h2 id={titleId}>{t(content.name)}</h2>
        <p className="experience-work-role">{t(content.role)}</p>
        <p className="experience-work-summary">{t(content.highlight)}</p>
        <a className="experience-work-cta" href={href} aria-label={`${t('View project')}: ${t(content.name)}`}>
          {t('View project')}<ArrowUpRight size={17} aria-hidden="true"/>
        </a>
        {study.slug === 'uehg' && (
          <nav className="experience-productions" aria-label={t('Selected productions')}>
            <a href="#/experience/uehg/nbd-2026">Nơi Bắt Đầu 2026 <ArrowUpRight size={13} aria-hidden="true"/></a>
            <a href="#/experience/uehg/httyt-2026">Hành Trình Trao Yêu Thương 2026 <ArrowUpRight size={13} aria-hidden="true"/></a>
          </nav>
        )}
      </div>
      <a className="experience-work-image" href={href} tabIndex={-1} aria-label={`${t('View project')}: ${t(content.name)}`}>
        <img src={source} alt={t(content.alt)} width={1600} height={1100} loading={index === 0 ? 'eager' : 'lazy'} fetchPriority={index === 0 ? 'high' : 'auto'} decoding="async" style={{objectPosition: focal}}/>
      </a>
    </article>
  );
}
