# Landing motion, stationary slides and Experience atmosphere

## Cause of the static desktop view

The former hero, stage and loading gate treated any viewport at most 600px tall as a static layout. At **1280×578**, production reproduced the supplied appearance with `prefers-reduced-motion: false`, `heroStatic: true` and no canvas. Browser zoom/display scaling can put a desktop window into this CSS-height range.

The shared compact-hero query now applies only to very small portrait viewports. The same 1280×578 desktop viewport renders the dynamic WebGL stage and its chapter controls. An actual reduced-motion preference continues to use the static accessible view.

## Result

- “Behind the scenes” keeps its heading and composition at a fixed reading position. Interior slides lock document scrolling while the section is aligned. First/up and last/down gestures release scrolling; links, focus navigation and route cleanup release the lock. Home/End provide keyboard access to the boundaries. The existing burn transition remains intact.
- “The work behind the moment” has static text, bullets and divider rules, as clarified by the owner. Individual word, bullet, dot and rule entrance/exit effects are removed. Chapter visibility changes without shifting the text.
- Vietnamese keeps professional labels such as Project Admin, Freelance Project Admin, Event Coordinator, Event Planning, Project Coordination, Event Operations and Project Administration in English. Descriptive paragraphs remain Vietnamese.
- Main Experience has subtle warm/cool gradient pools behind its content. Scroll changes their opacity and position through a single scheduled frame, with no React state or idle animation loop. Reduced motion uses one static blend.
- Existing project content, imagery, case-study routes and official CV assets are retained.

## Validation

- In `frontend`: `npm run lint`, `npm test`, `npm run build` pass; **89 tests pass**. Existing Vite config and bundle-size warnings remain.
- [Browser matrix](local-report.json): 66 recorded results, zero console/runtime errors. Includes EN/VI at 1440×900, 1280×578, 390×844 and 390×667, plus genuine reduced motion.
- Checks cover four slide layouts and content clearance, stable heading/document positions, wheel/touch movement, first/last exits, keyboard boundary movement, lock cleanup after a case-study link, static skills and preserved professional labels.
- [Computed gradient results](gradient-computed.json) verify actual rendered opacity/transforms: warm opacity changes from .45 to .9, cool opacity from .8 to .45. The reduced-motion values remain unchanged while scrolling.

Screenshots:

- [Former short-desktop static view](baseline-short-desktop.png)
- [Dynamic short-desktop view](dynamic-short-desktop.png)
- [Static skill text and bullets](static-skills.png)
- [Stationary Vietnamese event slide](pinned-event-vi.png)
- [Subtle Experience gradient](experience-gradient.png)

Browser checks use Chrome with mobile emulation. Physical-device and Safari/Firefox checks are outside this pass. The owner explicitly requested a direct push to main for this refinement.
