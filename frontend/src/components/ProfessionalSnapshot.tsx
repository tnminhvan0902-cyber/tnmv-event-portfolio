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
  return <section className="case-snapshot" aria-labelledby={title}>
    <h2 id={title}>Professional Snapshot</h2>
    <dl><div><dt>Project</dt><dd>{content.project}</dd></div><div><dt>Role</dt><dd>{content.role}</dd></div>
      <div><dt>Coordination Focus</dt><dd>{content.focus}</dd></div>
      <div><dt>{content.outcomeLabel}</dt><dd><ul>{content.outcomes.map(outcome => <li key={outcome}>{outcome}</li>)}</ul></dd></div></dl>
  </section>;
}
