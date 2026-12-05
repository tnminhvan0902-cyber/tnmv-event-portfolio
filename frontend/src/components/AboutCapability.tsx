import { translateText as t } from "../i18n/translate.ts";
import React,{useReducer} from 'react';
import {disclosureOpen,disclosureReducer} from './aboutDisclosure.ts';
export function AboutCapability({title,items,initialOpen=false}:{title:string;items:readonly string[];initialOpen?:boolean}){
 const [state,dispatch]=useReducer(disclosureReducer,{locked:initialOpen,pointer:false,focus:false,suppressed:false});
 return <details className="about-capability" open={disclosureOpen(state)} onPointerEnter={e=>{if(e.pointerType==='mouse')dispatch({type:'pointer',inside:true});}} onPointerLeave={()=>dispatch({type:'pointer',inside:false})} onFocusCapture={()=>dispatch({type:'focus',inside:true})} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node|null))dispatch({type:'focus',inside:false});}}>
  <summary onClick={e=>{e.preventDefault();dispatch({type:'toggle'});}}><span><span className="about-capability-title">{t(title)}</span><span className="about-capability-summary">{t(items.slice(0,2).join(' · '))}</span></span><span aria-hidden="true">{t("+")}</span></summary><ul>{items.slice(2).map(item=><li key={item}>{t(item)}</li>)}</ul>
 </details>;
}
