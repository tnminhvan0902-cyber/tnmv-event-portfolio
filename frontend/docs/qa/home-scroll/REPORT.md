# Home scroll browser QA

Checked locally on 5 December 2026 against the Vite development server at http://127.0.0.1:5173/. Browser was Chromium 159.0.8154.6 in headless mode on Windows with SwiftShader. Playwright came from the existing PALM workspace.

- Inspected screenshots at 1440×900, 1280×800, 1024×768 and 390×844. Captured the introduction, skills, album, three circle positions, About, selected projects and contact. No horizontal document overflow was observed.
- Inspected additional skills and album captures at 390×667. The compact layout fits its headings, skills, photo album and chapter controls in the viewport. The album heading spacing was corrected and captured again.
- At 844×390 the page uses ordinary document flow and creates zero canvases. Content continues below the fold.
- All three chapter controls work. Enter activates a focused chapter button, reverse scroll restores the skills panel, and the active chapter changes with native scrolling.
- Pause changes the stage pause state. Scrolling beyond the hero changes its active state to false. The selected-work CTA moves focus to home-projects. Project links open the corresponding case study and the header returns to Home.
- The Home footer and header brand return the same Home page to the top. Mobile navigation opens, Escape closes it and focus returns to the menu button. Keyboard Tab exposes the visible skip link with a solid focus outline.
- Reduced-motion mode displays all three panels in ordinary flow with zero canvases. Changing the preference while the page is open reaches this state after the media-query event. Returning to normal motion restores the scroll layout.
- Blocking WebGL shows the existing stage poster with readable HTML and functional scroll chapters. Disabling JavaScript shows the name, summary, skills, event photograph, experience summary and email link.
- Final interaction checks produced no uncaught page errors or failed requests. The circle endpoint covers the viewport corners, and the late copy becomes readable at the final hold.

The first 1440 pass ran while source files were changing. Its initial blank backdrop, false pause reading and aborted development-module requests are retained in browser-report.json as the original observations. The 1440 screenshots were replaced after a fresh load. final-interactions.json and compact-interactions.json record the successful follow-up checks, including an explicit wait for the dynamic reduced-motion state.

Visual review covered the updated desktop introduction, album and circle endpoint, mobile introduction, skills, album, About, reduced-motion poster, WebGL fallback, short-screen introduction and keyboard focus captures. All images are in this folder.

These checks cover local Chromium with simulated viewport sizes. Physical touch devices, Safari, Firefox, production hosting and GPU frame timings were not measured. The screenshots and browser checks establish layout and interaction behavior. They do not establish FPS, Core Web Vitals or Lighthouse scores.
