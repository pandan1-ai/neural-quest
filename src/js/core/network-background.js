/* Neural Quest — network-background.js
   A full-viewport, layered 3D background: an opaque dark environment with two
   soft ambient glows, drifting clusters of glowing nodes joined by faint
   edges, and — on medium/high tiers — small copies of the project's own
   Blender-built neuron model at each cluster's core instead of primitive
   wireframes. The homepage's hero network (options.heroModel) is pinned to
   the hero section: it scrolls with the page and fades out past it, so it
   never sits behind later sections. High-tier devices also get a subtle
   bloom pass (loaded lazily from the same Three.js r128 examples build).

   Purely decorative: pointer-events are disabled on the canvas, every 3D
   feature is additive with a graceful fallback (no WebGL -> nothing is
   created; a GLB or script fails -> the simpler scene stays), and reduced
   motion renders one static frame.

   Interactive hero (options.interactive: true, homepage only): every neuron
   and connection mesh inside the hero GLB is looked up by its Blender-given
   name and driven every frame from a real, live NQNetwork instance owned by
   hero-interactive.js — activation brightens a neuron, signed weight colors
   and brightens a connection. Clicking a neuron raycasts against just those
   meshes and, on a hit, calls options.onNeuronClick(info) with the real
   readout (never a scripted animation); hovering highlights the neuron under
   the cursor. Both are skipped gracefully if hero-interactive.js isn't
   loaded on a given page.

   z-index note: the canvas uses z-index 0, NOT a negative value — a WebGL
   canvas with z-index:-1 doesn't composite behind content reliably in
   Chromium; page content is raised via `.container { z-index: 1 }`.

   Depends on: THREE (r128 script tag). Optional: settings.js, webgl-support.js,
   GLTFLoader (loaded lazily if missing). */

