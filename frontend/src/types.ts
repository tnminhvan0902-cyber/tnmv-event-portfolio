/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PageId =
  | 'home'
  | 'experience'
  | 'experience/main'
  | 'experience/more'
  | 'experience/tba'
  | 'experience/uehg'
  | 'experience/uehg/nbd-2026'
  | 'experience/uehg/httyt-2026'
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
  metadata?: {
    source?: string;
    event?: string;
    year?: string;
    alt?: string;
    focalPosition?: string;
    credit?: string;
    publicationPermission?: 'confirmed' | 'pending' | 'denied';
    contributionScope?: string;
    perspective?: 'on-stage' | 'behind-scenes';
  };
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

