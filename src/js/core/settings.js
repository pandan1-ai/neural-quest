/* Neural Quest — settings.js
   Per-student customization: AI voice (real browser voices + rate/pitch),
   color theme, text size, and reduced motion. Stored under its own key so it
   never interferes with progress/survey data. Every page loads this and
   calls NQSettings.applyToDocument() early to avoid a flash of default
   styling. Depends on: storage.js, loaded first. */

const NQ_THEME_PRESETS = ['default', 'green', 'pink', 'sunset', 'sky', 'violet', 'mono', 'custom'];
const NQ_MODEL_COLOR_PRESETS = ['warm', 'sky', 'amethyst', 'emerald', 'silver'];
// Custom-theme inline overrides mirror exactly the 8 tokens each preset in theme.css
// remaps (--cyan/-soft/-strong, --violet/-soft/-strong, both glow shadows), so a
// custom pick behaves identically to a preset everywhere those tokens are used.
const NQ_CUSTOM_THEME_PROPS = [
  '--cyan', '--cyan-soft', '--cyan-strong', '--shadow-glow-cyan',
  '--violet', '--violet-soft', '--violet-strong', '--shadow-glow-violet',
];

const NQSettings = {
  _key: 'settings',

  _defaults() {
    return {
      voiceURI: null,   // null = auto-pick best available voice (see getBestDefaultVoice)
      rate: 1.0,
      pitch: 0.85,
      theme: 'default',
      customCyan: '#4FD8E8',   // used only when theme === 'custom'
      customViolet: '#9B7BFF', // used only when theme === 'custom'
      modelColor: 'sky', // palette for the 3D particle assistant — read by particle-head.js (cyan, to match the site)
      textSize: 'normal', // 'normal' | 'large' | 'x-large'
      contrast: 'normal', // 'normal' | 'high'
      visualQuality: 'auto', // 'auto' | 'high' | 'low' — read by network-background.js
      reducedMotion: false,
      dyslexiaFont: false,
      soundEnabled: false, // interaction sounds (quiz-correct, lesson-complete) — opt-in, never autoplay
    };
  },

  get() {
    // Class-wide defaults (data/class-defaults.js, optional/teacher-set) sit between the
    // built-in defaults and the student's own saved choices, which always win.
    const classDefaults = typeof NQ_CLASS_DEFAULTS !== 'undefined' ? NQ_CLASS_DEFAULTS : {};
    return Object.assign(this._defaults(), classDefaults, NQStorage.get(this._key, {}));
  },

  set(partial) {
    const next = Object.assign(this.get(), partial);
    NQStorage.set(this._key, next);
    this.applyToDocument();
    return next;
  },

  /** Applies theme/text-size/reduced-motion to <html> via classes. Call on every page load. */
  applyToDocument() {
    const s = this.get();
    const html = document.documentElement;

    NQ_THEME_PRESETS.forEach((t) => html.classList.remove('theme-' + t));
    if (s.theme && s.theme !== 'default') html.classList.add('theme-' + s.theme);

    html.classList.toggle('text-large', s.textSize === 'large');
    html.classList.toggle('text-xlarge', s.textSize === 'x-large');
    html.classList.toggle('contrast-high', s.contrast === 'high');
    html.classList.toggle('force-reduced-motion', !!s.reducedMotion);
    html.classList.toggle('font-dyslexia', !!s.dyslexiaFont);

    if (s.theme === 'custom') {
      this._applyCustomColors(s.customCyan, s.customViolet);
    } else {
      // Clear any inline overrides left from a previous 'custom' selection so a
      // preset (or default) theme's own CSS rules take over cleanly again.
      NQ_CUSTOM_THEME_PROPS.forEach((prop) => html.style.removeProperty(prop));
    }
  },

  /** Converts '#rrggbb' to 'r, g, b' for building rgba() strings. Falls back to white on bad input. */
  _hexToRgbParts(hex) {
    const match = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || '');
    if (!match) return '255, 255, 255';
    return [1, 2, 3].map((i) => parseInt(match[i], 16)).join(', ');
  },

  /** Sets the same 8 tokens each theme.css preset remaps, as inline styles on <html>
      (inline beats class-scoped rules by specificity, so this works alongside presets). */
  _applyCustomColors(cyanHex, violetHex) {
    const html = document.documentElement;
    const cyanRgb = this._hexToRgbParts(cyanHex);
    const violetRgb = this._hexToRgbParts(violetHex);
    html.style.setProperty('--cyan', cyanHex);
    html.style.setProperty('--cyan-soft', `rgba(${cyanRgb}, 0.14)`);
    html.style.setProperty('--cyan-strong', `rgba(${cyanRgb}, 0.55)`);
    html.style.setProperty('--shadow-glow-cyan', `0 0 24px rgba(${cyanRgb}, 0.25)`);
    html.style.setProperty('--violet', violetHex);
    html.style.setProperty('--violet-soft', `rgba(${violetRgb}, 0.14)`);
    html.style.setProperty('--violet-strong', `rgba(${violetRgb}, 0.55)`);
    html.style.setProperty('--shadow-glow-violet', `0 0 24px rgba(${violetRgb}, 0.25)`);
  },

  /* Ranked, not hardcoded: exact voice availability is device/OS-dependent, so this tries
     known natural-sounding names in order and falls back to the browser's own marked
     default rather than assuming any one voice exists (matters most on an unfamiliar
     demo machine). Researched via a Web Speech API voice-recommendation survey. */
  _PREFERRED_VOICE_NAMES: ['Google US English', 'Microsoft Aria', 'Microsoft Jenny', 'Samantha', 'Google UK English Female'],

  /** Picks the best available voice when the student hasn't chosen one, degrading gracefully. */
  getBestDefaultVoice() {
    if (!window.speechSynthesis) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;
    for (const name of this._PREFERRED_VOICE_NAMES) {
      const match = voices.find((v) => v.name === name);
      if (match) return match;
    }
    return voices.find((v) => v.default) || voices[0];
  },

  /** Resolves the actual SpeechSynthesisVoice object: the saved choice, or the best default. */
  getSelectedVoice() {
    const s = this.get();
    if (!window.speechSynthesis) return null;
    if (!s.voiceURI) return this.getBestDefaultVoice();
    return window.speechSynthesis.getVoices().find((v) => v.voiceURI === s.voiceURI) || this.getBestDefaultVoice();
  },

  /** Fetches available voices, handling the async voiceschanged event some browsers need. */
  loadVoices(callback) {
    if (!window.speechSynthesis) return callback([]);
    const existing = window.speechSynthesis.getVoices();
    if (existing.length) return callback(existing);
    window.speechSynthesis.onvoiceschanged = () => {
      callback(window.speechSynthesis.getVoices());
    };
    // Some browsers need a nudge to populate the list.
    setTimeout(() => {
      const v = window.speechSynthesis.getVoices();
      if (v.length) callback(v);
    }, 300);
  },
};

NQSettings.applyToDocument();