const NQNetworkBackground = {
  _THREE_EXAMPLES: 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/',
  _NEURON_GLB: 'src/assets/3d/neural-network/neuron.glb',

  _detectQualityTier() {
    const forced = typeof NQSettings !== 'undefined' ? NQSettings.get().visualQuality : 'auto';
    if (forced === 'high' || forced === 'low') return forced;
    const narrow = window.innerWidth < 700;
    const cores = navigator.hardwareConcurrency || 4;
    const mem = navigator.deviceMemory; // undefined on many browsers — treated as "unknown", not "low"
    if (narrow || cores <= 4 || (mem !== undefined && mem <= 4)) return 'low';
    if (cores <= 8 || (mem !== undefined && mem <= 8)) return 'medium';
    return 'high';
  },

  _QUALITY_PRESETS: {
    high: { clusterCount: 5, nodesPerCluster: 9, maxPixelRatio: 2, antialias: true, neuronClones: 4, bloom: true, hero: true },
    medium: { clusterCount: 4, nodesPerCluster: 7, maxPixelRatio: 1.5, antialias: true, neuronClones: 3, bloom: false, hero: true },
    low: { clusterCount: 3, nodesPerCluster: 5, maxPixelRatio: 1, antialias: false, neuronClones: 0, bloom: false, hero: false },
  },

  /** Loads classic (non-module) example scripts in order; resolves false on any failure. */
  _loadScripts(urls) {
    return urls.reduce((chain, url) => chain.then((ok) => {
      if (!ok) return false;
      return new Promise((resolve) => {
        const s = document.createElement('script');
        s.src = url;
        s.onload = () => resolve(true);
        s.onerror = () => resolve(false);
        document.head.appendChild(s);
      });
    }), Promise.resolve(true));
  },

  init(containerSelector, options = {}) {
    let resolveHeroModel = () => {};
    this.heroModelReady = new Promise((resolve) => { resolveHeroModel = resolve; });
    const skipHero = () => resolveHeroModel();

    if (typeof THREE === 'undefined') { skipHero(); return; }
    if (typeof NQ3D !== 'undefined' && !NQ3D.isWebGLAvailable()) { skipHero(); return; }

    const tier = this._detectQualityTier();
    const quality = this._QUALITY_PRESETS[tier];
    const CLUSTER_SPREAD = 15;
    const CLUSTER_RADIUS = 2.6;
    const CONNECT_DISTANCE = 3.0;

    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.position = 'fixed';
    canvas.style.inset = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.zIndex = '0';
    canvas.style.pointerEvents = 'none';
    (document.querySelector(containerSelector) || document.body).prepend(canvas);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: quality.antialias, alpha: false });
    } catch (e) {
      canvas.remove();
      console.warn('[NeuralQuest:background] WebGL renderer unavailable; skipping decorative background.', e);
      skipHero();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality.maxPixelRatio));
    renderer.setSize(window.innerWidth, window.innerHeight);
    // With sRGB output the clear colour is treated as linear, so convert it or
    // the site's #0A0E17 renders as a much lighter navy.
    renderer.setClearColor(new THREE.Color(0x0a0e17).convertSRGBToLinear(), 1);
    // Correct colour management: emissive GLB materials and glow sprites read
    // as lit objects with real falloff instead of flat washed-out discs.
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.9;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 17;
    scene.add(new THREE.AmbientLight(0x8ea4c8, 0.5));
    const keyLight = new THREE.DirectionalLight(0xdfe9ff, 0.9);
    keyLight.position.set(6, 9, 12);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x4fd8e8, 0.5);
    rimLight.position.set(-8, -4, -6);
    scene.add(rimLight);

    function makeGlowTexture(hex, inner = 1, mid = 0.55) {
      const size = 128;
      const c = document.createElement('canvas');
      c.width = size; c.height = size;
      const ctx = c.getContext('2d');
      const color = new THREE.Color(hex);
      const r = Math.round(color.r * 255), g = Math.round(color.g * 255), b = Math.round(color.b * 255);
      const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      gradient.addColorStop(0, `rgba(${r},${g},${b},${inner})`);
      gradient.addColorStop(0.3, `rgba(${r},${g},${b},${mid})`);
      gradient.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }
    const cyanGlow = makeGlowTexture(0x4fd8e8);
    const violetGlow = makeGlowTexture(0xa98cff);
    const ambientGlow = makeGlowTexture(0x4fd8e8, 0.35, 0.12);
    const ambientGlowViolet = makeGlowTexture(0xa98cff, 0.35, 0.12);

    // Layer 1: two very soft ambient glows far behind everything (replaces the
    // old CSS radial-gradient blobs now that the canvas is opaque).
    [[ambientGlow, -16, 10, -40, 0.045], [ambientGlowViolet, 18, -12, -40, 0.04]].forEach(([tex, x, y, z, opacity]) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity, blending: THREE.AdditiveBlending }));
      s.scale.set(60, 60, 1);
      s.position.set(x, y, z);
      scene.add(s);
    });

    // Clusters are spread across a 268° arc that deliberately skips the ±46°
    // wedge around angle 0 — the hero model's fixed on-screen slot (see
    // heroModel.position below). scene.rotation.y only sways ±17° (not a full
    // spin), so combined with this 46° gap a cluster can never drift close
    // enough to visually touch/overlap the hero model. Without this, cluster
    // index 0 previously landed almost exactly on top of the hero model at
    // every page load.
    const HERO_EXCLUDE_HALF_ANGLE = 0.8;
    const clusterArcSpan = Math.PI * 2 - HERO_EXCLUDE_HALF_ANGLE * 2;
    const clusterCenters = [];
    for (let c = 0; c < quality.clusterCount; c++) {
      const angle = HERO_EXCLUDE_HALF_ANGLE
        + ((c + 0.5) / quality.clusterCount) * clusterArcSpan
        + (Math.random() - 0.5) * 0.24;
      const radius = CLUSTER_SPREAD * (0.7 + Math.random() * 0.45);
      clusterCenters.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.6, -4 + (Math.random() - 0.5) * 7));
    }

    // Layer 3a: glow nodes per cluster.
    const nodes = [];
    clusterCenters.forEach((center, clusterIndex) => {
      for (let i = 0; i < quality.nodesPerCluster; i++) {
        const isCyan = (clusterIndex + i) % 3 !== 0;
        const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
          map: isCyan ? cyanGlow : violetGlow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.42,
        }));
        const baseScale = 0.35 + Math.random() * 0.3;
        sprite.scale.set(baseScale, baseScale, 1);
        const position = center.clone().add(new THREE.Vector3(
          (Math.random() - 0.5) * CLUSTER_RADIUS * 2, (Math.random() - 0.5) * CLUSTER_RADIUS * 2, (Math.random() - 0.5) * CLUSTER_RADIUS));
        sprite.position.copy(position);
        scene.add(sprite);
        nodes.push({ sprite, clusterIndex, basePosition: position.clone(), baseScale, driftSeed: Math.random() * Math.PI * 2, driftSpeed: 0.12 + Math.random() * 0.18, pulseUntil: 0 });
      }
    });

    // Layer 3b: faint within-cluster edges.
    const edgePairs = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (nodes[i].clusterIndex !== nodes[j].clusterIndex) continue;
        if (nodes[i].basePosition.distanceTo(nodes[j].basePosition) < CONNECT_DISTANCE) edgePairs.push([i, j]);
      }
    }
    const edgeGeometry = new THREE.BufferGeometry();
    const edgePositions = new Float32Array(edgePairs.length * 6);
    edgeGeometry.setAttribute('position', new THREE.BufferAttribute(edgePositions, 3));
    const edgeMaterial = new THREE.LineBasicMaterial({ color: 0x4fd8e8, transparent: true, opacity: 0.09 });
    scene.add(new THREE.LineSegments(edgeGeometry, edgeMaterial));
    function updateEdgePositions() {
      const p = edgeGeometry.attributes.position.array;
      edgePairs.forEach(([a, b], i) => {
        const pa = nodes[a].sprite.position, pb = nodes[b].sprite.position, o = i * 6;
        p[o] = pa.x; p[o + 1] = pa.y; p[o + 2] = pa.z; p[o + 3] = pb.x; p[o + 4] = pb.y; p[o + 5] = pb.z;
      });
      edgeGeometry.attributes.position.needsUpdate = true;
    }

    function applyEmissiveStrength(gltf, multiplier) {
      const defs = (gltf.parser.json && gltf.parser.json.materials) || [];
      gltf.scene.traverse((obj) => {
        if (!obj.isMesh || !obj.material) return;
        const def = defs.find((m) => m.name === obj.material.name);
        const ext = def && def.extensions && def.extensions.KHR_materials_emissive_strength;
        obj.material.emissiveIntensity = (ext && ext.emissiveStrength ? ext.emissiveStrength : 1) * multiplier;
      });
    }

    const ensureLoader = () => (typeof THREE.GLTFLoader !== 'undefined')
      ? Promise.resolve(true)
      : this._loadScripts([this._THREE_EXAMPLES + 'loaders/GLTFLoader.js']);

    // Layer 3c: real neuron models at cluster cores (medium/high tiers).
    const neuronClones = [];
    if (quality.neuronClones > 0) {
      ensureLoader().then((ok) => {
        if (!ok) return;
        new THREE.GLTFLoader().load(this._NEURON_GLB, (gltf) => {
          applyEmissiveStrength(gltf, 0.3);
          // Semi-transparent so a neuron drifting behind the reading column
          // reads as depth, not as a smudge over the text.
          gltf.scene.traverse((o) => {
            if (o.isMesh && o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.5; o.material.depthWrite = false; }
          });
          clusterCenters.slice(0, quality.neuronClones).forEach((center, i) => {
            const clone = gltf.scene.clone(true);
            const s = 0.45 + Math.random() * 0.2;
            clone.scale.setScalar(s);
            // Pushed well behind the node layer so they sit in the far background.
            center = center.clone().setZ(center.z - 9);
            clone.position.copy(center);
            clone.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
            scene.add(clone);
            neuronClones.push({ obj: clone, basePosition: center.clone(), spinX: 0.05 + Math.random() * 0.05, spinY: 0.06 + Math.random() * 0.06, driftSeed: i * 1.7 });
          });
          if (reducedMotion()) renderFrame(performance.now());
        }, undefined, (err) => console.warn('[NeuralQuest:background] neuron GLB unavailable; nodes only.', err));
      });
    }

    // Hero network model, pinned to the hero section. When `options.interactive`
    // is set (homepage only) and NQHeroInteractive is available, every neuron
    // and connection mesh is looked up by its Blender-given name and driven
    // frame-by-frame from a real, live NQNetwork instance — never a scripted
    // animation. See hero-interactive.js.
    let heroModel = null;
    let heroBaseScale = 0.62;
    const heroNeuronMeshes = [];
    const heroConnMeshes = [];
    let hoveredNeuron = null;
    const wantsInteractive = !!options.interactive && typeof NQHeroInteractive !== 'undefined';
    if (options.heroModel && quality.hero) {
      ensureLoader().then((ok) => {
        if (!ok) { skipHero(); return; }
        new THREE.GLTFLoader().load(options.heroModel, (gltf) => {
          applyEmissiveStrength(gltf, 0.55);
          heroModel = gltf.scene;
          if (wantsInteractive) {
            NQHeroInteractive.init();
            heroModel.traverse((obj) => {
              if (!obj.isMesh || !obj.material) return;
              obj.material = obj.material.clone();
              if (obj.name.indexOf('Neuron_') === 0) heroNeuronMeshes.push(obj);
              else if (obj.name.indexOf('Conn_') === 0) heroConnMeshes.push(obj);
            });
          }
          scene.add(heroModel);
          if (reducedMotion()) renderFrame(performance.now());
          resolveHeroModel();
        }, undefined, (err) => {
          console.warn('[NeuralQuest:background] hero GLB failed to load; procedural clusters only.', err);
          resolveHeroModel();
        });
      });
    } else {
      skipHero();
    }

    // Optional bloom (high tier only), loaded lazily; the plain renderer is
    // used until — and if — the pass is ready.
    let composer = null;
    if (quality.bloom && !reducedMotion()) {
      const base = this._THREE_EXAMPLES;
      this._loadScripts([
        base + 'shaders/CopyShader.js', base + 'shaders/LuminosityHighPassShader.js',
        base + 'postprocessing/EffectComposer.js', base + 'postprocessing/RenderPass.js',
        base + 'postprocessing/ShaderPass.js', base + 'postprocessing/UnrealBloomPass.js',
      ]).then((ok) => {
        if (!ok || typeof THREE.EffectComposer === 'undefined') return;
        try {
          const c = new THREE.EffectComposer(renderer);
          c.addPass(new THREE.RenderPass(scene, camera));
          c.addPass(new THREE.UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.32, 0.4, 0.86));
          composer = c;
        } catch (e) {
          console.warn('[NeuralQuest:background] bloom unavailable; rendering without it.', e);
        }
      });
    }

    const pointer = { x: 0, y: 0 };
    const raycaster = wantsInteractive ? new THREE.Raycaster() : null;
    let lastHoverCheck = 0;
    window.addEventListener('mousemove', (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (!raycaster || !heroModel || !heroModel.visible || reducedMotion()) return;
      const now = performance.now();
      if (now - lastHoverCheck < 80) return; // throttle: raycasting every mousemove is wasted work
      lastHoverCheck = now;
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(heroNeuronMeshes, false)[0];
      hoveredNeuron = hit ? hit.object : null;
    });

    let scrollTarget = 0, scrollActivity = 0;
    function updateScrollTarget() {
      const doc = document.documentElement;
      scrollTarget = Math.min(1, window.scrollY / Math.max(1, doc.scrollHeight - doc.clientHeight));
    }
    window.addEventListener('scroll', updateScrollTarget, { passive: true });
    updateScrollTarget();

    window.addEventListener('click', (e) => {
      if (raycaster && heroModel && heroModel.visible && typeof options.onNeuronClick === 'function') {
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
        raycaster.setFromCamera(pointer, camera);
        const hit = raycaster.intersectObjects(heroNeuronMeshes, false)[0];
        if (hit) {
          const info = NQHeroInteractive.describeNeuron(hit.object.name);
          if (info) { options.onNeuronClick(info); return; }
        }
      }
      if (reducedMotion()) return;
      const now = performance.now();
      for (let i = 0; i < 4; i++) nodes[Math.floor(Math.random() * nodes.length)].pulseUntil = now + 700;
    });

    function reducedMotion() {
      const settingsSaysReduce = typeof NQSettings !== 'undefined' && NQSettings.get().reducedMotion;
      const osSaysReduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      return !!(settingsSaysReduce || osSaysReduce);
    }

    /** World units per CSS pixel at z=0 for this camera — lets the hero model
        follow the page like DOM content instead of floating over every section. */
    function unitsPerPixel() {
      const halfH = camera.position.z * Math.tan((camera.fov / 2) * Math.PI / 180);
      return (2 * halfH) / window.innerHeight;
    }

    function renderFrame(timeMs) {
      const t = timeMs / 1000;
      const now = performance.now();
      scrollActivity += (scrollTarget - scrollActivity) * 0.04;

      nodes.forEach((n) => {
        n.sprite.position.x = n.basePosition.x + Math.sin(t * n.driftSpeed + n.driftSeed) * 0.4;
        n.sprite.position.y = n.basePosition.y + Math.cos(t * n.driftSpeed * 0.8 + n.driftSeed) * 0.4;
        const pulsing = now < n.pulseUntil;
        const targetScale = n.baseScale * (pulsing ? 2.2 : 1 + scrollActivity * 0.12);
        const s = n.sprite.scale.x + (targetScale - n.sprite.scale.x) * 0.15;
        n.sprite.scale.set(s, s, 1);
        n.sprite.material.opacity = pulsing ? 0.9 : 0.42 + scrollActivity * 0.12;
      });
      updateEdgePositions();
      edgeMaterial.opacity = 0.09 + scrollActivity * 0.08;

      neuronClones.forEach((c) => {
        c.obj.rotation.x += c.spinX * 0.02;
        c.obj.rotation.y += c.spinY * 0.02;
        c.obj.position.x = c.basePosition.x + Math.sin(t * 0.1 + c.driftSeed) * 0.3;
        c.obj.position.y = c.basePosition.y + Math.cos(t * 0.09 + c.driftSeed) * 0.3;
      });

      // A bounded sway, not a continuous spin: a full 360° rotation would
      // eventually carry every cluster through the hero model's excluded
      // wedge above regardless of their starting angle. ±17° never reaches it.
      scene.rotation.y = Math.sin(t * 0.025) * 0.3;

      if (heroModel) {
        const wide = window.innerWidth >= 1100;
        const upp = unitsPerPixel();
        const scrollY = window.scrollY || 0;
        // Fade + shrink once the hero has scrolled past, so the model belongs
        // to the hero rather than to the whole page.
        const fade = Math.max(0, Math.min(1, 1 - (scrollY - 220) / 520));
        heroModel.visible = fade > 0.01;
        const targetScale = (wide ? heroBaseScale : 0.42) * fade;
        heroModel.scale.setScalar(targetScale);
        const hx = wide ? 8.4 : 6.1;
        const hy = (wide ? 0.2 : 4.6) - scrollY * upp;
        const hz = 2;
        const a = -scene.rotation.y;
        heroModel.position.set(hx * Math.cos(a) + hz * Math.sin(a), hy, -hx * Math.sin(a) + hz * Math.cos(a));
        heroModel.rotation.y = t * 0.12 + a;
        heroModel.rotation.x = Math.sin(t * 0.25) * 0.1;

        // Drive every neuron/connection mesh from the real, live NQNetwork
        // instance in hero-interactive.js — activation brightens a neuron,
        // signed weight colors and brightens a connection. Never scripted.
        if (wantsInteractive && heroNeuronMeshes.length) {
          NQHeroInteractive.step(now);
          heroNeuronMeshes.forEach((mesh) => {
            const activation = NQHeroInteractive.activationFor(mesh.name);
            if (activation === null || activation === undefined) return;
            const targetIntensity = 0.4 + activation * 1.7;
            mesh.material.emissiveIntensity += (targetIntensity - mesh.material.emissiveIntensity) * 0.12;
            const targetScale = mesh === hoveredNeuron ? 1.3 : 1;
            const s = mesh.scale.x + (targetScale - mesh.scale.x) * 0.2;
            mesh.scale.setScalar(s);
          });
          heroConnMeshes.forEach((mesh) => {
            const weight = NQHeroInteractive.weightFor(mesh.name);
            if (weight === null || weight === undefined) return;
            if (!mesh.material.transparent) { mesh.material.transparent = true; mesh.material.needsUpdate = true; }
            const positiveHex = 0x4fd8e8, negativeHex = 0xa98cff;
            mesh.material.color.setHex(weight >= 0 ? positiveHex : negativeHex);
            mesh.material.emissive.setHex(weight >= 0 ? positiveHex : negativeHex);
            const magnitude = Math.min(1, Math.abs(weight));
            const targetIntensity = 0.12 + magnitude * 1.1;
            mesh.material.emissiveIntensity += (targetIntensity - mesh.material.emissiveIntensity) * 0.1;
            const targetOpacity = 0.3 + magnitude * 0.6;
            mesh.material.opacity += (targetOpacity - mesh.material.opacity) * 0.1;
          });
        }
      }

      camera.position.x += (pointer.x * 1.2 - camera.position.x) * 0.03;
      camera.position.y += (-pointer.y * 1.2 - camera.position.y) * 0.03;
      camera.lookAt(0, 0, 0);

      if (composer) composer.render(); else renderer.render(scene, camera);
    }

    let rafId = null;
    function loop(timeMs) {
      renderFrame(timeMs);
      if (!reducedMotion()) rafId = requestAnimationFrame(loop);
    }
    if (reducedMotion()) renderFrame(0); else rafId = requestAnimationFrame(loop);

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      if (composer) composer.setSize(window.innerWidth, window.innerHeight);
      if (reducedMotion() && rafId === null) renderFrame(performance.now());
    });
  },
};
