/* Neural Quest — backprop-stages.js (Lesson 3)
   A Previous/Next/Play walkthrough of what a single "Step 1 Epoch" click in
   network-viz.js actually just did, broken into the textbook stages: Forward
   pass -> Prediction -> Loss -> Gradient -> Weight update -> New prediction.

   Every number shown is read directly off the real NQNetworkViz instance
   (viz.epoch/lastLoss/lastDelta, and real network.predict() calls on a fixed
   example) — nothing here is a second, separate training path. The "before"
   half of each before/after comparison is simply what was computed after the
   *previous* click, since network-viz.js's own click handler (registered
   first, during `new NQNetworkViz(...)`) has already applied this step's
   weight update by the time our own listener — added afterward — runs. */

const NQBackpropStages = {
  // A fixed example (not the one network-viz.js cycles through for display),
  // so "before" and "after" always compare the same input.
  _EXAMPLE_INDEX: 0,

  init({ viz, container, stepBtnId, resetBtnId }) {
    this.viz = viz;
    this.example = viz.dataset[this._EXAMPLE_INDEX];
    this.stage = 0;
    this.playing = false;
    this.playTimer = null;

    this.els = {
      label: container.querySelector('.stage-label'),
      text: container.querySelector('.stage-text'),
      prevBtn: container.querySelector('.stage-prev'),
      nextBtn: container.querySelector('.stage-next'),
      playBtn: container.querySelector('.stage-play'),
    };

    this.els.prevBtn.addEventListener('click', () => this._go(-1));
    this.els.nextBtn.addEventListener('click', () => this._go(1));
    this.els.playBtn.addEventListener('click', () => this._togglePlay());

    // Baseline snapshot before any step has run yet.
    this.snapshot = this._takeSnapshot();
    this.prevSnapshot = this.snapshot;

    // Fires after network-viz.js's own click listener, since that one was
    // registered first (inside the NQNetworkViz constructor) — by the time
    // this runs, viz.epoch/lastLoss/lastDelta already reflect the new step.
    document.getElementById(stepBtnId).addEventListener('click', () => {
      this.prevSnapshot = this.snapshot;
      this.snapshot = this._takeSnapshot();
      this.stage = 0;
      this._render();
    });

    // Fires after network-viz.js's own reset() (same registration-order
    // reasoning) — without this, the stages would keep showing numbers from
    // before the reset.
    if (resetBtnId) {
      document.getElementById(resetBtnId).addEventListener('click', () => {
        this.snapshot = this._takeSnapshot();
        this.prevSnapshot = this.snapshot;
        this.stage = 0;
        this._render();
      });
    }

    this._render();
  },

  /** Reads a real prediction for the fixed example off the live network,
      then restores the diagram's own display state (predict() mutates
      network.activations, which network-viz.js also uses for the diagram). */
  _takeSnapshot() {
    const viz = this.viz;
    const output = viz.network.predict(this.example.input).slice();
    viz.network.forward(viz.dataset[viz.epoch % viz.dataset.length].input);
    viz.draw();
    return { epoch: viz.epoch, loss: viz.lastLoss, delta: viz.lastDelta, output };
  },

  _topDeltas(delta, count) {
    if (!delta) return [];
    const flat = [];
    delta.forEach((layer, l) => layer.forEach((row, r) => row.forEach((d, c) => flat.push({ l, r, c, d }))));
    flat.sort((a, b) => b.d - a.d);
    return flat.slice(0, count);
  },

  _fmtOutput(output) {
    return `[${output.map((v) => v.toFixed(3)).join(', ')}]`;
  },

  _stages() {
    const { example, prevSnapshot, snapshot } = this;
    const target = `[${example.target.join(', ')}]`;
    const top = this._topDeltas(snapshot.delta, 3);
    const topText = top.length
      ? top.map((t) => `layer ${t.l + 1} weight[${t.r}][${t.c}] (Δ${t.d.toFixed(4)})`).join(', ')
      : 'no step has run yet';

    return [
      {
        label: 'Stage 1 of 6 — Forward pass',
        text: `Clicking "Step 1 Epoch" ran a real forward pass over all four XOR examples using the weights as they stood before this click — that pass produced the connection colors and neuron brightness in the diagram above.`,
      },
      {
        label: 'Stage 2 of 6 — Prediction (before this step)',
        text: `For input ${JSON.stringify(example.input)} specifically, the network's prediction going into this step was ${this._fmtOutput(prevSnapshot.output)} — the target is ${target}.`,
      },
      {
        label: 'Stage 3 of 6 — Loss',
        text: snapshot.loss === null
          ? 'No step has run yet, so there is no loss to report.'
          : `Averaged over all four examples, that pass's mean squared error was ${snapshot.loss.toFixed(4)} — the real number this step's gradient descent is trying to shrink.`,
      },
      {
        label: 'Stage 4 of 6 — Gradient',
        text: `Backpropagation computed how much each weight contributed to that error. The largest real changes this step were: ${topText}.`,
      },
      {
        label: 'Stage 5 of 6 — Weight update',
        text: `Every weight and bias moved by learningRate × its own gradient. The amber-glowing connections in the diagram above are exactly the ones from the gradient stage — same numbers, not a separate highlight.`,
      },
      {
        label: 'Stage 6 of 6 — New prediction (after this step)',
        text: `Running that same input ${JSON.stringify(example.input)} back through the now-updated weights gives ${this._fmtOutput(snapshot.output)} — compare that to Stage 2's ${this._fmtOutput(prevSnapshot.output)} to see what this one step actually changed.`,
      },
    ];
  },

  _render() {
    const stages = this._stages();
    const s = stages[this.stage];
    this.els.label.textContent = s.label;
    this.els.text.textContent = s.text;
    this.els.prevBtn.disabled = this.stage === 0;
    this.els.nextBtn.disabled = this.stage === stages.length - 1;
  },

  _go(dir) {
    const stages = this._stages();
    this.stage = Math.max(0, Math.min(stages.length - 1, this.stage + dir));
    this._render();
  },

  _togglePlay() {
    if (this.playing) {
      clearInterval(this.playTimer);
      this.playing = false;
      this.els.playBtn.textContent = 'Play';
      return;
    }
    this.playing = true;
    this.els.playBtn.textContent = 'Pause';
    this.playTimer = setInterval(() => {
      const stages = this._stages();
      if (this.stage >= stages.length - 1) {
        this._togglePlay();
        return;
      }
      this._go(1);
    }, 2200);
  },
};
