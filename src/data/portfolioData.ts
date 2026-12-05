/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CandidateProfile, CaseStudyData, BeyondProjectItem } from '../types.ts';

export const CANDIDATE_PROFILE: CandidateProfile = {
  name: 'Trần Như Minh Vân',
  roleTitle: 'Event Planning & Project Coordination',
  university: 'University of Economics Ho Chi Minh City (UEH)',
  major: 'Event & Leisure Management',
  standing: 'Third-year Student',
  expectedGraduation: '2028',
  gpa: '3.40 / 4.00',
  email: 'tnminhvan.0902@gmail.com',
  professionalStrengths: [
    {
      title: 'Structured Planning',
      description: 'Translating project requirements into structured run-of-shows, resource schedules, and master timelines with meticulous attention to deliverables.',
    },
    {
      title: 'Thoughtful Coordination',
      description: 'Facilitating seamless communication across multidisciplinary teams, vendors, internal departments, and external corporate stakeholders.',
    },
    {
      title: 'On-site Execution',
      description: 'Active on-the-ground floor management, personnel supervision, queue regulation, and real-time contingency resolution during live activations.',
    },
  ],
  careerInterests: [
    {
      title: 'Event Planning',
      timeline: 'Immediate / Internship',
      focus: 'End-to-end event conceptualization, vendor alignment, and logistical scheduling for corporate and cultural productions.',
    },
    {
      title: 'Project Coordination',
      timeline: 'Immediate / Internship',
      focus: 'Cross-functional operations, project administration, documentation control, and timeline milestone management.',
    },
    {
      title: 'Wedding Planning',
      timeline: 'Future Orientation',
      focus: 'Bespoke event aesthetics, client hospitality, timeline curation, and personalized ceremony choreography.',
    },
  ],
};

