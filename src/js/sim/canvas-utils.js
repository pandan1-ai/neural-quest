/* Neural Quest — canvas-utils.js
   Small shared helpers for the hand-rolled canvas simulations. No dependency
   on any drawing/graphics library, matching the vanilla-canvas pattern already
   used by site/scholarship-finder/globe.js in this repo. */

/** Sizes a canvas for crisp rendering on high-DPI screens while keeping CSS size in logical px. */
function nqSetupHiDPICanvas(canvas, cssWidth, cssHeight) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(cssWidth * dpr);
  canvas.height = Math.round(cssHeight * dpr);
  canvas.style.width = cssWidth + 'px';
  canvas.style.height = cssHeight + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

function nqLerp(a, b, t) {
  return a + (b - a) * t;
}

/** Maps a signed weight to an rgba color: cyan for positive, violet for negative,
 *  opacity scaled by magnitude relative to maxAbs. Matches theme.css signal colors. */
function nqWeightToColor(weight, maxAbs) {
  const magnitude = Math.min(1, Math.abs(weight) / (maxAbs || 1));
  const alpha = 0.15 + 0.75 * magnitude;
  return weight >= 0
    ? `rgba(79, 216, 232, ${alpha.toFixed(3)})`
    : `rgba(155, 123, 255, ${alpha.toFixed(3)})`;
}

/** Maps an activation value in [0,1] to a brightness color for a neuron circle. */
function nqActivationToColor(value) {
  const v = Math.max(0, Math.min(1, value));
  const r = Math.round(nqLerp(27, 79, v));
  const g = Math.round(nqLerp(34, 216, v));
  const b = Math.round(nqLerp(51, 232, v));
  return `rgb(${r}, ${g}, ${b})`;
}

function nqDrawLine(ctx, x1, y1, x2, y2, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function nqDrawCircle(ctx, x, y, r, fillColor, strokeColor) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fillColor) {
    ctx.fillStyle = fillColor;
    ctx.fill();
  }
  if (strokeColor) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

/** Normalizes a mouse/touch/pointer event to canvas-local logical (CSS) pixel coordinates. */
function nqPointerPos(canvas, evt) {
  const rect = canvas.getBoundingClientRect();
  const point = evt.touches && evt.touches.length ? evt.touches[0] : evt;
  return {
    x: point.clientX - rect.left,
    y: point.clientY - rect.top,
  };
}
