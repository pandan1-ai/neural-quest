/* Neural Quest — anonymous participant code.
   Fixes a named methodology weakness: tutor-bucket assignment used to be
   hashed from a purely per-device random seed, so a student switching
   devices mid-course would silently get re-assigned (see docs/methodology.md
   Limitations). Now every student gets a short, anonymous code the first
   time they open the course — no name or email — shown on-screen so they can
   write it down and re-enter it on another device to keep the SAME tutor
   assignment and let their pre-test/usage/post-test be linked as one
   participant across the whole study.
   Depends on: storage.js (loaded first). */

const NQParticipant = {
  _key: 'participantId',

  /** Unambiguous alphabet (no 0/O/1/I) so a hand-copied code doesn't get confused. */
  _ALPHABET: 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789',

  _generateCode() {
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += this._ALPHABET[Math.floor(Math.random() * this._ALPHABET.length)];
    }
    return code;
  },

  /** Returns the existing code, or generates and saves a new one on first use. */
  getOrCreate() {
    let code = NQStorage.get(this._key, null);
    if (!code) {
      code = this._generateCode();
      NQStorage.set(this._key, code);
    }
    return code;
  },

  /** True only the very first time getOrCreate() would generate a code — lets
   *  the homepage show the "here's your new code, save it" message exactly once
   *  per participant rather than every visit. */
  isFirstVisit() {
    return NQStorage.get(this._key, null) === null;
  },

  /** Overwrites the stored code (student entering an existing code on a new
   *  device). Returns false for empty input, true once saved. */
  setCode(rawCode) {
    const normalized = (rawCode || '').trim().toUpperCase().replace(/\s+/g, '');
    if (!normalized) return false;
    NQStorage.set(this._key, normalized);
    return true;
  },
};
