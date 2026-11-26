/* Neural Quest — hero-interactive.js
   Drives the homepage's 3D Blender hero network (hero-network.glb) from a
   REAL, continuously-training NQNetwork instance — never a fabricated or
   scripted animation. The GLB's neurons and connections are named by the
   Blender build (Neuron_<layer>_<index>, Conn_Neuron_<layer>_<i>_Neuron_<layer>_<j>)
   in exactly the network's own [4, 6, 3] topology, so every mesh maps
   one-to-one onto a real weight, bias or activation this module can read.

   This engine trains on a small synthetic toy pattern purely to keep its
   numbers alive for the visual — it is a live technical demonstration of the
   real engine, explicitly not course data or pilot results (see the info
   panel copy in index.html, which says so).

   Depends on: nn-engine.js (NQNetwork). No DOM/Three.js dependency itself —
   network-background.js reads activationFor()/weightFor()/describeNeuron()
   and applies them to its own Three.js objects. */

const NQHeroInteractive = {
  LAYER_NAMES: ['input', 'hidden', 'output'],
  LAYER_SIZES: [4, 6, 3],

  _net: null,
  _dataset: null,
  _lastStepAt: 0,
  _stepIntervalMs: 550,

  _freshDataset() {
    // A fixed-shape synthetic toy pattern (parity of the first three bits,
    // plus a passthrough of the fourth) — real numbers, computed live, not a
    // course dataset.
    const rows = [];
    for (let i = 0; i < 8; i++) {
      const a = i & 1, b = (i >> 1) & 1, c = (i >> 2) & 1;
      const d = Math.random() > 0.5 ? 1 : 0;
      const parity = (a + b + c) % 2;
      rows.push({ input: [a, b, c, d], target: [parity, 1 - parity, d] });
    }
    return rows;
  },

  init() {
    if (this._net) return;
    if (typeof NQNetwork === 'undefined') return;
    this._net = new NQNetwork(this.LAYER_SIZES);
    this._dataset = this._freshDataset();
    this._net.forward(this._dataset[0].input);
  },

  get ready() { return !!this._net; },

  /** Advances the decorative engine roughly every ~550ms of real time — one
      genuine forward + backward pass per step, never faster than the eye can
      register a change. Safe to call every animation frame. */
  step(nowMs) {
    if (!this._net) this.init();
    if (!this._net) return;
    if (nowMs - this._lastStepAt < this._stepIntervalMs) return;
    this._lastStepAt = nowMs;
    const example = this._dataset[Math.floor(Math.random() * this._dataset.length)];
    this._net.forward(example.input);
    this._net.trainStep(example.input, example.target, 0.4);
    if (Math.random() < 0.08) this._dataset = this._freshDataset();
  },

  _parseName(name) {
    if (!name) return null;
    if (name.indexOf('Conn_') === 0) {
      const m = name.match(/^Conn_Neuron_(input|hidden|output)_(\d+)_Neuron_(input|hidden|output)_(\d+)/);
      if (!m) return null;
      return {
        kind: 'conn',
        fromLayer: this.LAYER_NAMES.indexOf(m[1]), fromIndex: +m[2],
        toLayer: this.LAYER_NAMES.indexOf(m[3]), toIndex: +m[4],
      };
    }
    const m = name.match(/^Neuron_(input|hidden|output)_(\d+)/);
    if (!m) return null;
    return { kind: 'neuron', layer: this.LAYER_NAMES.indexOf(m[1]), index: +m[2] };
  },

  /** Real activation (0..1) for a neuron mesh name, or null if unrecognized/not ready. */
  activationFor(name) {
    if (!this._net || !this._net.activations) return null;
    const p = this._parseName(name);
    if (!p || p.kind !== 'neuron') return null;
    const layer = this._net.activations[p.layer];
    return layer ? layer[p.index] : null;
  },

  /** Real signed weight for a connection mesh name, or null. */
  weightFor(name) {
    if (!this._net) return null;
    const p = this._parseName(name);
    if (!p || p.kind !== 'conn' || p.toLayer !== p.fromLayer + 1) return null;
    const w = this._net.weights[p.fromLayer];
    return (w && w[p.toIndex]) ? w[p.toIndex][p.fromIndex] : null;
  },

  /** Full real readout for a clicked neuron mesh — everything the info panel
      needs, already labeled. Returns null for an unrecognized mesh name. */
  describeNeuron(name) {
    if (!this._net) return null;
    const p = this._parseName(name);
    if (!p || p.kind !== 'neuron') return null;
    const activation = this.activationFor(name);
    const isInput = p.layer === 0;
    const isOutput = p.layer === this.LAYER_NAMES.length - 1;
    const layerLabel = isInput ? 'Input' : (isOutput ? 'Output' : 'Hidden');
    const out = { layerLabel, index: p.index, activation, isInput };
    if (!isInput) {
      const wIdx = p.layer - 1;
      out.input = this._net.activations[p.layer - 1].slice();
      out.weights = this._net.weights[wIdx][p.index].slice();
      out.bias = this._net.biases[wIdx][p.index];
    }
    return out;
  },
};
