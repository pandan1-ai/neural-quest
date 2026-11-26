/* Neural Quest — judge-mode.js
   ?judge=1 on any page that loads this module flips on a compact,
   judge-facing view (persisted for the tab via sessionStorage so it survives
   clicking to another page without needing ?judge=1 on every link) and shows
   a small "Judge Mode is on" pill with an exit control. No student-facing UI
   invites turning this on — it only activates via the URL param. */

const NQJudgeMode = {
  _KEY: 'nqJudgeMode',

  init() {
    const params = new URLSearchParams(location.search);
    if (params.get('judge') === '1') {
      sessionStorage.setItem(this._KEY, '1');
    }
    if (sessionStorage.getItem(this._KEY) === '1') {
      document.documentElement.classList.add('judge-mode');
      this._renderPill();
    }
  },

  isOn() {
    return sessionStorage.getItem(this._KEY) === '1';
  },

  _renderPill() {
    const pill = document.createElement('div');
    pill.className = 'judge-mode-pill';
    pill.innerHTML = 'Exhibition Mode is on <button type="button" id="judge-mode-exit">Exit</button>';
    document.body.appendChild(pill);
    document.getElementById('judge-mode-exit').addEventListener('click', () => {
      sessionStorage.removeItem(this._KEY);
      document.documentElement.classList.remove('judge-mode');
      pill.remove();
    });
  },
};