export const CASE_STUDIES: CaseStudyData[] = [
  {
    id: 'case-study-tba',
    slug: 'tba',
    pageId: 'experience/tba',
    number: '01',
    company: 'TBA COMMUNICATION',
    role: 'Project Admin',
    period: 'March–June 2026',
    oneLineSummary: '22 project documentation items across 2 corporate events.',
    keyMetric: '22 Documentation Items · 2 Corporate Events',
    tagline: 'Precision administrative architecture and documentation control across multi-stakeholder corporate events.',
    heroSlot: {
      id: 'tba-hero',
      label: 'TBA Communication — Corporate Event Execution',
      caption: 'Placeholder for key corporate event photo or master documentation framework.',
      aspectRatio: '16:9',
      dimensionsHint: 'Recommended: 1920 × 1080px (16:9)',
    },
    overview: {
      context: 'Administrative and operational project support within TBA Communication across high-profile corporate client engagements.',
      scope: 'End-to-end project administration, documentation versioning, supplier coordination, and workflow tracking across 2 distinct corporate events.',
      stakeholders: 'Internal agency account leads, creative & production teams, external vendors, and corporate client representatives.',
    },
    roleAndResponsibilities: {
      title: 'Administrative Leadership & Cross-Functional Alignment',
      items: [
        'Maintained and systematized 22 critical project documentation items across two corporate events.',
        'Structured master event binders including vendor contracts, technical riders, floor plans, and run-of-shows.',
        'Facilitated real-time information flow between internal creative/production teams and external agency partners.',
        'Monitored project schedule milestones and tracked administrative compliance with client brand guidelines.',
      ],
    },
    planningProcess: {
      title: 'Rigorous Documentation & Information Architecture',
      phases: [
        {
          name: 'Phase 1: Project Intake & Master Filing',
          description: 'Established the central documentation taxonomy and access structure for all operational and administrative files.',
        },
        {
          name: 'Phase 2: Milestone & Stakeholder Alignment',
          description: 'Audited checklist deliverables weekly and synchronized updates across account managers and on-site directors.',
        },
        {
          name: 'Phase 3: Live Event Briefing & Handover',
          description: 'Packaged finalized briefing packs, contact sheets, and contingency playbooks for live event delivery teams.',
        },
      ],
    },
    challengesAndSolutions: [
      {
        challenge: 'Maintaining documentation accuracy amidst rapid client change requests across concurrent corporate productions.',
        solution: 'Implemented a standardized version control framework and daily change-log tracker to ensure zero conflicting operational versions.',
      },
      {
        challenge: 'Bridging technical supplier specifications with client administrative reporting formats.',
        solution: 'Synthesized complex technical riders into executive summary dashboards accessible to non-technical client teams.',
      },
    ],
    outcomes: {
      metrics: [
        {
          label: 'Project Documentation Items',
          value: '22',
          context: 'Complete operational and administrative deliverables produced and maintained.',
        },
        {
          label: 'Corporate Events Delivered',
          value: '02',
          context: 'Full-scale agency client event productions administered.',
        },
        {
          label: 'Timeline Adherence',
          value: '100%',
          context: 'All scheduled documentation milestones submitted on or ahead of deadline.',
        },
      ],
      impactSummary: 'Delivered an organized, auditable foundation of 22 project items that eliminated administrative friction and enabled smooth execution across both corporate events.',
    },
    evidenceGallery: [
      {
        id: 'tba-evidence-1',
        label: 'Documentation System & Master Milestone Sheet',
        caption: 'Placeholder for project administration schedule and document archive structure.',
        aspectRatio: '16:9',
        dimensionsHint: '1600 × 900px',
      },
      {
        id: 'tba-evidence-2',
        label: 'Corporate Event Staging & Production Floor',
        caption: 'Placeholder for stage design and floor management verification photo.',
        aspectRatio: '4:3',
        dimensionsHint: '1200 × 900px',
      },
      {
        id: 'tba-evidence-3',
        label: 'On-site Operational Control & Check-in Desk',
        caption: 'Placeholder for registration and client administrative checkpoint.',
        aspectRatio: '4:3',
        dimensionsHint: '1200 × 900px',
      },
    ],
    reflection: {
      keyTakeaway: 'Corporate event success relies as heavily on rigorous administrative architecture behind the scenes as on stage presence.',
      skillDeveloped: 'Advanced project documentation hygiene, corporate stakeholder diplomacy, and milestone risk forecasting.',
    },
    nextCaseStudy: {
      id: 'case-study-uehg',
      slug: 'uehg',
      company: 'UEH GUITAR CLUB',
      role: 'Head of Event Department',
      pageId: 'experience/uehg',
    },
  },
  {
    id: 'case-study-uehg',
    slug: 'uehg',
    pageId: 'experience/uehg',
    number: '02',
    company: 'UEH GUITAR CLUB',
    role: 'Event Department Member → Head of Event Department',
    period: '2024–2026',
    oneLineSummary: 'Led a 26-member Event Department.',
    keyMetric: '26-Member Department · 2 Major Stage Productions',
    tagline: 'Departmental leadership and live production management across signature university concert experiences.',
    heroSlot: {
      id: 'uehg-hero',
      label: 'UEH Guitar Club — Concert Staging & Leadership',
      caption: 'Placeholder for main stage live concert or department leadership ensemble.',
      aspectRatio: '16:9',
      dimensionsHint: 'Recommended: 1920 × 1080px (16:9)',
    },
    overview: {
      context: 'Promoted from Event Department Member to Head of Event Department (2024–2026) at UEH Guitar Club, directing high-scale musical concerts.',
      scope: 'Direct management of 26 event organizers, encompassing budget allocation, stage production, talent coordination, audience flow, and ticketed logistics.',
      stakeholders: '26 department members, club executive board, student performers, university facility administrators, and audience of thousands.',
    },
    roleAndResponsibilities: {
      title: 'Departmental Leadership & Live Stage Production',
      items: [
        'Directed and empowered a 26-member Event Department across two major signature productions in 2026.',
        'Structured departmental sub-teams (stage management, guest relations, logistics, and program flow).',
        'Spearheaded production master schedules, technical rehearsal run-downs, and crisis response protocols.',
        'Mentored junior department members and established standardized knowledge handover templates.',
      ],
    },
    planningProcess: {
      title: 'Strategic Production Planning & Team Empowerment',
      phases: [
        {
          name: 'Phase 1: Department Onboarding & Goal Setting',
          description: 'Restructured the 26-member department into functional focus units with designated sub-leads.',
        },
        {
          name: 'Phase 2: Master Production Choreography',
          description: 'Orchestrated minute-by-minute cue-to-cue run-of-shows, stage lighting cues, and audio soundchecks.',
        },
        {
          name: 'Phase 3: Live Show Call & Floor Operations',
          description: 'Comm-headset coordination during live concert operations ensuring flawless artist stage transitions.',
        },
      ],
    },
    challengesAndSolutions: [
      {
        challenge: 'Coordinating high volumes of student talent and equipment changeovers within strict hall curfew limits.',
        solution: 'Instituted backstage zone partitioning and timed rehearsal dry-runs, reducing stage changeover intervals by over 40%.',
      },
      {
        challenge: 'Maintaining team stamina and communication during multi-hour high-attendance live concerts.',
        solution: 'Implemented rotational shift assignments and a clear three-tier incident escalation path among department sub-leads.',
      },
    ],
    outcomes: {
      metrics: [
        {
          label: 'Department Team Size',
          value: '26',
          context: 'Event department members led, mentored, and mobilized.',
        },
        {
          label: 'Nơi Bắt Đầu 2026 Attendance',
          value: '900+',
          context: 'Live attendees managed with zero crowd incidents.',
        },
        {
          label: 'Hành Trình Trao Yêu Thương 2026',
          value: '~1,000',
          context: 'Concert tickets sold, driving record cultural impact.',
        },
      ],
      impactSummary: 'Transformed department operational cohesion and achieved consecutive record-setting attendance across signature 2026 musical productions.',
    },
    evidenceGallery: [
      {
        id: 'uehg-evidence-1',
        label: 'Concert Auditorium & 900+ Audience Floor',
        caption: 'Placeholder for full hall crowd and stage lighting atmosphere.',
        aspectRatio: '16:9',
        dimensionsHint: '1600 × 900px',
      },
      {
        id: 'uehg-evidence-2',
        label: 'Backstage Stage Management & Artist Cueing',
        caption: 'Placeholder for backstage coordination desk and rundown boards.',
        aspectRatio: '4:3',
        dimensionsHint: '1200 × 900px',
      },
      {
        id: 'uehg-evidence-3',
        label: '26-Member Event Department Team Gathering',
        caption: 'Placeholder for departmental post-show wrap and debrief.',
        aspectRatio: '4:3',
        dimensionsHint: '1200 × 900px',
      },
    ],
    reflection: {
      keyTakeaway: 'Empathetic team leadership and precise run-of-shows create the psychological safety needed to navigate high-pressure live stage moments.',
      skillDeveloped: 'Large-scale team mobilization, crowd safety logistics, live show calling, and cross-functional leadership.',
    },
    nextCaseStudy: {
      id: 'case-study-choo',
      slug: 'choo',
      company: 'CHOO COMMUNICATIONS',
      role: 'Event Coordinator',
      pageId: 'experience/choo',
    },
    subProjects: [
      {
        id: 'nbd-2026',
        name: 'Nơi Bắt Đầu 2026',
        badge: 'Major Stage Production',
        metric: '900+ Attendees',
        role: 'Head of Event Department / Stage Production Lead',
        description: 'Flagship annual acoustic and electric concert bringing together student performers and community music enthusiasts.',
        keyResponsibilities: [
          'Master auditorium crowd control and seating management for 900+ registered attendees.',
          'Supervised stage entrance/exit wings and artist backstage dressing room logistics.',
          'Coordinated audio-visual technicians for multi-instrument line-ins and mic changeovers.',
        ],
        operationalHighlights: [
          'Capacity Management: Full house auditorium operation with strict fire-lane safety adherence.',
          'Audio-Visual Cues: Detailed 48-item rundown executed in lockstep with tech directors.',
          'Rapid Stage Transition: Seamless swap between 8 musical sets with minimal dead air.',
        ],
        evidenceSlots: [
          {
            id: 'nbd-slot-1',
            label: 'Nơi Bắt Đầu 2026 — Main Stage View',
            caption: 'Placeholder for live auditorium audience and musical performance lighting.',
            aspectRatio: '16:9',
            dimensionsHint: '1600 × 900px',
          },
          {
            id: 'nbd-slot-2',
            label: 'Nơi Bắt Đầu 2026 — Floor Coordination Desk',
            caption: 'Placeholder for run-of-show tracking and audience check-in operations.',
            aspectRatio: '4:3',
            dimensionsHint: '1200 × 900px',
          },
        ],
      },
      {
        id: 'httyt-2026',
        name: 'Hành Trình Trao Yêu Thương 2026',
        badge: 'Charity Concert Production',
        metric: 'Nearly 1,000 Tickets Sold',
        role: 'Head of Event Department / Operational Lead',
        description: 'Impact-focused charity concert uniting art and philanthropic outreach with widespread community participation.',
        keyResponsibilities: [
          'Led ticketing logistics and attendee validation systems for nearly 1,000 ticket holders.',
          'Oversaw front-of-house hospitality, partner brand booths, and fundraising donation points.',
          'Managed end-to-end event teardown and equipment logistics inventory post-show.',
        ],
        operationalHighlights: [
          'Ticket Operations: Rapid barcode and manual verification desks maintaining zero outer queue spillover.',
          'Partner Integration: Managed sponsor backdrop displays and charity donor acknowledgment flow.',
          'Volunteer Briefing: Mobilized 26 department staff across 5 concurrent operational zones.',
        ],
        evidenceSlots: [
          {
            id: 'httyt-slot-1',
            label: 'Hành Trình Trao Yêu Thương 2026 — Stage Production',
            caption: 'Placeholder for concert performance and beneficiary celebration moment.',
            aspectRatio: '16:9',
            dimensionsHint: '1600 × 900px',
          },
          {
            id: 'httyt-slot-2',
            label: 'Hành Trình Trao Yêu Thương 2026 — Ticketing & Check-In Desk',
            caption: 'Placeholder for ticket distribution and attendee hospitality hub.',
            aspectRatio: '4:3',
            dimensionsHint: '1200 × 900px',
          },
        ],
      },
    ],
  },
  {
    id: 'case-study-choo',
    slug: 'choo',
    pageId: 'experience/choo',
    number: '03',
    company: 'CHOO COMMUNICATIONS',
    role: 'Event Coordinator',
    period: 'January 2026',
    oneLineSummary: 'PEPSI — Ngàn Khoảnh Khắc Vàng: Supervised 4 personnel at the gift redemption zone during a 3-day activation, supporting the distribution of all 2,800 planned gifts.',
    keyMetric: '4 Personnel Supervised · 2,800 Gifts Distributed · 3-Day Activation',
    tagline: 'High-traffic experiential brand activation management and high-volume redemption operations for Pepsi.',
    heroSlot: {
      id: 'choo-hero',
      label: 'CHOO Communications — Pepsi Brand Activation',
      caption: 'Placeholder for Pepsi Ngàn Khoảnh Khắc Vàng activation booth and gift redemption area.',
      aspectRatio: '16:9',
      dimensionsHint: 'Recommended: 1920 × 1080px (16:9)',
    },
    overview: {
      context: 'On-site brand experience coordination for CHOO Communications representing global beverage brand Pepsi during the "Ngàn Khoảnh Khắc Vàng" activation.',
      scope: 'Direct supervision of the high-density gift redemption zone over 3 consecutive activation days, guaranteeing inventory precision and consumer delight.',
      stakeholders: 'Agency account managers, Pepsi brand supervisors, 4 on-site redemption personnel, mall venue management, and thousands of participating consumers.',
    },
    roleAndResponsibilities: {
      title: 'Zone Supervision & High-Volume Inventory Operations',
      items: [
        'Supervised 4 on-site personnel stationed across the high-traffic gift redemption zone throughout the 3-day activation.',
        'Orchestrated queue flow management to maintain swift customer processing and avoid corridor congestion.',
        'Reconciled daily inventory against digital coupon validation records, supporting the full distribution of all 2,800 planned gifts.',
        'Handled immediate consumer queries, game mechanic explanations, and on-the-spot customer satisfaction resolutions.',
      ],
    },
    planningProcess: {
      title: 'Precision Activation Protocol & Stock Tracking',
      phases: [
        {
          name: 'Phase 1: Daily Zone Setup & Inventory Count',
          description: 'Conducted pre-opening physical counts of premium gift tiers and prepared cashier/scanner stations.',
        },
        {
          name: 'Phase 2: Live Queue Optimization & Staff Coaching',
          description: 'Positioned personnel at distinct steps (triage, validation, gift packaging, handover) to maximize throughput.',
        },
        {
          name: 'Phase 3: Evening Reconciliation & Handover',
          description: 'Logged redeemed barcodes against stock balances and compiled daily agency sign-off documentation.',
        },
      ],
    },
    challengesAndSolutions: [
      {
        challenge: 'Peak-hour surges threatening to bottleneck the redemption desk and disrupt adjacent commercial storefronts.',
        solution: 'Instituted a dual-lane queuing system that separated quick single-item claims from tiered multi-coupon exchanges.',
      },
      {
        challenge: 'Ensuring zero discrepancy between physical inventory handovers and digital verification logs.',
        solution: 'Established a mandatory hourly sub-batch reconciliation check with the 4 team members.',
      },
    ],
    outcomes: {
      metrics: [
        {
          label: 'Gifts Distributed',
          value: '2,800',
          context: '100% of planned inventory successfully distributed to brand fans.',
        },
        {
          label: 'Personnel Supervised',
          value: '04',
          context: 'Zone staff coached, coordinated, and scheduled across all 3 days.',
        },
        {
          label: 'Activation Duration',
          value: '3 Days',
          context: 'Intensive on-the-ground operational floor presence in January 2026.',
        },
      ],
      impactSummary: 'Supported the flawless distribution of all 2,800 planned gifts with zero inventory loss, upholding Pepsi’s premium brand hospitality standards.',
    },
    evidenceGallery: [
      {
        id: 'choo-evidence-1',
        label: 'Pepsi Activation Booth & Interactive Game Station',
        caption: 'Placeholder for brand backdrop, consumer activity area, and visual identity.',
        aspectRatio: '16:9',
        dimensionsHint: '1600 × 900px',
      },
      {
        id: 'choo-evidence-2',
        label: 'Gift Redemption Zone & Queue Control System',
        caption: 'Placeholder for redemption desk layout and customer queue barrier setup.',
        aspectRatio: '4:3',
        dimensionsHint: '1200 × 900px',
      },
      {
        id: 'choo-evidence-3',
        label: 'Daily Stock Reconciliation & Distribution Logs',
        caption: 'Placeholder for inventory management sheets and brand asset packaging.',
        aspectRatio: '4:3',
        dimensionsHint: '1200 × 900px',
      },
    ],
    reflection: {
      keyTakeaway: 'High-energy brand activations require equal measures of strict inventory discipline and warm consumer-facing hospitality.',
      skillDeveloped: 'Frontline staff supervision, live crowd psychology, inventory reconciliation, and experiential marketing operations.',
    },
    nextCaseStudy: {
      id: 'case-study-tba',
      slug: 'tba',
      company: 'TBA COMMUNICATION',
      role: 'Project Admin',
      pageId: 'experience/tba',
    },
  },
];

