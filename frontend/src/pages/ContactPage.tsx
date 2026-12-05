import React,{useState,useRef,useEffect} from 'react';
import {CANDIDATE_PROFILE as profile} from '../data/portfolioData.ts';
import {EditorialHeader} from '../components/Editorial.tsx';
export function ContactPage(){
 const [status,setStatus]=useState('');const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 const copy=async()=>{clearTimeout(timer.current);try{await navigator.clipboard.writeText(profile.email);setStatus('Email copied.');}catch{setStatus('Copy unavailable. Select the email address or open your email app.');}timer.current=setTimeout(()=>setStatus(''),4000);};
 return <div className="portfolio-editorial contact-final-bow"><EditorialHeader eyebrow="Contact / The Final Bow" title="Let’s make it happen."><p>I welcome discussions regarding upcoming internship opportunities in Event Planning, Project Coordination, and Event Operations.</p></EditorialHeader>
 <section className="contact-address" aria-label="Direct contact"><p className="editorial-kicker">Email</p><a className="contact-email" href={`mailto:${profile.email}?subject=Internship%20Inquiry%20-%20Tran%20Nhu%20Minh%20Van`}>{profile.email}<span aria-hidden="true">↗</span></a><div className="contact-actions"><a className="editorial-link" href={`mailto:${profile.email}`}>Open email app ↗</a><button className="editorial-link" type="button" onClick={copy}>Copy email</button></div><p className="editorial-status" role="status">{status}</p></section>
 <section className="contact-resources" aria-labelledby="cv-heading"><div><p className="editorial-kicker">Curriculum Vitae</p><h2 id="cv-heading">A closer look.</h2></div><div><p>CV download will be available here once the PDF is provided.</p><span className="editorial-note">PDF to follow</span></div></section><p className="contact-signoff">Thank you for your time.<br/><span>{profile.name}</span></p>
 </div>;
}

