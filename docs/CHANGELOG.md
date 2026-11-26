# Neural Quest — redesign change log

Premium-rebuild pass toward a competition-level interactive research exhibit. Every phase left
the site deployable; every item below was verified in a real browser (Chromium via Playwright)
before its commit. Nothing about the research was invented: pilot results remain "pending" and
every validation row is marked PASSED only for a check that actually ran.

## 1. What changed

- **Version control** — `neural-quest/` now has its own git repository (20 commits over this pass),
  starting from a baseline commit of the site exactly as it was.
- **Scientific honesty** — two overclaims corrected (`index.html` "This course proves it" and its
  claim of already-collected data; `validation.html` "proves the training math"). A sitewide sweep
  found no others.
- **Real bugs fixed** — `nn-engine.js` ran every forward pass twice per training step (a broken
  reuse guard); `digit-canvas.js` had a dead `pointerleave` handler that left the sim stuck
  mid-stroke; confidence percentages on the classifier didn't sum to 100%.
- **Design system** — restrained research-lab palette (cyan/violet lightened for WCAG AA),
  glow-shadows softened, gradient bars replaced with solid fills, the hardcoded orange mic button
  brought into the token system, typography and icon usage audited (no emoji anywhere).
- **Shared chrome** — `nav-shell.js`, `lesson-shell.js` and the existing `site-footer.js` now render
  the nav, lesson header and footer from one place; every page gets a `main` landmark and the
  footer sits outside it.
- **Navigation** — Learn / Experiments / Research / Validation / Judge Mode / About plus a utility
  area; a real focus-trapped mobile menu; smooth in-page anchors that respect reduced motion.
- **Simulations** — decision-boundary heatmaps (Lessons 1–3), live Accuracy/Learning-rate metrics,
  "Explain this" disclosures on all four sims, a Previous/Next/Play backprop stage walkthrough
  (Lesson 3) driven by real engine state, intentional lesson-to-lesson transitions.
- **Research surfaces** — one-glance experiment pipeline on `research.html`; `validation.html`
  rebuilt as a TEST/PURPOSE/METHOD/RESULT/STATUS table; `eysc.html` enriched into the Judge Mode
  dashboard; clickable architecture diagram; first-principles pipelines corrected to the engine's
  actual stage names; tutor relabeled as retrieval-based with a live confidence readout.
- **Homepage** — rebuilt into the 14-section narrative (hero → live demo → … → start learning) with
  an engine-fed status panel, a loading screen tied to real resource promises, and the Blender
  hero model in the background.
- **Settings** — three-step text size, high-contrast mode (14.45:1 on body text), Visual quality
  Auto/High/Low.

## 2. New 3D assets created

- `src/assets/3d/neural-network/hero-network.glb` — 4-6-3 layered neural network, 13 neurons,
  42 connections, ~5.3k triangles, 181 KB, four emissive PBR materials.
- `src/assets/3d/neural-network/neuron.glb` — reusable neuron object (translucent soma, emissive
  nucleus, halo ring, five dendrites), ~1.6k triangles, 49 KB.
- `hero-network-fallback.jpg` (51 KB) — static stand-in when WebGL is unavailable;
  `neuron-preview.jpg` — documentation render.
