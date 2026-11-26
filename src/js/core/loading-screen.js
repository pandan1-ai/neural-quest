/* Neural Quest — loading-screen.js
   A loading overlay shown only while real resources are still pending — the
   web fonts and (on the homepage) the hero GLB — never on a timer for effect.
   If everything settles within 150 ms (cached reload, fast connection) it
   never appears at all, and a hard 8 s ceiling guarantees it can never trap
   the page if a promise hangs. Depends on: nothing (settings.js optional). */

const NQLoadingScreen = {
  init({ heroModelReady } = {}) {
    const steps = [
      { label: 'Initializing Neural Engine…', promise: Promise.resolve() },
      { label: 'Loading Research Environment…', promise: document.fonts ? document.fonts.ready : Promise.resolve() },
      { label: 'Preparing Interactive Models…', promise: heroModelReady || Promise.resolve() },
    ];

    let overlay = null;
    let statusEl = null;
    let currentLabel = steps[0].label;
    let finished = false;

    const reducedMotion = (typeof NQSettings !== 'undefined' && NQSettings.get().reducedMotion)
      || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    const show = () => {
      overlay = document.createElement('div');
      overlay.className = 'nq-loading';
      overlay.setAttribute('role', 'status');
      overlay.setAttribute('aria-live', 'polite');
      overlay.innerHTML = '<div class="nq-loading-title">Neural Quest</div><div class="nq-loading-bar" aria-hidden="true"></div><div class="nq-loading-status"></div>';
      statusEl = overlay.querySelector('.nq-loading-status');
      statusEl.textContent = currentLabel;
      document.body.appendChild(overlay);
    };

    const hide = () => {
      if (finished) return;
      finished = true;
      if (!overlay) return;
      if (reducedMotion) {
        overlay.remove();
        return;
      }
      overlay.classList.add('is-done');
      overlay.addEventListener('transitionend', () => overlay.remove(), { once: true });
      setTimeout(() => overlay.remove(), 600); // in case transitionend never fires
    };

    // Advance the status line as each real step completes, in order.
    (async () => {
      for (const step of steps) {
        currentLabel = step.label;
        if (statusEl) statusEl.textContent = currentLabel;
        try { await step.promise; } catch (e) { /* a failed resource is not a reason to block the page */ }
      }
      hide();
    })();

    setTimeout(() => { if (!finished) show(); }, 150);
    setTimeout(hide, 8000);
  },
};
