/* Neural Quest — nav-shell.js
   Fills the shared <nav class="site-nav"> that used to be hand-copied,
   identically, across all 10 top-level pages — the same site-footer.js
   pattern, applied to the nav bar. Call NQNavShell.init() from a page with
   an empty `<div id="site-nav-mount"></div>` in place of the old <nav>
   markup, before NQNav.markActive().

   Also owns the mobile menu (hamburger toggle, focus trap, Escape/outside/
   link-click close) and smooth-scrolling to an in-page anchor on load or
   click, since both are properties of this one nav bar rather than
   separate subsystems. */

const NQ_NAV_PRIMARY_LINKS = [
  { href: 'index.html', label: 'Learn' },
  { href: 'index.html#experiments', label: 'Experiments' },
  { href: 'research.html', label: 'Research' },
  { href: 'validation.html', label: 'Validation' },
  { href: 'eysc.html', label: 'Judge Mode' },
  { href: 'about.html', label: 'About' },
];

const NQ_NAV_UTILITY_LINKS = [
  { href: 'survey.html', label: 'Survey' },
  { href: 'teacher.html', label: 'Teacher' },
  { href: 'settings.html#reading', label: 'Accessibility', icon: 'accessibility' },
  { href: 'settings.html', label: 'Settings', icon: 'gear' },
];

const NQNavShell = {
  init() {
    const mount = document.getElementById('site-nav-mount');
    if (!mount) return;

    const link = (l) => `<a href="${l.href}">${l.icon ? NQIcons[l.icon]() + ' ' : ''}${l.label}</a>`;
    mount.outerHTML = `
      <nav class="site-nav">
        <div class="brand"><span class="dot"></span> Neural Quest</div>
        <button class="nav-toggle" id="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-links" aria-label="Open menu">
          <span></span><span></span><span></span>
        </button>
        <div class="links" id="nav-links">
          ${NQ_NAV_PRIMARY_LINKS.map(link).join('')}
          <span class="nav-divider" aria-hidden="true"></span>
          ${NQ_NAV_UTILITY_LINKS.map(link).join('')}
        </div>
      </nav>`;

    this._bindMobileMenu();
    this._bindSmoothAnchors();
  },

  _reducedMotion() {
    return (typeof NQSettings !== 'undefined' && NQSettings.get().reducedMotion)
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  },

  _bindMobileMenu() {
    const toggle = document.getElementById('nav-toggle');
    const links = document.getElementById('nav-links');
    if (!toggle || !links) return;

    const close = () => {
      links.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    };
    const open = () => {
      links.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      links.querySelector('a')?.focus();
    };

    toggle.addEventListener('click', () => {
      (links.classList.contains('is-open') ? close : open)();
    });
    links.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') close();
    });
    document.addEventListener('click', (e) => {
      if (links.classList.contains('is-open') && !links.contains(e.target) && e.target !== toggle) close();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && links.classList.contains('is-open')) {
        close();
        toggle.focus();
      }
    });
    // Focus trap while the mobile panel is open.
    links.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab' || !links.classList.contains('is-open')) return;
      const focusables = [...links.querySelectorAll('a')];
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  },

  _bindSmoothAnchors() {
    const behavior = this._reducedMotion() ? 'auto' : 'smooth';

    // Same-page anchor clicks (e.g. clicking "Experiments" while already on index.html).
    document.getElementById('nav-links')?.addEventListener('click', (e) => {
      const a = e.target.closest('a');
      if (!a) return;
      const [path, hash] = a.getAttribute('href').split('#');
      const here = location.pathname.split('/').pop() || 'index.html';
      if (hash && (path === '' || path === here)) {
        const target = document.getElementById(hash);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior, block: 'start' });
          history.replaceState(null, '', `#${hash}`);
        }
      }
    });

    // Landing on a page with a hash already in the URL (cross-page nav).
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        requestAnimationFrame(() => target.scrollIntoView({ behavior, block: 'start' }));
      }
    }
  },
};
