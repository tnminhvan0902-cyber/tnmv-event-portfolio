# Dynamic landing — owner review

The dynamic cinematic landing remains the default. Animation timings, approved case-study content, translations and CV files are preserved. Reduced motion continues to use an accessible static layout only when requested by the visitor's preference or the existing compact-height fallback.

This follow-up contains the event text reveal horizontally so mobile Chrome cannot enlarge a 390px layout viewport to 408px during a slide transition. It retains the burn and word/bullet animation. It also adds a local SVG favicon to remove the browser's missing-icon request, corrects two stale M3 test fixtures without changing portfolio data, and includes About/CV and M3 tests in the standard frontend test command.

## Technical checks

Run from `frontend`:

- `npm run lint`: passed.
- `npm test`: 80 passed, 0 failed, 0 skipped.
- `npm run build`: passed. Existing large-chunk and Vite configuration migration warnings remain.
- Compared About data, portfolio data, case-study pages and official CVs with the main baseline: unchanged.

## Browser review

[Structured results](local/report.json) record 54 checks in production Chrome on Windows. Mobile checks use device emulation.

- 1440×900 and 390×844 in EN/VI, with ordinary and reduced motion.
- Additional layouts: 768×1024, 390×667 and 844×390.
- Dark opening → searching follow spots → name → house lights.
- Three hero chapters, album selection/reset/drag and keyboard movement.
- Event navigation, timed burn transition, touch swipe and document scrolling after the last event.
- Language switching without route loss; no missing translations.
- Reduced-motion view exposes all four events and album links without creating canvases.
- Main/More, TBA, UEHG, NBD, HTTYT, CHOO, About and Contact routes, plus browser Back/Forward.
- Both official PDFs return actual PDF bytes. About retains one CV thumbnail.
- No horizontal overflow, clipped horizontal header controls, broken images, application resource failures or console/runtime errors in the completed run.

Reference screenshots:

- [Desktop dynamic introduction](local/1440-en-motion-intro.png)
- [Desktop Vietnamese events](local/1440-vi-motion-events.png)
- [Mobile dynamic introduction](local/390-en-motion-intro.png)
- [Mobile dynamic slide with contained reveal and visible menu](local/390-en-motion-events.png)
- [Mobile Vietnamese reduced motion](local/390-vi-reduced-intro.png)

CV SHA-256:

- EN: `0332825a965f38a5736b157461e96aafd8477c56e676ce48bf23b2f8b290978e`
- VI: `4f0438097fac17a0c28a8293c0a3d1dd3029fd5341a886c01acdaf4ead21578f`

## Hosted preview

The feature branch's Vercel deployment reports success. Its preview requires Vercel authentication, so hosted visual verification still needs the owner's signed-in browser. An unauthenticated request redirects to Vercel login; a successful deployment check is not a completed visual review.

The owner will review and merge the follow-up PR. This session does not merge it or push to `main`. Physical-device, Safari/Firefox and audible sound quality checks are outside this local review.
