# In the field photo ribbon — 7 December 2026

Replaced the stacked album in the third Home chapter with a moving photo ribbon on the SVG curve supplied by the owner. Twelve existing photographs cover live music, corporate events, brand activation, backstage work and community activities. Each retains its corresponding case-study route. The twelve 400px WebP thumbnails total 290,618 bytes; their original paths are recorded in `public/media/home-ribbon/manifest.json`.

The ribbon supports autoplay, hover slowdown, horizontal pointer/touch dragging, arrow keys and a pause control. Keyboard focus pauses movement and brings the focused photo into view. Leaving the chapter, hiding the document, or pausing ambient motion stops its animation. Reduced motion uses a static linked photo grid. Vertical touch gestures over the ribbon continue the existing hero navigation.

Production-build Chromium QA passed at 1440×900 EN, 768×1024 VI, 390×844 VI and 1280×578 EN. Checks covered all twelve decoded image assets, autoplay, pause, mouse/touch drag without accidental navigation, keyboard movement, no horizontal overflow, separation from the scroll cue and vertical mobile exit into About. Switching to reduced motion displayed all twelve static links; no uncaught runtime exceptions were observed. Desktop and mobile captures are included alongside this report.

`npm run lint`, `npm test` (91 passing, zero failures) and `npm run build` passed. The build retains existing Vite configuration and large-chunk warnings. Tests were run using isolated headless Chromium and emulated viewports; physical-device FPS and Safari/Firefox were not measured.

## Infinite ribbon refinement

The ribbon now has 32 unique photographs, totaling 727,126 bytes in optimized thumbnails. Its curve extends beyond both viewport edges; each photo follows an offscreen cycle before reappearing. A horizontal mask and dark edge overlay conceal the entry and exit. No duplicate photo is rendered twice in the same cycle. The original viewport/input matrix was repeated successfully with all 32 decoded assets, including mobile vertical exit and reduced-motion static links.