import { translateText as t } from "../i18n/translate.ts";
import React from 'react';
import {NbdAtmosphere} from './NbdAtmosphere.tsx';
import {ChooBrand} from './ChooBrand.tsx';
import {pageIdToHash} from '../router.ts';
import {publishableSource} from './mediaPolicy.ts';
import {chooPhoto} from '../data/choo2026.ts';
import type {PageId,PhotoSlotItem} from '../types.ts';
export function ExperiencePreview({item}: {item?: {title:string;role:string;period:string;summary:string;heroImage:PhotoSlotItem;pageId:PageId|null}}) {
  const source=item?.pageId==='experience/choo'?chooPhoto('hero')?.publicPath:publishableSource(item?.heroImage);
  const focal=item?.pageId==='experience/choo'?chooPhoto('hero')?.focalPoint.desktop:item?.heroImage.metadata?.focalPosition;
  const content=<><NbdAtmosphere src={source||'/media/home-stage-desktop.png'}/><div className="experience-cinematic-copy">{item?<>{item.pageId==='experience/choo'&&<ChooBrand/>}<p className="editorial-kicker">{t(item.period)}</p><h2>{t(item.title)}</h2><p className="editorial-role">{t(item.role)}</p><p>{t(item.summary)}</p>{item.pageId&&<span className="editorial-link">{t("Explore Experience")}</span>}</>:<><p className="editorial-kicker">{t("Experience")}</p><h2>{t("Selected experience")}</h2><p>{t("Explore TBA Communication, UEH Guitar Club or CHOO Communications.")}</p></>}</div></>;
  return item?.pageId?<a className="experience-cinematic-preview" href={pageIdToHash(item.pageId)} data-has-photo={!!source} data-tba={item.pageId==='experience/tba'||undefined} style={{'--preview-focal':focal||'50% 50%'} as React.CSSProperties}>{t(content)}</a>:<div className="experience-cinematic-preview" data-has-photo={!!source}>{t(content)}</div>;
}
