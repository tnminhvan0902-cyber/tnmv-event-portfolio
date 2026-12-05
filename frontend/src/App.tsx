import { translateText as t } from "./i18n/translate.ts";
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { PageId } from './types.ts';
import {SharedStage} from './components/stage3d/SharedStage.tsx';
import { pageIdToHash, resolveHashRoute } from './router.ts';
import { BackgroundLayer } from './components/BackgroundLayer.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ExperiencePage } from './pages/ExperiencePage.tsx';
import { ExperienceDetailPage } from './pages/ExperienceDetailPage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { Nbd2026CaseStudy } from './components/Nbd2026CaseStudy.tsx';
import { Httyt2026Page } from './pages/Httyt2026Page.tsx';
import { Choo2026Page } from './pages/Choo2026Page.tsx';
import { TbaCaseStudyPage } from './pages/TbaCaseStudyPage.tsx';

import {useLanguage} from './i18n/LanguageProvider.tsx';
import {LoadingGate} from './components/stage3d/LoadingGate.tsx';
export default function App() {
  const {language}=useLanguage();
  const [route,setRoute]=useState(()=>resolveHashRoute(typeof window==='undefined'?'':window.location.hash));
  const currentPage=route.pageId;
  const mainRef=useRef<HTMLElement>(null);
  const previousRoute=useRef<string|null>(null);

  // Listen to browser hash change (Back / Forward button support)
  useEffect(() => {
    const handleHashChange = () => {
      const next=resolveHashRoute(window.location.hash);
      if(window.location.hash!==next.hash)window.history.replaceState(null,'',next.hash);
      setRoute(next);
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(()=>{
    const routeChanged=previousRoute.current!==route.hash;
    const changed=previousRoute.current!==null&&previousRoute.current!==route.hash;
    previousRoute.current=route.hash;
    document.title=`${currentPage==='experience/choo'?'CHOO × PEPSI 2026 — '+t('Behind the Experience'):currentPage==='experience/uehg/httyt-2026'?'HTTYT 2026 — Mộng Rạp Ký':currentPage==='experience/uehg/nbd-2026'?'Nơi Bắt Đầu 2026 — Ngược Dòng':currentPage==='home'?t('Home'):currentPage.startsWith('experience')?t('Experience'):currentPage==='about'?t('About'):t('Contact')} — Trần Như Minh Vân`;
    const frame=requestAnimationFrame(()=>{
      const target=route.projectId?document.getElementById(route.projectId):null;
      if(target&&routeChanged){target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'instant'});}
      else if(changed){mainRef.current?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});}
      window.dispatchEvent(new Event('stage-content-change'));
    });
    return ()=>cancelAnimationFrame(frame);
  },[route.hash,currentPage,route.projectId,language]);

  // Programmatic navigation handler
  const handleNavigate = (pageId: PageId) => {
    const newHash = pageIdToHash(pageId);
    if (window.location.hash !== newHash) {
      window.location.hash = newHash;
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-[#111317] text-[#F5F1EA]">
      <a className="skip-link" href="#main-content" onClick={event=>{event.preventDefault();mainRef.current?.focus();}}>{t("Skip to content")}</a>
      {/* Shared Background Layer (Prepared for 3D stage in Phase 2) */}
      <BackgroundLayer currentPage={currentPage} />

      <LoadingGate home={currentPage==='home'} /><SharedStage page={currentPage} />

      {/* Persistent Top Navigation Bar */}
      <Navbar currentPage={currentPage} onNavigate={handleNavigate} />

      {/* Main Content Router */}
      <main id="main-content" ref={mainRef} tabIndex={-1} className="flex-1" data-page={currentPage}>
        {currentPage === 'home' && <HomePage onNavigate={handleNavigate} />}
        
        {(currentPage === 'experience/main'||currentPage === 'experience/more') && (
          <ExperiencePage group={currentPage==='experience/more'?'more':'main'} />
        )}

        {currentPage === 'experience/tba' && (
          <TbaCaseStudyPage />
        )}

        {currentPage === 'experience/uehg' && (
          <ExperienceDetailPage caseStudySlug="uehg" onNavigate={handleNavigate} />
        )}

        {currentPage === 'experience/uehg/nbd-2026' && <Nbd2026CaseStudy />}
        {currentPage === 'experience/uehg/httyt-2026' && <Httyt2026Page />}

        {currentPage === 'experience/choo' && (
          <Choo2026Page />
        )}


        {currentPage === 'about' && <AboutPage onNavigate={handleNavigate} />}

        {currentPage === 'contact' && <ContactPage />}
      </main>

      {/* Minimal Editorial Footer */}
      {currentPage!=='home'&&<Footer onNavigate={handleNavigate} />}
    </div>
  );
}
