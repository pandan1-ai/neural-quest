/* Neural Quest — lesson-shell.js
   Fills the nav bar + lesson-header chrome (back link, "Lesson N of 4" pill,
   read-aloud button + status span) that used to be hand-copied — SVGs and
   all — across all 4 lessons/*.html files, the same way site-footer.js
   already fills the shared <footer>. Call NQLessonShell.init() once, before
   NQNav.markActive()/NQReadAloud.init(), from a page with these three empty
   mount points:

     <div id="lesson-nav-mount"></div>
     <div id="lesson-header-back-mount"></div>   (inside .lesson-header, before the <h1>)
     <div id="lesson-audio-controls-mount"></div> (inside .lesson-header, after the intro <p>)

   Everything else on the page — the <h1> title, intro/explainer text, the
   sim markup, the quiz, and the next-card — is genuinely unique per lesson
   and stays as literal HTML in each lesson file. The <script src> list also
   stays literal per lesson: script load order matters (storage.js before
   settings.js before progress.js, etc.), so dynamically injecting <script>
   tags here would be fragile for no real benefit over the mechanical (if
   repetitive) tags already in place. */

const NQLessonShell = {
  init({ pillClass, pillLabel }) {
    // A faint ambient wash behind the header, colored to match this lesson's
    // own pill — the same accent color already used to distinguish lessons,
    // now also giving each one a distinct "station" atmosphere instead of an
    // identical dark page for all four. Pure CSS, no new script/WebGL cost.
    const accent = (pillClass || '').replace('pill-', '');
    if (accent) document.body.classList.add(`lesson-theme-${accent}`);

    const navMount = document.getElementById('lesson-nav-mount');
    if (navMount) {
      navMount.outerHTML = `
        <nav class="site-nav">
          <div class="brand"><span class="dot"></span> Neural Quest</div>
          <div class="links"><a href="../index.html">Dashboard</a><a href="../settings.html">${NQIcons.gear()} Settings</a></div>
        </nav>`;
    }

    const backMount = document.getElementById('lesson-header-back-mount');
    if (backMount) {
      backMount.outerHTML = `
        <a class="lesson-nav-back" href="../index.html">&larr; Back to dashboard</a>
        <span class="pill ${pillClass}">${pillLabel}</span>`;
    }

    const audioMount = document.getElementById('lesson-audio-controls-mount');
    if (audioMount) {
      audioMount.outerHTML = `
        <div class="lesson-audio-controls">
          <button class="btn btn-secondary" id="read-aloud-btn" type="button">${NQIcons.speaker()} Read this lesson aloud</button>
          <span class="sim-readout" id="read-aloud-status" aria-live="polite"></span>
        </div>`;
    }
  },
};