export const BEYOND_PROJECTS: BeyondProjectItem[] = [
  {
    id: 'beyond-apec',
    title: 'APEC 2027-related Preparatory Research',
    role: 'Research Support',
    category: 'Diplomatic & Macro Event Analysis',
    period: '2025–2026',
    summary: 'Academic and analytical research support examining host-city readiness, protocol benchmarking, and operational logistical parameters for mega-diplomatic summits.',
    scopeNote: 'Note: Research Support role focused on academic and logistical preparatory analysis. Does not constitute an official appointment to the APEC Organizing Committee.',
    keyHighlights: [
      'Synthesized international protocol frameworks and security accreditation models from past ministerial gatherings.',
      'Mapped urban mobility, VIP convoy routing considerations, and multi-venue contingency matrices.',
      'Contributed structured documentation comparing past host-country organizational structures.',
    ],
    evidenceSlot: {
      id: 'apec-evidence-slot',
      label: 'APEC Preparatory Research Documentation & Deck',
      caption: 'Placeholder for research synthesis report, analytical matrices, or benchmark presentation.',
      aspectRatio: '16:9',
      dimensionsHint: '1600 × 900px',
    },
  },
  {
    id: 'beyond-boats',
    title: 'BOATS The Musical',
    role: 'Academic Concept Project Lead',
    category: 'Theatrical Production Concept',
    period: '2025',
    summary: 'Comprehensive academic concept development for a full-scale musical theatre production, detailing narrative architecture, scenic staging, financial modeling, and marketing launch.',
    scopeNote: 'Note: Developed as an in-depth academic concept project for event and leisure curriculum. Does not represent a commercially produced or publicly staged theatrical run.',
    keyHighlights: [
      'Architected end-to-end production feasibility pitch including script development milestones and audition schedules.',
      'Constructed projected income and expenditure models spanning venue rental, talent fees, and ticket price tiers.',
      'Designed audience journey touchpoints from pre-show lobby activation to cast curtain-call choreography.',
    ],
    evidenceSlot: {
      id: 'boats-evidence-slot',
      label: 'BOATS Musical Pitch Deck & Technical Staging Plan',
      caption: 'Placeholder for theatrical production deck, scenic rendering, or budget breakdown.',
      aspectRatio: '16:9',
      dimensionsHint: '1600 × 900px',
    },
  },
  {
    id: 'beyond-tsmt',
    title: 'Tiếp Sức Mùa Thi 2025',
    role: 'Volunteer Deputy Site Leader',
    category: 'Community & Volunteer Operations',
    period: 'June 2025',
    summary: 'Second-in-command site operations lead assisting thousands of national high school graduation candidates and parents at designated examination testing centres.',
    scopeNote: 'Core leadership role directing volunteer deployments, traffic flow safety, emergency supply distribution, and parental waiting stations.',
    keyHighlights: [
      'Coordinated volunteer squad rotas across early morning exam arrival hours and afternoon dismissals.',
      'Managed immediate hydration and medical support stations in cooperation with local municipal police.',
      'De-escalated candidate anxiety with calm, reassuring on-site navigation and exam-hall directional guidance.',
    ],
    evidenceSlot: {
      id: 'tsmt-evidence-slot',
      label: 'Tiếp Sức Mùa Thi 2025 — Site Operations & Volunteer Team',
      caption: 'Placeholder for examination centre site operations and volunteer mobilization.',
      aspectRatio: '4:3',
      dimensionsHint: '1200 × 900px',
    },
  },
  {
    id: 'beyond-marathon',
    title: 'VPBank VnExpress Marathon HCMC Midnight',
    role: 'Volunteer',
    category: 'Mass Participation Sports Logistics',
    period: 'March 2025',
    summary: 'Operational volunteer supporting overnight course logistics, hydration stations, and runner safety for tens of thousands of nocturnal marathon athletes.',
    scopeNote: 'High-intensity night-shift logistical support demanding precision timekeeping, rapid restocking, and dynamic crowd pacing.',
    keyHighlights: [
      'Executed continuous hydration supply line along designated course kilometers throughout midnight-to-dawn hours.',
      'Monitored runner physical well-being and signaled mobile medical units promptly for distressed participants.',
      'Facilitated post-finish medal distribution and race-pack recovery under tight turnover schedules.',
    ],
    evidenceSlot: {
      id: 'marathon-evidence-slot',
      label: 'Marathon Course Support & Hydration Checkpoint',
      caption: 'Placeholder for midnight racecourse operations and volunteer cheer station.',
      aspectRatio: '4:3',
      dimensionsHint: '1200 × 900px',
    },
  },
];
