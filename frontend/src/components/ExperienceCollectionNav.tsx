import {pageIdToHash} from '../router.ts';

export function ExperienceCollectionNav({current}: {current: 'main' | 'more'}) {
  return (
    <nav className="experience-collection-nav" aria-label="Experience collections">
      <a href={pageIdToHash('experience/main')} aria-current={current === 'main' ? 'page' : undefined}>
        Main Experience <span>03</span>
      </a>
      <a href={pageIdToHash('experience/more')} aria-current={current === 'more' ? 'page' : undefined}>
        More Experiences <span>03</span>
      </a>
    </nav>
  );
}
