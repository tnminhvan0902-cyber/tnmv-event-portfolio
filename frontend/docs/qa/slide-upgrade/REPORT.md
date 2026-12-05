# Gesture slides and album inertia

Checked locally on 5 December 2026 against Vite at localhost:5173 using Chromium on Windows. Browser runs were serialized. Software rendering is not a hardware performance benchmark.

- Hero tracks were shortened from 440/380svh to 310/280svh (desktop/mobile), retaining all three readable chapter holds and the circle handoff.
- Mouse dragging from the photograph moved the selected card about 58px; it continued about 29px in the first 130ms after release. CDP touch dragging moved it 24px and continued about 12px in the first 140ms after release, without moving the page. Motion constraints and spring boundaries remain active.
- A single wheel gesture starts a complete 1.05-second burn transition. A sustained wheel burst, including events after animation completion, advances exactly one slide. Reverse wheel, direct event selection and arrow keys work. The first/last slides release document scrolling. Entry aligns the section below the 64px navigation.
- CDP touch checks cover forward/backward swipes, native entry settling and page exits at both ends. These are emulated touch checks, not physical-device results.
- Web Audio instrumentation recorded a 0.95-second source per audible transition. Muting prevents further sources. No sound starts on page load. Audible quality through physical speakers/headphones has not been reviewed.
- English/Vietnamese event compositions fit at 1440×900, 1280×800, 1024×768 and 390×844. No horizontal overflow, copy/navigation overlap, missing translations or uncaught page errors were found. The midpoint capture shows the organic burn edge and layered image shadow.
- Reduced motion and short mobile height keep all four projects in ordinary flow. Blocking WebGL preserves a loaded photograph and functioning slide navigation. Normal 3D stage captures are stored separately from the WebGL2-blocked interaction checks.
- The two lower “Beyond the main stage” links, “Explore all experience” link and shared Contact overline were removed. Detailed case links, the header experience link, navigation and official CVs remain available.
- Typecheck and production build pass. The test suite reports 70 passed and one skipped private-evidence test. Existing large-chunk and Vite configuration warnings remain.

Evidence: `checks.json`, `touch-checks.json`, `stage-and-fallback.json` and the PNG captures in this folder. Previous full content, clipboard, no-JavaScript and integration checks are recorded in `../landing-upgrade/REPORT.md`.

Safari, Firefox, physical touch/trackpad devices and hardware GPU performance have not been checked in this pass. No FPS, Lighthouse or Core Web Vitals claims are made. Changes remain local; nothing was pushed or deployed.
