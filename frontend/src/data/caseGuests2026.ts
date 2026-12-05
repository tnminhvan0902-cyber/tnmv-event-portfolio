import type {PhotoSlotItem} from '../types.ts';

export const NBD_GUESTS = [
  {name: 'Đội Văn nghệ Trường Đại học Kiến trúc TP.HCM', file: 'nbd-university-of-architecture-guest-poster.png'},
  {name: 'Nghệ sĩ T.R.I.', file: 'nbd-tri-guest-poster.png'},
] as const;
export const NBD_GUEST_ATTRIBUTION = "Guest selection and invitations were handled by the club's Executive Board. My responsibilities focused on Event Department preparation, coordination and show-day staff operations.";
export const RAP_GUEST_NAMES = ['CLB Guitar Trường Đại học Ngân hàng TP.HCM', 'Nghệ sĩ Chi Xê'] as const;
export const RAP_GUEST_ATTRIBUTION = "Guest selection and invitations were handled by the Executive Board. My contribution focused on event preparation, staff coordination, rehearsal readiness and show-day coordination within the Event Department's scope.";
// Owner-specified visual mapping in the final UX/UI brief; no identity inferred from faces.
export const RAP_GUEST_PHOTOS = [
  {id: 'httyt-rap-guest-ensemble', caption: RAP_GUEST_NAMES[0]},
  {id: 'rap-show-performer-fullbody', caption: RAP_GUEST_NAMES[1]},
] as const;
export const KY_PREPARATION = {duration: 'Approximately two weeks', communityDay: '12 June 2026'} as const;

export function nbdGuestPoster(guest: typeof NBD_GUESTS[number]): PhotoSlotItem {
  return {id: guest.file, src: `/media/nbd2026/guests/${guest.file}`, label: guest.name,
    caption: 'Guest poster · 25/01/2026', aspectRatio: '3:4',
    metadata: {source: 'Owner-supplied 26 November 2026 delta handoff', publicationPermission: 'confirmed', alt: `Official NBD guest poster: ${guest.name}`, focalPosition: '50% 50%'}};
}
