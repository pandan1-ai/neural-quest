/* Neural Quest — page-transition.js
   A small, opt-in "themed exit" transition for a handful of deliberately
   chosen navigation links, so moving between key sections feels connected to
   what they're about instead of a flat page load:

     converge — an iris closing to a point (used going INTO a single-neuron
                focus, e.g. the homepage's "Start Learning" into Lesson 1)
     layers   — vertical bars unfurling (used going from a single neuron into
                a multi-layer network, e.g. Lesson 1 -> Lesson 2)
     signal   — a bright pulse sweeping left-to-right (used wherever the
                destination is "what happens to the signal next" — Lesson 2
                -> Lesson 3's backprop, Lesson 3 -> Lesson 4's classification,
                or into the Research/Judge pages)

   This is a real multi-page static site, not a single-page app — a literal
   continuous WebGL scene can't survive a full page navigation. This module
   only owns the brief (~380ms) EXIT animation immediately before navigating;
   the destination page then loads and animates in on its own via
   page-motion.js and loading-screen.js. Opt-in via a `data-nq-transition`
   attribute on the specific link, never a blanket click interceptor.

   Skipped entirely under reduced motion (navigation is instant, no delay).
   Depends on: nothing. Safe to load on every page. */

const NQPageTransition = {
  _navigating: false,

  _reducedMotion() {
    return (typeof NQSettings !== 'undefined' && NQSettings.get().reducedMotion)
      || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  },

  init() {
    if (this._reducedMotion()) return; // instant, unmodified navigation
    document.addEventListener('click', (e) => {
      if (this._navigating || e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // let "open in new tab" work normally
      const link = e.target.closest('a[data-nq-transition]');
      if (!link || link.target === '_blank') return;
      const href = link.getAttribute('href');
      if (!href) return;
      const theme = link.getAttribute('data-nq-transition');
      e.preventDefault();
      this._navigating = true;
      this._play(theme, () => { window.location.href = href; });
    });
  },

  _play(theme, done) {
    const overlay = document.createElement('div');
    overlay.className = `nq-transition nq-transition-${theme}`;
    overlay.setAttribute('aria-hidden', 'true');
    if (theme === 'layers') {
      [18, 39, 61, 82].forEach((leftPercent, i) => {
        const bar = document.createElement('div');
        bar.className = 'nq-transition-bar';
        bar.style.left = leftPercent + '%';
        bar.style.animationDelay = (i * 55) + 'ms';
        overlay.appendChild(bar);
      });
    }
    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('is-active'));
    setTimeout(done, 420);
  },
};

NQPageTransition.init();
