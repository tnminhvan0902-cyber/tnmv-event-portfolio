/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { PageId } from '../types.ts';
import { CANDIDATE_PROFILE } from '../data/portfolioData.ts';

interface FooterProps {
  onNavigate: (pageId: PageId) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="w-full border-t border-[#B69B78]/15 bg-[#111317] py-14 px-6 lg:px-12 text-[#8E8A82]">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-10 border-b border-[#B69B78]/10">
          <div>
            <span className="font-serif text-xl tracking-[0.15em] text-[#F5F1EA] uppercase block">
              {CANDIDATE_PROFILE.name}
            </span>
            <span className="mt-1 block text-xs tracking-wider text-[#B69B78] uppercase">
              {CANDIDATE_PROFILE.roleTitle}
            </span>
            <p className="mt-2 text-xs text-[#8E8A82] max-w-md leading-relaxed">
              Third-year Event &amp; Leisure Management student at UEH. Open for internship opportunities in Event Planning, Project Coordination, and Event Operations.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-xs uppercase tracking-widest text-[#F5F1EA]/80">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-[#B69B78] transition-colors"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate('experience')}
              className="hover:text-[#B69B78] transition-colors"
            >
              Experience
            </button>
            <button
              type="button"
              onClick={() => onNavigate('beyond')}
              className="hover:text-[#B69B78] transition-colors"
            >
              Beyond
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="hover:text-[#B69B78] transition-colors"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="hover:text-[#B69B78] transition-colors"
            >
              Contact
            </button>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8E8A82]">
          <p>© {new Date().getFullYear()} {CANDIDATE_PROFILE.name}. All Rights Reserved.</p>
          <p className="text-center sm:text-right">
            Designed for Event Planning &amp; Project Coordination Internships · Phase 1 Foundation
          </p>
        </div>
      </div>
    </footer>
  );
};
