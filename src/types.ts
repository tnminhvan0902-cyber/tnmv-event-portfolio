/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PageId =
  | 'home'
  | 'experience'
  | 'experience/tba'
  | 'experience/uehg'
  | 'experience/choo'
  | 'beyond'
  | 'about'
  | 'contact';

export interface PhotoSlotItem {
  id: string;
  label: string;
  caption?: string;
  aspectRatio: '16:9' | '4:3' | '3:4' | '1:1';
  dimensionsHint?: string;
  src?: string;
}

export interface SubProject {
  id: string;
  name: string;
  badge: string;
  metric: string;
  role: string;
  description: string;
  keyResponsibilities: string[];
  operationalHighlights: string[];
  evidenceSlots: PhotoSlotItem[];
}

export interface CaseStudyData {
  id: string;
  slug: 'tba' | 'uehg' | 'choo';
  pageId: PageId;
  number: string;
  company: string;
  role: string;
  period: string;
  oneLineSummary: string;
  keyMetric: string;
  tagline: string;
  heroSlot: PhotoSlotItem;
  overview: {
    context: string;
    scope: string;
    stakeholders: string;
  };
  roleAndResponsibilities: {
    title: string;
    items: string[];
  };
  planningProcess: {
    title: string;
    phases: {
      name: string;
      description: string;
    }[];
  };
  challengesAndSolutions: {
    challenge: string;
    solution: string;
  }[];
  outcomes: {
    metrics: {
      label: string;
      value: string;
      context: string;
    }[];
    impactSummary: string;
  };
  evidenceGallery: PhotoSlotItem[];
  reflection: {
    keyTakeaway: string;
    skillDeveloped: string;
  };
  nextCaseStudy: {
    id: string;
    slug: 'tba' | 'uehg' | 'choo';
    company: string;
    role: string;
    pageId: PageId;
  };
  subProjects?: SubProject[]; // For UEH Guitar Club
}

export interface BeyondProjectItem {
  id: string;
  title: string;
  role: string;
  category: string;
  period: string;
  summary: string;
  scopeNote: string;
  keyHighlights: string[];
  evidenceSlot: PhotoSlotItem;
}

export interface CandidateProfile {
  name: string;
  roleTitle: string;
  university: string;
  major: string;
  standing: string;
  expectedGraduation: string;
  gpa: string;
  email: string;
  professionalStrengths: {
    title: string;
    description: string;
  }[];
  careerInterests: {
    title: string;
    timeline: string;
    focus: string;
  }[];
}
