import { translateText as t, translateFormat as tf } from "../i18n/translate.ts";
import React,{useRef,useState} from 'react';
import {PhotoSlotItem} from '../types.ts';
import '../editorial.css';
import {publishableSource} from './mediaPolicy.ts';
export function EditorialHeader({eyebrow,title,children}:{eyebrow:string;title:string;children?:React.ReactNode}){return <header className="editorial-heading"><p className="editorial-kicker">{t(eyebrow)}</p><h1>{t(title)}</h1>{children&&<div className="editorial-deck">{t(children)}</div>}</header>;}
export function EditorialSection({id,number,title,children}:{id:string;number:string;title:string;children:React.ReactNode}){return <section id={id} tabIndex={-1} className="editorial-section"><header><span className="editorial-kicker">{t(number)}</span><h2>{t(title)}</h2></header><div className="editorial-section-body">{t(children)}</div></section>;}
export function EditorialMedia({slot,priority=false,evidence=false}:{slot:PhotoSlotItem;priority?:boolean;evidence?:boolean}){
 const dialog=useRef<HTMLDialogElement>(null);const [failed,setFailed]=useState<string|null>(null);const published=publishableSource(slot);const source=published!==failed?published:undefined;
 const visual=source?<img src={source} alt={t(slot.metadata?.alt||slot.label)} loading={priority?'eager':'lazy'} onError={()=>setFailed(source||null)} style={{objectPosition:slot.metadata?.focalPosition||'50% 50%'}}/>:<div className="editorial-placeholder"><span className="editorial-kicker">{t("Image to follow")}</span><span>{t(slot.label)}</span></div>;
 return <figure className="editorial-media" data-slot-id={slot.id}><div className="editorial-image" style={{aspectRatio:slot.aspectRatio.replace(':',' / ')}}>{source?<button type="button" onClick={()=>dialog.current?.showModal()} aria-label={tf("View image: {0}", [slot.label])}>{t(visual)}</button>:visual}</div><figcaption>{t(slot.caption||slot.label)}{slot.metadata?.contributionScope&&<span className="media-contribution">{t("Personal contribution: ")}{t(slot.metadata.contributionScope)}</span>}{slot.metadata?.credit&&<span className="media-credit">{t("Credit: ")}{t(slot.metadata.credit)}</span>}{evidence&&!source&&<span className="media-review-note">{t("Placeholder only — task and personal contribution require confirmation.")}</span>}</figcaption>{source&&<dialog ref={dialog} className="editorial-dialog" aria-label={t(slot.label)} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}}><button type="button" autoFocus onClick={()=>dialog.current?.close()} aria-label={t("Close image")}>{t("Close ×")}</button><img src={source} alt={t(slot.metadata?.alt||slot.label)} loading="lazy" decoding="async"/><p>{t(slot.caption||slot.label)}</p></dialog>}</figure>;
}
export function EditorialList({items}:{items:string[]}){return <ul className="editorial-list">{items.map((item,i)=><li key={i}>{t(item)}</li>)}</ul>;}




