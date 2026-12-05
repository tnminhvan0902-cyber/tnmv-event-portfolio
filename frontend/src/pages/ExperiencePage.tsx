import { translateText as t } from "../i18n/translate.ts";
import React,{useReducer} from 'react';
import {ExperienceCollectionNav} from '../components/ExperienceCollectionNav.tsx';
import {CASE_STUDIES} from '../data/portfolioData.ts';
import {pageIdToHash} from '../router.ts';
import {EditorialHeader} from '../components/Editorial.tsx';
import {ExperienceHighlights} from '../components/ExperienceHighlights.tsx';
import {ExperienceBackdrop} from '../components/ExperienceBackdrop.tsx';
import {galleryReducer,emptyGallery,previewId} from '../components/galleryState.ts';
import '../experience.css';
import {NBD_TEAM_PHOTO} from '../data/nbd2026.ts';
import {ExperiencePreview} from '../components/ExperiencePreview.tsx';
import {MoreExperiences} from './BeyondPage.tsx';
function MainGallery(){
 const items=CASE_STUDIES.map(s=>({id:s.id,title:s.company,role:s.role,period:s.period,summary:s.oneLineSummary,heroImage:s.slug==='uehg'?NBD_TEAM_PHOTO:s.heroSlot,pageId:s.pageId}));
 const [state,dispatch]=useReducer(galleryReducer,emptyGallery);
 const active=items.find(i=>i.id===previewId(state));
 return <div className="portfolio-editorial experience-immersive experience-unified experience-main"><ExperienceBackdrop slot={active?.heroImage} chooActive={active?.pageId==='experience/choo'}/><ExperienceCollectionNav current="main"/><EditorialHeader eyebrow={t("Event Planning & Project Coordination")} title={t("Main Experience")}><p>{t("Agency work and live productions.")}</p></EditorialHeader>
 <section className="experience-showcase" onPointerLeave={()=>dispatch({type:'clear',origin:'pointer'})} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node)){dispatch({type:'clear',origin:'focus'});}}} aria-label={t("Main Experience")}><div className="experience-index" role="group" aria-label={t("Choose an experience")} onKeyDown={event=>{const buttons=Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button, a.experience-uehg-card'));const index=buttons.indexOf(event.target as HTMLElement);if(index<0)return;let next=index;if(event.key==='ArrowDown'||event.key==='ArrowRight')next=(index+1)%buttons.length;else if(event.key==='ArrowUp'||event.key==='ArrowLeft')next=(index-1+buttons.length)%buttons.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=buttons.length-1;else return;event.preventDefault();buttons[next].focus();}}>
 {items.map((item,i)=>{
  return <a key={item.id} className="experience-uehg-card" href={pageIdToHash(item.pageId)}
    data-preview={active?.id===item.id}
    onPointerEnter={event=>{if(event.pointerType!=='touch')dispatch({type:'preview',id:item.id,origin:'pointer'});}}
    onFocus={()=>dispatch({type:'preview',id:item.id,origin:'focus'})}
  ><span className="editorial-kicker">{t("0")}{t(i+1)}</span><span>{t(item.title)}<small>{t(item.role)}</small></span><span aria-hidden="true">{t("↗")}</span></a>;
 })}
 </div><span className="editorial-sr-only" role="status">{t(state.locked?`${items.find(i=>i.id===state.locked)?.title} selected.`:'No experience selected.')}</span><article id="experience-preview" className="experience-feature" aria-label={t("Experience preview")}><ExperiencePreview item={active}/></article></section>
 <div className="editorial-highlights"><ExperienceHighlights/></div>
 </div>;
}
export function ExperiencePage({group}: {group: 'main' | 'more'}) { return group === 'more' ? <MoreExperiences/> : <MainGallery/>; }
