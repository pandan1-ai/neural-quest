/* Neural Quest — nn-engine.js
   A tiny, hand-rolled feedforward neural network: forward pass, backpropagation,
   and plain gradient descent. No ML library. Built small on purpose so
   network-viz.js can read every weight/activation for live rendering.

   Dev-time sanity check (not shipped as a test suite): open this file's
   console self-test via NQNetwork.selfTestXOR() to confirm the engine
   actually learns XOR to low error in a few thousand fast epochs. */

function nqSigmoid(x) {
  return 1 / (1 + Math.exp(-x));
}
function nqSigmoidDerivativeFromOutput(y) {
  // y is already sigmoid(x); dy/dx = y * (1 - y)
  return y * (1 - y);
}
function nqRandomWeight() {
  return (Math.random() * 2 - 1) * 0.8;
}

class NQNetwork {
  /** @param {number[]} layerSizes e.g. [2, 4, 1] = 2 inputs, one hidden layer of 4, 1 output. */
  constructor(layerSizes) {
    this.layerSizes = layerSizes.slice();
    this.weights = []; // weights[l] is a [layerSizes[l+1]][layerSizes[l]] matrix
    this.biases = [];  // biases[l] is a [layerSizes[l+1]] vector
    for (let l = 0; l < layerSizes.length - 1; l++) {
      const rows = layerSizes[l + 1];
      const cols = layerSizes[l];
      const w = [];
      for (let r = 0; r < rows; r++) {
        const row = [];
        for (let c = 0; c < cols; c++) row.push(nqRandomWeight());
        w.push(row);
      }
      this.weights.push(w);
      this.biases.push(Array.from({ length: rows }, () => nqRandomWeight()));
    }
    // Populated by forward(); used both for backprop and for visualization.
    this.activations = null;
  }

  /** Runs a forward pass. Returns the output vector. Stores per-layer activations. */
  forward(input) {
    let current = input.slice();
    const activations = [current];
    for (let l = 0; l < this.weights.length; l++) {
      const w = this.weights[l];
      const b = this.biases[l];
      const next = [];
      for (let r = 0; r < w.length; r++) {
        let sum = b[r];
        for (let c = 0; c < w[r].length; c++) sum += w[r][c] * current[c];
        next.push(nqSigmoid(sum));
      }
      activations.push(next);
      current = next;
    }
    this.activations = activations;
    return current;
  }

  predict(input) {
    return this.forward(input);
  }

  /**
   * One gradient-descent step on a single (input, target) example. Returns the
   * mean-squared error. Every call site in this project calls forward(input)
   * with this exact input immediately beforehand (see train(), gradientCheck(),
   * and network-viz.js's stepEpoch()), so trainStep reuses those activations
   * directly instead of re-running forward() itself — avoiding a redundant
   * second forward pass through the whole network on every training step.
   */
  trainStep(input, target, learningRate) {
    const activations = this.activations;

    const numLayers = this.weights.length;
    let deltas = new Array(numLayers);

    // Output layer error.
    const output = activations[numLayers];
    const outDelta = output.map((y, i) => (y - target[i]) * nqSigmoidDerivativeFromOutput(y));
    deltas[numLayers - 1] = outDelta;

    // Backpropagate through hidden layers.
    for (let l = numLayers - 2; l >= 0; l--) {
      const nextW = this.weights[l + 1];
      const nextDelta = deltas[l + 1];
      const layerActivation = activations[l + 1];
      const delta = new Array(layerActivation.length).fill(0);
      for (let c = 0; c < layerActivation.length; c++) {
        let sum = 0;
        for (let r = 0; r < nextW.length; r++) sum += nextW[r][c] * nextDelta[r];
        delta[c] = sum * nqSigmoidDerivativeFromOutput(layerActivation[c]);
      }
      deltas[l] = delta;
    }

    // Apply weight/bias updates.
    for (let l = 0; l < numLayers; l++) {
      const prevActivation = activations[l];
      const delta = deltas[l];
      const w = this.weights[l];
      const b = this.biases[l];
      for (let r = 0; r < w.length; r++) {
        for (let c = 0; c < w[r].length; c++) {
          w[r][c] -= learningRate * delta[r] * prevActivation[c];
        }
        b[r] -= learningRate * delta[r];
      }
    }

    let mse = 0;
    for (let i = 0; i < output.length; i++) mse += (output[i] - target[i]) ** 2;
    return mse / output.length;
  }

