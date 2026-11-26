/* Neural Quest — perceptron-sim.js (Lesson 1)
   A single neuron with two toggleable inputs. Dragging the weight/bias sliders
   redraws instantly so the student can feel how weights and bias shape the
   output. Depends on: canvas-utils.js, nn-engine.js (for nqSigmoid), loaded first. */

const NQPerceptronSim = {
  state: { input1: 1, input2: 0, w1: 1, w2: 1, bias: -0.5 },

  // Decision-boundary plot range: -0.5..1.5 on both axes, so the four binary
  // corners (0,0)/(0,1)/(1,0)/(1,1) sit comfortably inside the frame with margin.
  _BOUNDARY_MIN: -0.5,
  _BOUNDARY_MAX: 1.5,
  _BOUNDARY_RES: 48,

  init(ids) {
    this.ids = ids;
    this.canvas = document.getElementById(ids.canvas);
    this.ctx = nqSetupHiDPICanvas(this.canvas, this.canvas.clientWidth || 560, 220);

    if (ids.boundaryCanvas) {
      this.boundaryCanvas = document.getElementById(ids.boundaryCanvas);
      const size = this.boundaryCanvas.clientWidth || 200;
      this.boundaryCtx = nqSetupHiDPICanvas(this.boundaryCanvas, size, size);
    }

    this._bindSlider(ids.w1Slider, ids.w1Value, 'w1');
    this._bindSlider(ids.w2Slider, ids.w2Value, 'w2');
    this._bindSlider(ids.biasSlider, ids.biasValue, 'bias');

    document.getElementById(ids.input1Toggle).addEventListener('click', () => {
      this.state.input1 = this.state.input1 ? 0 : 1;
      this._updateToggleLabel(ids.input1Toggle, this.state.input1);
      this.render();
    });
    document.getElementById(ids.input2Toggle).addEventListener('click', () => {
      this.state.input2 = this.state.input2 ? 0 : 1;
      this._updateToggleLabel(ids.input2Toggle, this.state.input2);
      this.render();
    });

    this._updateToggleLabel(ids.input1Toggle, this.state.input1);
    this._updateToggleLabel(ids.input2Toggle, this.state.input2);
    window.addEventListener('resize', () => this._resize());
    this.render();
  },

  _updateToggleLabel(id, value) {
    const el = document.getElementById(id);
    el.textContent = value ? 'ON (1)' : 'OFF (0)';
    el.classList.toggle('btn-primary', !!value);
    el.classList.toggle('btn-secondary', !value);
  },

  _bindSlider(sliderId, valueId, stateKey) {
    const slider = document.getElementById(sliderId);
    const valueEl = document.getElementById(valueId);
    const update = () => {
      this.state[stateKey] = parseFloat(slider.value);
      valueEl.textContent = this.state[stateKey].toFixed(2);
      this.render();
    };
    slider.addEventListener('input', update);
    update();
  },

  _resize() {
    this.ctx = nqSetupHiDPICanvas(this.canvas, this.canvas.clientWidth || 560, 220);
    if (this.boundaryCanvas) {
      const size = this.boundaryCanvas.clientWidth || 200;
      this.boundaryCtx = nqSetupHiDPICanvas(this.boundaryCanvas, size, size);
    }
    this.render();
  },

  /** Plots the neuron's real decision surface across the (x1,x2) plane — the
      same sigmoid(w1*x1+w2*x2+bias) computed for the readout above, evaluated
      on a grid instead of one point, so the boundary is the actual math, not
      an illustration of it. */
  _renderBoundary() {
    if (!this.boundaryCtx) return;
    const { boundaryCtx: ctx, boundaryCanvas: canvas, state } = this;
    const size = canvas.clientWidth || 200;
    const min = this._BOUNDARY_MIN, max = this._BOUNDARY_MAX, res = this._BOUNDARY_RES;
    const cell = size / res;

    for (let gy = 0; gy < res; gy++) {
      const x2 = min + ((gy + 0.5) / res) * (max - min);
      for (let gx = 0; gx < res; gx++) {
        const x1 = min + ((gx + 0.5) / res) * (max - min);
        const value = nqSigmoid(x1 * state.w1 + x2 * state.w2 + state.bias);
        ctx.fillStyle = nqActivationToColor(value);
        // Canvas y grows downward; flip so x2=1 plots above x2=0, matching axes.
        ctx.fillRect(gx * cell, size - (gy + 1) * cell, cell + 0.5, cell + 0.5);
      }
    }

    const toPx = (x1, x2) => ({
      x: ((x1 - min) / (max - min)) * size,
      y: size - ((x2 - min) / (max - min)) * size,
    });

    // Dashed guides at the four binary corners.
    ctx.save();
    ctx.strokeStyle = 'rgba(232,236,244,0.25)';
    ctx.setLineDash([3, 3]);
    [0, 1].forEach((v) => {
      const p0 = toPx(v, min), p1 = toPx(v, max);
      nqDrawLine(ctx, p0.x, p0.y, p1.x, p1.y, ctx.strokeStyle, 1);
      const q0 = toPx(min, v), q1 = toPx(max, v);
      nqDrawLine(ctx, q0.x, q0.y, q1.x, q1.y, ctx.strokeStyle, 1);
    });
    ctx.restore();

    // The current toggle state, as an actual point on that surface.
    const here = toPx(state.input1, state.input2);
    nqDrawCircle(ctx, here.x, here.y, 7, 'rgba(255,255,255,0.95)', 'rgba(10,14,23,0.8)');
  },

  render() {
    const { ctx, canvas, state } = this;
    const w = canvas.clientWidth || 560;
    const h = 220;
    ctx.clearRect(0, 0, w, h);

    const inX = 70, outX = w - 70;
    const in1Y = h * 0.3, in2Y = h * 0.7, outY = h * 0.5;
    const maxAbs = Math.max(Math.abs(state.w1), Math.abs(state.w2), 1);

    nqDrawLine(ctx, inX, in1Y, outX, outY, nqWeightToColor(state.w1, maxAbs), 2 + Math.abs(state.w1) * 2);
    nqDrawLine(ctx, inX, in2Y, outX, outY, nqWeightToColor(state.w2, maxAbs), 2 + Math.abs(state.w2) * 2);

    const sum = state.input1 * state.w1 + state.input2 * state.w2 + state.bias;
    const activation = nqSigmoid(sum);

    nqDrawCircle(ctx, inX, in1Y, 22, nqActivationToColor(state.input1), 'rgba(255,255,255,0.15)');
    nqDrawCircle(ctx, inX, in2Y, 22, nqActivationToColor(state.input2), 'rgba(255,255,255,0.15)');
    nqDrawCircle(ctx, outX, outY, 28, nqActivationToColor(activation), 'rgba(255,255,255,0.25)');

    ctx.fillStyle = '#E8ECF4';
    ctx.font = '13px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('x1', inX, in1Y - 32);
    ctx.fillText('x2', inX, in2Y + 44);
    ctx.fillText('output', outX, outY - 42);

    const readout = document.getElementById(this.ids.readout);
    if (readout) {
      readout.textContent =
        `sum = (${state.input1}×${state.w1.toFixed(2)}) + (${state.input2}×${state.w2.toFixed(2)}) + ${state.bias.toFixed(2)} = ${sum.toFixed(2)}  →  sigmoid = ${activation.toFixed(3)}`;
    }

    this._renderBoundary();
  },
};
