/* Neural Quest — particle-head.js
   The course assistant's avatar: instead of a rigged 3D character (the
   earlier GLB-based viewer was removed as unused), it is a genuinely volumetric cloud of
   glowing points sculpted into a head-and-shoulders bust — real 3D geometry
   (an ellipsoid skull with procedural eye-socket/nose/mouth/ear features,
   a neck, and shoulders), not a flat silhouette with a thin depth jitter.
   Implements the same public API as the old NQRobot (init, onReady,
   playAnimation, setTalking) so voice-qa.js and qa-knowledge.js's gesture
   names need zero changes. Color palette is read from NQSettings (set on
   settings.html) at build time — see NQ_MODEL_PALETTES below. Requires
   Three.js and, for the palette setting, settings.js loaded first. */

function nqSmoothstep(e0, e1, x) {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}
function nqDot3(a, b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
function nqBump(dir, featureDir, cosRadius, strength) {
  return strength * nqSmoothstep(cosRadius, 1.0, nqDot3(dir, featureDir));
}
function nqNormalize(x, y, z) {
  const len = Math.sqrt(x * x + y * y + z * z) || 1;
  return { x: x / len, y: y / len, z: z / len };
}

/* Color palettes for the particle assistant, selectable on settings.html. Each is
   {warm, hot, bright} — "bright" is a highlight tone, deliberately NOT pure white,
   since pure white under additive blending blows the cloud out (see the fix history
   in this file's git log). Named distinctly from the site's UI theme presets in
   settings.js so the two controls are never confused with each other. */
const NQ_MODEL_PALETTES = {
  warm: { warm: 0xff8a5c, hot: 0xff6b6b, bright: 0xffcf9e },
  sky: { warm: 0x38bdf8, hot: 0x22d3ee, bright: 0xbae6fd },
  amethyst: { warm: 0xa78bfa, hot: 0xc084fc, bright: 0xe9d5ff },
  emerald: { warm: 0x34d399, hot: 0x4ade80, bright: 0xbbf7d0 },
  silver: { warm: 0xcbd5e1, hot: 0xe2e8f0, bright: 0xf8fafc },
};

const NQ_FEATURES = [
  { dir: nqNormalize(-0.40, 0.10, 0.88), cosR: 0.90, strength: -0.20 }, // left eye socket
  { dir: nqNormalize(0.40, 0.10, 0.88), cosR: 0.90, strength: -0.20 },  // right eye socket
  { dir: nqNormalize(0, -0.02, 1.0), cosR: 0.92, strength: 0.16 },       // nose bridge
  { dir: nqNormalize(0, -0.22, 0.97), cosR: 0.95, strength: 0.22 },      // nose tip
  { dir: nqNormalize(0, -0.40, 0.90), cosR: 0.94, strength: -0.13 },     // mouth
  { dir: nqNormalize(-0.99, -0.04, 0.05), cosR: 0.82, strength: 0.26 },  // left ear
  { dir: nqNormalize(0.99, -0.04, 0.05), cosR: 0.82, strength: 0.26 },   // right ear
  { dir: nqNormalize(0, 0.55, 0.75), cosR: 0.85, strength: 0.10 },       // brow ridge
];

const NQRobot = {
  ready: false,
  _talking: false,
  _readyCallbacks: [],
  _gesture: null,
  _gestureStart: 0,

  init(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    this.camera.position.set(0, 0.05, 5.0);
    this.camera.lookAt(0, -0.35, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.container.appendChild(this.renderer.domElement);
    this._resize();
    window.addEventListener('resize', () => this._resize());

    this._clock = new THREE.Clock();
    this._buildParticles();
    this._animate();

    this.ready = true;
    this._readyCallbacks.forEach((cb) => cb());
    this._readyCallbacks = [];
  },

  _resize() {
    const w = this.container.clientWidth || 360;
    const h = this.container.clientHeight || 360;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  },

  /** Modulated radius (0..~1.15) for a unit direction on the head, sculpting
   *  jaw taper, eye sockets, nose, mouth, ears, brow, and fine surface noise. */
  _headRadius(dir) {
    let r = 1.0;
    if (dir.y < 0.05) {
      r *= 1.0 - 0.34 * nqSmoothstep(0.05, -1.0, dir.y); // jaw taper toward chin
    }
    for (const f of NQ_FEATURES) r += nqBump(dir, f.dir, f.cosR, f.strength);
    // Cheap multi-frequency sine "noise" for organic surface detail (no noise lib needed).
    r += 0.010 * Math.sin(dir.x * 23.1 + 1.7) * Math.cos(dir.y * 19.4) * Math.sin(dir.z * 17.8 + 0.4);
    return Math.max(0.55, r);
  },

  _dotTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.4, 'rgba(255,200,150,0.75)');
    g.addColorStop(1, 'rgba(255,150,80,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  },

  _randomDirection() {
    const z = Math.random() * 2 - 1;
    const theta = Math.random() * Math.PI * 2;
    const r = Math.sqrt(1 - z * z);
    return { x: r * Math.cos(theta), y: r * Math.sin(theta), z };
  },

  _buildParticles() {
    const HEAD_COUNT = 4200;
    const TORSO_COUNT = 2600;
    const AMBIENT_COUNT = 1200;
    const EYE_COUNT = 90; // per eye
    const MOUTH_COUNT = 130;
    const total = HEAD_COUNT + TORSO_COUNT + AMBIENT_COUNT + EYE_COUNT * 2 + MOUTH_COUNT;

    const RX = 0.95, RY = 1.05, RZ = 0.92; // head ellipsoid semi-axes
    const homes = new Float32Array(total * 3);
    const positions = new Float32Array(total * 3);
    const colors = new Float32Array(total * 3);
    const sizes = new Float32Array(total);
    const phases = new Float32Array(total);

    const paletteKey = (typeof NQSettings !== 'undefined' && NQ_MODEL_PALETTES[NQSettings.get().modelColor])
      ? NQSettings.get().modelColor
      : 'warm';
    const palette = NQ_MODEL_PALETTES[paletteKey];
    const warm = new THREE.Color(palette.warm);
    const hot = new THREE.Color(palette.hot);
    const bright = new THREE.Color(palette.bright); // a highlight tone, NOT pure white — avoids additive blowout

    let i = 0;
    // Head: sample directions on the unit sphere, sculpt radius, keep a thin shell (not solid fill).
    for (let n = 0; n < HEAD_COUNT; n++, i++) {
      const dir = this._randomDirection();
      const rMod = this._headRadius(dir);
      const shell = 0.96 + Math.random() * 0.05;
      const x = dir.x * RX * rMod * shell;
      const y = dir.y * RY * rMod * shell;
      const z = dir.z * RZ * rMod * shell;
      homes[i * 3] = x; homes[i * 3 + 1] = y; homes[i * 3 + 2] = z;
      positions[i * 3] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 9;

      const t = Math.random();
      const c = t < 0.6 ? warm.clone().lerp(hot, t / 0.6) : hot.clone().lerp(bright, (t - 0.6) / 0.4);
      // Hair cap: darken/desaturate the crown so it reads as hair, not more face.
      const hairMix = nqSmoothstep(0.35, 0.75, dir.y);
      const shade = 0.8 * (1 - hairMix * 0.55);
      colors[i * 3] = c.r * shade; colors[i * 3 + 1] = c.g * shade * (1 - hairMix * 0.2); colors[i * 3 + 2] = c.b * shade;
      sizes[i] = 0.038 + Math.random() * 0.028;
      phases[i] = Math.random() * Math.PI * 2;
    }
    // Torso (neck + shoulders as one rounded mass): same shell-sampling technique as the
    // head, direction folded toward "down" and generously overlapped with the jaw so there's
    // no visible seam/gap between head and body.
    const TRX = 1.35, TRY = 0.62, TRZ = 0.80;
    const torsoCenterY = -0.62;
    for (let n = 0; n < TORSO_COUNT; n++, i++) {
      let dir = this._randomDirection();
      if (dir.y > 0.1) dir.y = 0.2 - dir.y; // fold upper cap down into a dome, keep a little overlap into the neck
      const len = Math.sqrt(dir.x * dir.x + dir.y * dir.y + dir.z * dir.z) || 1;
      dir = { x: dir.x / len, y: dir.y / len, z: dir.z / len };
      const shell = 0.85 + Math.random() * 0.15;
      const x = dir.x * TRX * shell;
      const y = torsoCenterY + dir.y * TRY * shell;
      const z = dir.z * TRZ * shell;
      homes[i * 3] = x; homes[i * 3 + 1] = y; homes[i * 3 + 2] = z;
      positions[i * 3] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 9;
      const c = warm.clone().lerp(hot, Math.random() * 0.7);
      colors[i * 3] = c.r * 0.7; colors[i * 3 + 1] = c.g * 0.7; colors[i * 3 + 2] = c.b * 0.7;
      sizes[i] = 0.032 + Math.random() * 0.022;
      phases[i] = Math.random() * Math.PI * 2;
    }
    // Ambient starfield.
    for (let n = 0; n < AMBIENT_COUNT; n++, i++) {
      const x = (Math.random() - 0.5) * 7;
      const y = (Math.random() - 0.5) * 6;
      const z = (Math.random() - 0.5) * 3.5 - 1;
      homes[i * 3] = x; homes[i * 3 + 1] = y; homes[i * 3 + 2] = z;
      positions[i * 3] = x; positions[i * 3 + 1] = y; positions[i * 3 + 2] = z;
      colors[i * 3] = 0.6; colors[i * 3 + 1] = 0.65; colors[i * 3 + 2] = 0.75;
      sizes[i] = 0.015 + Math.random() * 0.02;
      phases[i] = Math.random() * Math.PI * 2;
    }
    // Eyes: tight bright white/pale-cyan clusters sitting just proud of the surface.
    // Distinct, high-contrast eyes are what actually make a point cloud read as "a face"
    // (pareidolia does more work here than subtle shading ever would on a sparse cloud).
    const eyeWhite = new THREE.Color(0xf3fbff);
    const eyeDirs = [NQ_FEATURES[0].dir, NQ_FEATURES[1].dir];
    this._eyeStart = i;
    this._eyeCount = EYE_COUNT * 2;
    for (const eyeDir of eyeDirs) {
      const baseR = this._headRadius(eyeDir);
      for (let n = 0; n < EYE_COUNT; n++, i++) {
        const spread = 0.055;
        let ex = eyeDir.x + (Math.random() - 0.5) * spread;
        let ey = eyeDir.y + (Math.random() - 0.5) * spread;
        let ez = eyeDir.z + (Math.random() - 0.5) * spread;
        const len = Math.sqrt(ex * ex + ey * ey + ez * ez) || 1;
        ex /= len; ey /= len; ez /= len;
        const shell = 1.015 + Math.random() * 0.02; // sit proud of the face, not recessed
        homes[i * 3] = ex * RX * baseR * shell;
        homes[i * 3 + 1] = ey * RY * baseR * shell;
        homes[i * 3 + 2] = ez * RZ * baseR * shell;
        positions[i * 3] = (Math.random() - 0.5) * 9;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 9;
        colors[i * 3] = eyeWhite.r; colors[i * 3 + 1] = eyeWhite.g; colors[i * 3 + 2] = eyeWhite.b;
        sizes[i] = 0.05 + Math.random() * 0.02;
        phases[i] = Math.random() * Math.PI * 2;
      }
    }
    // Mouth: repositioned every frame in _animate (opens/closes with speech), so homes here
    // are just placeholders — real positions are driven by this._mouthAngles + talking state.
    const mouthDir = NQ_FEATURES[4].dir;
    const mouthBaseR = this._headRadius(mouthDir) * 1.01;
    this._mouthStart = i;
    this._mouthCount = MOUTH_COUNT;
    this._mouthCenter = { x: mouthDir.x * RX * mouthBaseR, y: mouthDir.y * RY * mouthBaseR, z: mouthDir.z * RZ * mouthBaseR };
    this._mouthAngles = new Float32Array(MOUTH_COUNT);
    this._mouthOpen = 0.06;
    for (let n = 0; n < MOUTH_COUNT; n++, i++) {
      this._mouthAngles[n] = (Math.random() * 2 - 1); // -1..1 across mouth width
      homes[i * 3] = this._mouthCenter.x; homes[i * 3 + 1] = this._mouthCenter.y; homes[i * 3 + 2] = this._mouthCenter.z;
      positions[i * 3] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 9;
      colors[i * 3] = 1.0; colors[i * 3 + 1] = 0.75; colors[i * 3 + 2] = 0.68;
      sizes[i] = 0.03 + Math.random() * 0.018;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: { pointTexture: { value: this._dotTexture() } },
      vertexShader: `
        attribute float size;
        attribute vec3 color;
        varying vec3 vColor;
        varying float vDepth;
        void main() {
          vColor = color;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vDepth = -mvPosition.z;
          gl_PointSize = size * (300.0 / vDepth);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform sampler2D pointTexture;
        varying vec3 vColor;
        varying float vDepth;
        void main() {
          float depthFade = clamp(1.0 - (vDepth - 4.0) / 5.5, 0.4, 1.0);
          vec4 tex = texture2D(pointTexture, gl_PointCoord);
          gl_FragColor = vec4(vColor * depthFade, tex.a * depthFade);
          if (gl_FragColor.a < 0.02) discard;
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.points = new THREE.Points(geometry, material);
    this.scene.add(this.points);

    this._homes = homes;
    this._headCount = HEAD_COUNT;
    this._total = total;
    this._phases = phases;
    this._headAxes = { RX, RY, RZ };
    this._entranceStart = performance.now();
  },

  onReady(cb) {
    if (this.ready) cb();
    else this._readyCallbacks.push(cb);
  },

  playAnimation(name) {
    this._gesture = name;
    this._gestureStart = this._clock.getElapsedTime();
  },

  setTalking(isTalking) {
    this._talking = isTalking;
  },

  _animate() {
    requestAnimationFrame(() => this._animate());
    const t = this._clock.getElapsedTime();
    const pos = this.points.geometry.attributes.position.array;
    const entranceT = Math.min(1, (performance.now() - this._entranceStart) / 1600);
    const entranceEase = 1 - Math.pow(1 - entranceT, 3);

    const jitterAmp = this._talking ? 0.045 : 0.014;
    const jitterSpeed = this._talking ? 5 : 1.5;

    // Mouth: recompute its home positions every frame — an arc that opens when talking
    // (with a chattering oscillation) and stays a thin closed line at rest.
    if (this._mouthCount) {
      const talkTarget = this._talking ? 0.32 + 0.32 * Math.abs(Math.sin(t * 9)) : 0.05;
      this._mouthOpen += (talkTarget - this._mouthOpen) * 0.2;
      const { RX, RY, RZ } = this._headAxes;
      const mouthWidth = 0.24;
      for (let n = 0; n < this._mouthCount; n++) {
        const idx = this._mouthStart + n;
        const angle = this._mouthAngles[n];
        const arch = 1 - angle * angle;
        this._homes[idx * 3] = this._mouthCenter.x + angle * mouthWidth * RX;
        this._homes[idx * 3 + 1] = this._mouthCenter.y - this._mouthOpen * arch * RY * 0.55;
        this._homes[idx * 3 + 2] = this._mouthCenter.z + this._mouthOpen * 0.10 * RZ;
      }
    }

    let gestureOffset = { x: 0, y: 0, z: 0, scale: 0 };
    if (this._gesture) {
      const gt = t - this._gestureStart;
      if (gt < 1.2) {
        if (this._gesture === 'Yes') gestureOffset.y = Math.sin(gt * Math.PI * 3) * 0.08 * (1 - gt / 1.2);
        else if (this._gesture === 'No') gestureOffset.x = Math.sin(gt * Math.PI * 3) * 0.08 * (1 - gt / 1.2);
        else if (this._gesture === 'Wave' || this._gesture === 'ThumbsUp') gestureOffset.scale = Math.sin(gt * Math.PI * 2) * 0.12 * (1 - gt / 1.2);
      } else {
        this._gesture = null;
      }
    }

    for (let i = 0; i < this._total; i++) {
      const hx = this._homes[i * 3], hy = this._homes[i * 3 + 1], hz = this._homes[i * 3 + 2];
      const phase = this._phases[i];
      const jx = Math.sin(t * jitterSpeed + phase) * jitterAmp;
      const jy = Math.cos(t * jitterSpeed * 0.8 + phase) * jitterAmp;
      const jz = Math.sin(t * jitterSpeed * 0.6 + phase) * jitterAmp * 0.6;

      const scaleMul = 1 + gestureOffset.scale;
      const curX = pos[i * 3], curY = pos[i * 3 + 1], curZ = pos[i * 3 + 2];
      const targetX = (hx + jx + gestureOffset.x) * scaleMul;
      const targetY = (hy + jy + gestureOffset.y) * scaleMul;
      const targetZ = hz + jz;

      const ease = i < this._headCount ? 0.06 + entranceEase * 0.04 : 0.04;
      pos[i * 3] = curX + (targetX - curX) * ease;
      pos[i * 3 + 1] = curY + (targetY - curY) * ease;
      pos[i * 3 + 2] = curZ + (targetZ - curZ) * ease;
    }
    this.points.geometry.attributes.position.needsUpdate = true;
    // A visible, slow head-turn so the 3D volume actually reads as 3D.
    this.points.rotation.y = Math.sin(t * 0.22) * 0.55;
    this.points.rotation.x = Math.sin(t * 0.15 + 1.0) * 0.06;

    if (this.renderer) this.renderer.render(this.scene, this.camera);
  },
};
