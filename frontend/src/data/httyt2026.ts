import manifest from './httyt2026Media.json';

export const HTTYT_MEDIA = manifest.assets;
export function httytMedia(id: string) {
  const asset = HTTYT_MEDIA.find(item => item.id === id);
  if (!asset?.available || !asset.src || !asset.localPreviewAllowed) throw new Error(`HTTYT media unavailable or awaiting context verification: ${id}`);
  return asset as typeof asset & {src: string; width: number; height: number};
}

export const HTTYT_CHAPTERS = [
  {id: 'httyt-opening', label: 'Opening'},
  {id: 'httyt-story', label: 'The Story'},
  {id: 'httyt-mong', label: 'Mộng'},
  {id: 'httyt-rap', label: 'Rạp'},
  {id: 'httyt-ky', label: 'Ký'},
  {id: 'httyt-reflection', label: 'Reflection'},
  {id: 'httyt-final-bow', label: 'Final Bow'},
] as const;

// Shared calendar scale. Mộng and Rạp deliberately overlap.
export const HTTYT_ACTS = [
  {id: 'httyt-mong', name: 'Mộng', purpose: 'Product-based fundraising', dates: '11 April – 17 May 2026', start: '2026-04-11', end: '2026-05-17'},
  {id: 'httyt-rap', name: 'Rạp', purpose: 'Workshop & Guitar Show', dates: '24 April – 23 May 2026', start: '2026-04-24', end: '2026-05-23'},
  {id: 'httyt-ky', name: 'Ký', purpose: 'Charitable outreach', dates: '12 June 2026', start: '2026-06-12', end: '2026-06-12'},
] as const;

export const MONG_RESPONSIBILITIES = [
  {title: 'Product & Location Research', items: ['Research suitable products for sale.', 'Research and evaluate sales locations.']},
  {title: 'Planning & Executive Alignment', items: ['Plan fundraising sales activity.', 'Discuss and jointly finalize the approach with the Executive Board.']},
  {title: 'Sales Targets & Team Follow-up', items: ['Set sales KPIs within my scope.', 'Encourage and follow up members’ selling activity.', 'Monitor implementation progress.']},
];
export const WORKSHOP_RESPONSIBILITIES = [
  {title: 'Activity Development', items: ['Monitor brainstorming and activity development.', 'Review activity feasibility, including keychain making.']},
  {title: 'Participant Experience', items: ['Participate in ticket-price calculations and proposals.', 'Calculate table and seating requirements.', 'Plan guest reception, arrival turns and visitor flow.']},
  {title: 'People & Readiness', items: ['Allocate and coordinate staff within my scope.', 'Follow up preparation and operational activity.']},
];
export const SHOW_RESPONSIBILITIES = [
  {title: 'Planning & Readiness', items: ['Track staff allocation.', 'Plan and monitor the timeline.', 'Review task readiness and deliverables.']},
  {title: 'Venue & Production', items: ['Venue preparation.', 'Production logistics.', 'MC-related arrangements and review.', 'Lighting rehearsal.']},
  {title: 'Rehearsal & Show Day', items: ['Track rehearsal staff.', 'Rehearsal coordination.', 'Show-day coordination.', 'Cooperate with the relevant departments.']},
];
export const KY_RESPONSIBILITIES = [
  'Pre-event planning and task allocation.',
  'Prepare plans within the Event Department’s scope.',
  'Coordinate and follow up tasks before the program.',
];
export const HTTYT_OUTCOMES = {fundraisingSalesProfit: 16614000, supportPackages: 80, encouragementPackages: 308} as const;
export const KY_VIDEO = {
  presentation: 'external' as const,
  title: 'Ký — The Final Act',
  watch: 'https://www.youtube.com/watch?v=YkvGXdScMJU',
  embed: 'https://www.youtube-nocookie.com/embed/YkvGXdScMJU?autoplay=0&controls=1&rel=0',
};

// Visual roles only. The approved responsibility arrays above remain unchanged.
export const HTTYT_RAP_WORLDS = {
  workshop: {
    title: 'Made by Hand.',
    line: 'Creative activities supported by practical planning.',
    primary: {id: 'rap-workshop-craft', caption: 'Hands-on craft activity'},
    supporting: [
      {id: 'rap-workshop-booth', caption: 'HTTYT booth and staff workspace'},
      {id: 'rap-workshop-display', caption: 'Handcrafted decorations and workshop display'},
    ],
  },
  show: {
    title: 'When the Lights Come On.',
    line: 'With BUH Guitar Club and guest Chi Xê.',
    primary: {id: 'rap-show-auditorium-wide', caption: 'The Guitar Show stage and auditorium'},
    supporting: [
      {id: 'rap-show-performer-fullbody', caption: 'A performer on the Guitar Show stage'},
      {id: 'rap-show-audience', caption: 'The Guitar Show audience'},
    ],
  },
} as const;

export const HTTYT_KY_ESSAY = {
  preparation: {id: 'ky-school-decoration', caption: 'Preparing decorations at the outreach site'},
  activities: [
    {id: 'ky-community-performance', caption: 'Music at the school'},
    {id: 'ky-team-activities', caption: 'The Organizing Team and students during activities'},
  ],
  giving: {id: 'ky-educational-gifts-01', caption: 'Educational gifts presented by the Organizing Team'},
  supporting: [
    {id: 'ky-games-flags', caption: 'Group activities with flags'},
    {id: 'ky-outdoor-games', caption: 'Games in the school courtyard'},
    {id: 'ky-educational-gifts-02', caption: 'Another educational gift presentation'},
  ],
  recap: {id: 'ky-children-community', caption: 'Students and volunteers in the school courtyard'},
  closing: {id: 'ky-community-finale', caption: 'The Ký community and Organizing Team'},
} as const;

// Copy explicitly approved in the Premium UX/UI Refinement brief.
export const HTTYT_KY_INVOLVEMENT = "My involvement focused on the preparation stage, including task allocation, planning within the Event Department's scope, and coordination with team members before the outreach trip.";
export const HTTYT_REFLECTION = [
  'Building on the experience gained from Nơi Bắt Đầu 2026, this project was an opportunity to apply earlier planning, clearer task ownership, and stronger cross-department coordination across multiple overlapping activities.',
  'It reinforced my understanding that successful event management depends not only on creative ideas, but also on structured preparation, effective delegation, and the ability to connect people and resources toward a shared purpose.',
] as const;

export const HTTYT_KY_SUPPORTING = [HTTYT_KY_ESSAY.recap, HTTYT_KY_ESSAY.activities[1], ...HTTYT_KY_ESSAY.supporting];
export const HTTYT_KY_PHOTOS = [HTTYT_KY_ESSAY.preparation, HTTYT_KY_ESSAY.activities[0], HTTYT_KY_ESSAY.giving, HTTYT_KY_ESSAY.closing, ...HTTYT_KY_SUPPORTING];
export const HTTYT_CLOSING_PHOTO = {id: 'rap-show-production-group', caption: 'HTTYT 2026 · The people behind the production'} as const;
