# Experience reference study

Reviewed 5 December 2026. Official live sites were opened and their actual desktop hover/navigation/expansion behavior was inspected with Chromium at 1440×900. These are observations from this session, not claims about their mobile accessibility, performance scores or implementation quality. No external code, imagery or fonts were copied.

## Dennis Snellenberg — compact work index and covered page swap

Source: [Work](https://dennissnellenberg.com/work), inspected through the first project link.

Observed: the index leaves project, service and year metadata visible in aligned rows, with clear category and list/grid controls. Hovering a row activates a separate cursor-following image and a View affordance. The label remains in place. On project navigation, a full-screen cover rises from below, covers the page, then exits upward. In this local run the cover reached the viewport top at approximately 660ms, began leaving after approximately 1.2s and cleared near 2s. Those samples describe this run, not a universal site timing guarantee.

Apply: concise metadata and an uninterrupted project click target; cover the route replacement so the old and new layouts do not flash together. For TNMV, use a shorter theatrical dim/reveal instead of inheriting the reference's long cover hold. Keep the photograph visible on mobile and keyboard use; a pointer preview must be optional.

## Adham Dannaway — visible proof and restrained hover

Source: [Portfolio](https://www.adhamdannaway.com/portfolio).

Observed: a straightforward image grid uses short project titles and categories. Thumbnails and labels remain visible without hovering. Hover on the first card changes its elevation while the photograph stays at its existing scale/opacity; sampled shadow offset increased from 1px to 4px. This provides a useful readability counterpoint to more theatrical portfolios. Its case-study link performs ordinary document navigation in the inspected run; no elaborate shared transition was observed.

Apply: a visitor should identify the project, role and link before interacting. Let event photography carry the visual interest. Keep paragraphs stable and make the whole primary project card a direct link.

## Olivier Larose — progressive disclosure without a dense wall of text

Source: [2026 portfolio](https://www.olivierlarose.com/).

Observed: a compact project/category/client/year index expands a project on button activation. The first project's body grew from 0 to about 572px over roughly 550ms, revealing a short description, destination link and images. The control changed `aria-expanded` to true and the hidden body's `inert` state was removed. A hover response uses a roughly 250ms transition and slight vertical label movement. This is the current live edition, not the older portfolio often recreated in tutorials.

Apply: reveal secondary information on demand while keeping orientation labels present. TNMV already has full case-study routes, so an accordion should not become a compulsory extra step before opening them. This pattern is more appropriate for optional supporting experience than for the main project links.

## TNMV design direction

- Latest user direction: retain TNMV's dark theme and use Adham Dannaway's readable image grid as the primary reference. The Dennis and Olivier observations remain secondary research, not instructions to add cursor previews, accordion navigation or elaborate transitions.
- Lead Main Experience with a modest title and three image-led cards in a responsive grid. Each card keeps its real event photograph, name, role, period and a moderate two-sentence summary visible. Use the existing dark stage palette, legible light text and restrained warm accents; avoid a pale collection background or oversized editorial headings.
- Keep copy specific to supported responsibilities. Preserve the distinction between TBA's 22 service/vendor workstreams and documents, UEH's 26 members during the headship term and event attendance, and CHOO's planned gift distribution and confirmed outcomes. Full evidence and narrative stay on their current detail routes.
- Keep Main Experience and More Experience as explicit, keyboard-accessible destinations. Preserve their existing URLs and deep project anchors.
- Keep effects simple and professional: a slight card elevation or border response on hover/focus, a short entrance fade and optional small stagger. Apply PALM's timing and continuity principles without importing its stronger hero choreography into the collection. Leave reading paragraphs stable and use ordinary document scrolling.
- On route changes, use a brief theatrical dim, replace content under the dark cover, then reveal the incoming page. Keep the effect subordinate to the user's navigation; a roughly 500–800ms total budget is an upper guideline, not a mandatory hold. Handle interruption and the latest destination. Returning Home should restore the stage without replaying its 4.8-second first-load introduction.
- Reduced motion should switch content directly or use a brief opacity change. Touch and keyboard users receive the same labels and case links. No cursor-follow effect should obscure text or move the clickable target.

The TNMV choreography and timings above are original recommendations inferred from the observations and the supplied PALM skill. They are not copied specifications of the referenced sites.
