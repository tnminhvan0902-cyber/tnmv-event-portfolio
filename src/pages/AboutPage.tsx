/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { GraduationCap, Award, Compass, Sparkles, Check, ArrowRight } from 'lucide-react';
import { PageId } from '../types.ts';
import { CANDIDATE_PROFILE } from '../data/portfolioData.ts';
import { PhotoSlot } from '../components/PhotoSlot.tsx';

interface AboutPageProps {
  onNavigate: (pageId: PageId) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="w-full pb-24">
      {/* Header */}
      <section className="mx-auto max-w-7xl px-6 pt-16 pb-12 lg:px-12">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-3 text-xs tracking-[0.25em] text-[#B69B78] uppercase font-semibold">
            <span className="h-px w-8 bg-[#B69B78]" aria-hidden="true" />
            <span>Profile &amp; Vision</span>
          </div>

          <h1 className="mt-4 font-serif text-4xl sm:text-5xl lg:text-6xl text-[#F5F1EA] uppercase">
            About Minh Vân
          </h1>

          <p className="mt-4 text-base sm:text-lg text-[#8E8A82] leading-relaxed font-light">
            An aspiring Event Planner and Project Coordinator driven by operational structure, stakeholder empathy, and high-standard on-site execution.
          </p>
        </div>
      </section>

      {/* Main Grid: Biography & Photos */}
      <section className="mx-auto max-w-7xl px-6 pb-16 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Photos (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <PhotoSlot
              slot={{
                id: 'home-portrait',
                label: 'Trần Như Minh Vân — Candidate Portrait',
                caption: 'Official professional headshot & editorial portrait.',
                aspectRatio: '3:4',
                dimensionsHint: 'Recommended: 1200 × 1600px (3:4)',
              }}
            />

            <PhotoSlot
              slot={{
                id: 'about-activity',
                label: 'Event Fieldwork & Team Coordination',
                caption: 'Slot reserved for live operations photo during briefing or floor inspection.',
                aspectRatio: '4:3',
                dimensionsHint: 'Recommended: 1200 × 900px (4:3)',
              }}
            />
          </div>

          {/* Details (7 cols) */}
          <div className="lg:col-span-7 space-y-12">
            {/* Academic Foundation */}
            <div className="rounded-2xl border border-[#B69B78]/25 bg-[#161920]/90 p-8 shadow-xl">
              <div className="flex items-center gap-3 text-xs font-mono text-[#B69B78] uppercase tracking-wider mb-2">
                <GraduationCap className="h-4 w-4" />
                <span>Academic Foundation</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#F5F1EA] uppercase">
                {CANDIDATE_PROFILE.university}
              </h2>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#B69B78]/15 text-xs">
                <div>
                  <span className="text-[#8E8A82] block">Degree &amp; Major</span>
                  <span className="text-[#F5F1EA] font-medium mt-1 block">
                    {CANDIDATE_PROFILE.major}
                  </span>
                  <span className="text-[11px] text-[#B69B78]">{CANDIDATE_PROFILE.standing}</span>
                </div>
                <div>
                  <span className="text-[#8E8A82] block">Cumulative GPA</span>
                  <span className="text-[#B69B78] font-serif text-2xl mt-0.5 block tabular-nums">
                    {CANDIDATE_PROFILE.gpa}
                  </span>
                </div>
                <div>
                  <span className="text-[#8E8A82] block">Graduation Timeline</span>
                  <span className="text-[#F5F1EA] font-medium mt-1 block">
                    Expected {CANDIDATE_PROFILE.expectedGraduation}
                  </span>
                </div>
              </div>
            </div>

            {/* Professional Strengths */}
            <div>
              <span className="text-xs tracking-[0.25em] text-[#B69B78] uppercase font-semibold block mb-2">
                Core Competencies
              </span>
              <h3 className="font-serif text-2xl text-[#F5F1EA] uppercase mb-6">
                Professional Strengths
              </h3>
              <div className="space-y-4">
                {CANDIDATE_PROFILE.professionalStrengths.map((strength, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#B69B78]/15 bg-[#161920] p-6 transition-all hover:border-[#B69B78]/40"
                  >
                    <div className="flex items-center gap-2 text-[#B69B78] font-serif text-lg">
                      <span className="font-mono text-xs text-[#B69B78]/70">0{idx + 1}.</span>
                      <span className="font-semibold">{strength.title}</span>
                    </div>
                    <p className="mt-2 text-xs sm:text-sm text-[#8E8A82] leading-relaxed">
                      {strength.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Career Interests & Trajectory */}
            <div>
              <span className="text-xs tracking-[0.25em] text-[#B69B78] uppercase font-semibold block mb-2">
                Career Trajectory
              </span>
              <h3 className="font-serif text-2xl text-[#F5F1EA] uppercase mb-6">
                Professional Interests
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {CANDIDATE_PROFILE.careerInterests.map((interest, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#B69B78]/20 bg-[#161920] p-5 flex flex-col justify-between"
                  >
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-[#B69B78] font-mono">
                        {interest.timeline}
                      </span>
                      <h4 className="mt-1 font-serif text-xl text-[#F5F1EA]">
                        {interest.title}
                      </h4>
                      <p className="mt-2 text-xs text-[#8E8A82] leading-relaxed">
                        {interest.focus}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Callout */}
            <div className="rounded-xl border border-[#B69B78]/30 bg-[#612536]/20 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="font-serif text-lg text-[#F5F1EA] block">
                  Looking for an energetic, disciplined event coordinator?
                </span>
                <span className="text-xs text-[#8E8A82]">
                  Available for upcoming event internship cycles.
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="shrink-0 rounded-full bg-[#B69B78] px-6 py-2.5 text-xs font-semibold tracking-wider text-[#111317] uppercase hover:bg-[#F5F1EA] transition-colors"
              >
                Contact Minh Vân
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
