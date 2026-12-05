/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { PageId } from './types.ts';
import { pageIdToHash, hashToPageId } from './router.ts';
import { BackgroundLayer } from './components/BackgroundLayer.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ExperiencePage } from './pages/ExperiencePage.tsx';
import { ExperienceDetailPage } from './pages/ExperienceDetailPage.tsx';
import { BeyondPage } from './pages/BeyondPage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>(() => {
    if (typeof window !== 'undefined') {
      return hashToPageId(window.location.hash);
    }
    return 'home';
  });

  // Listen to browser hash change (Back / Forward button support)
  useEffect(() => {
    const handleHashChange = () => {
      const newPageId = hashToPageId(window.location.hash);
      setCurrentPage(newPageId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Programmatic navigation handler
  const handleNavigate = (pageId: PageId) => {
    setCurrentPage(pageId);
    const newHash = pageIdToHash(pageId);
    if (window.location.hash !== newHash) {
      window.location.hash = newHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-[#111317] text-[#F5F1EA]">
      {/* Shared Background Layer (Prepared for 3D stage in Phase 2) */}
      <BackgroundLayer currentPage={currentPage} />

      {/* Persistent Top Navigation Bar */}
      <Navbar currentPage={currentPage} onNavigate={handleNavigate} />

      {/* Main Content Router */}
      <main className="flex-1">
        {currentPage === 'home' && <HomePage onNavigate={handleNavigate} />}
        
        {currentPage === 'experience' && (
          <ExperiencePage onNavigate={handleNavigate} />
        )}

        {currentPage === 'experience/tba' && (
          <ExperienceDetailPage caseStudySlug="tba" onNavigate={handleNavigate} />
        )}

        {currentPage === 'experience/uehg' && (
          <ExperienceDetailPage caseStudySlug="uehg" onNavigate={handleNavigate} />
        )}

        {currentPage === 'experience/choo' && (
          <ExperienceDetailPage caseStudySlug="choo" onNavigate={handleNavigate} />
        )}

        {currentPage === 'beyond' && <BeyondPage onNavigate={handleNavigate} />}

        {currentPage === 'about' && <AboutPage onNavigate={handleNavigate} />}

        {currentPage === 'contact' && <ContactPage />}
      </main>

      {/* Minimal Editorial Footer */}
      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
