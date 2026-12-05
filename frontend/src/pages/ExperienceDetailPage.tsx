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
 <a className="editorial-link" href="#/experience/main">← All experiences</a>
 <EditorialHeader eyebrow={`${study.number} / ${study.period}`} title={study.company}><p className="editorial-role">{study.role}</p><p>{study.tagline}</p><p className="editorial-note">{study.keyMetric}</p></EditorialHeader>
 <EditorialMedia slot={study.heroSlot} priority/><details className="content-review"><summary>Claims awaiting supporting evidence</summary><ul>{CONTENT_REVIEW[study.slug].map(note=><li key={note}>{note}</li>)}</ul></details>
 <nav className="story-index" aria-label="In this experience">{sections.map(([id,label])=><button type="button" key={id} aria-current={activeSection===id?'location':undefined} aria-controls={id} onClick={()=>{setActiveSection(id);document.getElementById(id)?.scrollIntoView({behavior:'instant',block:'start'});document.getElementById(id)?.focus({preventScroll:true});}}>{label}</button>)}</nav>
 <EditorialSection id="overview" number="01" title="Overview"><dl className="editorial-facts">{Object.entries(study.overview).map(([key,value])=><div key={key}><dt>{key==='context'?'Context & setting':key==='scope'?'Operational scope':'Stakeholders & teams'}</dt><dd>{value}</dd></div>)}</dl></EditorialSection>
 <EditorialSection id="role" number="02" title="My Role"><h3>{study.roleAndResponsibilities.title}</h3><EditorialList items={study.roleAndResponsibilities.items}/></EditorialSection>
 <EditorialSection id="process" number="03" title="Planning & Process"><h3>{study.planningProcess.title}</h3><ol className="editorial-process">{study.planningProcess.phases.map((phase,i)=><li key={i}><span className="editorial-kicker">0{i+1}</span><div><h4>{phase.name}</h4><p>{phase.description}</p></div></li>)}</ol></EditorialSection>
 <EditorialSection id="challenges" number="04" title="Challenges & Solutions">{study.challengesAndSolutions.map((item,i)=><div className="editorial-challenge" key={i}><div><h3>Challenge {i+1}</h3><p>{item.challenge}</p></div><div><h3>Solution</h3><p>{item.solution}</p></div></div>)}</EditorialSection>
 <EditorialSection id="outcomes" number="05" title="Outcomes"><dl className="editorial-metrics">{study.outcomes.metrics.map((metric,i)=><div key={i}><dt>{metric.label}</dt><dd><strong>{metric.value}</strong><p>{metric.context}</p></dd></div>)}</dl><p className="editorial-pullquote">{study.outcomes.impactSummary}</p></EditorialSection>
 <EditorialSection id="evidence" number="06" title="Evidence Gallery"><EvidencePerspectives slots={study.evidenceGallery}/></EditorialSection>
 <EditorialSection id="reflection" number="07" title="Reflection"><h3>Core takeaway</h3><p>{study.reflection.keyTakeaway}</p><h3>Competencies sharpened</h3><p>{study.reflection.skillDeveloped}</p></EditorialSection>
 <nav className="editorial-next" aria-label="Next Experience"><p className="editorial-kicker">Next Experience</p><a href={pageIdToHash(study.nextCaseStudy.pageId)}><h2>{study.nextCaseStudy.company}</h2><span aria-hidden="true">↗</span></a><p>{study.nextCaseStudy.role}</p><a className="editorial-link" href="#/experience/main">All experiences</a></nav>
 </article>;
}





