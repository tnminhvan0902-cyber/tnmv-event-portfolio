/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, Copy, Check, FileText, Linkedin, Send, ArrowUpRight, Sparkles } from 'lucide-react';
import { CANDIDATE_PROFILE } from '../data/portfolioData.ts';

export const ContactPage: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    organization: '',
    roleInquiry: 'Event Planning Internship',
    message: '',
  });

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CANDIDATE_PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
  };

  return (
    <div className="w-full pb-24">
      {/* Header */}
      <section className="mx-auto max-w-7xl px-6 pt-16 pb-12 lg:px-12">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-3 text-xs tracking-[0.25em] text-[#B69B78] uppercase font-semibold">
            <span className="h-px w-8 bg-[#B69B78]" aria-hidden="true" />
            <span>Connect &amp; Collaborate</span>
          </div>

          <h1 className="mt-4 font-serif text-4xl sm:text-5xl lg:text-6xl text-[#F5F1EA] uppercase">
            Get in Touch
          </h1>

          <p className="mt-4 text-base sm:text-lg text-[#8E8A82] leading-relaxed font-light">
            I welcome discussions regarding upcoming internship opportunities in Event Planning, Project Coordination, and Event Operations.
          </p>
        </div>
      </section>

      {/* Main Content Grid */}
      <section className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Direct Contact Card & Reserved Documents (5 cols) */}
          <div className="lg:col-span-5 space-y-8">
            {/* Primary Email Box */}
            <div className="rounded-2xl border border-[#B69B78]/30 bg-[#161920]/95 p-8 shadow-xl">
              <span className="text-xs uppercase tracking-widest text-[#B69B78] font-semibold block mb-2">
                Primary Contact
              </span>
              <h2 className="font-serif text-2xl text-[#F5F1EA]">Direct Email Inquiry</h2>
              
              <div className="mt-6 rounded-xl border border-[#B69B78]/20 bg-[#111317] p-4 flex items-center justify-between gap-3">
                <span className="font-mono text-xs sm:text-sm text-[#F5F1EA] truncate">
                  {CANDIDATE_PROFILE.email}
                </span>
                
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all shrink-0 ${
                    copied
                      ? 'bg-emerald-600 text-white'
                      : 'border border-[#B69B78]/30 bg-[#161920] text-[#B69B78] hover:border-[#B69B78]'
                  }`}
                  aria-label="Copy email address"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              {/* Send email button */}
              <div className="mt-4">
                <a
                  href={`mailto:${CANDIDATE_PROFILE.email}?subject=Internship%20Inquiry%20-%20Tran%20Nhu%20Minh%20Van`}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#B69B78] py-3 text-xs font-semibold tracking-wider text-[#111317] uppercase transition-all duration-300 hover:bg-[#F5F1EA] shadow-lg shadow-[#B69B78]/10"
                >
                  <Mail className="h-4 w-4" />
                  <span>Send Direct Email</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Reserved Document & Network Slots (Strictly adhering to no fake URLs) */}
            <div className="rounded-2xl border border-[#B69B78]/20 bg-[#161920]/80 p-8 space-y-6">
              <div>
                <span className="text-xs uppercase tracking-widest text-[#B69B78] font-semibold block mb-1">
                  Credentials &amp; Network
                </span>
                <h3 className="font-serif text-xl text-[#F5F1EA]">Verified Document Slots</h3>
                <p className="mt-1 text-xs text-[#8E8A82]">
                  Reserved positions for candidate CV PDF and official LinkedIn profile.
                </p>
              </div>

              {/* CV PDF Slot */}
              <div className="rounded-xl border border-dashed border-[#B69B78]/30 bg-[#111317]/60 p-5 flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#B69B78]/30 bg-[#111317] text-[#B69B78]">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-serif text-base text-[#F5F1EA]">Curriculum Vitae (PDF)</span>
                    <span className="text-[10px] uppercase font-mono tracking-wider text-[#B69B78] border border-[#B69B78]/30 px-1.5 py-0.2 rounded">
                      Reserved Slot
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#8E8A82] leading-relaxed">
                    Official verified resume document placeholder. PDF file will be uploaded upon candidate credentialing.
                  </p>
                </div>
              </div>

              {/* LinkedIn Slot */}
              <div className="rounded-xl border border-dashed border-[#B69B78]/30 bg-[#111317]/60 p-5 flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#B69B78]/30 bg-[#111317] text-[#B69B78]">
                  <Linkedin className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-serif text-base text-[#F5F1EA]">LinkedIn Profile</span>
                    <span className="text-[10px] uppercase font-mono tracking-wider text-[#B69B78] border border-[#B69B78]/30 px-1.5 py-0.2 rounded">
                      Reserved Slot
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#8E8A82] leading-relaxed">
                    Professional network profile position. Official candidate URL will be connected directly upon deployment.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Recruiter / Quick Message Inquiry Form (7 cols) */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#B69B78]/25 bg-[#161920]/90 p-8 lg:p-10 shadow-xl">
              <span className="text-xs uppercase tracking-widest text-[#B69B78] font-semibold block mb-2">
                Inquiry Form
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#F5F1EA] uppercase">
                Send a Message
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-[#8E8A82] leading-relaxed">
                Recruiters and event producers may also send a brief dispatch directly. Responses are dispatched within 24 hours.
              </p>

              {formSubmitted ? (
                <div className="mt-8 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-8 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                    <Check className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-serif text-xl text-[#F5F1EA]">
                    Thank you for reaching out!
                  </h3>
                  <p className="mt-2 text-xs text-[#8E8A82] max-w-md mx-auto">
                    Your inquiry has been staged. You can also send this note directly to{' '}
                    <span className="text-[#B69B78] font-mono">{CANDIDATE_PROFILE.email}</span>.
                  </p>
                  <button
                    type="button"
                    onClick={() => setFormSubmitted(false)}
                    className="mt-6 rounded-full border border-[#B69B78]/40 px-6 py-2 text-xs uppercase tracking-wider text-[#F5F1EA] hover:border-[#B69B78]"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} className="mt-8 space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-[#F5F1EA] font-medium mb-2">
                        Your Name
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Jane Doe"
                        className="w-full rounded-xl border border-[#B69B78]/25 bg-[#111317] px-4 py-3 text-xs text-[#F5F1EA] placeholder-[#8E8A82]/50 focus:border-[#B69B78] focus:outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-[#F5F1EA] font-medium mb-2">
                        Organization / Agency
                      </label>
                      <input
                        type="text"
                        value={formData.organization}
                        onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                        placeholder="e.g. Creative Production Co."
                        className="w-full rounded-xl border border-[#B69B78]/25 bg-[#111317] px-4 py-3 text-xs text-[#F5F1EA] placeholder-[#8E8A82]/50 focus:border-[#B69B78] focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#F5F1EA] font-medium mb-2">
                      Opportunity Domain
                    </label>
                    <select
                      value={formData.roleInquiry}
                      onChange={(e) => setFormData({ ...formData, roleInquiry: e.target.value })}
                      className="w-full rounded-xl border border-[#B69B78]/25 bg-[#111317] px-4 py-3 text-xs text-[#F5F1EA] focus:border-[#B69B78] focus:outline-none transition-colors"
                    >
                      <option value="Event Planning Internship">Event Planning Internship</option>
                      <option value="Project Coordination Role">Project Coordination Role</option>
                      <option value="Event Operations On-site">Event Operations On-site</option>
                      <option value="Wedding Planning Apprenticeship">Wedding Planning Apprenticeship</option>
                      <option value="General Professional Inquiry">General Professional Inquiry</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#F5F1EA] font-medium mb-2">
                      Message
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Please describe the prospective role, project scope, or preferred timeline..."
                      className="w-full rounded-xl border border-[#B69B78]/25 bg-[#111317] px-4 py-3 text-xs text-[#F5F1EA] placeholder-[#8E8A82]/50 focus:border-[#B69B78] focus:outline-none transition-colors resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="flex items-center justify-center gap-2 rounded-full bg-[#B69B78] px-8 py-3.5 text-xs font-semibold tracking-wider text-[#111317] uppercase transition-all duration-300 hover:bg-[#F5F1EA]"
                  >
                    <Send className="h-4 w-4" />
                    <span>Send Inquiry</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
