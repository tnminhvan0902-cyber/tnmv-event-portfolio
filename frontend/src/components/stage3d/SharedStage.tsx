import React,{useState,useLayoutEffect,useRef} from 'react';
import {PageId} from '../../types.ts';
import {StageCanvas} from './StageCanvas.tsx';
import {routeCue} from './lightingPresets.ts';
import {beginNavigationCue,cancelNavigationCue,CUE_DURATION} from './navigationTransition.ts';
import {living,finishOpening} from './livingStage.ts';
/** Mount on first Home visit; retain the context when other HTML routes open. */
export function SharedStage({page}:{page:PageId}){
 const home=page==='home';const [mounted,setMounted]=useState(home);
 const previous=useRef(page),echo=useRef<HTMLElement|null>(null),echoHost=useRef<HTMLDivElement>(null);
 const [transition,setTransition]=useState<'out'|'in'|'bridge'|null>(null);
 const [opening,setOpening]=useState(false);
 useLayoutEffect(()=>{
  living.home=home;const media=matchMedia('(prefers-reduced-motion: reduce)');
  const end=()=>{setOpening(false);delete document.documentElement.dataset.opening;};
  const start=()=>{document.documentElement.dataset.opening='true';};
  const key=(e:KeyboardEvent)=>{if(living.pending&&(e.key==='Escape'||e.key==='Tab'))finishOpening();};
  const change=()=>{living.reduced=media.matches;if(media.matches)finishOpening();};change();
  window.addEventListener('stage-opening-start',start);window.addEventListener('stage-opening-end',end);window.addEventListener('keydown',key);media.addEventListener('change',change);
  let seen=true;try{seen=sessionStorage.getItem('portfolio-opening')==='seen';if(home)sessionStorage.setItem('portfolio-opening','seen');}catch{/* Storage disabled: opening stays optional. */}
  if(home&&!seen&&!media.matches){living.pending=true;living.start=-1;living.open=0;setOpening(true);document.documentElement.dataset.opening='waiting';}
  if(!home)finishOpening();
  const safety=setTimeout(()=>{if(living.pending&&living.start<0)finishOpening();},3500);
  return()=>{clearTimeout(safety);window.removeEventListener('stage-opening-start',start);window.removeEventListener('stage-opening-end',end);window.removeEventListener('keydown',key);media.removeEventListener('change',change);delete document.documentElement.dataset.opening;};
 },[home]);
 useLayoutEffect(()=>{
  const from=previous.current;previous.current=page;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const pair=routeCue(from)!==routeCue(page);
  cancelNavigationCue();setTransition(null);delete document.documentElement.dataset.navigationCue;
  if(!pair||reduced.matches){if(home)echo.current=document.querySelector<HTMLElement>('.home-theatre__content')?.cloneNode(true) as HTMLElement;return;}
  const direction=home?'in':from==='home'?'out':'bridge';const id=beginNavigationCue(home?-1:1);
  setMounted(true);setTransition(direction);document.documentElement.dataset.navigationCue=direction;
  if(from==='home'&&echo.current&&echoHost.current)echoHost.current.replaceChildren(echo.current.cloneNode(true));
  const stop=()=>{cancelNavigationCue(id);setTransition(null);delete document.documentElement.dataset.navigationCue;echoHost.current?.replaceChildren();};
  const timer=setTimeout(stop,CUE_DURATION);const visibility=()=>{if(document.hidden)stop();};
  reduced.addEventListener('change',stop);document.addEventListener('visibilitychange',visibility);
  return()=>{clearTimeout(timer);cancelNavigationCue(id);reduced.removeEventListener('change',stop);document.removeEventListener('visibilitychange',visibility);echoHost.current?.replaceChildren();delete document.documentElement.dataset.navigationCue;};
 },[page,home]);
 const [height,setHeight]=useState(()=>typeof window==='undefined'?941:window.innerHeight);
 useLayoutEffect(()=>{
  if(!home)return;setMounted(true);
  const element=document.getElementById('hero-3d-stage');if(!element)return;
  const update=()=>setHeight(element.getBoundingClientRect().height);update();
  const observer=new ResizeObserver(update);observer.observe(element);return()=>observer.disconnect();
 },[home]);
 return <>{opening&&home&&<button className="opening-skip" onClick={finishOpening}>Skip intro</button>}<div className="shared-stage" data-active={home||!!transition} data-transition={transition||undefined} data-cue={routeCue(page)} style={{height}} aria-hidden="true">
  {mounted&&<StageCanvas active={home||!!transition} cue={routeCue(page)}/>}
  <div inert ref={echoHost} className="stage-echo"/>
 </div></>;
}
