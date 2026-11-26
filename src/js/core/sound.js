/* Neural Quest — sound.js
   Optional, subtle interaction sounds (a quiz-correct tick, a lesson-complete
   chime) — off by default, never autoplayed, and only ever triggered from a
   real user interaction (a button click), which also satisfies browsers'
   autoplay-policy requirement that audio starts from a user gesture.
   Synthesized with the Web Audio API rather than shipped as audio-file
   assets, matching the project's no-external-asset design; degrades silently
   on browsers without AudioContext. Depends on: settings.js (optional — the
   toggle defaults to off if settings.js isn't loaded on a given page). */

const NQSound = {
  _ctx: null,

  _getCtx() {
    if (this._ctx) return this._ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    this._ctx = new AC();
    return this._ctx;
  },

  isEnabled() {
    return typeof NQSettings !== 'undefined' && !!NQSettings.get().soundEnabled;
  },

  /** kind: 'correct' (a single soft tick) or 'complete' (a two-note chime). */
  play(kind) {
    if (!this.isEnabled()) return;
    this.preview(kind);
  },

  /** Plays regardless of the on/off setting — used by Settings' "Test sound"
   *  button, the same way "Test voice" previews regardless of other state. */
  preview(kind) {
    const ctx = this._getCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();

    const notes = kind === 'complete' ? [523.25, 659.25] : [660];
    const noteLength = 0.16;
    notes.forEach((freq, i) => {
      const start = ctx.currentTime + i * noteLength;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      osc.connect(gain);
      gain.connect(ctx.destination);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.05, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + noteLength);
      osc.start(start);
      osc.stop(start + noteLength + 0.02);
    });
  },
};
