/* Neural Quest — synonyms.js
   A small, hand-authored synonym dictionary used by retrieval.js to expand a
   query before matching. Fixes a real, documented limitation: the TF-IDF
   matcher can miss a genuine paraphrase that shares little vocabulary with
   the curated entries (e.g. "brain cell" not matching "neuron"). Each key is
   a canonical term that appears in data/qa-knowledge.js's triggers/answers;
   each value is a list of phrases a student might use instead. Kept as a
   plain, editable list — not a model — the same "from scratch, inspectable"
   spirit as retrieval.js itself. */

const NQ_SYNONYMS = {
  neuron: ['brain cell', 'node', 'perceptron', 'single unit'],
  network: ['model', 'system of neurons', 'the whole thing'],
  backpropagation: ['backprop', 'error correction', 'blame assignment'],
  weight: ['strength', 'connection strength'],
  bias: ['offset', 'threshold'],
  ai: ['artificial intelligence', 'intelligent software', 'smart software', 'machine intelligence'],
  sigmoid: ['squashing function', 'activation curve'],
  course: ['this app', 'this website', 'this program', 'this tool'],
};
