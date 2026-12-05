/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowRight, Sparkles, Calendar, Layers, ShieldCheck, Compass } from 'lucide-react';
import { PageId } from '../types.ts';
import { CANDIDATE_PROFILE, CASE_STUDIES } from '../data/portfolioData.ts';
import { PhotoSlot } from '../components/PhotoSlot.tsx';
import { StageCanvas } from '../components/stage3d/StageCanvas.tsx';

interface HomePageProps {
  onNavigate: (pageId: PageId) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  return (
    <div className="w-full">
      {/* Hero Section with Interactive 3D Cinematic Stage */}
      <section
        id="hero-3d-stage"
        className="relative min-h-[90vh] lg:min-h-[92vh] w-full flex flex-col justify-center overflow-hidden border-b border-[#B69B78]/20"
      >
        {/* Interactive 3D Stage Canvas */}
        <StageCanvas heroElementId="hero-3d-stage" />

        {/* Foreground Content Layer: Left ~38% width, right ~62% open for 3D stage */}
        <div className="relative z-10 mx-auto max-w-7xl px-6 py-16 lg:px-12 lg:py-24 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Typographic & Profile Column (~38-40% width) */}
            <div className="lg:col-span-5 flex flex-col justify-center">
              {/* Domain Kicker */}
              <div className="mb-4 inline-flex items-center gap-3 text-xs tracking-[0.25em] text-[#B69B78] uppercase font-semibold">
                <span className="h-px w-8 bg-[#B69B78]" aria-hidden="true" />
                <span>Professional Portfolio</span>
              </div>

              {/* Candidate Name */}
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-normal tracking-tight text-[#F5F1EA] uppercase leading-[1.05] drop-shadow-md">
                Trần Như <br />
                <span className="italic font-light text-[#B69B78]">Minh Vân</span>
              </h1>

              {/* Sub-headline */}
              <p className="mt-3.5 font-sans text-xs sm:text-sm tracking-[0.2em] text-[#F5F1EA]/90 uppercase font-medium">
                Event Planning &amp; Project Coordination
              </p>

              {/* Short Introduction */}
              <p className="mt-5 max-w-md text-sm sm:text-base text-[#8E8A82] leading-relaxed font-light">
                Third-year Event &amp; Leisure Management student at UEH with proven hands-on coordination across corporate activations, stage productions, and project administration. Seeking internship roles in Event Planning, Coordination, and Operations.
              </p>

              {/* Two Action Buttons */}
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate('experience')}
                  className="group flex items-center gap-2.5 rounded-full bg-[#B69B78] px-6 py-3 text-xs font-semibold tracking-widest text-[#111317] uppercase transition-all duration-300 hover:bg-[#F5F1EA] shadow-xl shadow-[#B69B78]/15"
                >
                  <span>Explore My Experience</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="flex items-center gap-2 rounded-full border border-[#B69B78]/40 bg-[#111317]/65 px-6 py-3 text-xs font-medium tracking-widest text-[#F5F1EA] uppercase transition-all duration-300 hover:border-[#B69B78] hover:bg-[#B69B78]/15"
                >
                  <span>About Me</span>
                </button>
              </div>

              {/* Academic & Future Focus markers */}
              <div className="mt-10 flex flex-wrap items-center gap-4 border-t border-[#B69B78]/20 pt-5 text-[11px] sm:text-xs text-[#8E8A82]">
                <div>
                  <span className="text-[#F5F1EA] font-medium">University:</span> UEH (GPA: 3.40/4.00)
                </div>
                <span className="text-[#B69B78]/50" aria-hidden="true">·</span>
                <div>
                  <span className="text-[#F5F1EA] font-medium">Class:</span> Class of 2028
                </div>
                <span className="text-[#B69B78]/50" aria-hidden="true">·</span>
                <div>
                  <span className="text-[#F5F1EA] font-medium">Future Horizon:</span> Wedding Planning
                </div>
              </div>
            </div>

            {/* Right ~62% space is completely dedicated to the 3D Stage */}
            <div className="hidden lg:block lg:col-span-7 pointer-events-none" aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* Verified Metrics / Proof Bar */}
      <section className="border-y border-[#B69B78]/15 bg-[#161920]/60 py-12 px-6 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center md:text-left">
            <div className="flex flex-col border-r-0 md:border-r border-[#B69B78]/15 pr-0 md:pr-6">
              <span className="font-serif text-3xl sm:text-4xl text-[#B69B78] font-normal tabular-nums">
                22
              </span>
              <span className="mt-1 text-xs uppercase tracking-wider text-[#F5F1EA] font-medium">
                Project Documentation Items
              </span>
              <span className="mt-1 text-[11px] text-[#8E8A82]">Across 2 Corporate Events (TBA)</span>
            </div>

