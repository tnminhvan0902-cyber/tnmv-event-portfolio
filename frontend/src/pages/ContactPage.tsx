import {AboutCvAccess} from '../components/AboutCvAccess.tsx';
import '../contact.css';
import { translateText as t, translateFormat as tf } from "../i18n/translate.ts";
import React,{useState,useRef,useEffect} from 'react';
import {CANDIDATE_PROFILE as profile} from '../data/portfolioData.ts';
import {EditorialHeader} from '../components/Editorial.tsx';
export function ContactPage(){
 const [status,setStatus]=useState('');const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 const copy=async()=>{clearTimeout(timer.current);try{await navigator.clipboard.writeText(profile.email);setStatus('Email copied.');}catch{setStatus('Copy unavailable. Select the email address or open your email app.');}timer.current=setTimeout(()=>setStatus(''),4000);};
 return <div className="portfolio-editorial contact-final-bow"><EditorialHeader eyebrow={t("Contact / The Final Bow")} title={t("Let’s make it happen.")}><p>{t("I welcome discussions regarding upcoming internship opportunities in Event Planning, Project Coordination, and Event Operations.")}</p></EditorialHeader>
 <section className="contact-address" aria-label={t("Direct contact")}><p className="editorial-kicker">{t("Email")}</p><a className="contact-email" href={`mailto:${profile.email}?subject=Internship%20Inquiry%20-%20Tran%20Nhu%20Minh%20Van`}>{t(profile.email)}<span aria-hidden="true">{t("↗")}</span></a><div className="contact-actions"><a className="editorial-link" href={`mailto:${profile.email}`}>{t("Open email app ↗")}</a><button className="editorial-link" type="button" onClick={copy}>{t("Copy email")}</button></div><p className="editorial-status" role="status">{t(status)}</p></section>
 <section className="contact-resources" aria-labelledby="cv-heading"><div><p className="editorial-kicker">{t("Curriculum Vitae")}</p><h2 id="cv-heading">{t("A closer look.")}</h2></div><div><AboutCvAccess/></div></section><p className="contact-signoff">{t("Thank you for your time.")}<br/><span>{t(profile.name)}</span></p>
 </div>;
}