- `src/assets/3d/neural-network/gradient-descent.glb` — loss-surface bowl with contour rings, an
  eight-step descent trail and a weight marker, ~8.2k triangles, 200 KB (homepage, "How the
  network learns").
- `src/assets/3d/laboratory/lab-module.glb` — abstract processing module with emissive slots, a
  display panel, vents and cables, ~1.2k triangles, 76 KB (homepage, beside the architecture
  diagram).
- `src/assets/3d/research/data-objects.glb` — data-disc stack, bar trio and gauge, ~5.1k
  triangles, 198 KB (research.html Results card, captioned as structure, not data). Each ships
  with a JPEG preview that doubles as its no-WebGL fallback.

## 3. Blender assets created

- `hero-network.blend`, `neuron.blend`, `gradient-descent.blend`, `lab-module.blend` and
  `data-objects.blend` — editable sources, built procedurally in Blender 5.1
  through the Blender MCP bridge (scripted modelling, materials, preview renders, glTF export).
  Poly budgets and texture-free materials keep both far under the 50k-triangle ceiling.

## 4. Existing assets reused

- Three.js r128 (already on the site) plus its matching classic-script `GLTFLoader` — the only
  new dependency. `RobotExpressive.glb` (CC0) is retained but still not rendered; the procedural
  `particle-head.js` remains the tutor avatar. Fonts unchanged. See `CREDITS.md`.

## 5. Major UX improvements

Hero status panel with real epoch/loss/accuracy; live demo with Retrain; decision-boundary
plots; backprop walkthrough; Explain-this toggles; next-lesson previews; mobile menu; judge
dashboard; architecture diagram; loading screen that never shows on a fast load.

## 6. Research improvements

Overclaims removed; research pipeline diagram; validation table with explicit PASSED/PLANNED
distinction; Judge Mode with "Pilot results pending" wherever data doesn't exist yet; tutor
confidence surfaced as the real cosine-similarity score against the real 0.10 threshold.

## 7. Accessibility improvements

High-contrast mode; three text sizes; universal focus rings; `main` landmark on every page;
in-text links underlined; lesson heading order fixed; contrast tokens corrected after
measurement (violet pills 4.12:1 → ≥4.7:1, locked cards 2.99:1 → ~5:1, dim text 4.41:1 →
5.15:1); mobile menu is keyboard-operable and focus-trapped; sims keep `aria-label`/`aria-live`
readouts. axe-core 4.10.2 (WCAG 2.x A/AA + best-practice) reports 0 violations on the homepage,
Lessons 1 and 3, the Judge dashboard and Settings.

## 8. Performance improvements

The engine no longer double-computes every training step; the hero GLB loads only on
medium/high tiers (never on phones/narrow viewports or when Settings says Low); DPR is capped
per tier; the GLB is 181 KB with no extra loader dependency; the loading overlay is skipped when
resources settle within 150 ms.

## 9. Security / privacy improvements

Every `innerHTML` site audited: static templates or escaped input only; student-feedback quotes
now fully escaped and tolerant of non-string values in tampered exports; all `JSON.parse` calls
on external input are try/catch-guarded; no network calls, API keys or analytics anywhere in
`src/js`; the tutor's answer path still never leaves the browser. Dead code removed
(`robot-viewer.js`, legacy `nqMatchRobotQA`).

## 10. Tests performed

In-browser (Chromium/Playwright): gradient check still matches to six decimals; XOR training
converges; pointer-leave stops painting; quiz completion unlocks the next card; live training
metrics track the engine; backprop stages show genuinely different before/after predictions;
tutor answers a genuine question and declines an unrelated one with the right confidence text;
all 10 top-level pages and 4 lessons load with zero console errors; 375 px viewports have no
horizontal overflow; WebGL-unavailable and missing-GLB paths degrade gracefully; Visual quality
Low skips the GLB; loading screen appears only for a slow promise; `?judge=1` hides all 17
marked sections; axe-core audit as above. GLB files validated as glTF 2.0 with emissive
strengths present. Aggregation stress test: 15 messy exports (duplicate, empty, null, array,
number, string scores, zero total, wrong-type survey/engagement fields) plus invalid-JSON and
array pastes — no exception, junk skipped, duplicates replaced. `model-viewer.js` verified
loading both GLBs lazily on About and Judge pages.

## 11. Remaining issues / not done

- Manual screen-reader pass, cross-browser/device smoke test (only Chromium was exercised), and
  the 2–3-student dry run remain PLANNED, and are labelled so. (The aggregation stress test has
  now been run: it found and fixed a real crash on a null export, and added replace-by-participant
  de-duplication and rejection of non-object pastes to `teacher.html`.)
- All five requested 3D asset categories are now built (hero network, neuron, gradient-descent
  object, lab module, data/research objects). `RobotExpressive.glb` was not restyled — the
  procedural particle avatar remains the tutor's face.
- The Blender MCP addon on this machine reports an outdated protocol (5 vs 7); builds used
  code-execution fallbacks and Blender crashed once mid-session (work is scripted and saved).
- Three.js r128's loader predates `KHR_materials_emissive_strength`; strengths are re-applied by
  hand from the glTF JSON. No Draco compression (unnecessary at this size).
- Below 1100 px the hero model moves up above the status panel and shrinks rather than sitting
  behind it; it is decorative and fully hidden on the low tier.
- "Explain this" text is read aloud only once a student has opened it (collapsed panels are
  skipped), which is the intended behaviour.
- The reusable neuron model is shown on About (via the new `model-viewer.js`) and the hero
  network on the Judge page; the lesson pages deliberately stay free of Three.js.
- Deployment is still a manual zip upload to Netlify; no CI exists.

## 12. Visual design refresh (post-launch polish pass)

A follow-up pass after the first round shipped, in response to a direct "this isn't
professional yet" review of a live screenshot.

- **Background system rewritten** (`network-background.js`) — proper sRGB output encoding,
  ACES filmic tone mapping, and a linear-space clear color (`0x0a0e17` converted via
  `convertSRGBToLinear`) fixed a washed-out/foggy navy that earlier ambient-glow sprites and
  bloom had produced. Neuron GLB clones used as background decoration are now cloned with a
  semi-transparent (opacity 0.5, `depthWrite: false`) material and pushed 9 units further back,
  so a neuron drifting behind body text reads as depth, not as an opaque smudge over the copy.
  An `UnrealBloomPass` (+ `EffectComposer`/`RenderPass`/`ShaderPass`) is lazily loaded from the
  same r128-matching Three.js examples path, high quality tier only, off entirely under reduced
  motion.
- **Hero model repositioning** — the homepage's Blender hero network now sits clear of the live
  status panel at both narrow and wide viewports (recomputed `hx`/`hy` offsets and scroll-based
  fade), instead of overlapping its text.
- **Navigation** — the `.site-nav` link row now wraps to a single line at typical desktop widths
  (`flex-wrap: nowrap`, tightened link spacing/size) instead of colliding with the hero panel.
- **Sitewide scroll motion** — new `src/js/core/page-motion.js`, loaded on every page (including
  all 4 lesson pages, which previously had no reveal/progress behavior), adds a top scroll-
  progress hairline and a staggered fade/rise-in for top-level sections/cards as they enter the
  viewport. Fully inert under reduced motion (every block shows immediately, no observer runs).
  This consolidates what had briefly lived duplicated inside `nav-shell.js`, which reverts to its
  original scope (mobile menu + smooth anchors only).
- **Cards and buttons** restyled with a subtle top-hairline sheen, gradient primary-button fill,
  and hover lift; a faint 64px background grid added site-wide for texture without adding noise
  over text.
- Verified in Chromium (Playwright): zero console errors/warnings on the homepage and Lesson 3
  before and after scrolling; scroll-progress bar and staggered reveal both fire correctly on a
  lesson page; 375px width has no horizontal overflow on the homepage; mobile hamburger menu
  renders correctly.
- No new runtime dependencies — the bloom/postprocessing scripts are additional lazily-loaded
  files from the Three.js r128 examples build already in use, not a new library.

## 13. Interactive hero, Judge Mode status, second Blender asset (visual-exceptional pass)

A second, larger visual pass focused on 3D/Blender, interaction design, and premium UI polish,
without touching the research methodology or its results.

- **The hero network is now genuinely interactive**, not decorative. New `src/js/core/
  hero-interactive.js` owns a real, continuously-training `NQNetwork([4, 6, 3])` instance —
  matching the Blender hero-network.glb's actual topology — that trains on a small synthetic toy
  pattern purely to keep its numbers alive for the visual (explicitly labeled in the UI as a live
  demo, not course or pilot data). Every neuron and connection mesh in the GLB is looked up by its
  Blender-given name (`Neuron_hidden_3`, `Conn_Neuron_input_0_Neuron_hidden_2`, …) and driven every
  frame in `network-background.js`: a neuron's emissive brightness tracks its real activation; a
  connection's color (cyan/violet) and brightness track its real weight's sign and magnitude.
  Clicking a neuron raycasts against just those meshes and opens a fixed info panel — NEURON /
  Input / Weights / Bias / Activation / Output, in that literal order — populated from that
  neuron's real numbers; hovering brightens/enlarges the neuron under the cursor. The homepage
  hero now carries a one-line hint pointing this out.
- **A new standalone Blender asset**: `src/assets/3d/neural-network/connection.glb` (+ `.blend`,
  `connection-preview.jpg`) — a tapered, directional synapse/weight object (rod + arrowhead,
  ~1.06 units, `NQ_Connection_Weight` material), built and exported live via the Blender MCP
  bridge (Blender 5.1) as its own reusable component, distinct from the connections already
  embedded in the hero network. Not yet placed on any page — cataloged in `CREDITS.md` as a
  built, licensed asset available for a future lesson visualization.
- **Judge Mode (`eysc.html`)** now leads with a "Run live demo" button and an explicit three-card
  PROJECT STATUS row — Built / Validated / Pilot in progress — each with one honest sentence, so a
  reviewer gets the built-vs-validated-vs-pending line in the first few seconds without implying
  the pilot is complete.
- **Typography hierarchy formalized**: `h3`/`h4` now have explicit base sizes in `theme.css` so the
  DISPLAY (h1) → HEADING (h2/h3) → BODY (Inter) → TECHNICAL DATA (JetBrains Mono via `.mono`/
  `.sim-readout`) → LABEL (`.eyebrow`) hierarchy holds consistently even on pages that don't set an
  inline heading size.
- Lesson 3's backprop stage controls relabeled to the literal `Step Back` / `Step Forward` / `Play`
  language, replacing the previous `← Previous` / `Next →`.
- Verified in Chromium: zero console errors on the homepage, Judge Mode, About, Validation, and
  Lessons 1 and 3; the hero neuron panel opens with real per-neuron data on click (tested via a
  scripted raycast sweep), closes on its close button, and — moved outside `.container` — no
  longer breaks under a `will-change`/transform containing block from the scroll-reveal system;
  works correctly with `reducedMotion` on; 375px width has no horizontal overflow on the homepage
  or Judge Mode.
- Not done in this pass (large items carried forward, given the size of the full ask): themed
  section-to-section transitions (e.g. "network zooms into Lesson 1") — this is a multi-page
  static site, not a single-page app, so a literal continuous-WebGL transition across a full page
  navigation isn't architecturally free; per-lesson unique 3D hero treatments (lessons already
  differ sharply in *simulation*, not in a dedicated 3D backdrop); a research.html/validation.html
  chart-instrumentation redesign; and a dedicated declutter pass page-by-page. These remain
  explicitly open, not silently dropped.

