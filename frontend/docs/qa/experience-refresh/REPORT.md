# Experience refresh QA

Reviewed 5 December 2026, on `feat/experience-navigation-refresh`, based on current `main` at `9fa0979`. The earlier landing and owner mobile overflow fix are included.

## Delivered behavior

- Dark image-led Main Experience grid, using Adham Dannaway's portfolio as the primary layout/interaction reference. Three event images remain visible without hovering; role, period and two-sentence summaries precede direct case links. UEHG's two productions have separate direct links.
- Main/More collection navigation shares a compact header. More Experiences starts with a three-image directory, followed by all existing proposal/evidence, volunteer and reception content.
- PALM-inspired short heading/image entrances; hover raises an image by 3px with a modest shadow. Essential text and targets remain stable while reading. Normal document scrolling is retained.
- Route changes keep the outgoing page until covered: 200ms visual dim, 240ms swap gate measured after exit commit/paint, 460ms reveal. Latest navigation replaces a pending destination. Reduced motion switches directly; Escape/hidden-tab handling settles pending work.
- Home's shared WebGL world is retained but inactive off Home. Returning Home does not replay its initial opening. Real anchors, native history, deep project targets, focus and saved reading position remain supported.

## Validation

`npm run lint` and `npm run build` pass. `npm test`: **87 passed, 1 skipped, 0 failed** (88 total). The skip is private evidence deliberately excluded from version control. The suite includes the owner's additional About/CV/M3 checks and eight new route scheduling/interruption tests.

Serial Chromium/Playwright checks against the local Vite app:

| Check | Result |
| --- | --- |
| Main layout at 1440×900, 1280×800, 1024×768, 390×844 | Captured and visually inspected; no horizontal overflow |
| Main/More EN and VI | New summaries and labels translated; no missing strings in the translation inventory |
| All three Main images | Loaded from existing approved assets |
| Main image hover | Measured 3px lift; shadow visible; no remaining clip mask |
| Canonical More project links | Correct hash, focused section, approximately 100px clearance below header |
| UEHG production link and Back | Correct detail route; reading position restored from 567px to 567px in final run |
| Rapid About → Contact → Main intent | Final requested destination wins; no stale route |
| Skip link / keyboard | Main content receives focus |
| Reduced motion | Immediate route change, no route cover, visible static content |
| Mobile navigation and image link | Menu closes; one tap opens TBA detail |
| WebGL unavailable | Home fallback remains visible and navigable |
| Actual WebGL Home → Main → Home at 1280×800 | Canvas retained; stage inactive on Main; Home returns with loader hidden and root interactive |
| Browser page errors | None in the captured scenarios |

The final normal-motion route sample first observed the incoming page at 345ms under an opaque cover; it settled to idle within the 1003ms sampling window. This is one local browser observation, not a cross-device timing or frame-rate guarantee. See `route-checks.json`, `layout-checks.json` and `webgl-checks.json` for recorded values.

## Scope and limitations

Existing detail pages, private/public evidence policy, official CVs and portrait files were preserved. Index summaries retain the 22 service/vendor workstreams, 26 department members, overall activation lead, and **planned** 2,800 gifts qualifiers. More's BOATS project remains an academic proposal.

No production deployment or PR was created. The repository owner creates and merges the PR. Browser checks here cover Chromium; Safari, Firefox and physical devices were not exercised. WebGL ran in the local headless environment, so no hardware FPS or Lighthouse claim is made. Build retains the existing large-chunk and Vite `__dirname` compatibility warnings (main JS 810.25kB, stage JS 1,016.06kB before gzip).
