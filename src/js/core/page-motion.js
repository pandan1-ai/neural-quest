/* Neural Quest — page-motion.js
   Site-wide motion that every page shares: a reading-progress hairline and a
   staggered entrance reveal for top-level content blocks. Self-initialises
   when loaded (script tags sit at the end of <body>, so the blocks exist).
   Respects reduced motion (OS setting or the in-app toggle): everything is
   shown immediately, nothing animates. Depends on: nothing (settings.js
   optional). */

const NQPageMotion = {
  _reducedMotion() {
    return (typeof NQSettings !== 'undefined' && NQSettings.get().reducedMotion)
      || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  },

  init() {
    this._initScrollProgress();
    this._initReveal();
  },

  _initScrollProgress() {
    const bar = document.createElement('div');
    bar.className = 'nq-scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    const update = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - doc.clientHeight);
      bar.style.width = `${Math.min(100, (window.scrollY / max) * 100)}%`;
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  },

  /** Each top-level block fades/rises in when it enters the viewport, with a
      small stagger for blocks arriving together. Nested candidates are skipped
      so a card inside a section doesn't animate twice. */
  _initReveal() {
    const SELECTOR = '.hero, .home-section, .judge-overview, .lesson-header, .sim-container, .card, .lesson-grid';
    const all = [...document.querySelectorAll(SELECTOR)];
    const blocks = all.filter((el) => !(el.parentElement && el.parentElement.closest(SELECTOR)));
    if (!blocks.length) return;
    blocks.forEach((el) => el.classList.add('nq-reveal'));

    if (this._reducedMotion() || !('IntersectionObserver' in window)) {
      blocks.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    let batchStart = 0;
    let batchCount = 0;
    const io = new IntersectionObserver((entries) => {
      const now = performance.now();
      if (now - batchStart > 200) { batchStart = now; batchCount = 0; }
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.style.transitionDelay = `${Math.min(batchCount, 4) * 70}ms`;
        batchCount += 1;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    blocks.forEach((el) => io.observe(el));
  },
};

NQPageMotion.init();
