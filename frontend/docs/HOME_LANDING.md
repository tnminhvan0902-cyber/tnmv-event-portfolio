# Landing integration with main

Updated on 5 December 2026 from main commit `463fbc9`. The local scroll landing was backed up in Git stash before the fast-forward and integration. Source conflicts were reconciled with main’s bilingual content, official CVs, loading readiness and latest curtain/chandelier interactions as the baseline.

The home hero holds three chapters inside the theatre composition. Name and introduction lead into capabilities, then a draggable event album. The circle transition opens into About. Selected experience uses one stationary image and a summary with bullets. One wheel/swipe gesture starts a complete 1.65-second burn transition, with text changing alongside it. Contact uses existing event photography, an illuminated ticket-style email action, clipboard copy and both official CVs.

## Customization

- Hero headings, chapter thresholds and native scroll controller are in `src/components/HomeHero.tsx`. Layout and theatre-safe spacing are in `src/home.css`. Tracks now measure 310svh on desktop and 280svh on mobile: about 38% and 36% less scrolling than the preceding version.
- Capability summaries and existing project references are in `src/data/homeContent.ts`.
- The 4.8-second opening cue is in `stage3d/livingStage.ts`: curtains open into darkness, two follow spots sweep, converge on the measured HTML name, and house lights rise only after the name is readable. `StageRenderer.tsx` draws the beam presentation, with separate curtain and crystal light controls. `LoadingGate.tsx` gates actual readiness and provides Skip intro; reduced motion bypasses it.
- `RevealWords.tsx` and `landingMotion.css` provide word masks for the introduction, album and lower sections. The “The work behind the moment” heading, text, bullet dots and rules are intentionally static; chapter selection controls their visibility. Event summaries, About and Contact retain their existing reveals.
- Album dragging, pointer tilt, bounded inertia, spring return, keyboard movement and bilingual labels are in `DraggableAlbum.tsx` and `draggableAlbum.css`.
- The fixed event composition and bilingual bullet summaries are in `EventShowcase.tsx` and `eventShowcase.css`. `useEventSlides.ts` owns the timed transition and page entry/exit; `slideGesture.ts` groups wheel bursts, including inertial tails. `BurnImage.tsx` owns the shader, textures and image fallback.
- `useBurnSound.ts` synthesizes a brief filtered paper crackle with Web Audio. Sound is unlocked by a real click/key, only plays on a slide change, and has an explicit sound toggle. Browser autoplay policy can require clicking the toggle before sound works. No external audio asset or autoplay loop is used.
- `ContactPanel.tsx` is shared by Home and the Contact route. Its visual treatment is in `src/contactPanel.css`.
- New hero and contact translations are in `src/i18n/locales/homeLanding.ts` and use the existing language provider.

Mouse and touch users can drag from anywhere on each album photograph. On release, Motion decelerates the card and softly settles it against the album bounds. Scroll outside the photographs to continue the page. The caption remains a separate case-study link. Previous, next, reset and keyboard controls provide alternatives.

The event section occupies one viewport below the navigation. Its heading and composition stay stationary while a gesture starts a timed slide transition. Wheel input needs a 240ms quiet interval to begin another gesture; input during the transition is consumed. Interior slides lock document scrolling while aligned. Up/down arrows and event buttons remain available; Home/End move to the first/last slide. First-slide upward movement and last-slide downward movement release scrolling. Route changes and focus navigation clean up the lock. Native touch pans settling near the section align its view.

Reduced motion uses ordinary document flow. Desktop windows remain dynamic at short heights, including a 1280×578 CSS viewport. Only very small portrait hero viewports (at most 700px wide and 450px tall) retain the compact fallback. Event content uses ordinary flow below 451px height, or at most 359px wide and 600px tall; 390×667 uses the pinned slide layout. WebGL failure retains a stage poster and ordinary event photographs. The no-JavaScript view includes both CV links and email access.

## Assets and verification

Stage models, event photographs, fonts and official CV files come from the existing repository. Their source manifests and font licenses remain applicable. The landing About portrait now uses the user-supplied `van-about.png`, copied byte-for-byte to `public/media/about/van-about.png`; its transparent padding is framed with CSS, without a background box, border or rounded corners. Existing CHOO and HTTYT public-rights review notes remain pending. The supplied PALM skill and local PALM reveal source informed the choreography. The pasted Motion sample informed the draggable card interaction, implemented with the existing Motion dependency.

Typecheck and production build pass. The test command includes language/loading tests, opening cue sequencing, wheel-gesture and route regressions, About/CV, M3 and professional terminology coverage. The current owner workspace has 89 passing tests and no skips with the private evidence available locally. Vite reports large-chunk and existing `__dirname` configuration warnings. See the [landing refinement review](qa/landing-refinement/REPORT.md) for the latest viewport, pinning, terminology and gradient checks.

See the [latest opening/reveal QA record](qa/cinematic-opening/REPORT.md), [interaction QA record](qa/slide-upgrade/REPORT.md) and [preceding integration record](qa/landing-upgrade/REPORT.md) for screenshots, measurements and test limits.
