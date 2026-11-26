/* Neural Quest — tutor-dock.js
   A compact, always-available version of the course tutor for pages that
   don't have the full homepage tutor section: the four lesson pages and
   survey.html. Injects a small toggle button (bottom-left corner) that
   expands into the same real tutor — NQVoiceQA driving NQRetrieval and
   NQTutorModes against the identical knowledge base and 0.10 confidence
   threshold used on the homepage. No 3D avatar here (particle-head.js is
   skipped) to avoid running a second WebGL context alongside the page's own
   simulation canvas — this is the same tutor, just without the decorative
   viewport, not a lesser or fake version of it.

   Depends on: core/storage.js, core/participant.js, core/settings.js,
   data/qa-knowledge.js, data/synonyms.js, robot/retrieval.js,
   robot/tutor-modes.js, robot/voice-qa.js, all loaded first. Optional:
   core/engagement-signals.js (struggling-student direct-answer override). */

const NQTutorDock = {
  init() {
    if (document.getElementById('tutor-dock')) return; // already present (shouldn't happen twice)

    const dock = document.createElement('div');
    dock.className = 'tutor-dock';
    dock.id = 'tutor-dock';
    dock.innerHTML = `
      <button class="tutor-dock-toggle" id="tutor-dock-toggle" type="button"
        aria-expanded="false" aria-controls="tutor-dock-panel">
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"
          stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="7.5" y="2.5" width="5" height="9" rx="2.5"/>
          <path d="M4.5 9.5a5.5 5.5 0 0 0 11 0"/>
          <path d="M10 15v2.5"/><path d="M7 17.5h6"/>
        </svg>
        Ask the tutor
      </button>
      <div class="tutor-dock-panel" id="tutor-dock-panel" role="dialog"
        aria-label="Course AI tutor" hidden>
        <button class="tutor-dock-close" id="tutor-dock-close" type="button"
          aria-label="Close tutor">&times;</button>
        <p class="tutor-dock-title">Course AI Tutor</p>
        <p class="tutor-dock-sub">Retrieval-based — this course's own knowledge base, not a
        general-purpose AI.</p>
        <button class="talk-btn" id="robot-talk-btn" type="button">
          <svg class="nq-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor"
            stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="7.5" y="2.5" width="5" height="9" rx="2.5"/>
            <path d="M4.5 9.5a5.5 5.5 0 0 0 11 0"/><path d="M10 15v2.5"/><path d="M7 17.5h6"/>
          </svg> Press to talk
        </button>
        <p class="robot-status" id="robot-status"></p>
        <p class="robot-answer" id="robot-answer"></p>
        <p class="sim-readout" id="robot-confidence" aria-live="polite"></p>
        <form class="robot-fallback-form" id="robot-fallback-form" hidden>
          <input type="text" id="robot-fallback-input" placeholder="Type a question instead…">
          <button class="btn btn-secondary" type="submit">Ask</button>
        </form>
      </div>
    `;
    document.body.appendChild(dock);

    // A backdrop while open, not just a floating panel: lesson pages have
    // interactive content (sliders, ON/OFF buttons) right where this panel
    // sits, so opening it without dimming the page behind it would leave
    // real controls half-hidden underneath — see CLAUDE.md's layout rule.
    const backdrop = document.createElement('div');
    backdrop.className = 'tutor-dock-backdrop';
    backdrop.id = 'tutor-dock-backdrop';
    backdrop.hidden = true;
    document.body.appendChild(backdrop);

    const toggleBtn = document.getElementById('tutor-dock-toggle');
    const panel = document.getElementById('tutor-dock-panel');
    const closeBtn = document.getElementById('tutor-dock-close');

    const open = () => {
      panel.hidden = false;
      backdrop.hidden = false;
      toggleBtn.setAttribute('aria-expanded', 'true');
    };
    const close = () => {
      panel.hidden = true;
      backdrop.hidden = true;
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.focus();
    };
    toggleBtn.addEventListener('click', () => (panel.hidden ? open() : close()));
    closeBtn.addEventListener('click', close);
    backdrop.addEventListener('click', close);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !panel.hidden) close();
    });

    if (typeof NQVoiceQA !== 'undefined') {
      NQVoiceQA.init({
        buttonId: 'robot-talk-btn',
        statusId: 'robot-status',
        answerId: 'robot-answer',
        fallbackFormId: 'robot-fallback-form',
        fallbackInputId: 'robot-fallback-input',
        confidenceId: 'robot-confidence',
      });
    }
  },
};
