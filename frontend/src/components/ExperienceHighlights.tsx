import { translateText as t } from "../i18n/translate.ts";
import React from 'react';

/** Scope labels corrected under the approved M3 brief. */
export const HOME_PROOF_POINTS=[
  {value:'22',label:'Service/vendor Workstreams',context:'Across 2 Corporate Events (TBA)',href:'#/experience/tba'},
  {value:'26',label:'Department Members Led',context:'Head of Event Dept (UEH Guitar Club)',href:'#/experience/uehg'},
  {value:'900+',label:'Event Attendees',context:'Nơi Bắt Đầu 2026 Concert',href:'#/experience/uehg'},
  {value:'2,800',label:'Planned Gift Distribution',context:'Pepsi Activation (CHOO Comms)',href:'#/experience/choo'},
] as const;

export function ExperienceHighlights(){
  return <section className="mx-auto max-w-7xl px-6 pb-20 lg:px-12" aria-label={t("Experience at a glance")}>
    <dl className="grid grid-cols-1 gap-8 border-t border-[#B69B78]/20 pt-8 sm:grid-cols-2 lg:grid-cols-4">
      {HOME_PROOF_POINTS.map(point=><div key={point.label}>
        <dt className="text-xs uppercase tracking-wider text-[#F5F1EA]">{t(point.label)}</dt>
        <dd className="mt-2 font-serif text-4xl text-[#B69B78]"><a href={point.href}>{t(point.value)}</a></dd>
        <dd className="mt-2 text-xs text-[#8E8A82]">{t(point.context)}</dd>
      </div>)}
    </dl>
  </section>;
}


