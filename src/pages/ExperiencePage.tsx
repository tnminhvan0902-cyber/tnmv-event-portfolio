/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowRight, CheckCircle2, ChevronRight } from 'lucide-react';
import { PageId } from '../types.ts';
import { CASE_STUDIES } from '../data/portfolioData.ts';
import { PhotoSlot } from '../components/PhotoSlot.tsx';

interface ExperiencePageProps {
  onNavigate: (pageId: PageId) => void;
}

export const ExperiencePage: React.FC<ExperiencePageProps> = ({ onNavigate }) => {
  return (
    <div className="w-full">
      {/* Header */}
      <section className="mx-auto max-w-7xl px-6 pt-16 pb-12 lg:px-12">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-3 text-xs tracking-[0.25em] text-[#B69B78] uppercase font-semibold">
            <span className="h-px w-8 bg-[#B69B78]" aria-hidden="true" />
            <span>Curated Portfolio</span>
          </div>

          <h1 className="mt-4 font-serif text-4xl sm:text-5xl lg:text-6xl text-[#F5F1EA] uppercase">
            Core Experience
          </h1>

          <p className="mt-4 text-base sm:text-lg text-[#8E8A82] leading-relaxed font-light">
            Three foundational chapters across corporate agency operations, university concert leadership, and FMCG brand activation. Select any experience below for an in-depth breakdown of operational frameworks, responsibilities, and verified outcomes.
          </p>
        </div>
      </section>

      {/* 3 Main Experience Cards */}
      <section className="mx-auto max-w-7xl px-6 pb-24 lg:px-12">
        <div className="space-y-16 lg:space-y-20">
          {CASE_STUDIES.map((study) => (
            <article
              key={study.id}
              className="group relative rounded-2xl border border-[#B69B78]/25 bg-[#161920]/90 p-8 lg:p-12 transition-all duration-300 hover:border-[#B69B78]/60 shadow-xl shadow-black/20"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                {/* Visual / PhotoSlot Slot Column (5 cols) */}
                <div className="lg:col-span-5 order-2 lg:order-1">
                  <PhotoSlot
                    slot={study.heroSlot}
                    className="w-full"
                  />
                  
                  {/* Subtle Sub-projects badge for UEH Guitar Club */}
                  {study.subProjects && (
                    <div className="mt-4 flex flex-col gap-2 rounded-lg border border-[#B69B78]/20 bg-[#111317]/60 p-3.5 text-xs text-[#8E8A82]">
                      <span className="text-[10px] uppercase tracking-wider text-[#B69B78] font-semibold">
                        Featured Projects:
                      </span>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[#F5F1EA]">
                        <span>• Nơi Bắt Đầu 2026 (900+ Attendees)</span>
                        <span>• Hành Trình Trao Yêu Thương 2026 (~1,000 Tickets)</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Content Column (7 cols) */}
                <div className="lg:col-span-7 flex flex-col justify-between order-1 lg:order-2">
                  <div>
                    {/* Number & Period */}
                    <div className="flex items-center justify-between text-xs font-mono text-[#B69B78]">
                      <span className="text-sm font-semibold tracking-widest">{study.number}</span>
                      <span className="tracking-wider uppercase">{study.period}</span>
                    </div>

                    {/* Company / Organization Name */}
                    <h2 className="mt-3 font-serif text-3xl sm:text-4xl text-[#F5F1EA] uppercase transition-colors group-hover:text-[#B69B78]">
                      {study.company}
                    </h2>

                    {/* Role */}
                    <div className="mt-1.5 flex items-center gap-2 text-sm uppercase tracking-wider text-[#B69B78] font-semibold">
                      <span>{study.role}</span>
                    </div>

                    {/* One-line Summary */}
                    <p className="mt-5 text-base sm:text-lg text-[#F5F1EA]/90 leading-relaxed font-light">
                      {study.oneLineSummary}
                    </p>

                    {/* Key Metric Highlight */}
                    <div className="mt-6 inline-flex items-center gap-2 rounded-md border border-[#B69B78]/20 bg-[#111317]/50 px-3.5 py-1.5 text-xs text-[#B69B78] font-mono">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#B69B78]" />
                      <span>{study.keyMetric}</span>
                    </div>
                  </div>

                  {/* Action CTA */}
                  <div className="mt-8 pt-6 border-t border-[#B69B78]/15 flex items-center justify-between">
                    <span className="text-xs text-[#8E8A82] hidden sm:inline">
                      9-Part Experience Framework
                    </span>
                    
                    <button
                      type="button"
                      onClick={() => onNavigate(study.pageId)}
                      className="group/btn inline-flex items-center gap-3 rounded-full bg-[#B69B78] px-6 py-3 text-xs font-semibold tracking-widest text-[#111317] uppercase transition-all duration-300 hover:bg-[#F5F1EA] shadow-md shadow-[#B69B78]/10"
                    >
                      <span>Explore Experience</span>
                      <ChevronRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
