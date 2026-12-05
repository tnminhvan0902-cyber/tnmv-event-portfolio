/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronRight, Sparkles, Building, Calendar, Award } from 'lucide-react';
import { PageId, CaseStudyData } from '../types.ts';
import { CASE_STUDIES } from '../data/portfolioData.ts';
import { PhotoSlot } from '../components/PhotoSlot.tsx';

interface ExperienceDetailPageProps {
  caseStudySlug: 'tba' | 'uehg' | 'choo';
  onNavigate: (pageId: PageId) => void;
}

export const ExperienceDetailPage: React.FC<ExperienceDetailPageProps> = ({
  caseStudySlug,
  onNavigate,
}) => {
  const caseStudy = CASE_STUDIES.find((c) => c.slug === caseStudySlug) || CASE_STUDIES[0];

  // For UEH Guitar Club sub-project interaction
  const [activeSubProjectId, setActiveSubProjectId] = useState<string>(
    caseStudy.subProjects?.[0]?.id || ''
  );

  const activeSubProject = caseStudy.subProjects?.find(
    (p) => p.id === activeSubProjectId
  );

  return (
    <div className="w-full pb-24">
      {/* 1. HERO SECTION & BREADCRUMB */}
      <section className="mx-auto max-w-7xl px-6 pt-12 pb-16 lg:px-12">
        {/* Navigation Breadcrumb / Back button */}
        <div className="flex items-center justify-between pb-8 border-b border-[#B69B78]/15">
          <button
            type="button"
            onClick={() => onNavigate('experience')}
            className="group inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#B69B78] hover:text-[#F5F1EA] transition-colors"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            <span>Back to Experience</span>
          </button>

          <div className="flex items-center gap-2 text-xs font-mono text-[#8E8A82]">
            <span>EXPERIENCE</span>
            <span>/</span>
            <span className="text-[#B69B78]">{caseStudy.number}</span>
          </div>
        </div>

        {/* Hero Title Block */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-xs tracking-[0.25em] text-[#B69B78] uppercase font-semibold">
              <span>{caseStudy.number} · {caseStudy.period}</span>
            </div>

            <h1 className="mt-3 font-serif text-4xl sm:text-5xl lg:text-6xl text-[#F5F1EA] uppercase leading-[1.08]">
              {caseStudy.company}
            </h1>

            <p className="mt-2 text-base sm:text-lg text-[#B69B78] uppercase tracking-wider font-medium">
              {caseStudy.role}
            </p>

            <p className="mt-6 text-lg sm:text-xl text-[#F5F1EA]/90 font-light leading-relaxed">
              {caseStudy.tagline}
            </p>

            {/* Confirmed metric badge */}
            <div className="mt-6 inline-flex items-center gap-3 rounded-lg border border-[#B69B78]/25 bg-[#161920] px-4 py-2.5 text-xs text-[#B69B78] font-mono">
              <span className="h-2 w-2 rounded-full bg-[#B69B78]" />
              <span>{caseStudy.keyMetric}</span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <PhotoSlot slot={caseStudy.heroSlot} />
          </div>
        </div>
      </section>

      {/* SPECIAL INTERACTIVE SECTION FOR UEH GUITAR CLUB SUB-PROJECTS */}
      {caseStudy.subProjects && caseStudy.subProjects.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 pb-16 lg:px-12">
          <div className="rounded-2xl border border-[#B69B78]/30 bg-[#161920]/95 p-8 lg:p-12 shadow-xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#B69B78]/15">
              <div>
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#B69B78] font-semibold">
                  Featured Projects
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl text-[#F5F1EA] uppercase mt-1">
                  Featured 2026 Projects
                </h3>
                <p className="mt-1 text-xs text-[#8E8A82]">
                  Two featured projects coordinated under UEH Guitar Club Event Department leadership.
                </p>
              </div>

              {/* Sub-project interactive tabs */}
              <div className="flex items-center gap-2 p-1.5 rounded-xl border border-[#B69B78]/25 bg-[#111317]">
                {caseStudy.subProjects.map((sub) => {
                  const isActive = sub.id === activeSubProjectId;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setActiveSubProjectId(sub.id)}
                      className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded-lg transition-all whitespace-nowrap ${
                        isActive
                          ? 'bg-[#B69B78] text-[#111317] shadow-md'
                          : 'text-[#F5F1EA]/80 hover:text-[#B69B78]'
                      }`}
                      aria-pressed={isActive}
                    >
                      {sub.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Sub-Project Content */}
            {activeSubProject && (
              <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-7">
                  <div className="flex items-center gap-3 text-xs text-[#B69B78] font-mono">
                    <span>{activeSubProject.badge}</span>
                    <span>·</span>
                    <span className="text-white font-semibold">{activeSubProject.metric}</span>
                  </div>

                  <h4 className="mt-2 font-serif text-2xl text-[#F5F1EA] uppercase">
                    {activeSubProject.name}
                  </h4>
                  
                  <p className="text-xs uppercase tracking-wider text-[#B69B78] mt-1 font-medium">
                    {activeSubProject.role}
                  </p>

                  <p className="mt-4 text-sm text-[#8E8A82] leading-relaxed">
                    {activeSubProject.description}
                  </p>

                  <div className="mt-6">
                    <span className="text-xs uppercase tracking-wider text-[#F5F1EA] font-semibold block mb-2">
                      Key Responsibilities &amp; Direct Actions:
                    </span>
                    <ul className="space-y-2 text-xs text-[#8E8A82]">
                      {activeSubProject.keyResponsibilities.map((resp, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-[#B69B78] shrink-0 font-bold">—</span>
                          <span>{resp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6">
                    <span className="text-xs uppercase tracking-wider text-[#F5F1EA] font-semibold block mb-2">
                      Operational Highlights:
                    </span>
                    <ul className="space-y-2 text-xs text-[#8E8A82]">
                      {activeSubProject.operationalHighlights.map((hl, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-[#B69B78] shrink-0 font-bold">✓</span>
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="lg:col-span-5 flex flex-col gap-4">
                  {activeSubProject.evidenceSlots.map((slot) => (
                    <PhotoSlot key={slot.id} slot={slot} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 2. OVERVIEW */}
      <section className="mx-auto max-w-7xl px-6 py-12 lg:px-12 border-t border-[#B69B78]/15">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4">
            <span className="text-xs tracking-[0.25em] text-[#B69B78] uppercase font-semibold">
              01 / Framework
            </span>
            <h2 className="mt-1 font-serif text-3xl text-[#F5F1EA] uppercase">
              Project Overview
            </h2>
          </div>
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
            <div className="rounded-xl border border-[#B69B78]/15 bg-[#161920] p-5">
              <span className="text-[#B69B78] uppercase tracking-wider font-semibold block mb-2">
                Context &amp; Setting
              </span>
              <p className="text-[#8E8A82] leading-relaxed">{caseStudy.overview.context}</p>
            </div>
            <div className="rounded-xl border border-[#B69B78]/15 bg-[#161920] p-5">
              <span className="text-[#B69B78] uppercase tracking-wider font-semibold block mb-2">
                Operational Scope
              </span>
              <p className="text-[#8E8A82] leading-relaxed">{caseStudy.overview.scope}</p>
            </div>
            <div className="rounded-xl border border-[#B69B78]/15 bg-[#161920] p-5">
              <span className="text-[#B69B78] uppercase tracking-wider font-semibold block mb-2">
                Stakeholders &amp; Teams
              </span>
              <p className="text-[#8E8A82] leading-relaxed">{caseStudy.overview.stakeholders}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. MY ROLE & RESPONSIBILITIES */}
      <section className="mx-auto max-w-7xl px-6 py-12 lg:px-12 border-t border-[#B69B78]/15">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4">
            <span className="text-xs tracking-[0.25em] text-[#B69B78] uppercase font-semibold">
              02 / Execution
            </span>
            <h2 className="mt-1 font-serif text-3xl text-[#F5F1EA] uppercase">
              My Role &amp; Responsibilities
            </h2>
          </div>
          <div className="lg:col-span-8">
            <h3 className="font-serif text-xl text-[#F5F1EA] mb-4">
              {caseStudy.roleAndResponsibilities.title}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {caseStudy.roleAndResponsibilities.items.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#B69B78]/15 bg-[#161920] p-5 flex items-start gap-3"
                >
                  <span className="font-mono text-xs text-[#B69B78] font-bold">
                    0{idx + 1}.
                  </span>
                  <span className="text-xs text-[#8E8A82] leading-relaxed">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. PLANNING / PROCESS */}
      <section className="mx-auto max-w-7xl px-6 py-12 lg:px-12 border-t border-[#B69B78]/15">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4">
            <span className="text-xs tracking-[0.25em] text-[#B69B78] uppercase font-semibold">
              03 / Methodology
            </span>
            <h2 className="mt-1 font-serif text-3xl text-[#F5F1EA] uppercase">
              Planning &amp; Process
            </h2>
          </div>
          <div className="lg:col-span-8 space-y-4">
            {caseStudy.planningProcess.phases.map((phase, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#B69B78]/15 bg-[#161920] p-6 flex flex-col sm:flex-row sm:items-baseline justify-between gap-4"
              >
                <div className="sm:w-1/3">
                  <span className="font-serif text-base text-[#F5F1EA] block font-medium">
                    {phase.name}
                  </span>
                </div>
                <div className="sm:w-2/3">
                  <p className="text-xs text-[#8E8A82] leading-relaxed">
                    {phase.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CHALLENGES & SOLUTIONS */}
      <section className="mx-auto max-w-7xl px-6 py-12 lg:px-12 border-t border-[#B69B78]/15">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4">
            <span className="text-xs tracking-[0.25em] text-[#B69B78] uppercase font-semibold">
              04 / Problem Solving
            </span>
            <h2 className="mt-1 font-serif text-3xl text-[#F5F1EA] uppercase">
              Challenges &amp; Solutions
            </h2>
          </div>
          <div className="lg:col-span-8 space-y-6">
            {caseStudy.challengesAndSolutions.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#B69B78]/20 bg-[#161920] p-6 grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#612536] bg-[#612536]/20 px-2 py-0.5 rounded text-white font-semibold">
                    Challenge {idx + 1}
                  </span>
                  <p className="mt-2 text-xs text-[#F5F1EA]/90 leading-relaxed">
                    {item.challenge}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#B69B78] bg-[#B69B78]/15 px-2 py-0.5 rounded font-semibold">
                    Implemented Solution
                  </span>
                  <p className="mt-2 text-xs text-[#8E8A82] leading-relaxed">
                    {item.solution}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. OUTCOMES */}
      <section className="mx-auto max-w-7xl px-6 py-12 lg:px-12 border-t border-[#B69B78]/15">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4">
            <span className="text-xs tracking-[0.25em] text-[#B69B78] uppercase font-semibold">
              05 / Deliverables
            </span>
            <h2 className="mt-1 font-serif text-3xl text-[#F5F1EA] uppercase">
              Verified Outcomes
            </h2>
          </div>
          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {caseStudy.outcomes.metrics.map((metric, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#B69B78]/25 bg-[#161920] p-6 text-center sm:text-left"
                >
                  <span className="font-serif text-4xl text-[#B69B78] tabular-nums block">
                    {metric.value}
                  </span>
                  <span className="mt-2 block text-xs uppercase tracking-wider text-[#F5F1EA] font-medium">
                    {metric.label}
                  </span>
                  <span className="mt-1 block text-[11px] text-[#8E8A82]">
                    {metric.context}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-6 text-sm text-[#8E8A82] leading-relaxed italic border-l-2 border-[#B69B78] pl-4">
              "{caseStudy.outcomes.impactSummary}"
            </p>
          </div>
        </div>
      </section>

      {/* 7. EVIDENCE GALLERY */}
      <section className="mx-auto max-w-7xl px-6 py-12 lg:px-12 border-t border-[#B69B78]/15">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs tracking-[0.25em] text-[#B69B78] uppercase font-semibold">
              06 / Visual Proof
            </span>
            <h2 className="mt-1 font-serif text-3xl text-[#F5F1EA] uppercase">
              Evidence Gallery
            </h2>
            <p className="mt-1 text-xs text-[#8E8A82]">
              Archival photo slots reserved for project deliverables, on-site execution, and team wrap.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {caseStudy.evidenceGallery.map((slot) => (
            <PhotoSlot key={slot.id} slot={slot} />
          ))}
        </div>
      </section>

      {/* 8. REFLECTION */}
      <section className="mx-auto max-w-7xl px-6 py-12 lg:px-12 border-t border-[#B69B78]/15">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4">
            <span className="text-xs tracking-[0.25em] text-[#B69B78] uppercase font-semibold">
              07 / Growth
            </span>
            <h2 className="mt-1 font-serif text-3xl text-[#F5F1EA] uppercase">
              Professional Reflection
            </h2>
          </div>
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div className="rounded-xl border border-[#B69B78]/15 bg-[#161920] p-6">
              <span className="text-[#B69B78] uppercase tracking-wider font-semibold block mb-2">
                Core Takeaway
              </span>
              <p className="text-[#8E8A82] leading-relaxed text-sm">
                {caseStudy.reflection.keyTakeaway}
              </p>
            </div>
            <div className="rounded-xl border border-[#B69B78]/15 bg-[#161920] p-6">
              <span className="text-[#B69B78] uppercase tracking-wider font-semibold block mb-2">
                Competencies Sharpened
              </span>
              <p className="text-[#8E8A82] leading-relaxed text-sm">
                {caseStudy.reflection.skillDeveloped}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 9. NEXT EXPERIENCE */}
      <section className="mx-auto max-w-7xl px-6 pt-12 lg:px-12 border-t border-[#B69B78]/15">
        <div className="rounded-2xl border border-[#B69B78]/25 bg-gradient-to-r from-[#161920] via-[#111317] to-[#161920] p-8 lg:p-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <span className="text-xs tracking-[0.25em] text-[#B69B78] uppercase font-semibold">
              Next Experience
            </span>
            <h3 className="mt-1 font-serif text-2xl sm:text-3xl text-[#F5F1EA] uppercase">
              {caseStudy.nextCaseStudy.company}
            </h3>
            <p className="text-xs uppercase tracking-wider text-[#B69B78] mt-1">
              {caseStudy.nextCaseStudy.role}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('experience')}
              className="rounded-full border border-[#B69B78]/30 px-6 py-3 text-xs uppercase tracking-wider text-[#F5F1EA] hover:border-[#B69B78] transition-colors"
            >
              All Experiences
            </button>
            <button
              type="button"
              onClick={() => onNavigate(caseStudy.nextCaseStudy.pageId)}
              className="group inline-flex items-center gap-2 rounded-full bg-[#B69B78] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#111317] hover:bg-[#F5F1EA] transition-all shadow-md"
            >
              <span>Explore Next Experience</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
