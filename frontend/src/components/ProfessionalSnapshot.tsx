import { translateText as t } from "../i18n/translate.ts";
import React, {useId} from 'react';

export interface SnapshotContent {
  project: string;
  role: string;
  focus: string;
  outcomeLabel: string;
  outcomes: readonly string[];
}
export function ProfessionalSnapshot({content}: {content: SnapshotContent}) {
  const title = useId();
  return <section className="case-snapshot" id="case-overview" tabIndex={-1} aria-labelledby={title}>
    <h2 id={title}>{t("Professional Snapshot")}</h2>
    <dl><div><dt>{t("Project")}</dt><dd>{t(content.project)}</dd></div><div><dt>{t("Role")}</dt><dd>{t(content.role)}</dd></div>
      <div><dt>{t("Coordination Focus")}</dt><dd>{t(content.focus)}</dd></div>
      <div><dt>{t(content.outcomeLabel)}</dt><dd><ul>{content.outcomes.map(outcome => <li key={outcome}>{t(outcome)}</li>)}</ul></dd></div></dl>
  </section>;
}
