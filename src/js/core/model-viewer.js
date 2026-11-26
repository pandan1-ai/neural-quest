/* Neural Quest — model-viewer.js
   A small reusable viewer for the project's own Blender-built GLB assets
   (src/assets/3d/...). Lazy: the WebGL context is only created once the
   container scrolls into view. Degrades to a static image if WebGL is
   unavailable, THREE/GLTFLoader isn't loaded, or the GLB fails to load —
   never a blank box. Respects reduced motion (one static frame).
   Depends on: THREE r128 + GLTFLoader (script tags), webgl-support.js. */

const NQModelViewer = {
  mount(containerId, { src, fallbackSrc, alt, scale = 1, cameraDistance = 2.6 }) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const fallback = () => {
      if (typeof NQ3D !== 'undefined') NQ3D.showFallback(container, { src: fallbackSrc, alt });
    };
    const canUse3D = typeof THREE !== 'undefined' && typeof THREE.GLTFLoader !== 'undefined'
      && (typeof NQ3D === 'undefined' || NQ3D.isWebGLAvailable());
    if (!canUse3D) { fallback(); return; }

    const start = () => {
      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      } catch (e) {
        fallback();
        return;
      }
      const size = () => container.clientWidth || 260;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(size(), size());
      renderer.domElement.setAttribute('role', 'img');
      renderer.domElement.setAttribute('aria-label', alt || '');
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
      camera.position.set(cameraDistance * 0.9, cameraDistance * 0.55, cameraDistance);
      camera.lookAt(0, 0, 0);
      scene.add(new THREE.AmbientLight(0x8ea4c8, 0.45));
      const key = new THREE.DirectionalLight(0xffffff, 0.8);
      key.position.set(3, 5, 4);
      scene.add(key);

      const reducedMotion = () => (typeof NQSettings !== 'undefined' && NQSettings.get().reducedMotion)
        || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

      let model = null;
      new THREE.GLTFLoader().load(src, (gltf) => {
        // r128's loader predates KHR_materials_emissive_strength; re-apply it by hand.
        const defs = (gltf.parser.json && gltf.parser.json.materials) || [];
        gltf.scene.traverse((obj) => {
          if (!obj.isMesh || !obj.material) return;
          const def = defs.find((m) => m.name === obj.material.name);
          const ext = def && def.extensions && def.extensions.KHR_materials_emissive_strength;
          if (ext && ext.emissiveStrength) obj.material.emissiveIntensity = ext.emissiveStrength;
        });
        // Center the model on its bounding box so any asset frames the same way.
        const box = new THREE.Box3().setFromObject(gltf.scene);
        const center = box.getCenter(new THREE.Vector3());
        gltf.scene.position.sub(center);
        const group = new THREE.Group();
        group.add(gltf.scene);
        group.scale.setScalar(scale);
        scene.add(group);
        model = group;
        renderer.render(scene, camera);
        if (!reducedMotion()) requestAnimationFrame(loop);
      }, undefined, (err) => {
        console.warn('[NeuralQuest:modelViewer] GLB failed to load; showing static fallback.', err);
        renderer.domElement.remove();
        fallback();
      });

      function loop(t) {
        if (model) {
          model.rotation.y = t * 0.0004;
          model.rotation.x = Math.sin(t * 0.0003) * 0.12;
        }
        renderer.render(scene, camera);
        if (!reducedMotion()) requestAnimationFrame(loop);
      }

      window.addEventListener('resize', () => {
        renderer.setSize(size(), size());
        renderer.render(scene, camera);
      });
    };

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { io.disconnect(); start(); }
      }, { rootMargin: '200px' });
      io.observe(container);
    } else {
      start();
    }
  },
};
