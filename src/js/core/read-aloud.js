/* Neural Quest — read-aloud.js
   Reads one or more page elements aloud using the same SpeechSynthesis pattern
   as robot/voice-qa.js's _speak(). Long text is split into sentence-sized
   chunks and queued one at a time (Chrome silently cuts off very long
   utterances); a resume() heartbeat guards against a separate, documented
   Chrome bug where speech can stall mid-utterance even within one chunk.
   Stretch: word-level highlighting via the CSS Custom Highlight API, driven
   by the boundary event's charIndex (universal) and charLength (missing only
   in Safari, where a whitespace-scan finds the word length instead) — a
   Range into the real text nodes, so it never touches or risks corrupting
   the <strong>/<em> markup already inside lesson paragraphs. Progressive
   enhancement only: browsers without the Highlight API just don't highlight,
   no error, no regression. Depends on: core/settings.js, loaded first. */

const NQReadAloud = {
  _MAX_CHUNK_CHARS: 180,
  _RESUME_INTERVAL_MS: 14000,
  _START_TIMEOUT_MS: 2000,

  init({ buttonId, statusId, textIds }) {
    this.button = document.getElementById(buttonId);
    this.statusEl = document.getElementById(statusId);
    this.textEls = (textIds || []).map((id) => document.getElementById(id)).filter(Boolean);
    this.playing = false;
    this._chunks = [];
    this._chunkIndex = 0;
    this._heartbeat = null;
    this._startTimer = null;
    this._voicesReady = false;
    this._nodeMap = [];
    this._chunkOffsets = [];
    this._highlightSupported = typeof Highlight !== 'undefined' && !!(window.CSS && CSS.highlights);

    if (!this.button) return;
    if (!window.speechSynthesis) {
      this.button.hidden = true;
      return;
    }

    this.button.setAttribute('aria-pressed', 'false');
    this.button.addEventListener('click', () => {
      if (this.playing) this._stop();
      else this._play();
    });

    window.addEventListener('beforeunload', () => this._stop());
  },

  _setStatus(text) {
    if (this.statusEl) this.statusEl.textContent = text;
  },

  /** Only elements currently shown — a collapsed "Explain this" panel is read
      once the student opens it, not before. */
  _activeEls() {
    return this.textEls.filter((el) => !el.hidden && !el.closest('[hidden]'));
  },

  _splitIntoChunks(text) {
    const sentences = text.match(/[^.!?]+[.!?]*(\s+|$)/g) || [text];
    const chunks = [];
    sentences.forEach((sentence) => {
      const trimmed = sentence.trim();
      if (!trimmed) return;
      if (trimmed.length <= this._MAX_CHUNK_CHARS) {
        chunks.push(trimmed);
        return;
      }
      // A single very long "sentence" (no punctuation) still needs splitting.
      const words = trimmed.split(/\s+/);
      let current = '';
      words.forEach((word) => {
        if ((current + ' ' + word).trim().length > this._MAX_CHUNK_CHARS && current) {
          chunks.push(current.trim());
          current = word;
        } else {
          current = (current + ' ' + word).trim();
        }
      });
      if (current) chunks.push(current.trim());
    });
    return chunks;
  },

  _buildNodeMap() {
    this._nodeMap = [];
    let cursor = 0;
    const els = this._activeEls();
    els.forEach((el, i) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const len = node.textContent.length;
        if (len > 0) {
          this._nodeMap.push({ node, start: cursor, end: cursor + len });
          cursor += len;
        }
      }
      if (i < els.length - 1) cursor += 1; // matches the ' ' used to join elements' text
    });
  },

  _mapOffsetToNode(offset) {
    for (const entry of this._nodeMap) {
      if (offset >= entry.start && offset < entry.end) return { node: entry.node, offsetInNode: offset - entry.start };
    }
    const last = this._nodeMap[this._nodeMap.length - 1];
    if (last && offset >= last.end) return { node: last.node, offsetInNode: last.node.textContent.length };
    return null;
  },

  _computeChunkOffsets(originalText) {
    this._chunkOffsets = [];
    let cursor = 0;
    this._chunks.forEach((chunk) => {
      const idx = originalText.indexOf(chunk, cursor);
      const start = idx === -1 ? cursor : idx;
      this._chunkOffsets.push(start);
      cursor = start + chunk.length;
    });
  },

  _highlightWord(chunkText, charIndex, charLength) {
    if (!this._highlightSupported || typeof charIndex !== 'number') return;
    let length = charLength;
    if (!length) {
      // Safari doesn't provide charLength — scan forward to the next whitespace.
      const rest = chunkText.slice(charIndex);
      const m = rest.match(/^\S+/);
      length = m ? m[0].length : 1;
    }
    const globalStart = this._chunkOffsets[this._chunkIndex] + charIndex;
    const startMap = this._mapOffsetToNode(globalStart);
    const endMap = this._mapOffsetToNode(Math.max(globalStart, globalStart + length - 1));
    if (!startMap || !endMap) return;
    try {
      const range = new Range();
      range.setStart(startMap.node, startMap.offsetInNode);
      range.setEnd(endMap.node, Math.min(endMap.offsetInNode + 1, endMap.node.textContent.length));
      CSS.highlights.set('nq-read-aloud', new Highlight(range));
    } catch (e) {
      // Non-fatal — highlighting is a progressive enhancement only.
    }
  },

  _clearHighlight() {
    if (this._highlightSupported) CSS.highlights.delete('nq-read-aloud');
  },

  _play() {
    const originalText = this._activeEls().map((el) => el.textContent).join(' ');
    const text = originalText.trim();
    if (!text) return;
    this._chunks = this._splitIntoChunks(text);
    this._computeChunkOffsets(originalText);
    if (this._highlightSupported) this._buildNodeMap();
    this._chunkIndex = 0;
    this.playing = true;
    this.button.classList.add('is-playing');
    this.button.setAttribute('aria-pressed', 'true');
    this.button.innerHTML = NQIcons.speaker() + ' Stop reading';
    this._setStatus('Loading voice…');

    if (this._voicesReady) {
      this._speakNextChunk();
    } else if (typeof NQSettings !== 'undefined') {
      // First-play guard: avoid starting with no/wrong voice while the browser
      // is still loading its voice list asynchronously.
      NQSettings.loadVoices(() => {
        this._voicesReady = true;
        this._speakNextChunk();
      });
    } else {
      this._voicesReady = true;
      this._speakNextChunk();
    }
  },

  _speakNextChunk() {
    if (!this.playing) return;
    if (this._chunkIndex >= this._chunks.length) {
      this._stop();
      return;
    }

    const chunk = this._chunks[this._chunkIndex];
    const utterance = new SpeechSynthesisUtterance(chunk);
    const settings = typeof NQSettings !== 'undefined' ? NQSettings.get() : null;
    utterance.rate = settings ? settings.rate : 1.0;
    utterance.pitch = settings ? settings.pitch : 0.85;
    const voice = typeof NQSettings !== 'undefined' ? NQSettings.getSelectedVoice() : null;
    if (voice) utterance.voice = voice;

    let started = false;
    this._startTimer = setTimeout(() => {
      if (!started) {
        // speechSynthesis is documented as unreliable on mobile browsers —
        // an honest message beats a silent no-op.
        this._setStatus("Read-aloud isn't reliable on this device — try Chrome or Edge on a laptop.");
        this._stop();
      }
    }, this._START_TIMEOUT_MS);

    utterance.onstart = () => {
      started = true;
      clearTimeout(this._startTimer);
      this._setStatus('Reading…');
      this._startHeartbeat();
    };
    utterance.onboundary = (e) => {
      if (e.name && e.name !== 'word') return;
      this._highlightWord(chunk, e.charIndex, e.charLength);
    };
    utterance.onend = () => {
      this._clearHighlight();
      this._chunkIndex += 1;
      this._speakNextChunk();
    };
    utterance.onerror = () => {
      this._stop();
    };

    window.speechSynthesis.speak(utterance);
  },

  _startHeartbeat() {
    this._stopHeartbeat();
    // Documented Chrome bug: speech can stall mid-utterance beyond the
    // ~15s cutoff itself; a periodic resume() is the established workaround.
    this._heartbeat = setInterval(() => {
      if (window.speechSynthesis.speaking) window.speechSynthesis.resume();
    }, this._RESUME_INTERVAL_MS);
  },

  _stopHeartbeat() {
    if (this._heartbeat) {
      clearInterval(this._heartbeat);
      this._heartbeat = null;
    }
  },

  _stop() {
    clearTimeout(this._startTimer);
    this._stopHeartbeat();
    this._clearHighlight();
    this.playing = false;
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (this.button) {
      this.button.classList.remove('is-playing');
      this.button.setAttribute('aria-pressed', 'false');
      this.button.innerHTML = NQIcons.speaker() + ' Read this lesson aloud';
    }
    if (this.statusEl && this.statusEl.textContent === 'Reading…') this._setStatus('');
  },
};