  /** Trains over a full dataset for a number of epochs. dataset: [{input, target}, ...]. */
  train(dataset, epochs, learningRate) {
    let lastLoss = 0;
    for (let e = 0; e < epochs; e++) {
      let epochLoss = 0;
      for (const example of dataset) {
        this.forward(example.input);
        epochLoss += this.trainStep(example.input, example.target, learningRate);
      }
      lastLoss = epochLoss / dataset.length;
    }
    return lastLoss;
  }

  /** Structural snapshot used by network-viz.js to draw the diagram. */
  snapshot() {
    return {
      layerSizes: this.layerSizes,
      weights: this.weights,
      activations: this.activations,
    };
  }

  /**
   * Compares this backprop implementation's analytic gradient against a
   * numerically-estimated (central finite-difference) gradient, for a spread
   * of weights across every layer, on the given (input, target) example.
   * Never mutates `sourceNet` — everything runs on throwaway clones.
   *
   * The numeric check uses L = sum_i 0.5*(output_i - target_i)^2, because
   * that is the exact loss function whose gradient trainStep's outDelta
   * computes (see trainStep's `(y - target[i]) * derivative` line) — using
   * that same loss, rather than the plain (unscaled) MSE this class reports
   * elsewhere, is what makes the two numbers line up on the nose instead of
   * differing by a constant scale factor.
   */
  static gradientCheck(sourceNet, input, target, sampleCount = 3) {
    const eps = 1e-5;

    const cloneNet = (n) => {
      const c = new NQNetwork(n.layerSizes);
      c.weights = JSON.parse(JSON.stringify(n.weights));
      c.biases = JSON.parse(JSON.stringify(n.biases));
      return c;
    };
    const halfSquaredError = (net) => {
      const out = net.forward(input);
      return 0.5 * out.reduce((sum, y, i) => sum + (y - target[i]) ** 2, 0);
    };

    const locations = [];
    sourceNet.weights.forEach((layer, l) => {
      layer.forEach((row, r) => row.forEach((_, c) => locations.push({ l, r, c })));
    });
    const count = Math.min(sampleCount, locations.length);
    const picks = Array.from({ length: count }, (_, i) => locations[Math.floor(i * locations.length / count)]);

    return picks.map(({ l, r, c }) => {
      const analyticNet = cloneNet(sourceNet);
      analyticNet.forward(input);
      const before = analyticNet.weights[l][r][c];
      analyticNet.trainStep(input, target, 1.0);
      const analytic = before - analyticNet.weights[l][r][c]; // grad = before - after at lr=1

      const plusNet = cloneNet(sourceNet);
      plusNet.weights[l][r][c] += eps;
      const lossPlus = halfSquaredError(plusNet);

      const minusNet = cloneNet(sourceNet);
      minusNet.weights[l][r][c] -= eps;
      const lossMinus = halfSquaredError(minusNet);

      const numeric = (lossPlus - lossMinus) / (2 * eps);
      return { label: `layer ${l + 1}, weight[${r}][${c}]`, analytic, numeric };
    });
  }

  static selfTestXOR() {
    const net = new NQNetwork([2, 4, 1]);
    const data = [
      { input: [0, 0], target: [0] },
      { input: [0, 1], target: [1] },
      { input: [1, 0], target: [1] },
      { input: [1, 1], target: [0] },
    ];
    const loss = net.train(data, 4000, 0.5);
    console.log('[NQNetwork.selfTestXOR] final MSE:', loss);
    data.forEach((d) => console.log(d.input, '->', net.predict(d.input)[0].toFixed(3), 'expected', d.target[0]));
    console.assert(loss < 0.05, 'XOR self-test did not converge below 0.05 MSE');
    return loss;
  }
}
