export interface EvidencePage {id: string; label: string; src: string; width: number; height: number; sha256: string; alt: string;}
export interface ProductionEvidence {id: string; tab: string; title: string; sourceType: 'Full supplied screenshot'; project: string; context: string; preview: EvidencePage; pages: readonly EvidencePage[]; description: string; demonstrates: readonly string[]; involvement: string; caveat: string; publicationStatus: 'owner-authorized-portfolio-document'; attribution: 'Organizing Committee planning material';}
// Exact seven-file whitelist authorized by the owner in the current art-direction brief.
// Original private storage remains blocked; public copies retain their supplied hashes.
export const NBD_EVIDENCE: readonly ProductionEvidence[] = [
  {
    "project": "Nơi Bắt Đầu 2026 — Ngược Dòng",
    "publicationStatus": "owner-authorized-portfolio-document",
    "attribution": "Organizing Committee planning material",
    "id": "task-tracking",
    "tab": "Task Tracking",
    "title": "Production Task Tracking",
    "sourceType": "Full supplied screenshot",
    "context": "Preparation: late 2025–January 2026",
    "preview": {
      "id": "1",
      "label": "Task tracker",
      "src": "/media/nbd2026/evidence/full/01-production-task-tracker-original.png",
      "width": 1831,
      "height": 712,
      "sha256": "4fde29dbc36fd14243fd848bec5451c1d0f9e5447ab0cecd1938a1d2871a1bf9",
      "alt": "Task tracker — full supplied NBD 2026 planning screenshot"
    },
    "description": "BOOTH and PERFORMANCE DAY workstreams with task ownership, supporting members, status, dates, progress, notes and related-document labels. Inspect opens the complete supplied screenshot.",
    "demonstrates": [
      "Workstream ownership and coordination",
      "Progress monitoring"
    ],
    "involvement": "I monitored Event Department workstreams, task allocation and preparations. Cross-department decisions were made with the Executive Board; sole authorship of this tracker is not established.",
    "caveat": "Preparation dates and legacy 2025 link labels are unchanged. Status/progress inconsistencies are retained; they do not establish 100% completion or on-time delivery.",
    "pages": [
      {
        "id": "1",
        "label": "Task tracker",
        "src": "/media/nbd2026/evidence/full/01-production-task-tracker-original.png",
        "width": 1831,
        "height": 712,
        "sha256": "4fde29dbc36fd14243fd848bec5451c1d0f9e5447ab0cecd1938a1d2871a1bf9",
        "alt": "Task tracker — full supplied NBD 2026 planning screenshot"
      }
    ]
  },
  {
    "project": "Nơi Bắt Đầu 2026 — Ngược Dòng",
    "publicationStatus": "owner-authorized-portfolio-document",
    "attribution": "Organizing Committee planning material",
    "id": "show-rundown",
    "tab": "Show Rundown",
    "title": "Show Rundown & Sequence",
    "sourceType": "Full supplied screenshot",
    "context": "Planned show sequence",
    "preview": {
      "id": "2",
      "label": "Show rundown",
      "src": "/media/nbd2026/evidence/full/02-show-rundown-original.png",
      "width": 1854,
      "height": 763,
      "sha256": "11e2708a3ff440c06d3f29012fdce072f15848c3858d740b2e77a4359ce6bbc1",
      "alt": "Show rundown — full supplied NBD 2026 planning screenshot"
    },
    "description": "Planned times and durations alongside the agenda, MC script, personnel, equipment, backline, logistics and LED requirements. These should not be interpreted as verified timestamps of live execution.",
    "demonstrates": [
      "Show sequencing",
      "Timing and operational coordination"
    ],
    "involvement": "I coordinated overall event staff on show day using prepared staffing plans and on-site communication. Authorship of the rundown is not established.",
    "caveat": "Full supplied screenshot; the source spreadsheet was not provided. Planned times are not verified execution timestamps.",
    "pages": [
      {
        "id": "2",
        "label": "Show rundown",
        "src": "/media/nbd2026/evidence/full/02-show-rundown-original.png",
        "width": 1854,
        "height": 763,
        "sha256": "11e2708a3ff440c06d3f29012fdce072f15848c3858d740b2e77a4359ce6bbc1",
        "alt": "Show rundown — full supplied NBD 2026 planning screenshot"
      }
    ]
  },
  {
    "project": "Nơi Bắt Đầu 2026 — Ngược Dòng",
    "publicationStatus": "owner-authorized-portfolio-document",
    "attribution": "Organizing Committee planning material",
    "id": "risk-preparedness",
    "tab": "Risk Preparedness",
    "title": "Risk Preparedness",
    "sourceType": "Full supplied screenshot",
    "context": "Pre-event contingency planning",
    "preview": {
      "id": "3",
      "label": "Risk register",
      "src": "/media/nbd2026/evidence/full/03-risk-register-original.png",
      "width": 1444,
      "height": 697,
      "sha256": "422fe8a4bdaaf6c537b1c64dffe8b831a416f4489f763ce50599c48411017280",
      "alt": "Risk register — full supplied NBD 2026 planning screenshot"
    },
    "description": "The supplied risk register records categories, potential consequences, contingency preparation and responsible teams across staffing, logistics and other operational workstreams. The complete available screenshot is retained. Risk identification is evidence of advance planning, not a claim that a listed incident occurred.",
    "demonstrates": [
      "Risk anticipation",
      "Contingency readiness"
    ],
    "involvement": "My confirmed scope covered reviewing relevant Event Department deliverables and preparations. Direct authorship of this risk register is not established.",
    "caveat": "Risk planning, not an incident report or a claim that I personally resolved these scenarios.",
    "pages": [
      {
        "id": "3",
        "label": "Risk register",
        "src": "/media/nbd2026/evidence/full/03-risk-register-original.png",
        "width": 1444,
        "height": 697,
        "sha256": "422fe8a4bdaaf6c537b1c64dffe8b831a416f4489f763ce50599c48411017280",
        "alt": "Risk register — full supplied NBD 2026 planning screenshot"
      }
    ]
  },
  {
    "project": "Nơi Bắt Đầu 2026 — Ngược Dòng",
    "publicationStatus": "owner-authorized-portfolio-document",
    "attribution": "Organizing Committee planning material",
    "id": "staff-deployment",
    "tab": "Staff Deployment",
    "title": "Staff Deployment & Area Coordination",
    "sourceType": "Full supplied screenshot",
    "context": "One HR Map supplied as three screenshots",
    "preview": {
      "id": "4",
      "label": "HR Map · Upper layout",
      "src": "/media/nbd2026/evidence/full/04-hr-map-upper-original.png",
      "width": 1771,
      "height": 795,
      "sha256": "6151eed0984f034ccf1d27744c95c490a56f2701348d3b12c4f1f16cb0663c8a",
      "alt": "HR Map · Upper layout — full supplied NBD 2026 planning screenshot"
    },
    "description": "Three supplied screenshots form one HR Map: upper layout, lower layout, and legend with flow instructions. Together they record functional areas, staff assignments and coordination arrangements. The viewer keeps all three segments together and preserves the original names, positions and descriptions.",
    "demonstrates": [
      "Staff coverage",
      "Area coordination"
    ],
    "involvement": "I coordinated the event’s staff on show day using pre-established HR Maps. Decisions spanning departments remained collaborative with the Executive Board.",
    "caveat": "One document in three original segments. Names, assigned positions and movement instructions are retained under the owner’s current authorization.",
    "pages": [
      {
        "id": "4",
        "label": "HR Map · Upper layout",
        "src": "/media/nbd2026/evidence/full/04-hr-map-upper-original.png",
        "width": 1771,
        "height": 795,
        "sha256": "6151eed0984f034ccf1d27744c95c490a56f2701348d3b12c4f1f16cb0663c8a",
        "alt": "HR Map · Upper layout — full supplied NBD 2026 planning screenshot"
      },
      {
        "id": "5",
        "label": "HR Map · Lower layout",
        "src": "/media/nbd2026/evidence/full/05-hr-map-lower-original.png",
        "width": 1768,
        "height": 799,
        "sha256": "33e934c7f1c10569acea033727af4910ca780b40288c737bc7ab1a23426d7062",
        "alt": "HR Map · Lower layout — full supplied NBD 2026 planning screenshot"
      },
      {
        "id": "6",
        "label": "HR Map · Legend & flows",
        "src": "/media/nbd2026/evidence/full/06-hr-map-legend-original.png",
        "width": 417,
        "height": 666,
        "sha256": "0161958ccec6cc5fea87298be65991eeba64861e921e32fa64faf318cda8f7df",
        "alt": "HR Map · Legend & flows — full supplied NBD 2026 planning screenshot"
      }
    ]
  },
  {
    "project": "Nơi Bắt Đầu 2026 — Ngược Dòng",
    "publicationStatus": "owner-authorized-portfolio-document",
    "attribution": "Organizing Committee planning material",
    "id": "technical-cues",
    "tab": "Technical Cues",
    "title": "Technical Cue Coordination",
    "sourceType": "Full supplied screenshot",
    "context": "Supporting production reference",
    "preview": {
      "id": "7",
      "label": "Lighting cue sheet",
      "src": "/media/nbd2026/evidence/full/07-lighting-cue-sheet-original.png",
      "width": 1876,
      "height": 703,
      "sha256": "42b37ee08091d9a90b1991327cfc856291d8fb927e9f0d27a6320152486fcb61",
      "alt": "Lighting cue sheet — full supplied NBD 2026 planning screenshot"
    },
    "description": "The supplied technical cue sheet connects performance flow, concepts, colour intentions and timecodes with fixture instructions and notes. Inspect shows the complete available screenshot, including its original lyric and performer-reference columns. This is an Organizing Committee production reference, not an exclusive authorship claim.",
    "demonstrates": [
      "Technical cue literacy",
      "Production coordination context"
    ],
    "involvement": "This is a supporting Organizing Committee production reference. My confirmed scope covered coordination and relevant Event Department deliverables; cue-sheet authorship and full lighting approval are not established.",
    "caveat": "Original lyrics and personal names are visible. Separate third-party clearance is not established; cue-sheet authorship and full lighting approval are not inferred.",
    "pages": [
      {
        "id": "7",
        "label": "Lighting cue sheet",
        "src": "/media/nbd2026/evidence/full/07-lighting-cue-sheet-original.png",
        "width": 1876,
        "height": 703,
        "sha256": "42b37ee08091d9a90b1991327cfc856291d8fb927e9f0d27a6320152486fcb61",
        "alt": "Lighting cue sheet — full supplied NBD 2026 planning screenshot"
      }
    ]
  }
];
