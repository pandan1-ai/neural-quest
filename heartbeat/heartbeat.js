/* Heartbeat for the Emirates: page logic (3D scene, sound, live counter). */
(function () {
  'use strict';

  const cfg = Object.assign({ apiBase: '', goal: 300000, anthemUrl: '' }, window.HEARTBEAT_CONFIG || {});
  const params = new URLSearchParams(location.search);
  let GOAL = cfg.goal;                  // replaced by the server's goal in live mode
  let STEP = GOAL / 10;                 // 30,000 beats = 10% of the flag's height
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $ = id => document.getElementById(id);
  const fmt = n => Math.round(n).toLocaleString('en-US');
  const els = {
    count: $('count'), goal: $('goal'), percent: $('percent'), next: $('next-text'),
    stages: $('stages'), btn: $('beat-btn'), label: $('beat-label'), note: $('beat-note'),
    sound: $('sound-btn'), badge: $('mode-badge'), flash: $('pulse-flash'),
    finale: $('finale'), replay: $('replay-btn'),
  };

  if (params.get('screen') === '1') document.body.classList.add('screen');
  els.goal.textContent = fmt(GOAL);

  /* ---------------------------------------------------------------- state */
  let count = 0;            // latest confirmed count from the source
  let shown = 0;            // number currently drawn (tweened)
  let finished = false;
  let voted = safeGet('hb-voted') === '1';
  let source = null;

  /* ------------------------------------------------------------ helpers */
  function safeGet(k) { try { return localStorage.getItem(k); } catch { return null; } }
  function safeSet(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } }
  function deviceId() {
    let id = safeGet('hb-device');
    if (!id) {
      id = (crypto.randomUUID ? crypto.randomUUID() :
        Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(''));
      safeSet('hb-device', id);
    }
    return id;
  }

  /* ---------------------------------------------------- stage indicator */
  const stageFills = [];
  for (let k = 0; k < 10; k++) {
    const s = document.createElement('div');
    s.className = 'stage';
    const i = document.createElement('i');
    s.appendChild(i);
    els.stages.appendChild(s);
    stageFills.push(i);
  }
  function setGoal(g) {
    if (!(g > 0)) return;
    GOAL = g; STEP = g / 10;
    els.goal.textContent = fmt(GOAL);
    stageFills.forEach((f, k) => { f.parentNode.title = `${fmt(STEP * (k + 1))} ← ${(k + 1) * 10}%`; });
  }
  setGoal(GOAL);

  function renderNumbers(n) {
    els.count.textContent = fmt(n);
    const p = Math.min(1, n / GOAL);
    els.percent.textContent = Math.floor(p * 100) + '%';
    els.stages.setAttribute('aria-label', `ارتفاع العلم ${Math.floor(p * 100)}%`);
    stageFills.forEach((f, k) => {
      const part = Math.max(0, Math.min(1, (n - k * STEP) / STEP));
      f.style.width = (part * 100) + '%';
    });
    if (n >= GOAL) { els.next.textContent = ''; return; }
    const nextStage = (Math.floor(n / STEP) + 1) * STEP;
    els.next.textContent = `المرحلة التالية: ${fmt(nextStage)} نبضة ← ${Math.round(nextStage / GOAL * 100)}%`;
  }

  let tweenFrom = 0, tweenTo = 0, tweenStart = 0;
  function tweenCount() {
    const t = Math.min(1, (performance.now() - tweenStart) / 700);
    shown = tweenFrom + (tweenTo - tweenFrom) * (1 - Math.pow(1 - t, 3));
    renderNumbers(shown);
    if (t < 1) requestAnimationFrame(tweenCount);
  }

  let lastFlash = 0;
  function flash() {
    const now = performance.now();
    if (now - lastFlash < 500 || reduceMotion) return;
    lastFlash = now;
    els.flash.classList.remove('on'); void els.flash.offsetWidth; els.flash.classList.add('on');
    els.count.classList.remove('bump'); void els.count.offsetWidth; els.count.classList.add('bump');
  }

  /** Every count update, from any source, comes through here. */
  function setCount(n, opts = {}) {
    n = Math.min(GOAL, Math.max(0, n | 0));
    if (n < count && !opts.force) return;       // never go backwards on stale data
    const grew = n > count;
    const wasBelow = count < GOAL;
    count = n;
    tweenFrom = shown; tweenTo = n; tweenStart = performance.now();
    requestAnimationFrame(tweenCount);
    scene.setProgress(n / GOAL);
    if (grew && !opts.initial) flash();
    if (n >= GOAL && !finished) startFinale(wasBelow && !opts.initial);
  }

  /* ---------------------------------------------------------------- audio */
  let actx = null;
  let anthem = null;
  let soundOn = false;
  function audio() {
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      actx = new AC();
    }
    if (actx.state === 'suspended') actx.resume();
    return actx;
  }
  function thump(c, t, freq, vol) {
    const osc = c.createOscillator();
    const gain = c.createGain();
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 180;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.55, t + 0.14);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    osc.connect(lp).connect(gain).connect(c.destination);
    osc.start(t); osc.stop(t + 0.3);
  }
  function lubDub(vol) {
    const c = audio();
    if (!c) return;
    const t = c.currentTime + 0.02;
    thump(c, t, 72, vol);
    thump(c, t + 0.21, 58, vol * 0.7);
  }

  // Ambient heartbeat: speeds up as the flag climbs, and stops at the goal.
  let ambientTimer = null;
  function ambientLoop() {
    clearTimeout(ambientTimer);
    if (!soundOn || finished) return;
    if (!document.hidden) lubDub(0.28);
    const bpm = 60 + 50 * Math.min(1, count / GOAL);
    ambientTimer = setTimeout(ambientLoop, 60000 / bpm);
  }
  function setSound(on, persist = true) {
    soundOn = on;
    els.sound.textContent = on ? '🔊' : '🔇';
    els.sound.setAttribute('aria-pressed', String(on));
    els.sound.setAttribute('aria-label', on ? 'كتم الصوت' : 'تشغيل الصوت');
    if (on) { audio(); ambientLoop(); } else clearTimeout(ambientTimer);
    if (!on && anthem) anthem.pause();
    if (persist) safeSet('hb-sound', on ? '1' : '0');
  }
  els.sound.addEventListener('click', () => setSound(!soundOn));
  setSound(false, false);

  function playAnthem() {
    if (!cfg.anthemUrl || !soundOn) return;
    if (!anthem) anthem = new Audio(cfg.anthemUrl);
    anthem.currentTime = 0;
    anthem.play().catch(() => { /* blocked until the viewer interacts; replay button covers it */ });
  }

  /* ----------------------------------------------------------- the button */
  function showVoted(msg) {
    voted = true;
    safeSet('hb-voted', '1');
    els.btn.disabled = true;
    els.label.textContent = 'وصلت نبضتك ❤️';
    els.note.textContent = msg || 'شكراً لك.. شارك الرابط ليرتفع العلم أكثر';
  }
  if (voted) showVoted('نبضتك مسجّلة. شكراً لك.. شارك الرابط ليرتفع العلم أكثر');

  els.btn.addEventListener('click', async () => {
    if (voted || finished || els.btn.classList.contains('busy')) return;
    if (safeGet('hb-sound') !== '0') setSound(true);
    lubDub(0.9);
    flash();
    els.btn.classList.add('busy');
    try {
      const r = await source.beat();
      if (r.accepted) showVoted();
      else if (r.reason === 'already') showVoted('نبضتك مسجّلة من قبل. شكراً لك');
      else if (r.reason === 'ip_cap') els.note.textContent = 'وصلت المشاركات من هذه الشبكة إلى الحد الأعلى. جرّب من شبكة أخرى';
      else if (r.reason === 'slow_down') els.note.textContent = 'لحظة من فضلك.. حاول بعد ثوانٍ';
      if (typeof r.count === 'number') setCount(r.count);
    } catch {
      els.note.textContent = 'تعذّر الاتصال. حاول مرة أخرى';
    } finally {
      els.btn.classList.remove('busy');
    }
  });

  /* --------------------------------------------------------------- finale */
  function startFinale(live) {
    finished = true;
    clearTimeout(ambientTimer);            // the beats stop
    document.body.classList.add('finished');
    els.btn.disabled = true;
    if (live) runMoment();
    else { els.finale.hidden = false; els.replay.hidden = false; }
  }
  function runMoment() {
    els.finale.hidden = true;
    document.body.classList.add('orbiting');
    scene.orbit(() => {                    // flag reaches the top, then the camera circles 360°
      playAnthem();
    }, () => {
      document.body.classList.remove('orbiting');
      els.finale.hidden = false;
      els.replay.hidden = false;
    });
  }
  els.replay.addEventListener('click', () => {
    if (safeGet('hb-sound') !== '0') setSound(true);
    runMoment();
  });

  /* ------------------------------------------------------------ data sources */
  function withTimeout(ms) {
    const ctl = new AbortController();
    setTimeout(() => ctl.abort(), ms);
    return ctl.signal;
  }

  function liveSource(base) {
    return {
      mode: 'live',
      async start(initial) {
        setGoal(initial.goal);
        setCount(initial.count, { initial: true });
        const connect = () => {
          if (!window.EventSource) return;
          const es = new EventSource(base + '/api/stream');
          es.onmessage = e => { try { setCount(JSON.parse(e.data).count); } catch { /* ignore */ } };
        };
        connect();
        // Safety net for networks that block streaming responses.
        setInterval(async () => {
          try {
            const r = await fetch(base + '/api/state', { cache: 'no-store', signal: withTimeout(8000) });
            if (r.ok) setCount((await r.json()).count);
          } catch { /* keep the last value */ }
        }, 15000);
      },
      async beat() {
        const r = await fetch(base + '/api/beat', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ deviceId: deviceId() }),
          signal: withTimeout(10000),
        });
        const data = await r.json();
        if (r.status === 429) data.reason = 'slow_down';
        return data;
      },
    };
  }

  // Demo mode: used when no counter server is reachable (e.g. a static preview).
  // Counts only in this browser and simulates other participants so the scene moves.
  // ?demo=299900 starts close to the goal to rehearse the final moment; ?sim=0 stops the simulation.
  function demoSource() {
    let n = Math.max(0, Math.min(GOAL, Number(params.get('demo')) || 0));
    return {
      mode: 'demo',
      async start() {
        voted = false;
        els.btn.disabled = false;
        els.label.textContent = 'نبضة للإمارات';
        els.note.textContent = 'نبضة واحدة لكل مشارك';
        els.badge.hidden = false;
        els.badge.textContent = 'وضع تجريبي — العداد هنا غير مشترك';
        setCount(n, { initial: true });
        if (params.get('sim') !== '0') {
          const speed = Math.max(1, Math.round(GOAL / 60000));
          setInterval(() => {
            if (n >= GOAL) return;
            n = Math.min(GOAL, n + 1 + Math.floor(Math.random() * 4 * speed));
            setCount(n);
          }, 450);
        }
      },
      async beat() {
        if (voted) return { accepted: false, reason: 'already', count: n };
        n = Math.min(GOAL, n + 1);
        return { accepted: true, count: n };
      },
    };
  }

  async function boot() {
    const base = (cfg.apiBase || '').replace(/\/$/, '');
    if (params.get('demo') === null) {
      try {
        const r = await fetch(base + '/api/state', { cache: 'no-store', signal: withTimeout(5000) });
        if (r.ok) {
          const st = await r.json();
          if (typeof st.count === 'number') {
            source = liveSource(base);
            return source.start(st);
          }
        }
      } catch { /* fall through to demo */ }
    }
    source = demoSource();
    return source.start();
  }

  /* ================================================================ 3D scene */
  const scene = createScene($('scene'));

  function createScene(canvas) {
    const T = window.THREE;
    let renderer = null;
    if (T) {
      try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch { renderer = null; }
    }
    if (!renderer) return create2DFallback(canvas);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = T.sRGBEncoding;
    const sc = new T.Scene();
    sc.fog = new T.Fog(0x24355a, 60, 160);
    const cam = new T.PerspectiveCamera(42, 1, 0.1, 600);

    sc.add(new T.HemisphereLight(0xc4d6ff, 0x3a2a20, 0.75));
    const sun = new T.DirectionalLight(0xffe1bd, 1.0);
    sun.position.set(-12, 30, 18);
    sc.add(sun);

    // Ground and plinth
    const ground = new T.Mesh(new T.CircleGeometry(160, 64), new T.MeshStandardMaterial({ color: 0x2b2522, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2;
    sc.add(ground);
    const stone = new T.MeshStandardMaterial({ color: 0xd8cdbb, roughness: 0.85 });
    const step1 = new T.Mesh(new T.CylinderGeometry(3.4, 3.8, 0.5, 64), stone);
    step1.position.y = 0.25;
    const step2 = new T.Mesh(new T.CylinderGeometry(2.2, 2.5, 0.45, 64), stone);
    step2.position.y = 0.72;
    sc.add(step1, step2);

    // Pole
    const BASE = 0.95, POLE_H = 24, TOP = BASE + POLE_H;
    const metal = new T.MeshStandardMaterial({ color: 0xe6e6e6, metalness: 0.85, roughness: 0.28 });
    const pole = new T.Mesh(new T.CylinderGeometry(0.11, 0.17, POLE_H, 32), metal);
    pole.position.y = BASE + POLE_H / 2;
    sc.add(pole);
    const gold = new T.MeshStandardMaterial({ color: 0xd6b46a, metalness: 0.9, roughness: 0.25, emissive: 0x3a2a08 });
    const finial = new T.Mesh(new T.SphereGeometry(0.34, 32, 16), gold);
    finial.position.y = TOP + 0.3;
    sc.add(finial);

    // Flag (UAE: red vertical band at the hoist; green, white, black horizontal bands)
    const FW = 6.4, FH = 3.2;
    const tex = (() => {
      const c = document.createElement('canvas');
      c.width = 1024; c.height = 512;
      const g = c.getContext('2d');
      g.fillStyle = '#00843d'; g.fillRect(0, 0, 1024, 171);
      g.fillStyle = '#ffffff'; g.fillRect(0, 171, 1024, 170);
      g.fillStyle = '#000000'; g.fillRect(0, 341, 1024, 171);
      g.fillStyle = '#ef3340'; g.fillRect(0, 0, 256, 512);
      const t = new T.CanvasTexture(c);
      t.encoding = T.sRGBEncoding;
      t.anisotropy = 4;
      return t;
    })();
    const flagGeo = new T.PlaneGeometry(FW, FH, 48, 24);
    const flagBase = flagGeo.attributes.position.array.slice();
    const flag = new T.Mesh(flagGeo, new T.MeshStandardMaterial({ map: tex, side: T.DoubleSide, roughness: 0.75 }));
    flag.position.x = FW / 2 + 0.16;
    sc.add(flag);

    // Flag height: centre goes from just above the plinth to just under the finial.
    const LOW = BASE + 1.2 + FH / 2, HIGH = TOP - 0.25 - FH / 2;
    const flagY = p => LOW + (HIGH - LOW) * p;

    // Gold rings on the pole at every 10% (30,000 beats): where the flag's top edge arrives.
    const ringOff = new T.MeshStandardMaterial({ color: 0x6b6658, metalness: 0.6, roughness: 0.5 });
    const ringOn = new T.MeshStandardMaterial({ color: 0xffd889, metalness: 0.7, roughness: 0.3, emissive: 0xb07a10, emissiveIntensity: 0.9 });
    const rings = [];
    for (let k = 1; k <= 10; k++) {
      const r = new T.Mesh(new T.TorusGeometry(0.24, 0.045, 10, 32), ringOff);
      r.rotation.x = Math.PI / 2;
      r.position.y = flagY(k / 10) + FH / 2;
      sc.add(r);
      rings.push(r);
    }

    // A soft light that travels with the flag, so it stays readable at night.
    const flagLight = new T.PointLight(0xfff1dc, 0.9, 26);
    sc.add(flagLight);

    // Stars
    const starGeo = new T.BufferGeometry();
    const sp = [];
    for (let i = 0; i < 600; i++) {
      const th = Math.random() * Math.PI * 2, ph = Math.random() * Math.PI * 0.42;
      const R = 300;
      sp.push(R * Math.sin(ph) * Math.cos(th), R * Math.cos(ph) + 20, R * Math.sin(ph) * Math.sin(th));
    }
    starGeo.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
    sc.add(new T.Points(starGeo, new T.PointsMaterial({ color: 0xffffff, size: 1.1, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.8 })));

    // Camera
    const A0 = 0.38;                               // resting angle: in front of the flag, a little to its side
    const camState = { angle: A0, dist: 36, y: 7, lookY: 12.5 };
    let baseDist = 36;
    function resize() {
      const w = window.innerWidth, h = window.innerHeight;
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      baseDist = cam.aspect < 0.8 ? 44 : 42;
      if (cam.aspect > 1.15) cam.setViewOffset(w, h, w * 0.1, 0, w, h);   // leave room for the counter panel
      else cam.clearViewOffset();
      cam.updateProjectionMatrix();
    }
    window.addEventListener('resize', resize);
    resize();

    let target = 0, current = 0;
    let orbitPhase = null;   // null | 'raise' | 'spin'
    let orbitT0 = 0, onTop = null, onDone = null;
    const ORBIT_MS = reduceMotion ? 20000 : 16000;

    let last = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;

      current += (target - current) * Math.min(1, dt * (orbitPhase === 'raise' ? 1.4 : 2.2));
      flag.position.y = flagY(current);
      flagLight.position.set(3.5, flag.position.y + 1, 5);
      rings.forEach((r, i) => { r.material = current + 0.002 >= (i + 1) / 10 ? ringOn : ringOff; });

      // Wave: amplitude grows away from the pole; the hoist edge stays attached.
      const pos = flagGeo.attributes.position;
      const amp = reduceMotion ? 0.12 : 0.34;
      for (let i = 0; i < pos.count; i++) {
        const x0 = flagBase[i * 3], y0 = flagBase[i * 3 + 1];
        const u = (x0 + FW / 2) / FW;
        pos.array[i * 3 + 2] = (Math.sin(u * 7 - t * 3.2 + y0 * 0.3) * amp + Math.sin(u * 3 - t * 1.7) * amp * 0.5) * u;
        pos.array[i * 3 + 1] = y0 - u * u * 0.18;  // a slight droop at the fly end
      }
      pos.needsUpdate = true;
      flagGeo.computeVertexNormals();

      // Camera
      let wantAngle = A0 + (reduceMotion ? 0 : Math.sin(t * 0.12) * 0.07);
      let wantDist = baseDist, wantY = 7, wantLook = 12.5;
      if (orbitPhase === 'raise') {
        wantDist = baseDist * 0.82; wantY = 10; wantLook = 16;
        if (current > 0.995) { orbitPhase = 'spin'; orbitT0 = now; if (onTop) onTop(); }
      }
      if (orbitPhase === 'spin') {
        const k = Math.min(1, (now - orbitT0) / ORBIT_MS);
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;   // ease in-out
        wantAngle = A0 + Math.PI * 2 * e;
        wantDist = baseDist * 0.72; wantY = 12; wantLook = flagY(1);
        camState.angle = wantAngle;              // follow exactly during the turn
        if (k >= 1) {
          orbitPhase = null;
          camState.angle = A0;                   // 360° later: same place
          if (onDone) onDone();
        }
      } else {
        camState.angle += (wantAngle - camState.angle) * Math.min(1, dt * 1.5);
      }
      if (finished && orbitPhase === null) { wantY = 10; wantLook = 18; }
      camState.dist += (wantDist - camState.dist) * Math.min(1, dt * 1.2);
      camState.y += (wantY - camState.y) * Math.min(1, dt * 1.2);
      camState.lookY += (wantLook - camState.lookY) * Math.min(1, dt * 1.2);
      cam.position.set(Math.sin(camState.angle) * camState.dist, camState.y, Math.cos(camState.angle) * camState.dist);
      cam.lookAt(0, camState.lookY, 0);

      renderer.render(sc, cam);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    return {
      setProgress(p) { target = Math.max(0, Math.min(1, p)); },
      orbit(top, done) {
        target = 1;
        onTop = top; onDone = done;
        orbitPhase = 'raise';
      },
    };
  }

  // Minimal 2D version for devices without WebGL: pole, flag, rings. No camera turn.
  function create2DFallback(canvas) {
    const g = canvas.getContext('2d');
    let target = 0, current = 0;
    function draw() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth, h = window.innerHeight;
      if (canvas.width !== w * dpr) { canvas.width = w * dpr; canvas.height = h * dpr; }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      current += (target - current) * 0.08;
      const x = w * 0.42, bottom = h * 0.86, top = h * 0.14;
      const fh = Math.min(h * 0.12, 90), fw = fh * 2;
      g.fillStyle = '#d8cdbb'; g.fillRect(x - 40, bottom, 80, 14);
      g.fillStyle = '#e6e6e6'; g.fillRect(x - 3, top, 6, bottom - top);
      g.fillStyle = '#d6b46a'; g.beginPath(); g.arc(x, top - 6, 8, 0, Math.PI * 2); g.fill();
      const y = bottom - 20 - fh - (bottom - top - 30 - fh) * current;
      g.fillStyle = '#00843d'; g.fillRect(x + 3, y, fw, fh / 3);
      g.fillStyle = '#ffffff'; g.fillRect(x + 3, y + fh / 3, fw, fh / 3);
      g.fillStyle = '#000000'; g.fillRect(x + 3, y + 2 * fh / 3, fw, fh / 3);
      g.fillStyle = '#ef3340'; g.fillRect(x + 3, y, fw / 4, fh);
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
    return {
      setProgress(p) { target = p; },
      orbit(top, done) { target = 1; setTimeout(() => { top && top(); }, 1500); setTimeout(() => done && done(), 4000); },
    };
  }

  boot();
})();
