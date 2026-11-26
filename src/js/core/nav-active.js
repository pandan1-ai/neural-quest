/* Neural Quest — nav-active.js
   Marks the current page's nav link with aria-current="page" (both a visual
   state via CSS and an accessibility signal for screen readers) by comparing
   each link's resolved pathname against the current page — works regardless
   of whether a page's nav links are relative ("settings.html") or
   lesson-relative ("../settings.html"). */

const NQNav = {
  markActive() {
    const links = document.querySelectorAll('.site-nav .links a');
    const here = location.pathname.replace(/\/+$/, '').split('/').pop() || 'index.html';
    links.forEach((a) => {
      const href = a.getAttribute('href');
      // A link to an anchor within a page (e.g. "index.html#experiments")
      // points at a section, not a distinct page — it never claims
      // aria-current, or two nav items (the page and the anchor into it)
      // would both light up as "current" at once.
      if (href.includes('#')) return;
      const target = href.split('/').pop();
      if (target === here) a.setAttribute('aria-current', 'page');
    });
  },
};
