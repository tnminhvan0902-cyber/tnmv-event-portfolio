import { translateText as t, translateFormat as tf } from "../i18n/translate.ts";
import React,{useState,useEffect} from 'react';
import {PageId} from '../types.ts';
import {CASE_STUDIES} from '../data/portfolioData.ts';
import {pageIdToHash} from '../router.ts';
import {EditorialHeader,EditorialSection,EditorialMedia,EditorialList} from '../components/Editorial.tsx';
import {EvidencePerspectives} from '../components/EvidencePerspectives.tsx';
import {CONTENT_REVIEW} from '../data/contentReview.ts';
import {UehgOverviewPage} from './UehgOverviewPage.tsx';
const sections=[['overview','Overview'],['role','My Role'],['process','Planning & Process'],['challenges','Challenges & Solutions'],['outcomes','Outcomes'],['evidence','Evidence Gallery'],['reflection','Reflection']] as const;
export function ExperienceDetailPage({caseStudySlug}:{caseStudySlug:'tba'|'uehg'|'choo';onNavigate:(page:PageId)=>void}){
 const study=CASE_STUDIES.find(s=>s.slug===caseStudySlug)||CASE_STUDIES[0];
 const [activeSection,setActiveSection]=useState<string>('overview');
 useEffect(()=>{
  if(caseStudySlug==='uehg')return;
  let frame=0;
  const read=()=>{frame=0;let active:string='overview';for(const [id] of sections){const element=document.getElementById(id);if(element&&element.getBoundingClientRect().top<=140)active=id;}setActiveSection(active);};
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(read);};
  setActiveSection('overview');schedule();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);};
 },[caseStudySlug]);
 if(caseStudySlug==='uehg')return <UehgOverviewPage/>;
 return <article className="portfolio-editorial experience-story" key={study.slug}>
 <a className="editorial-link" href="#/experience/main">{t("← All experiences")}</a>
 <EditorialHeader eyebrow={tf("{0} / {1}", [study.number, study.period])} title={t(study.company)}><p className="editorial-role">{t(study.role)}</p><p>{t(study.tagline)}</p><p className="editorial-note">{t(study.keyMetric)}</p></EditorialHeader>
 <EditorialMedia slot={study.heroSlot} priority/><details className="content-review"><summary>{t("Claims awaiting supporting evidence")}</summary><ul>{CONTENT_REVIEW[study.slug].map(note=><li key={note}>{t(note)}</li>)}</ul></details>
 <nav className="story-index" aria-label={t("In this experience")}>{sections.map(([id,label])=><button type="button" key={id} aria-current={activeSection===id?'location':undefined} aria-controls={id} onClick={()=>{setActiveSection(id);document.getElementById(id)?.scrollIntoView({behavior:'instant',block:'start'});document.getElementById(id)?.focus({preventScroll:true});}}>{t(label)}</button>)}</nav>
 <EditorialSection id="overview" number="01" title={t("Overview")}><dl className="editorial-facts">{Object.entries(study.overview).map(([key,value])=><div key={key}><dt>{t(key==='context'?'Context & setting':key==='scope'?'Operational scope':'Stakeholders & teams')}</dt><dd>{t(value)}</dd></div>)}</dl></EditorialSection>
 <EditorialSection id="role" number="02" title={t("My Role")}><h3>{t(study.roleAndResponsibilities.title)}</h3><EditorialList items={study.roleAndResponsibilities.items}/></EditorialSection>
 <EditorialSection id="process" number="03" title={t("Planning & Process")}><h3>{t(study.planningProcess.title)}</h3><ol className="editorial-process">{study.planningProcess.phases.map((phase,i)=><li key={i}><span className="editorial-kicker">{t("0")}{t(i+1)}</span><div><h4>{t(phase.name)}</h4><p>{t(phase.description)}</p></div></li>)}</ol></EditorialSection>
 <EditorialSection id="challenges" number="04" title={t("Challenges & Solutions")}>{study.challengesAndSolutions.map((item,i)=><div className="editorial-challenge" key={i}><div><h3>{t("Challenge ")}{t(i+1)}</h3><p>{t(item.challenge)}</p></div><div><h3>{t("Solution")}</h3><p>{t(item.solution)}</p></div></div>)}</EditorialSection>
 <EditorialSection id="outcomes" number="05" title={t("Outcomes")}><dl className="editorial-metrics">{study.outcomes.metrics.map((metric,i)=><div key={i}><dt>{t(metric.label)}</dt><dd><strong>{t(metric.value)}</strong><p>{t(metric.context)}</p></dd></div>)}</dl><p className="editorial-pullquote">{t(study.outcomes.impactSummary)}</p></EditorialSection>
 <EditorialSection id="evidence" number="06" title={t("Evidence Gallery")}><EvidencePerspectives slots={study.evidenceGallery}/></EditorialSection>
 <EditorialSection id="reflection" number="07" title={t("Reflection")}><h3>{t("Core takeaway")}</h3><p>{t(study.reflection.keyTakeaway)}</p><h3>{t("Competencies sharpened")}</h3><p>{t(study.reflection.skillDeveloped)}</p></EditorialSection>
 <nav className="editorial-next" aria-label={t("Next Experience")}><p className="editorial-kicker">{t("Next Experience")}</p><a href={pageIdToHash(study.nextCaseStudy.pageId)}><h2>{t(study.nextCaseStudy.company)}</h2><span aria-hidden="true">{t("↗")}</span></a><p>{t(study.nextCaseStudy.role)}</p><a className="editorial-link" href="#/experience/main">{t("All experiences")}</a></nav>
 </article>;
}





