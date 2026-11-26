/* Neural Quest — digit-canvas.js (Lesson 4, FLAGSHIP capstone simulation)
   A small pixel grid the student draws on with a pointer (same drag-to-paint
   interaction style as globe.js's pointer handling elsewhere in this repo).
   A tiny network trains once, on load, on the hand-authored X/O prototypes in
   training-data.js, then classifies the student's drawing live. This is a
   small toy classifier (two shape classes, a handful of examples) — not a
   full digit-recognition system; see docs/methodology.md for why that's a
   stated scope limit, not a hidden weakness. */

class NQDigitCanvas {
  constructor(canvasId, options) {
    this.canvas = document.getElementById(canvasId);
    this.gridSize = NQ_SHAPE_GRID_SIZE;
    this.els = options.elements || {};
    this.grid = Array.from({ length: this.gridSize }, () => new Array(this.gridSize).fill(0));
    this.painting = false;
    this.paintValue = 1;

    this.network = new NQNetwork([this.gridSize * this.gridSize, 16, 2]);
    this._trainNetwork();

    this.cssSize = Math.min(this.canvas.clientWidth || 320, 320);
    this.ctx = nqSetupHiDPICanvas(this.canvas, this.cssSize, this.cssSize);
    this.cell = this.cssSize / this.gridSize;

    this._bindPointer();
    if (this.els.clearBtn) this.els.clearBtn.addEventListener('click', () => this.clear());

    this.draw();
    this._updateResult();
  }

  _trainNetwork() {
    if (this.els.status) this.els.status.textContent = 'Training on 10 example shapes…';
    this.network.train(NQ_SHAPE_TRAINING_DATA, 800, 0.4);
    if (this.els.status) this.els.status.textContent = 'Ready — draw an X or an O below.';
  }

  _bindPointer() {
    const start = (e) => { this.painting = true; this._paintAt(e); e.preventDefault(); };
    const move = (e) => { if (this.painting) { this._paintAt(e); e.preventDefault(); } };
    const end = () => { this.painting = false; this._updateResult(); };

    this.canvas.addEventListener('pointerdown', start);
    this.canvas.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    this.canvas.addEventListener('pointerleave', end);
  }

  _paintAt(evt) {
    const pos = nqPointerPos(this.canvas, evt);
    const gx = Math.floor(pos.x / this.cell);
    const gy = Math.floor(pos.y / this.cell);
    if (gx < 0 || gy < 0 || gx >= this.gridSize || gy >= this.gridSize) return;
    if (this.grid[gy][gx] !== this.paintValue) {
      this.grid[gy][gx] = this.paintValue;
      this.draw();
    }
  }

  clear() {
    this.grid = Array.from({ length: this.gridSize }, () => new Array(this.gridSize).fill(0));
    this.draw();
    this._updateResult();
  }

  draw() {
    const { ctx, cell, gridSize } = this;
    ctx.clearRect(0, 0, this.cssSize, this.cssSize);
    for (let y = 0; y < gridSize; y++) {
      for (let x = 0; x < gridSize; x++) {
        ctx.fillStyle = this.grid[y][x] ? 'rgba(79, 216, 232, 0.85)' : 'rgba(255,255,255,0.03)';
        ctx.fillRect(x * cell, y * cell, cell, cell);
        ctx.strokeStyle = 'rgba(139,157,195,0.16)';
        ctx.strokeRect(x * cell, y * cell, cell, cell);
      }
    }
  }

  _updateResult() {
    const flat = this.grid.flat();
    const drawnCells = flat.reduce((a, b) => a + b, 0);
    const output = this.network.predict(flat);
    const [pX, pO] = output;
    // The two raw sigmoid outputs are independent, not a softmax layer, so
    // they don't sum to 1 (e.g. "X: 62% · O: 71%" is a real possible reading
    // of the actual trained values). Normalizing to sum-to-1 here is purely a
    // presentation choice for the confidence bars — it doesn't touch the real
    // trained values, the network's own decision (pX vs pO), or the loss the
    // network was actually trained on.
    const total = Math.max(pX + pO, 1e-6);
    const displayX = pX / total;
    const displayO = pO / total;

    if (this.els.resultLabel) {
      this.els.resultLabel.textContent = drawnCells === 0
        ? 'Draw something first'
        : (pX > pO ? 'That looks like an X' : 'That looks like an O');
    }
    if (this.els.confidenceReadout) {
      this.els.confidenceReadout.textContent = drawnCells === 0
        ? ''
        : `X: ${(displayX * 100).toFixed(0)}%  ·  O: ${(displayO * 100).toFixed(0)}%`;
    }
    // Keeps the canvas's accessible name in sync with the live prediction —
    // there's no visual-only feedback a screen reader would otherwise miss.
    this.canvas.setAttribute('aria-label', drawnCells === 0
      ? 'Drawing grid — draw an X or O; the live prediction and confidence appear here'
      : `Drawing grid — current prediction: ${pX > pO ? 'X' : 'O'}, confidence X ${(displayX * 100).toFixed(0)}%, O ${(displayO * 100).toFixed(0)}%`);
  }
}
