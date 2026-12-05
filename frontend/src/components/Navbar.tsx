import { translateText as t } from "../i18n/translate.ts";
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useRef } from 'react';
import {LanguageSwitch} from '../i18n/LanguageSwitch.tsx';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { PageId } from '../types.ts';
import { getActiveNavSection, pageIdToHash, resolveHashRoute } from '../router.ts';

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (pageId: PageId) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const toggleRef=useRef<HTMLButtonElement>(null);
  const activeSection = getActiveNavSection(currentPage);
  const isHome = currentPage === 'home';
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 48);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [isHome]);

  const navItems: { id: PageId; label: string; sectionKey: string }[] = [
    { id: 'home', label: 'Home', sectionKey: 'home' },
    { id: 'experience', label: 'Experience', sectionKey: 'experience' },
    { id: 'about', label: 'About', sectionKey: 'about' },
    { id: 'contact', label: 'Contact', sectionKey: 'contact' },
  ];

  useEffect(()=>setMobileMenuOpen(false),[currentPage]);
  useEffect(()=>{
    if(!mobileMenuOpen)return;
    const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'){setMobileMenuOpen(false);toggleRef.current?.focus();}};
    document.addEventListener('keydown',escape);
    return ()=>document.removeEventListener('keydown',escape);
  },[mobileMenuOpen]);

  const handleNavClick = (pageId: PageId) => {
    onNavigate(pageId);
    setMobileMenuOpen(false);
  };

  const returnHome = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!isHome || resolveHashRoute(window.location.hash).pageId !== 'home' || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };

  return (
    <header data-home-overlay={isHome && !scrolled} className={`theatre-header top-0 z-40 w-full ${isHome ? 'fixed theatre-header--home' : 'sticky theatre-header--page'} ${isHome && scrolled ? 'theatre-header--scrolled' : ''}`}>
      <div className="mx-auto flex h-16 max-w-[1672px] items-center justify-between gap-4 px-5 sm:px-8 lg:gap-8 lg:px-12">
        {/* Zone 1: Wordmark */}
        <a
          href={pageIdToHash('home')}
          onClick={returnHome}
          className="group flex flex-col text-left transition-opacity hover:opacity-90 shrink-0"
          aria-label={t("Trần Như Minh Vân - Home")}
        >
          <span className="font-serif whitespace-nowrap text-[13px] tracking-[0.15em] text-[#F5F1EA] uppercase font-medium transition-colors group-hover:text-[#B69B78] sm:text-base">{t("Trần Như Minh Vân")}</span>
        </a>

        {/* Zone 2: Navigation Links (Desktop) */}
        <nav
          className="hidden lg:flex items-center gap-7 xl:gap-10 text-sm font-medium tracking-wider"
          aria-label={t("Main Navigation")}
        >
          {navItems.map((item) => {
            const isActive = activeSection === item.sectionKey;
            return (
              <a
                key={item.id}
                href={pageIdToHash(item.id)}
                onClick={item.id === 'home' ? returnHome : undefined}
                className={`group relative py-1 text-[11px] uppercase tracking-[0.18em] transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#B69B78] font-semibold'
                    : 'text-[#F5F1EA]/75 hover:text-[#F5F1EA]'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {t(item.label)}
                {/* Active indicator bar */}
                <span
                  className={`absolute -bottom-1 left-0 h-[1.5px] w-full bg-[#B69B78] transition-transform duration-300 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-50'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action CTA & Mobile Toggle */}
        <div className="flex items-center gap-4 shrink-0"><LanguageSwitch/>
          <button
            type="button"
            onClick={() => handleNavClick('contact')}
            className="hidden xl:inline-flex items-center gap-2 text-[10px] font-medium tracking-[0.15em] text-[#D3BB97] uppercase transition-colors hover:text-[#F5F1EA] whitespace-nowrap"
          >
            <span>{t("Get in Touch")}</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>

          {/* Mobile menu button */}
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex lg:hidden h-9 w-9 items-center justify-center rounded-full border border-[#B69B78]/25 text-[#F5F1EA] hover:border-[#B69B78] transition-colors"
            aria-label={t(mobileMenuOpen ? 'Close menu' : 'Open menu')}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div id="mobile-navigation" className="absolute inset-x-0 top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto lg:hidden border-b border-[#B69B78]/20 bg-[#11100f]/98 px-6 py-6 backdrop-blur-xl">
          <nav className="flex flex-col gap-4 text-center" aria-label={t("Mobile navigation")}>
            {navItems.map((item) => {
              const isActive = activeSection === item.sectionKey;
              return (
                <a
                  key={item.id}
                  href={pageIdToHash(item.id)}
                  onClick={event => { setMobileMenuOpen(false); if (item.id === 'home') returnHome(event); }}
                  aria-current={isActive?'page':undefined}
                  className={`py-3 text-sm tracking-[0.2em] uppercase transition-colors border-b border-[#B69B78]/10 ${
                    isActive
                      ? 'text-[#B69B78] font-semibold bg-[#B69B78]/10 rounded-lg'
                      : 'text-[#F5F1EA] hover:text-[#B69B78]'
                  }`}
                >
                  {t(item.label)}
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => handleNavClick('contact')}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full border border-[#B69B78] bg-[#B69B78] py-3 text-xs font-semibold tracking-wider text-[#111317] uppercase transition-colors"
            >
              <span>{t("Get in Touch")}</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
