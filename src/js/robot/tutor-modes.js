/* Neural Quest — tutor-modes.js
   Two teaching styles over the same retrieval-grounded knowledge base:
   direct (states the answer) and Socratic (asks the entry's hand-authored
   socraticHint first, reveals the answer on the next ask). Each student is
   deterministically bucketed into one mode by hashing their anonymous
   participant code (core/participant.js) — stable for that student even
   across devices, since the code (not the device) is what's hashed. Fixes an
   earlier version that hashed a per-device-only random seed, which could
   silently re-assign a student who switched devices mid-course.
   Depends on: core/storage.js, core/participant.js. */

const NQTutorModes = {
  _pendingHintEntry: null,

  /** Pure function: seed string -> 'socratic'/'direct'. Separated from
   *  getBucket() so _verifyAssignmentBalance() can test the hash itself
   *  against many synthetic codes, without touching real participant state. */
  _hashToBucket(seed) {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
    return hash % 2 === 0 ? 'socratic' : 'direct';
  },

  /** 'socratic' or 'direct' — stable for this participant across the whole pilot. */
  getBucket() {
    return this._hashToBucket(NQParticipant.getOrCreate());
  },

  /** Returns { text, revealed }. In direct mode, or on a repeat ask, reveals the full answer. */
  respond(entry) {
    const bucket = this.getBucket();
    if (bucket === 'direct' || !entry.socraticHint) {
      this._pendingHintEntry = null;
      return { text: entry.answer, revealed: true };
    }
    if (this._pendingHintEntry === entry) {
      this._pendingHintEntry = null;
      return { text: entry.answer, revealed: true };
    }
    this._pendingHintEntry = entry;
    return { text: entry.socraticHint, revealed: false };
  },

  /** Always the direct answer, regardless of bucket — used when engagement signals say to. */
  respondDirect(entry) {
    this._pendingHintEntry = null;
    return entry.answer;
  },

  analogyFor(entry) {
    return entry && entry.analogy ? entry.analogy : null;
  },

  /** Self-test, not shipped as an assertion: generates `sampleSize` random
   *  participant-style codes (same alphabet/length as core/participant.js)
   *  and checks the hash splits them roughly 50/50, not skewed toward one
   *  bucket — evidence the deterministic hash behaves like a fair coin flip
   *  rather than an assertion that it does. Call
   *  NQTutorModes._verifyAssignmentBalance() in the console. */
  _verifyAssignmentBalance(sampleSize = 10000) {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let socraticCount = 0;
    for (let i = 0; i < sampleSize; i++) {
      let code = '';
      for (let c = 0; c < 6; c++) code += alphabet[Math.floor(Math.random() * alphabet.length)];
      if (this._hashToBucket(code) === 'socratic') socraticCount += 1;
    }
    const proportion = socraticCount / sampleSize;
    // A generous tolerance band — this only needs to rule out a gross skew
    // (e.g. a hash bug that always returns the same bucket), not certify a
    // perfectly uniform distribution.
    const ok = proportion > 0.45 && proportion < 0.55;
    console.log(ok ? 'NQTutorModes balance check PASSED' : 'NQTutorModes balance check FAILED',
      { sampleSize, socraticProportion: proportion });
    return ok;
  },
};
