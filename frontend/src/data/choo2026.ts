import manifest from './choo2026Media.json';

export interface ChooMedia {
  id: string; sourcePath: string | null; publicPath: string | null; category: string;
  resolution: {width: number; height: number} | null; aspectRatio: string | null;
  usage: string; focalPoint: {desktop: string; mobile: string}; caption: string | null;
  verificationStatus: string; publicationStatus: string; sha256: string | null;
  localPreviewAllowed?: boolean; provenance?: string;
  renderInGallery?: boolean;
  subjectVerification?: string;
}
export const CHOO_MEDIA = manifest.assets as ChooMedia[];
export function chooPhoto(id: string) {
  const photo = CHOO_MEDIA.find(item => item.id === id);
  if (!photo || photo.verificationStatus !== 'verified' || !(photo.localPreviewAllowed || ['approved-public', 'approved-local-preview'].includes(photo.publicationStatus)) || !photo.publicPath?.startsWith('/media/choo2026/') || !photo.sourcePath || !photo.caption || !photo.resolution || photo.resolution.width <= 0 || photo.resolution.height <= 0) return null;
  // A contact-sheet thumbnail cannot become a full-width hero photograph.
  if (id === 'hero' && (photo.provenance === 'contact-sheet-preview' || photo.resolution.width < 1200)) return null;
  if (id === 'personal-contribution' && !photo.subjectVerification) return null;
  return photo as ChooMedia & {publicPath: string; sourcePath: string; caption: string; resolution: {width: number; height: number}};
}
export const CHOO_AFTERMOVIE = manifest.aftermovie;
export const CHOO_CHAPTERS = [
  {id: 'choo-opening', label: 'Opening'}, {id: 'choo-campaign', label: 'Campaign'},
  {id: 'choo-experience', label: 'My Role'}, {id: 'choo-booth', label: 'Operations'},
  {id: 'choo-pressure', label: 'Under Pressure'}, {id: 'choo-reflection', label: 'Reflection'},
] as const;
export const CHOO_FACTS = {days: 3, staff: 4, pgs: 2, helpers: 2, plannedGifts: 2800, supplementaryGifts: null} as const;
export const CHOO_GIFTS = [
  {label: 'Ceramic cups', quantity: 100}, {label: 'Wristbands', quantity: 2200}, {label: 'Movie tickets', quantity: 500},
] as const;
export const CHOO_JOURNEY = [
  {id: 'participation', title: 'Participation', text: 'The visitor engages with the campaign activities.', operational: false},
  {id: 'eligibility', title: 'Eligibility', text: 'Required participation/social conditions are checked.', operational: false},
  {id: 'verification', title: 'Verification', text: "Staff verify the customer's record and relevant completion status.", operational: true},
  {id: 'redemption', title: 'Redemption', text: 'The applicable reward is selected and handed over.', operational: true},
  {id: 'completion', title: 'Completion', text: 'The redemption is marked complete in the workflow.', operational: false},
] as const;
export const CHOO_ROLE = [
  'I was Event Coordinator and participated in all activation sessions.',
  'I reported to the overall activation lead and supervised four assigned staff members: two PGs and two helpers.',
  'Staffing allocation was already established; I supervised its implementation.',
] as const;
export const CHOO_STAFF = [
  {title: '2 PGs', text: 'PGs handled guest-facing tasks including eligibility verification, application guidance and gift handover according to assigned roles.'},
  {title: '2 helpers', text: 'The helpers supported physical setup and resource movement, and assisted with guest guidance/app support during high-traffic periods.'},
] as const;
export const CHOO_OPERATIONS = [
  {title: 'Receive', text: 'Receiving giveaway inventory.'},
  {title: 'Count', text: 'Physically counting items with helpers.'},
  {title: 'Reconcile', text: 'Reconciling received quantities with the designated stock custodian.'},
  {title: 'Distribute', text: 'Monitoring the availability of giveaway items.'},
  {title: 'Report', text: "Photographing handovers as operational evidence. Communicating operational updates and issues through the team's Zalo coordination channel."},
] as const;
export const CHOO_PRESSURE_ACTIONS = [
  {title: 'Additional personnel', text: 'I recognized that the assigned frontline team required more support and proactively requested additional personnel from the overall activation lead. The request was approved and additional staff arrived to support the redemption area.'},
  {title: 'Device continuity', text: 'Staff phones used for operational procedures began running out of battery. I sourced portable chargers from available contacts and coordinated charging rotations to maintain device availability for the team.'},
  {title: 'Guest communication', text: 'I continued explaining participation and redemption requirements, supporting visitors, and introducing the campaign to international guests.'},
] as const;
export const CHOO_ESCALATION = 'Crowding, stock availability and other operational concerns were communicated to the activation lead rather than independently making decisions outside my authority.';
export const CHOO_REFLECTION = [
  'Working in a commercial agency activation introduced me to more structured operational workflows, direct customer interaction, resource accountability, escalation and rapid response under pressure.',
  "One of the most memorable aspects was CHOO's daily debrief practice, where the team discussed challenges and adjusted subsequent operations.",
] as const;
