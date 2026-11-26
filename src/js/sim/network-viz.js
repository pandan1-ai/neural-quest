/* Neural Quest — network-viz.js (Lessons 2 & 3, FLAGSHIP simulation)
   Renders a live, animated diagram of a small feedforward network training on
   a toy dataset. Connection opacity/thickness encodes |weight|, color encodes
   sign (cyan = positive, violet = negative), circle brightness encodes live
   activation. Same canvas + requestAnimationFrame + redraw pattern already
   used by site/scholarship-finder/globe.js in this repo, just 2D instead of
   WebGL. Depends on: canvas-utils.js, nn-engine.js, training-data.js. */

class NQNetworkViz {
  constructor(canvasId, options) {
    this.canvas = document.getElementById(canvasId);
    this.layerSizes = options.layerSizes || [2, 4, 1];
    this.dataset = options.dataset || NQ_XOR_DATA;
    this.learningRate = options.learningRate || 0.5;
    this.stepMode = !!options.stepMode;
    this.els = options.elements || {};

    this.network = new NQNetwork(this.layerSizes);
    this.epoch = 0;
    this.lastLoss = null;
    this.lastAccuracy = null;
    this.running = false;
    this.lastDelta = null; // per-layer weight-change matrices from the most recent step

    this.ctx = nqSetupHiDPICanvas(this.canvas, this.canvas.clientWidth || 640, 320);
    this._bindControls();
    window.addEventListener('resize', () => {
      this.ctx = nqSetupHiDPICanvas(this.canvas, this.canvas.clientWidth || 640, 320);
      this.draw();
    });

    if (this.els.boundaryCanvas) {
      const size = this.els.boundaryCanvas.clientWidth || 200;
      this.boundaryCtx = nqSetupHiDPICanvas(this.els.boundaryCanvas, size, size);
      window.addEventListener('resize', () => {
        const s = this.els.boundaryCanvas.clientWidth || 200;
        this.boundaryCtx = nqSetupHiDPICanvas(this.els.boundaryCanvas, s, s);
        this._drawBoundary();
      });
    }

    // Show the untrained network immediately.
    this.network.forward(this.dataset[0].input);
    this.draw();
    this._updateReadouts();
    this._drawBoundary();
  }

