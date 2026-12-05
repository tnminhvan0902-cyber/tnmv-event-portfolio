/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowLeft, ExternalLink, Info, CheckCircle2 } from 'lucide-react';
import { PageId } from '../types.ts';
import { BEYOND_PROJECTS } from '../data/portfolioData.ts';
import { PhotoSlot } from '../components/PhotoSlot.tsx';

interface BeyondPageProps {
  onNavigate: (pageId: PageId) => void;
}

export const BeyondPage: React.FC<BeyondPageProps> = ({ onNavigate }) => {
  return (
    <div className="w-full pb-24">
      {/* Header */}
      <section className="mx-auto max-w-7xl px-6 pt-16 pb-12 lg:px-12">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-3 text-xs tracking-[0.25em] text-[#B69B78] uppercase font-semibold">
            <span className="h-px w-8 bg-[#B69B78]" aria-hidden="true" />
            <span>Additional Projects &amp; Leadership</span>
          </div>

          <h1 className="mt-4 font-serif text-4xl sm:text-5xl lg:text-6xl text-[#F5F1EA] uppercase">
            Beyond The Main Stage
          </h1>

          <p className="mt-4 text-base sm:text-lg text-[#8E8A82] leading-relaxed font-light">
            Supplementary academic research, creative concept architecture, and high-impact volunteer operations demonstrating versatile leadership and community engagement.
          </p>
        </div>
      </section>

      {/* Projects List */}
      <section className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="space-y-12">
          {BEYOND_PROJECTS.map((project, idx) => (
            <article
              key={project.id}
              className="rounded-2xl border border-[#B69B78]/25 bg-[#161920]/90 p-8 lg:p-12 transition-all hover:border-[#B69B78]/50 shadow-xl"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                {/* Content Column (7 cols) */}
                <div className="lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[#B69B78]">
                    <span>0{idx + 1}</span>
                    <span>·</span>
                    <span className="uppercase tracking-wider">{project.category}</span>
                    <span>·</span>
                    <span>{project.period}</span>
                  </div>

                  <h2 className="mt-3 font-serif text-3xl sm:text-4xl text-[#F5F1EA] uppercase">
                    {project.title}
                  </h2>

                  <div className="mt-1 text-sm uppercase tracking-wider text-[#B69B78] font-semibold">
                    {project.role}
                  </div>

                  {/* Summary */}
                  <p className="mt-4 text-sm sm:text-base text-[#F5F1EA]/90 leading-relaxed font-light">
                    {project.summary}
                  </p>

                  {/* Explicit Scope Disclaimer / Integrity Notice */}
                  <div className="mt-5 rounded-lg border border-[#B69B78]/20 bg-[#111317]/80 p-3.5 text-xs text-[#8E8A82] flex items-start gap-2.5">
                    <Info className="h-4 w-4 text-[#B69B78] shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{project.scopeNote}</span>
                  </div>

                  {/* Key Highlights */}
                  <div className="mt-6">
                    <span className="text-xs uppercase tracking-wider text-[#F5F1EA] font-semibold block mb-2">
                      Key Contributions &amp; Operational Deliverables:
                    </span>
                    <ul className="space-y-2 text-xs text-[#8E8A82]">
                      {project.keyHighlights.map((hl, hlIdx) => (
                        <li key={hlIdx} className="flex items-start gap-2">
                          <span className="text-[#B69B78] font-bold">—</span>
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Evidence PhotoSlot Column (5 cols) */}
                <div className="lg:col-span-5">
                  <PhotoSlot slot={project.evidenceSlot} />
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
