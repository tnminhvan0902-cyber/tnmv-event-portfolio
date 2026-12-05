import { translateText as t } from "../i18n/translate.ts";
import React, {useState} from 'react';
import {ChooArchiveButton, ChooPhoto} from './ChooMedia.tsx';
export const CHOO_ARCHIVE_GROUPS = [
  {title:'The Activation', ids:['giant-pepsi-can','inventory-operations','activation-avenue-wide']},
  {title:'People at Work', ids:['inventory-operations']},
  {title:'Final Moments', ids:['operations-team-orange-stage']},
] as const;
export function ChooPhotoArchive() {
  const [selected,setSelected] = useState(0);
  const group = CHOO_ARCHIVE_GROUPS[selected];
  return <section className="choo-photo-archive" aria-labelledby="choo-archive-title">
    <header><p className="choo-kicker">{t("Field Notes — Behind the Activation")}</p><h3 id="choo-archive-title">{t("Moments Behind the Experience")}</h3></header>
    <div className="choo-album-choices" role="group" aria-label={t("Photo archive collections")}>{CHOO_ARCHIVE_GROUPS.map((item,index)=><button key={item.title} type="button" aria-pressed={selected===index} aria-controls="choo-album-photos" onClick={()=>setSelected(index)}>{t(item.title)}</button>)}</div>
    <div id="choo-album-photos" className="choo-album-composition" data-count={group.ids.length} role="region" aria-label={t(group.title)}>{group.ids.map(id=><ChooPhoto key={id} id={id}/>)}</div>
    <ChooArchiveButton id={group.ids[0]}/>
  </section>;
}