  _bindControls() {
    if (this.els.playBtn) {
      this.els.playBtn.addEventListener('click', () => this.running ? this.pause() : this.start());
    }
    if (this.els.resetBtn) {
      this.els.resetBtn.addEventListener('click', () => this.reset());
    }
    if (this.els.stepBtn) {
      this.els.stepBtn.addEventListener('click', () => this.stepEpoch());
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    if (this.els.playBtn) this.els.playBtn.textContent = 'Pause';
    this._loop();
  }

  pause() {
    this.running = false;
    if (this.els.playBtn) this.els.playBtn.textContent = 'Train';
  }

  reset() {
    this.pause();
    this.network = new NQNetwork(this.layerSizes);
    this.epoch = 0;
    this.lastLoss = null;
    this.lastAccuracy = null;
    this.lastDelta = null;
    this.network.forward(this.dataset[0].input);
    this._updateReadouts();
    this.draw();
    this._drawBoundary();
  }

  /** Fraction of the dataset the network currently gets right (output rounded
      to the nearest class vs. the real target) — computed fresh each call,
      not tracked/estimated separately from the actual forward pass. */
  _computeAccuracy() {
    let correct = 0;
    this.dataset.forEach((example) => {
      const output = this.network.predict(example.input);
      const allMatch = output.every((y, i) => Math.round(y) === Math.round(example.target[i]));
      if (allMatch) correct += 1;
    });
    return correct / this.dataset.length;
  }

  _snapshotWeights() {
    return this.network.weights.map((layer) => layer.map((row) => row.slice()));
  }

  _computeDelta(before) {
    return this.network.weights.map((layer, l) =>
      layer.map((row, r) => row.map((w, c) => Math.abs(w - before[l][r][c])))
    );
  }

  /** Trains exactly one epoch (used both by step mode and by the auto-play loop). */
  stepEpoch() {
    const before = this._snapshotWeights();
    let epochLoss = 0;
    this.dataset.forEach((example) => {
      this.network.forward(example.input);
      epochLoss += this.network.trainStep(example.input, example.target, this.learningRate);
    });
    this.epoch += 1;
    this.lastLoss = epochLoss / this.dataset.length;
    this.lastAccuracy = this._computeAccuracy();
    this.lastDelta = this._computeDelta(before);
    this.network.forward(this.dataset[this.epoch % this.dataset.length].input);
    this._updateReadouts();
    this.draw();
    this._drawBoundary();
  }

  _loop() {
    if (!this.running) return;
    this.stepEpoch();
    if (this.lastLoss < 0.01) this.pause();
    requestAnimationFrame(() => this._loop());
  }

  _updateReadouts() {
    if (this.els.epochReadout) this.els.epochReadout.textContent = `Epoch ${this.epoch}`;
    if (this.els.lossReadout) {
      this.els.lossReadout.textContent = this.lastLoss === null ? 'Loss: —' : `Loss: ${this.lastLoss.toFixed(4)}`;
    }
    if (this.els.accuracyReadout) {
      this.els.accuracyReadout.textContent = this.lastAccuracy === null
        ? 'Accuracy: —'
        : `Accuracy: ${(this.lastAccuracy * 100).toFixed(0)}%`;
    }
    if (this.els.lrReadout) {
      this.els.lrReadout.textContent = `Learning rate: ${this.learningRate}`;
    }
  }

  /** Draws the network's real output across the full 2D input plane, for
      datasets with exactly 2 input features (XOR here) — the network-diagram
      canvas above shows structure, this shows what that structure currently
      classifies. Silently does nothing for higher-dimensional inputs, where a
      2D plane can't represent the input space. */
  _drawBoundary() {
    if (!this.boundaryCtx || this.layerSizes[0] !== 2) return;
    const ctx = this.boundaryCtx;
    const canvas = this.els.boundaryCanvas;
    const size = canvas.clientWidth || 200;
    const min = -0.5, max = 1.5, res = 48;
    const cell = size / res;

    for (let gy = 0; gy < res; gy++) {
      const x2 = min + ((gy + 0.5) / res) * (max - min);
      for (let gx = 0; gx < res; gx++) {
        const x1 = min + ((gx + 0.5) / res) * (max - min);
        const value = this.network.predict([x1, x2])[0];
        ctx.fillStyle = nqActivationToColor(value);
        ctx.fillRect(gx * cell, size - (gy + 1) * cell, cell + 0.5, cell + 0.5);
      }
    }

    const toPx = (x1, x2) => ({
      x: ((x1 - min) / (max - min)) * size,
      y: size - ((x2 - min) / (max - min)) * size,
    });

    // The real training examples, colored by their true target so a student
    // can see whether the current surface actually separates them correctly.
    this.dataset.forEach((example) => {
      const p = toPx(example.input[0], example.input[1]);
      const isClassOne = Math.round(example.target[0]) === 1;
      nqDrawCircle(ctx, p.x, p.y, 6, isClassOne ? '#4FD8E8' : '#9B7BFF', 'rgba(255,255,255,0.9)');
    });
  }

  draw() {
    const { ctx, canvas } = this;
    const w = canvas.clientWidth || 640;
    const h = 320;
    ctx.clearRect(0, 0, w, h);

    const marginX = 60;
    const numLayers = this.layerSizes.length;
    const colX = this.layerSizes.map((_, l) =>
      numLayers === 1 ? w / 2 : marginX + (l * (w - 2 * marginX)) / (numLayers - 1)
    );
    const positions = this.layerSizes.map((size, l) =>
      Array.from({ length: size }, (_, i) => ({
        x: colX[l],
        y: (h * (i + 1)) / (size + 1),
      }))
    );

    // Global max |weight| for consistent opacity scaling across layers.
    let maxAbs = 0.001;
    this.network.weights.forEach((layer) =>
      layer.forEach((row) => row.forEach((wgt) => (maxAbs = Math.max(maxAbs, Math.abs(wgt)))))
    );

    // Find the top-changed connections this step, for highlight mode (lesson 3).
    let deltaThreshold = Infinity;
    if (this.lastDelta) {
      const flat = [];
      this.lastDelta.forEach((layer) => layer.forEach((row) => row.forEach((d) => flat.push(d))));
      flat.sort((a, b) => b - a);
      deltaThreshold = flat[Math.max(0, Math.min(2, flat.length - 1))] || Infinity;
    }

    // Connections.
    this.network.weights.forEach((layer, l) => {
      layer.forEach((row, r) => {
        row.forEach((wgt, c) => {
          const from = positions[l][c];
          const to = positions[l + 1][r];
          const isHot = this.stepMode && this.lastDelta && this.lastDelta[l][r][c] >= deltaThreshold;
          nqDrawLine(ctx, from.x, from.y, to.x, to.y, nqWeightToColor(wgt, maxAbs), isHot ? 4 : 1 + (Math.abs(wgt) / maxAbs) * 2);
          if (isHot) {
            ctx.save();
            ctx.shadowColor = '#F5B94D';
            ctx.shadowBlur = 10;
            nqDrawLine(ctx, from.x, from.y, to.x, to.y, 'rgba(245,185,77,0.9)', 2);
            ctx.restore();
          }
        });
      });
    });

    // Neurons.
    const activations = this.network.activations || [];
    positions.forEach((layer, l) => {
      layer.forEach((pos, i) => {
        const value = activations[l] ? activations[l][i] : 0.5;
        nqDrawCircle(ctx, pos.x, pos.y, 16, nqActivationToColor(value), 'rgba(255,255,255,0.2)');
      });
    });

    ctx.fillStyle = 'rgba(232,236,244,0.6)';
    ctx.font = '12px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('input', colX[0], h - 12);
    ctx.fillText('output', colX[numLayers - 1], h - 12);
  }
}
