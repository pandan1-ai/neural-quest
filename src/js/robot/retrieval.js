/* Neural Quest — retrieval.js
   A small, hand-rolled TF-IDF / cosine-similarity matcher over the tutor's
   knowledge base (data/qa-knowledge.js) — built from scratch in the same
   "not a black box" spirit as sim/nn-engine.js, not a library. Replaces
   exact/keyword matching so a differently-worded question can still find the
   right verified entry, and — critically — reports a confidence score so the
   tutor can say "I don't know" instead of guessing when nothing matches well
   enough. It can only ever return pre-written content: this is what makes it
   incapable of hallucinating a wrong AI fact. */

const NQRetrieval = {
  // Filtered out before matching — otherwise a question like "what is the
  // weather today" can score a false-positive match against every "what is…"
  // trigger purely on shared filler words, which would break the "refuse to
  // guess" guarantee this whole retrieval layer exists for.
  _STOPWORDS: new Set(['a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
    'of', 'to', 'in', 'on', 'for', 'and', 'or', 'but', 'what', 'whats', 'why', 'how',
    'do', 'does', 'did', 'i', 'you', 'your', 'it', 'its', 'this', 'that', 'with',
    'as', 'at', 'by', 'from', 'my', 'me', 'about', 'tell', 'can']),

  _tokenize(text) {
    const raw = (text || '').toLowerCase().match(/[a-z0-9']+/g) || [];
    return raw.filter((t) => !this._STOPWORDS.has(t));
  },

  /* Expands a query with canonical terms when it contains a known synonym
     phrase (data/synonyms.js, optional) — e.g. "brain cell" also implies
     "neuron" — before matching. Phrase-level, not token-level, so multi-word
     synonyms match correctly regardless of stopword filtering. */
  _expandSynonyms(text) {
    if (typeof NQ_SYNONYMS === 'undefined') return text;
    const lower = (text || '').toLowerCase();
    let expanded = text;
    Object.keys(NQ_SYNONYMS).forEach((canonical) => {
      NQ_SYNONYMS[canonical].forEach((phrase) => {
        if (lower.includes(phrase.toLowerCase())) expanded += ' ' + canonical;
      });
    });
    return expanded;
  },

  _entryText(entry) {
    return (entry.triggers || []).join(' ') + ' ' + (entry.answer || '');
  },

  _buildIdf(docTokenLists) {
    const df = {};
    docTokenLists.forEach((tokens) => {
      new Set(tokens).forEach((t) => { df[t] = (df[t] || 0) + 1; });
    });
    const n = docTokenLists.length;
    const idf = {};
    Object.keys(df).forEach((t) => { idf[t] = Math.log((n + 1) / (df[t] + 1)) + 1; });
    return idf;
  },

  _vectorize(tokens, idf) {
    const tf = {};
    tokens.forEach((t) => { tf[t] = (tf[t] || 0) + 1; });
    const vec = {};
    Object.keys(tf).forEach((t) => { vec[t] = tf[t] * (idf[t] || 0); });
    return vec;
  },

  _cosineSim(vecA, vecB) {
    let dot = 0, normA = 0, normB = 0;
    Object.keys(vecA).forEach((k) => {
      normA += vecA[k] * vecA[k];
      if (vecB[k]) dot += vecA[k] * vecB[k];
    });
    Object.keys(vecB).forEach((k) => { normB += vecB[k] * vecB[k]; });
    if (!normA || !normB) return 0;
    return dot / (Math.sqrt(normA) * Math.sqrt(normB));
  },

  /** Returns { entry, score } — the best-matching knowledge-base entry and a 0-1 confidence. */
  match(query, knowledgeBase) {
    const queryTokens = this._tokenize(this._expandSynonyms(query));
    const docTokenLists = knowledgeBase.map((entry) => this._tokenize(this._entryText(entry)));
    const idf = this._buildIdf(docTokenLists.concat([queryTokens]));
    const queryVec = this._vectorize(queryTokens, idf);

    let best = null;
    let bestScore = 0;
    knowledgeBase.forEach((entry, i) => {
      const vec = this._vectorize(docTokenLists[i], idf);
      const score = this._cosineSim(queryVec, vec);
      if (score > bestScore) {
        bestScore = score;
        best = entry;
      }
    });

    return { entry: best, score: bestScore };
  },
};