            <div className="flex flex-col border-r-0 md:border-r border-[#B69B78]/15 pr-0 md:pr-6">
              <span className="font-serif text-3xl sm:text-4xl text-[#B69B78] font-normal tabular-nums">
                26
              </span>
              <span className="mt-1 text-xs uppercase tracking-wider text-[#F5F1EA] font-medium">
                Department Members Led
              </span>
              <span className="mt-1 text-[11px] text-[#8E8A82]">Head of Event Dept (UEH Guitar Club)</span>
            </div>

            <div className="flex flex-col border-r-0 md:border-r border-[#B69B78]/15 pr-0 md:pr-6">
              <span className="font-serif text-3xl sm:text-4xl text-[#B69B78] font-normal tabular-nums">
                900+
              </span>
              <span className="mt-1 text-xs uppercase tracking-wider text-[#F5F1EA] font-medium">
                Live Attendees Managed
              </span>
              <span className="mt-1 text-[11px] text-[#8E8A82]">Nơi Bắt Đầu 2026 Concert</span>
            </div>

            <div className="flex flex-col">
              <span className="font-serif text-3xl sm:text-4xl text-[#B69B78] font-normal tabular-nums">
                2,800
              </span>
              <span className="mt-1 text-xs uppercase tracking-wider text-[#F5F1EA] font-medium">
                Planned Gifts Distributed
              </span>
              <span className="mt-1 text-[11px] text-[#8E8A82]">Pepsi Activation (CHOO Comms)</span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Experience Teaser */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-12 lg:py-28">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-12 border-b border-[#B69B78]/15">
          <div>
            <span className="text-xs tracking-[0.25em] text-[#B69B78] uppercase font-semibold">
              Selected Experience
            </span>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl text-[#F5F1EA] uppercase">
              Core Experience
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('experience')}
            className="flex items-center gap-2 text-xs tracking-widest text-[#B69B78] uppercase hover:text-[#F5F1EA] transition-colors"
          >
            <span>View All 3 Experiences</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          {CASE_STUDIES.map((study) => (
            <div
              key={study.id}
              className="group flex flex-col justify-between rounded-xl border border-[#B69B78]/20 bg-[#161920]/80 p-6 transition-all duration-300 hover:border-[#B69B78]/60 hover:-translate-y-1"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#B69B78] font-mono">
                  <span>{study.number}</span>
                  <span>{study.period}</span>
                </div>

                <h3 className="mt-4 font-serif text-2xl text-[#F5F1EA] uppercase group-hover:text-[#B69B78] transition-colors">
                  {study.company}
                </h3>
                
                <p className="mt-1 text-xs tracking-wider text-[#B69B78] uppercase font-medium">
                  {study.role}
                </p>

                <p className="mt-4 text-xs text-[#8E8A82] leading-relaxed">
                  {study.oneLineSummary}
                </p>
              </div>

              <div className="mt-8 pt-4 border-t border-[#B69B78]/10 flex items-center justify-between">
                <span className="text-[11px] text-[#B69B78]/80 font-medium">
                  {study.keyMetric}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate(study.pageId)}
                  className="flex items-center gap-1.5 text-xs text-[#F5F1EA] group-hover:text-[#B69B78] transition-colors font-semibold"
                >
                  <span>Explore Experience</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