## 14. Themed page transitions and a consistent "pending data" instrument label

Completed two of the items carried forward from section 13, plus one sitewide consistency fix.

- **New `src/js/core/page-transition.js`**: an opt-in "themed exit" transition for five specific,
  deliberately chosen links (never a blanket click interceptor) — a brief (~380ms) full-viewport
  animation plays immediately before navigating, so the jump between sections reads as connected to
  their subject instead of a flat page load:
  - `converge` (an iris closing to a point) — homepage "Start Learning" into Lesson 1's single-neuron
    focus, and Lesson 4's "Take the survey" (closing the course loop).
  - `layers` (vertical bars unfurling) — Lesson 1 into Lesson 2, a single neuron expanding into a
    multi-layer network.
  - `signal` (a bright pulse sweeping left-to-right) — homepage "Explore the Research", and Lesson 2
    into Lesson 3 (learning into backprop) and Lesson 3 into Lesson 4 (backprop into classification).
  - Skips itself entirely under reduced motion (instant, unmodified navigation); never intercepts a
    modified click (new-tab/middle-click still work); guards against double-firing.
  - This does not attempt a continuous WebGL scene across the page boundary — the destination page
    still loads and reveals itself independently via `page-motion.js`/`loading-screen.js`. A true
    single continuous 3D transition isn't available on a multi-page static site without an SPA
    rewrite, which is out of scope for this pass.
