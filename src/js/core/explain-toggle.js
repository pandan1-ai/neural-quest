/* Neural Quest — explain-toggle.js
   A small, unobtrusive "[ Explain this ]" disclosure attached to a specific
   simulation. Distinct from a lesson's longer "Observe & Explain" card: this
   explains what THAT visualization is showing right now, in one or two
   sentences, collapsed by default so it doesn't compete with the sim. */

const NQExplain = {
  /** btnId: the toggle button already in the page. textId: the element
      (rendered hidden by default) holding the explanation to reveal/hide. */
  attach(btnId, textId) {
    const btn = document.getElementById(btnId);
    const text = document.getElementById(textId);
    if (!btn || !text) return;
    btn.addEventListener('click', () => {
      const willOpen = text.hidden;
      text.hidden = !willOpen;
      btn.setAttribute('aria-expanded', String(willOpen));
      btn.textContent = willOpen ? 'Hide explanation' : 'Explain this';
    });
  },
};
