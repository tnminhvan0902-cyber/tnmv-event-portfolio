# Home — velvet curtains and chandelier interaction

Local review: `http://127.0.0.1:4177/?home=velvet-v2#/`

- Removed the coarse curtain micro bump/roughness texture. Tuned oxblood velvet sheen, softened fold contact shading and added a slight gravity drape without replacing the approved cloth meshes.
- Moving the pointer over either curtain now starts a broad, eased fabric ripple. No mouse button is needed. Touch is supported; release, cancellation, blur, leaving Home and Reduce Motion clear interaction targets.
- After the loading curtain reveals Home, a warm facet highlight travels once around the chandelier over 2.6 seconds. It does not replay when returning from another route.
- Chandelier hover brightens facets across the fixture and adds a stronger local sparkle. A fixed pool of 96 desktop / 40 compact falling lights provides longer trails, lateral drift and individual twinkles. The cascade fades over 4.2 seconds desktop / 2.8 seconds compact after the last interaction.
- Retained one GPU point batch, cached stage rendering, bounded particle paths, low-power and visibility safeguards, and text exclusion zones. Hover uses a plane projection instead of intersecting the cloth's triangles.

Validation:

- TypeScript check passed.
- All 28 geometry, loading and route tests passed, including particle limits.
- Production build passed. Existing bundle-size and Vite config migration warnings remain.
- Production Chrome QA at 1440×900, 768×1024 and 390×844: no overflow or runtime errors. Mobile touch and Reduce Motion inspected using browser emulation.
- Behavior assertions confirmed hover without pressing, both curtain sides, eased settling, chandelier response, touch release, Reduce Motion and no repeated introduction on route return. See `behavior-qa.json` and `browser-qa.json`.

Screenshots in this directory include intro, idle, chandelier hover, curtain hover, tablet, mobile touch and reduced motion.

No deployment or ZIP created. Other page content and approved project layouts were not edited for this refinement.
