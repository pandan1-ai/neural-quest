/* Neural Quest — icons.js
   A small, consistent, hand-authored line-icon set (stroke-based, currentColor)
   replacing emoji throughout the UI — no icon-font/CDN dependency, matching
   the project's dependency-free design. Each icon is an inline SVG string at
   a fixed 20x20 viewBox; callers size it via CSS (width/height on svg). */

const NQIcons = {
  _wrap(inner) {
    return `<svg class="nq-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
  },

  mic() {
    return this._wrap('<rect x="7.5" y="2.5" width="5" height="9" rx="2.5"/><path d="M4.5 9.5a5.5 5.5 0 0 0 11 0"/><path d="M10 15v2.5"/><path d="M7 17.5h6"/>');
  },
  speaker() {
    return this._wrap('<path d="M3 8h3l4.5-3.5v11L6 12H3z"/><path d="M13.5 7a4 4 0 0 1 0 6"/><path d="M15.8 4.7a7.5 7.5 0 0 1 0 10.6"/>');
  },
  gear() {
    return this._wrap('<circle cx="10" cy="10" r="2.6"/><path d="M10 2.5v2.2M10 15.3v2.2M17.5 10h-2.2M4.7 10H2.5M15.1 4.9l-1.55 1.55M6.45 13.55L4.9 15.1M15.1 15.1l-1.55-1.55M6.45 6.45L4.9 4.9"/>');
  },
  accessibility() {
    return this._wrap('<circle cx="10" cy="4" r="1.6"/><path d="M3.5 7.5h13"/><path d="M10 7.5v4.2"/><path d="M6 17l2.6-5.3"/><path d="M14 17l-2.6-5.3"/><path d="M6.5 10.2l3.5 1.5 3.5-1.5"/>');
  },
  chart() {
    return this._wrap('<path d="M3.5 16.5h13"/><rect x="5" y="10.5" width="2.6" height="6"/><rect x="8.7" y="7" width="2.6" height="9.5"/><rect x="12.4" y="4" width="2.6" height="12.5"/>');
  },
  film() {
    return this._wrap('<rect x="2.5" y="4.5" width="15" height="11" rx="1.4"/><path d="M7 4.5v11M13 4.5v11"/><path d="M2.5 8h4.5M2.5 12h4.5M13 8h4.5M13 12h4.5"/>');
  },
  check() {
    return this._wrap('<path d="M4 10.5l4 4 8-8.5"/>');
  },
  arrowRight() {
    return this._wrap('<path d="M4 10h12"/><path d="M11.5 5.5L16 10l-4.5 4.5"/>');
  },
  celebrate() {
    return this._wrap('<path d="M4 16l3.2-9.6L14.5 4l-2.2 7.4L18 9.5 8.4 16.5z"/><path d="M9.5 8.5l1-2.5"/>');
  },
  lock() {
    return this._wrap('<rect x="5" y="9" width="10" height="8" rx="1.4"/><path d="M7 9V6.5a3 3 0 0 1 6 0V9"/>');
  },
  badge() {
    return this._wrap('<path d="M10 2.5l2.2 4.4 4.9.7-3.5 3.4.8 4.9L10 13.5l-4.4 2.3.8-4.9-3.5-3.4 4.9-.7z"/>');
  },
};
