import { translateText as t } from "../i18n/translate.ts";
import {pageIdToHash} from '../router.ts';

export function ExperienceCollectionNav({current}: {current: 'main' | 'more'}) {
  return (
    <nav className="experience-collection-nav" aria-label={t("Experience collections")}>
      <a href={pageIdToHash('experience/main')} aria-current={current === 'main' ? 'page' : undefined}>{t("Main Experience")}<span>{t("03")}</span>
      </a>
      <a href={pageIdToHash('experience/more')} aria-current={current === 'more' ? 'page' : undefined}>{t("More Experiences")}<span>{t("03")}</span>
      </a>
    </nav>
  );
}
