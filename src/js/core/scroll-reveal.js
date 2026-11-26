/* Neural Quest — scroll-reveal.js
   A small IntersectionObserver-based reveal-on-scroll utility. Elements
   matching the given selector fade/slide in the first time they enter the
   viewport, then stay visible (no re-hiding on scroll-away, which reads as
   flicker rather than emphasis).

   Text inside elements matching `textSelector` is additionally split into
   per-word spans and staggered — a cascading reveal rather than the whole
   paragraph fading in as one flat block — for a more deliberate "this text
   is arriving" feel as you scroll. Splitting happens once, up front, so it
   works with IntersectionObserver regardless of scroll direction/speed. */

const NQScrollReveal = {
  _splitIntoWordSpans(el) {
    const words = el.textContent.split(/\s+/).filter(Boolean);
    el.textContent = '';
    words.forEach((word, i) => {
      const span = document.createElement('span');
      span.className = 'reveal-word';
      span.textContent = word;
      span.style.transitionDelay = (i * 35) + 'ms';
      el.appendChild(span);
      el.appendChild(document.createTextNode(' '));
    });
  },

  init(selector, textSelector) {
    const els = document.querySelectorAll(selector);
    if (!els.length) return;

    if (textSelector) {
      els.forEach((el) => {
        el.querySelectorAll(textSelector).forEach((textEl) => this._splitIntoWordSpans(textEl));
      });
    }

    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    els.forEach((el) => observer.observe(el));
  },
};
