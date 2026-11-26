# Credits & licenses

Every third-party asset this project loads, plus the custom 3D assets built for it. The app
makes no other outbound requests (see `safety-privacy.html`).

## Custom 3D assets (built in Blender for Neural Quest)

| Asset | Source | License | Author | Where used |
| --- | --- | --- | --- | --- |
| `src/assets/3d/neural-network/hero-network.glb` (+ `.blend` source) | Modeled procedurally in Blender 5.1 — 13 icosphere neurons in three layers (4 input / 6 hidden / 3 output) joined by 42 cylinder connections, four emissive Principled BSDF materials, ~5.3k triangles, glTF 2.0 with `KHR_materials_emissive_strength` | Project asset — created for Neural Quest by the author (choose and record an explicit license, e.g. CC BY 4.0, before wider redistribution) | Hamdan Alkindi | Homepage background hero model (`network-background.js`, medium/high quality tiers only); interactive figure on `eysc.html` via `model-viewer.js` |
| `src/assets/3d/neural-network/hero-network-fallback.jpg` | Blender render of the model above | Same as above | Hamdan Alkindi | Static stand-in for the hero model when WebGL is unavailable |
| `src/assets/3d/neural-network/neuron.glb` (+ `.blend` source, `neuron-preview.jpg`) | Modeled procedurally in Blender 5.1 — translucent soma, emissive nucleus, halo ring, five dendrite stubs, ~1.6k triangles | Same as above | Hamdan Alkindi | Interactive figure on `about.html` ("How it's built"), via `model-viewer.js` |

| `src/assets/3d/neural-network/gradient-descent.glb` (+ `.blend`, `gradient-descent-preview.jpg`) | Modeled procedurally in Blender 5.1 — a paraboloid loss surface (48×48 grid), three contour tori, an eight-step descent trail, a weight marker and two axis rods, ~8.2k triangles | Same as above | Hamdan Alkindi | Figure under "How the network learns" on the homepage (`model-viewer.js`) |
| `src/assets/3d/laboratory/lab-module.glb` (+ `.blend`, `lab-module-preview.jpg`) | Modeled procedurally in Blender 5.1 — bevelled metallic slab and processing unit, emissive slots, tilted display panel with lit frame, two vents, three cables, ~1.2k triangles | Same as above | Hamdan Alkindi | Figure beside the homepage architecture diagram (`model-viewer.js`) |
| `src/assets/3d/research/data-objects.glb` (+ `.blend`, `data-objects-preview.jpg`) | Modeled procedurally in Blender 5.1 — base plate, five rimmed data discs, three bars, gauge ring with ticks and needle, ~5.1k triangles | Same as above | Hamdan Alkindi | Figure on `research.html`'s Results card, captioned as planned analysis structure, not data (`model-viewer.js`) |
| `src/assets/3d/neural-network/connection.glb` (+ `.blend`, `connection-preview.jpg`) | Modeled in Blender 5.1 — a tapered directional synapse/weight object (rod + arrowhead, ~1.06 units, `NQ_Connection_Weight` emissive material), built as its own standalone reusable component distinct from the connections embedded in the hero network | Same as above | Hamdan Alkindi | Not yet placed on any page — built and exported as a licensed, available asset for a future lesson visualization |

The `.blend` files are the editable sources; the `.glb` files are the optimized web exports
(uncompressed — each is well under 200 KB, so Draco compression was not worth the extra loader
dependency). `*.blend1` auto-backups are git-ignored.

## Third-party assets

| Asset | Source | License | Author | Where used |
| --- | --- | --- | --- | --- |
| Three.js r128 | cdnjs (`three.js/r128/three.min.js`) | MIT | three.js authors | Decorative network background on every page; homepage particle tutor avatar |
| GLTFLoader (Three.js r128 examples build) | jsDelivr (`three@0.128.0/examples/js/loaders/GLTFLoader.js`) | MIT (part of Three.js) | three.js authors | Loads `hero-network.glb` on the homepage |
| EffectComposer / RenderPass / ShaderPass / UnrealBloomPass (Three.js r128 examples build) | jsDelivr (`three@0.128.0/examples/js/postprocessing/…`, `shaders/CopyShader.js`, `shaders/LuminosityHighPassShader.js`) | MIT (part of Three.js) | three.js authors | Lazily loaded bloom pass on the decorative network background, high quality tier only; skipped entirely under reduced motion |
| `src/assets/models/RobotExpressive.glb` | three.js examples repository (`mrdoob/three.js`) | CC0 1.0 (public domain) | Tomás Laulhé; modified by Don McCurdy (morph targets, FBX2GLTF conversion) | Not currently rendered anywhere (the old `robot-viewer.js` loader was removed as dead code; the homepage tutor avatar is the procedural `particle-head.js`); retained as a licensed candidate for a future restyled decorative element |
| Space Grotesk, Inter, JetBrains Mono, Lexend | Google Fonts | SIL Open Font License 1.1 | Respective type designers | Display, body, monospace/data, and dyslexia-friendly typefaces |

No stock imagery, icon fonts, or other external media are used; all icons are hand-authored
inline SVG (`src/js/core/icons.js`).
