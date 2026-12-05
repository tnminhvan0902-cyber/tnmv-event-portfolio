# Experience refresh — owner verification

Reviewed the dark Experience refresh from `540b20b` against main baseline `9fa0979`. PR #3 was merged by the owner during the review. This follow-up restores an existing More Experiences introduction that was omitted when the collection header was replaced. It reuses the approved English paragraph and its existing Vietnamese translation.

## Preserved scope

- Dynamic Home, curtain/chandelier interactions and opening choreography remain unchanged.
- All case-study data, detail pages, More project narratives, BOATS proposal viewer, portraits and official CV bytes are preserved.
- The new dark image grid, image/role/period labels, direct project links and restrained hover remain in place.
- The added paragraph uses normal document flow; no navigation timing or route-controller changes were made in this follow-up.

## Technical and local browser results

From `frontend`, `npm run lint`, `npm test` and `npm run build` passed. All **88 tests passed**, with no skips in this workspace. Existing Vite configuration and large-chunk warnings remain.

[Local browser results](local-checks.json) contain 104 recorded checks/results in production Chrome on Windows:

- 1440×900 and 390×844 in EN/VI, normal and reduced motion; additional 768×1024 and 320×812 layouts.
- Three visible Main photographs, role/period labels, 22-workstream/26-member/planned-gifts qualifiers, direct case links and separate UEHG production links.
- Main/More active links and counts, restored bilingual introduction, all three project anchors and BOATS viewer open/Escape/focus restoration.
- Outgoing content stays mounted and inert until covered; the first incoming DOM sample is under the opaque dim. Reduced motion switches directly.
- Home → Experience → Home retains the same real WebGL canvas, releases the loading gate and does not replay the opening.
- Back/Forward restores the saved reading position. Rapid navigation keeps the final destination; Escape settles the pending route.
- Preserved detail routes and About's single CV thumbnail remain available. Both PDF hashes match the originals.
- No console/runtime errors, failed application resources, missing translations, broken images or horizontal viewport growth in the completed local run.

Reference images:

- [Restored introduction on desktop](more-introduction-desktop.png)
- [Restored Vietnamese introduction on mobile](more-introduction-mobile-vi.png)

## Hosting verification

The feature preview required Vercel sign-in and could not be visually reviewed through the unavailable authenticated browser tool. After the owner merged PR #3, the public production site became the target for hosted checks. Its known missing introduction is handled by this follow-up; final deployment checks are reported in the PR.

The pre-restoration production run recorded 112 results: the complete functional matrix passed with no console/runtime errors, missing translations or failed application requests; eight records identify the same known missing introduction across the viewport/language/motion matrix. Both official PDFs matched their expected SHA-256 hashes. This content omission is not counted as a passed preservation check.

Mobile checks use browser emulation. Physical devices, Safari/Firefox, audio quality and hardware FPS were not measured. No direct push to main is used; the restoration is delivered through a separate PR.
