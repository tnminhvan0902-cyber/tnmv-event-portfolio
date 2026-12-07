import { translateText as t } from '../i18n/translate.ts';
import '../caseSnapshot.css';

export function CaseQuickLinks({items}: {items: readonly (readonly [string, string])[]}) {
  return (
    <nav className="case-quick-links" aria-label={t('On this page')}>
      {items.map(([id, label]) => (
        <button key={id} type="button" onClick={() => {
          const section = document.getElementById(id);
          section?.focus({preventScroll:true});
          section?.scrollIntoView({block:'start', behavior:'instant'});
        }}>
          {t(label)} <span aria-hidden="true">↓</span>
        </button>
      ))}
    </nav>
  );
}