- **Sitewide "pilot data pending" instrument label**: `.placeholder-note::before` now prefixes every
  "no real data yet" note across `research.html`, `validation.html`, and `eysc.html` with a small
  mono-uppercase `PILOT DATA PENDING` kicker, so the honest gap reads as a labeled measurement state
  consistently everywhere, not just as a prose sentence in some places and not others. No wording
  inside any note was changed.
- Verified in Chromium: `Start Learning` click plays the converge overlay and lands cleanly on
  Lesson 1 with zero console errors; full 12-page console sweep (all 4 lessons, homepage, About,
  Research, Validation, Judge Mode, Survey, Teacher, Settings, Safety & Privacy) is clean.
- **Card micro-interaction**: every `.card` now lifts 2px with a deepened shadow and a brighter
  border on hover/keyboard-focus-within (pointer devices only, off entirely under reduced motion) —
  the same affordance a physical instrument panel gives when you reach for a control.
- **Chart instrumentation** (`src/js/research/charts.js`, dormant until the pilot's `hasRealData`
  flips true): every bar row now carries `role="img"` and an `aria-label` stating its label and
  value (plus an optional one-line `note`, also shown as a hover title) instead of relying on
  color/position alone; bars animate their width in from 0% on render instead of appearing
  pre-filled, respecting reduced motion.
