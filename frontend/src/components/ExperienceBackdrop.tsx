import { translateText as t } from "../i18n/translate.ts";
import React,{useEffect,useState} from 'react';
import {PhotoSlotItem} from '../types.ts';
import {publishableSource} from './mediaPolicy.ts';
import {chooPhoto} from '../data/choo2026.ts';
export function ExperienceBackdrop({slot,chooActive=false}:{slot?:PhotoSlotItem;chooActive?:boolean}){
 const photo=chooActive?chooPhoto('activation-avenue-wide'):null;
 const source=photo?.publicPath||publishableSource(slot);
 const focal=photo?.focalPoint.desktop||slot?.metadata?.focalPosition||'50% 50%';
 type Frame={src:string;focal:string;choo:boolean};const [layers,setLayers]=useState<{current:Frame|null;previous:Frame|null}>({current:null,previous:null});
 useEffect(()=>{let cancelled=false;const restore=()=>setLayers(old=>({current:null,previous:old.current}));if(!source){restore();return;}
  const image=new Image();image.src=source;image.decode().then(()=>{if(!cancelled)setLayers(old=>old.current?.src===source?old:({current:{src:source,focal,choo:!!photo},previous:old.current}));}).catch(()=>{if(!cancelled)restore();});
  return()=>{cancelled=true;};
 },[source,focal,!!photo]);
 return <div className="experience-backdrop" aria-hidden="true"><picture><source media="(max-width:600px)" srcSet="/media/home-stage-mobile.png"/><img src="/media/home-stage-desktop.png" alt={t("")}/></picture>{layers.previous&&<img key={'previous'+layers.previous.src} className="event-backdrop previous" data-choo={layers.previous.choo} src={layers.previous.src} alt={t("")} style={{objectPosition:layers.previous.focal}}/>}{layers.current&&<img key={layers.current.src} className="event-backdrop" data-choo={layers.current.choo} src={layers.current.src} alt={t("")} style={{objectPosition:layers.current.focal}}/>}<div className="experience-backdrop-shade"/></div>;
}
