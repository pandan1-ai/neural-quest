/* Neural Quest — voice-qa.js
   Wires the "press to talk" button to the browser's Speech APIs and the
   retrieval-based AI course tutor: retrieval.js matches the question against
   data/qa-knowledge.js with a confidence score (so it can say "I don't know"
   instead of guessing), tutor-modes.js decides whether to answer directly or
   ask a Socratic guiding question first, and engagement-signals.js can force
   a direct answer if the student seems to be struggling. Speech OUTPUT
   (SpeechSynthesis) works in effectively every modern browser; speech INPUT
   (SpeechRecognition) is Chrome/Edge-only today, so unsupported browsers get
   a text-input fallback instead of a silently broken mic button — always
   shows spoken text as on-screen subtitles too, for accessibility and
   because audio can fail silently (autoplay policies, muted devices).
   Depends on: retrieval.js, tutor-modes.js, data/qa-knowledge.js, loaded
   first. particle-head.js (the 3D avatar) is optional — if NQRobot isn't
   loaded (e.g. the compact tutor-dock.js widget on lesson pages, which
   skips it to avoid a second WebGL context), avatar gesture/talking calls
   are skipped rather than throwing. */

const NQVoiceQA = {
  // Tuned against real test cases: a genuine paraphrase routed through the
  // synonym dictionary (retrieval.js) can score just above 0.1, while a
  // truly unrelated question scores 0 after stopword filtering — 0.10 keeps
  // clear separation from the fallback case without missing real matches.
  _CONFIDENCE_THRESHOLD: 0.10,

  init({ buttonId, statusId, answerId, fallbackFormId, fallbackInputId, confidenceId }) {
    this.button = document.getElementById(buttonId);
    this.statusEl = document.getElementById(statusId);
    this.answerEl = document.getElementById(answerId);
    this.fallbackForm = document.getElementById(fallbackFormId);
    this.fallbackInput = document.getElementById(fallbackInputId);
    this.confidenceEl = confidenceId ? document.getElementById(confidenceId) : null;

    const SpeechRecognitionImpl = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.speechSupported = !!SpeechRecognitionImpl && !!window.speechSynthesis;

    if (this.speechSupported) {
      this.recognition = new SpeechRecognitionImpl();
      this.recognition.lang = 'en-US';
      this.recognition.interimResults = false;
      this.recognition.maxAlternatives = 1;

      this.recognition.onresult = (e) => {
        const transcript = e.results[0][0].transcript;
        this._handleQuestion(transcript);
      };
      this.recognition.onerror = (e) => {
        this._setStatus(e.error === 'not-allowed'
          ? 'Microphone access denied — try the text box below instead.'
          : 'Didn\'t catch that — press the button and try again.');
        this._showFallback();
        this.button.classList.remove('is-listening');
      };
      this.recognition.onend = () => {
        this.button.classList.remove('is-listening');
      };

      this.button.addEventListener('click', () => this._startListening());
    } else {
      this._setStatus('Voice input isn\'t supported in this browser — type a question instead.');
      this.button.hidden = true;
      this._showFallback();
    }

    if (this.fallbackForm) {
      this.fallbackForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = this.fallbackInput.value.trim();
        if (text) this._handleQuestion(text);
        this.fallbackInput.value = '';
      });
    }
  },

  _showFallback() {
    if (this.fallbackForm) this.fallbackForm.hidden = false;
  },

  _startListening() {
    if (!this.speechSupported) return;
    try {
      this.button.classList.add('is-listening');
      this._setStatus('Listening…');
      this.answerEl.textContent = '';
      this.recognition.start();
    } catch (e) {
      // start() throws if already listening; ignore.
    }
  },

  _setStatus(text) {
    if (this.statusEl) this.statusEl.textContent = text;
  },

  /** Surfaces the real cosine-similarity score NQRetrieval.match() just
      computed — not a separate/estimated number — against the same 0.10
      threshold that decides whether the tutor answers or declines. */
  _showConfidence(score, matched) {
    if (!this.confidenceEl) return;
    if (!matched) {
      this.confidenceEl.textContent = `Confidence: ${score.toFixed(2)} — below the ${this._CONFIDENCE_THRESHOLD.toFixed(2)} threshold, so it's declining rather than guessing.`;
      return;
    }
    const band = score >= 0.5 ? 'High' : score >= 0.25 ? 'Medium' : 'Low';
    this.confidenceEl.textContent = `Confidence: ${band} (${score.toFixed(2)}) — cosine similarity against the knowledge base, threshold ${this._CONFIDENCE_THRESHOLD.toFixed(2)}.`;
  },

  _isAnalogyRequest(question) {
    const q = question.toLowerCase();
    return ['analogy', 'explain it differently', 'another way', 'simpler way', 'explain simply']
      .some((phrase) => q.includes(phrase));
  },

  _isArabicRequest(question) {
    const q = question.toLowerCase();
    return q.includes('arabic') || q.includes('بالعربي') || q.includes('عربي');
  },

  _handleQuestion(question) {
    this._setStatus('You asked: "' + question + '"');
    if (typeof NQEngagement !== 'undefined') NQEngagement.recordTutorQuestion(question);

    // "Explain it with an analogy" is available on-demand, in either teaching
    // mode, rather than a third randomized experiment bucket.
    if (this._isAnalogyRequest(question) && this._lastEntry) {
      const analogy = typeof NQTutorModes !== 'undefined' ? NQTutorModes.analogyFor(this._lastEntry) : null;
      this._speak(analogy || "I don't have an analogy written for that one yet — ask me the question again for the regular explanation.");
      return;
    }

    // Repeated confusion (or an explicit request) offers the Arabic version,
    // when one exists, through an Arabic system voice if one is installed.
    const wantsArabic = this._isArabicRequest(question)
      || (typeof NQEngagement !== 'undefined' && NQEngagement.getState().tutorRepeatCount >= NQEngagement.REPEAT_THRESHOLD);
    if (wantsArabic && this._lastEntry && this._lastEntry.ar) {
      this._speak(this._lastEntry.ar, { lang: 'ar' });
      return;
    }

    const { entry, score } = NQRetrieval.match(question, NQ_ROBOT_QA);
    this._showConfidence(score, entry && score >= this._CONFIDENCE_THRESHOLD);

    if (!entry || score < this._CONFIDENCE_THRESHOLD) {
      this._lastEntry = null;
      this._speak(NQ_ROBOT_FALLBACK.answer);
      if (NQ_ROBOT_FALLBACK.gesture && typeof NQRobot !== 'undefined') {
        NQRobot.playAnimation(NQ_ROBOT_FALLBACK.gesture, { loop: false });
      }
      return;
    }

    this._lastEntry = entry;
    const forceDirect = typeof NQEngagement !== 'undefined' && NQEngagement.isStruggling();
    let text;
    if (forceDirect && typeof NQTutorModes !== 'undefined') {
      text = NQTutorModes.respondDirect(entry);
      if (NQTutorModes.getBucket() === 'socratic') this._setStatus("Let's try this a more direct way.");
    } else if (typeof NQTutorModes !== 'undefined') {
      text = NQTutorModes.respond(entry).text;
    } else {
      text = entry.answer;
    }

    this._speak(text);
    if (entry.gesture && typeof NQRobot !== 'undefined') {
      NQRobot.playAnimation(entry.gesture, { loop: false });
    }
  },

  _speak(text, opts) {
    this.answerEl.textContent = text;
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const settings = typeof NQSettings !== 'undefined' ? NQSettings.get() : null;
    utterance.rate = settings ? settings.rate : 1.0;
    utterance.pitch = settings ? settings.pitch : 0.85;

    const lang = opts && opts.lang;
    let voice = null;
    if (lang && window.speechSynthesis.getVoices().some((v) => v.lang.startsWith(lang))) {
      voice = window.speechSynthesis.getVoices().find((v) => v.lang.startsWith(lang));
    } else {
      voice = typeof NQSettings !== 'undefined' ? NQSettings.getSelectedVoice() : null;
    }
    if (voice) utterance.voice = voice;
    if (lang) utterance.lang = lang;

    const hasAvatar = typeof NQRobot !== 'undefined';
    utterance.onstart = () => { if (hasAvatar) NQRobot.setTalking(true); };
    utterance.onend = () => { if (hasAvatar) NQRobot.setTalking(false); };
    utterance.onerror = () => { if (hasAvatar) NQRobot.setTalking(false); };
    window.speechSynthesis.speak(utterance);
  },
};
