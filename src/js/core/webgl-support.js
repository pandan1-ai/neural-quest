/* Neural Quest — webgl-support.js
   One real WebGL context probe, cached, so every 3D entry point
   (network-background.js, particle-head.js, the hero GLB loader) can bail
   out to a static fallback instead of leaving a blank/broken canvas when a
   browser or device has WebGL disabled. */

const NQ3D = {
  _available: null,

  isWebGLAvailable() {
    if (this._available !== null) return this._available;
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      this._available = !!(gl && typeof gl.getParameter === 'function');
    } catch (e) {
      this._available = false;
    }
    return this._available;
  },

  /** Replaces a 3D container's contents with a static image + caption. */
  showFallback(container, { src, alt, caption }) {
    if (!container) return;
    container.innerHTML = '';
    const img = document.createElement('img');
    img.src = src;
    img.alt = alt || '';
    img.style.width = '100%';
    img.style.height = 'auto';
    img.style.display = 'block';
    img.style.borderRadius = 'inherit';
    container.appendChild(img);
    if (caption) {
      const p = document.createElement('p');
      p.className = 'nq-error-note';
      p.textContent = caption;
      container.appendChild(p);
    }
  },
};