- **Model-viewer scale audit**: measured each `model-viewer.js` figure's actual Three.js bounding-box
  size against its camera geometry (the camera sits off-axis, so its true distance from the model is
  ~1.45× the `cameraDistance` parameter, not that value directly — the source of the error) and found
  three of five out of proportion: the Judge Mode hero network was clipped at both edges (too large),
  while the homepage's lab-module figure and Research's data-objects figure were floating small in
  mostly-empty frames (too small). Recomputed and corrected `scale` for all three
  (`eysc.html` hero-model 0.42→0.29, `index.html` lab-model 0.75→1.0, `research.html` data-model
  0.55→0.8) so every model figure now fills its 220×220 frame consistently, with a small margin and
  no clipping — matching how the About page's neuron and the homepage's gradient-descent figure
  already looked. `cameraDistance` was left unchanged on all three.
- **Nav bar made full-bleed and taller**: it previously sat inside `.container`'s 920px reading-width
  cap, so at anything other than a very wide viewport it had almost no side gutter (the logo and
  link row could crowd together against the edges). The `<div id="site-nav-mount">` now sits before
  `.container` on all 10 top-level pages (the same pattern the footer already used after it) — a
  small accessibility fix too, since a `<nav>` landmark nested inside `<main>` is discouraged.
  `.site-nav` gained taller padding and a fluid `clamp(20px, 5vw, 64px)` side gutter, so it spans the
  full viewport width with real breathing room at every size, not just wide desktop.
- **Per-lesson atmosphere**: `lesson-shell.js` now adds a `lesson-theme-<color>` class to `<body>`
  matching that lesson's own pill (cyan for Lessons 1–2, amber for Lesson 3, violet for Lesson 4),
  and `theme.css` gives each a faint recolored version of the same two-corner ambient wash already
  used sitewide. Each lesson now opens with a distinct atmosphere instead of an identical dark page
  for all four — CSS-only, no added script or render cost, and it degrades gracefully (falls back
  to the ordinary body background) in a browser without `color-mix()` support.
