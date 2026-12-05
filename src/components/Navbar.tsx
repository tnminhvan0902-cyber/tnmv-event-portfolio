/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { PageId } from '../types.ts';
import { getActiveNavSection } from '../router.ts';

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (pageId: PageId) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const activeSection = getActiveNavSection(currentPage);

  const navItems: { id: PageId; label: string; sectionKey: string }[] = [
    { id: 'home', label: 'Home', sectionKey: 'home' },
    { id: 'experience', label: 'Experience', sectionKey: 'experience' },
    { id: 'beyond', label: 'Beyond', sectionKey: 'beyond' },
    { id: 'about', label: 'About', sectionKey: 'about' },
    { id: 'contact', label: 'Contact', sectionKey: 'contact' },
  ];

  const handleNavClick = (pageId: PageId) => {
    onNavigate(pageId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#B69B78]/15 bg-[#111317]/85 backdrop-blur-md transition-all">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-8 px-6 lg:px-12">
        {/* Zone 1: Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="group flex flex-col text-left transition-opacity hover:opacity-90 shrink-0"
          aria-label="Trần Như Minh Vân - Home"
        >
          <span className="font-serif text-lg tracking-[0.18em] text-[#F5F1EA] uppercase font-semibold transition-colors group-hover:text-[#B69B78]">
            Trần Như Minh Vân
          </span>
          <span className="font-sans text-[10px] tracking-[0.25em] text-[#B69B78] uppercase font-medium">
            Event Planning &amp; Coordination
          </span>
        </button>

        {/* Zone 2: Navigation Links (Desktop) */}
        <nav
          className="hidden md:flex items-center gap-8 lg:gap-10 text-sm font-medium tracking-wider"
          aria-label="Main Navigation"
        >
          {navItems.map((item) => {
            const isActive = activeSection === item.sectionKey;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`group relative py-1 text-xs uppercase tracking-[0.2em] transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#B69B78] font-semibold'
                    : 'text-[#F5F1EA]/75 hover:text-[#F5F1EA]'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
                {/* Active indicator bar */}
                <span
                  className={`absolute -bottom-1 left-0 h-[1.5px] w-full bg-[#B69B78] transition-transform duration-300 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-50'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action CTA & Mobile Toggle */}
        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('contact')}
            className="hidden sm:inline-flex items-center gap-2 rounded-full border border-[#B69B78] px-5 py-2 text-xs font-medium tracking-wider text-[#F5F1EA] uppercase transition-all duration-300 hover:bg-[#B69B78] hover:text-[#111317] whitespace-nowrap"
          >
            <span>Get in Touch</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex md:hidden h-10 w-10 items-center justify-center rounded-lg border border-[#B69B78]/25 text-[#F5F1EA] hover:border-[#B69B78] transition-colors"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-[#B69B78]/20 bg-[#161920]/95 px-6 py-6 backdrop-blur-xl transition-all">
          <nav className="flex flex-col gap-4 text-center">
            {navItems.map((item) => {
              const isActive = activeSection === item.sectionKey;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`py-3 text-sm tracking-[0.2em] uppercase transition-colors border-b border-[#B69B78]/10 ${
                    isActive
                      ? 'text-[#B69B78] font-semibold bg-[#B69B78]/10 rounded-lg'
                      : 'text-[#F5F1EA] hover:text-[#B69B78]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNavClick('contact')}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full border border-[#B69B78] bg-[#B69B78] py-3 text-xs font-semibold tracking-wider text-[#111317] uppercase transition-colors"
            >
              <span>Get in Touch</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
