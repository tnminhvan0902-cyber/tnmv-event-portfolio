import { translateText as t } from "../i18n/translate.ts";
import React,{useState} from 'react';
import {PhotoSlotItem} from '../types.ts';
import {EditorialMedia} from './Editorial.tsx';
import {publishableSource} from './mediaPolicy.ts';
export function EvidencePerspectives({slots}:{slots:PhotoSlotItem[]}){
 const [view,setView]=useState<'on-stage'|'behind-scenes'>('on-stage');
 const ready=slots.filter(slot=>publishableSource(slot)&&slot.metadata?.contributionScope&&slot.caption);
 const hasBoth=ready.some(s=>s.metadata?.perspective==='on-stage')&&ready.some(s=>s.metadata?.perspective==='behind-scenes');
 const shown=hasBoth?slots.filter(s=>!publishableSource(s)||!s.metadata?.perspective||s.metadata.perspective===view):slots;
 return <>{hasBoth&&<div className="evidence-perspectives" role="group" aria-label={t("Evidence perspective")}><button type="button" aria-pressed={view==='on-stage'} onClick={()=>setView('on-stage')}>{t("On Stage")}</button><button type="button" aria-pressed={view==='behind-scenes'} onClick={()=>setView('behind-scenes')}>{t("Behind the Scenes")}</button></div>}<div className="editorial-evidence" key={view}>{shown.map(slot=><EditorialMedia evidence key={slot.id} slot={slot.caption&&slot.metadata?.contributionScope?slot:{...slot,src:undefined}}/>)}</div></>;
}

