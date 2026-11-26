/* Neural Quest — engagement-signals.js
   Tracks two signals that already exist in the data — wrong-quiz-attempt
   streaks and repeated identical tutor questions — as a frustration/confusion
   proxy, without any new sensors, camera, or audio-emotion analysis (a
   deliberate scope decision: privacy-respecting and feasible instead of a
   harder, consent-heavy affective-computing build). Used to temporarily
   switch a struggling Socratic-mode student to direct answers.
   Depends on: core/storage.js. */

const NQEngagement = {
  _key: 'engagement',
  WRONG_STREAK_THRESHOLD: 3,
  REPEAT_THRESHOLD: 2,

  _read() {
    return NQStorage.get(this._key, {
      quizWrongStreak: 0, lastTutorQuestion: '', tutorRepeatCount: 0,
      totalTutorQuestions: 0, totalQuizAttempts: 0,
    });
  },

  _write(state) {
    NQStorage.set(this._key, state);
  },

  /** Call from a quiz option click with whether the pick was correct. */
  recordQuizAnswer(correct) {
    const state = this._read();
    state.quizWrongStreak = correct ? 0 : state.quizWrongStreak + 1;
    state.totalQuizAttempts += 1;
    this._write(state);
  },

  /** Call with the raw question text every time the tutor is asked something.
   *  totalTutorQuestions counts every question ever asked (evidence of real
   *  usage); tutorRepeatCount only tracks immediate back-to-back repeats,
   *  used as the "struggling" signal. */
  recordTutorQuestion(question) {
    const state = this._read();
    const normalized = (question || '').trim().toLowerCase();
    state.totalTutorQuestions += 1;
    if (normalized && normalized === state.lastTutorQuestion) {
      state.tutorRepeatCount += 1;
    } else {
      state.lastTutorQuestion = normalized;
      state.tutorRepeatCount = 0;
    }
    this._write(state);
  },

  /** True once either signal crosses its threshold — the adaptive trigger. */
  isStruggling() {
    const state = this._read();
    return state.quizWrongStreak >= this.WRONG_STREAK_THRESHOLD
      || state.tutorRepeatCount >= this.REPEAT_THRESHOLD;
  },

  /** Raw counters — read by teacher.html's Layer 6 panel, unmodified. */
  getState() {
    return this._read();
  },
};
