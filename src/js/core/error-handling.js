/* Neural Quest — error-handling.js
   A small guard for code paths where a failure would otherwise either throw
   an uncaught error (breaking the rest of the page's scripts) or leave a
   raw stack trace as the only feedback a student/judge sees. Logs the real
   error to the console for debugging, shows a short plain-language message
   in the page instead. Existing per-call try/catch (storage.js, etc.) stays
   as-is — this is for the sim/3D/loading code introduced in later phases. */

const NQSafe = {
  /**
   * Runs fn() and returns its result. On throw: logs the real error under
   * `context`, and if `fallbackEl` is given, fills it with `fallbackMessage`
   * instead of leaving broken/half-rendered output in the page.
   */
  try(fn, { context = 'unknown', fallbackMessage = 'Something didn\'t load correctly here.', fallbackEl = null } = {}) {
    try {
      return fn();
    } catch (e) {
      console.error(`[NeuralQuest:${context}]`, e);
      if (fallbackEl) {
        fallbackEl.textContent = fallbackMessage;
        fallbackEl.classList.add('nq-error-note');
      }
      return undefined;
    }
  },

  /** Same as try(), but for an fn() that returns a Promise. */
  async tryAsync(fn, { context = 'unknown', fallbackMessage = 'Something didn\'t load correctly here.', fallbackEl = null } = {}) {
    try {
      return await fn();
    } catch (e) {
      console.error(`[NeuralQuest:${context}]`, e);
      if (fallbackEl) {
        fallbackEl.textContent = fallbackMessage;
        fallbackEl.classList.add('nq-error-note');
      }
      return undefined;
    }
  },
};
