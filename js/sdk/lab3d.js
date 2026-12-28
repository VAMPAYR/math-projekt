/* Lab3D: Three.js labs. Owns the renderer lifecycle, the studio look, camera, labels, handles, and the 2D fallback.
   The kit reference is docs/widget-sdk.md section 4. World coordinates are mathematical: z points up. */
(function (root) {
  'use strict';

  const doc = typeof document !== 'undefined' ? document : null;
  const TAU = Math.PI * 2;
  const DEG = Math.PI / 180;
  const MAX_LIVE = 2;
  const SHADOW_LAYER = 1;
  const here = doc && doc.currentScript && doc.currentScript.src;
  const threeUrl = here ? new URL('../../vendor/three.min.js', here).href : 'vendor/three.min.js';
  let THREE = root.THREE || null;

  /* ================= Pure helpers (exported on _math) ================= */

  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const val = (v, state, time) => (typeof v === 'function' ? v(state, time) : v);
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => Math.hypot(a[0], a[1], a[2]);
  const unit = a => { const n = norm(a); return n > 1e-12 ? scale(a, 1 / n) : [0, 0, 1]; };
  /* Two unit vectors that complete n to a right-handed frame. */
  const frameOf = n => {
    const w = unit(n);
    const u = Math.abs(w[2]) > 0.999 ? [1, 0, 0] : unit(cross([0, 0, 1], w));
    return [u, cross(w, u), w];
  };

  const toSpherical = d => ({ theta: Math.hypot(d[0], d[1]) < 1e-9 ? -Math.PI / 2 : Math.atan2(d[1], d[0]), phi: Math.acos(clamp(d[2] / (norm(d) || 1), -1, 1)), radius: norm(d) });
  const fromSpherical = ({ theta, phi, radius = 1 }) => [radius * Math.sin(phi) * Math.cos(theta), radius * Math.sin(phi) * Math.sin(theta), radius * Math.cos(phi)];
  /* The angle equal to `to` (mod a full turn) that lies closest to `from`. */
  const nearestTurn = (from, to) => from + ((((to - from) % TAU) + TAU + Math.PI) % TAU) - Math.PI;
  /* Critically damped approach: exact for any step size, so slow frames never overshoot. */
  function approach(x, v, goal, omega, dt) {
    const d = x - goal;
    const b = v + omega * d;
    const e = Math.exp(-omega * dt);
    return [goal + (d + b * dt) * e, (v - omega * b * dt) * e];
  }
  /* Camera distance that keeps a sphere of radius `fit` inside the frame in both directions. A scene much wider than
     tall gives `wide`, its half-width; `fit` then only has to clear the top and bottom. */
  function fitDistance(fit, fovDegrees, aspect, wide) {
    const half = fovDegrees * DEG / 2;
    const across = Math.atan(Math.tan(half) * aspect);
    return wide ? Math.max(fit / Math.sin(half), wide / Math.sin(across)) : fit / Math.sin(Math.min(half, across));
  }
  /* The closest camera that keeps every point in the picture. Points are relative to the aim; `back` points from the
     aim to the camera. `side`, `top`, and `bottom` are the tangents of the angles that are free on each side of the axis.
     Returns the distance and the sideways shift that centers the points, along `right` and `up`. */
  function frameFit(points, { right, up, back }, { side, top, bottom }) {
    let [l, r, d, u] = [Infinity, -Infinity, Infinity, -Infinity];
    points.forEach(p => {
      const x = dot(p, right);
      const y = dot(p, up);
      const z = -dot(p, back);
      l = Math.min(l, x + side * z);
      r = Math.max(r, x - side * z);
      d = Math.min(d, y + bottom * z);
      u = Math.max(u, y - top * z);
    });
    const distance = Math.max((r - l) / (2 * side), (u - d) / (top + bottom));
    return { distance, shift: [(r + l) / 2, (u - top * distance + d + bottom * distance) / 2] };
  }

  /* Constraint solvers for handles. A ray is { origin, dir } with unit dir. */
  function rayPlane({ origin, dir }, point, normal) {
    const d = dot(dir, normal);
    if (Math.abs(d) < 1e-4) return null;
    const t = dot(sub(point, origin), normal) / d;
    return t > 0 ? add(origin, scale(dir, t)) : null;
  }
  /* Parameter s of the point from + s * unit(along) closest to the ray. */
  function rayLine({ origin, dir }, from, along) {
    const a = unit(along);
    const w = sub(from, origin);
    const b = dot(a, dir);
    const denominator = 1 - b * b;
    return denominator < 1e-6 ? null : (b * dot(w, dir) - dot(w, a)) / denominator;
  }
  /* First hit on the sphere; a ray that misses maps to the nearest point of the visible outline. */
  function raySphere({ origin, dir }, center, radius) {
    const m = sub(origin, center);
    const b = dot(m, dir);
    const c = dot(m, m) - radius * radius;
    const disc = b * b - c;
    if (disc >= 0) return add(origin, scale(dir, -b - Math.sqrt(disc)));
    const closest = sub(add(origin, scale(dir, -b)), center);
    return add(center, scale(unit(closest), radius));
  }

  /* Marching squares on a height grid. Calls emit(ax, ay, bx, by, level) with grid coordinates. */
  function isolines(z, nx, ny, levels, emit) {
    const at = (i, j) => z[j * (nx + 1) + i];
    levels.forEach(level => {
      for (let j = 0; j < ny; j++) {
        for (let i = 0; i < nx; i++) {
          const c = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
          if (!c.every(Number.isFinite)) continue;
          const corners = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
          const hits = [];
          for (let e = 0; e < 4; e++) {
            const a = c[e] - level;
            const b = c[(e + 1) % 4] - level;
            if ((a >= 0) === (b >= 0)) continue;
            const t = a / (a - b);
            const p = corners[e];
            const q = corners[(e + 1) % 4];
            hits.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
          }
          if (hits.length === 2) emit(hits[0][0], hits[0][1], hits[1][0], hits[1][1], level);
          else if (hits.length === 4) {
            /* Saddle cell: the center value decides which corners connect. */
            const center = (c[0] + c[1] + c[2] + c[3]) / 4 - level;
            const order = (center >= 0) === (c[0] - level >= 0) ? [0, 1, 2, 3] : [3, 0, 1, 2];
            emit(...hits[order[0]], ...hits[order[1]], level);
            emit(...hits[order[2]], ...hits[order[3]], level);
          }
        }
      }
    });
  }
  /* About `count` round levels strictly inside (lo, hi). */
  function niceLevels(lo, hi, count) {
    if (!(hi - lo > 1e-9)) return [];
    const raw = (hi - lo) / count;
    const power = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].map(k => k * power).reduce((a, b) => (Math.abs(Math.log(b / raw)) < Math.abs(Math.log(a / raw)) ? b : a));
    const out = [];
    for (let k = Math.ceil((lo + step * 1e-6) / step); k * step < hi - step * 1e-6; k++) out.push(k * step);
    return out;
  }

  /* Rotation-minimizing frames along a polyline, for tubes. */
  function tubeFrames(points, closed) {
    const n = points.length;
    const tangent = i => {
      const a = points[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const b = points[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      return unit(sub(b, a));
    };
    let [u] = frameOf(tangent(0));
    return points.map((p, i) => {
      const t = tangent(i);
      const flat = sub(u, scale(t, dot(u, t)));
      u = norm(flat) > 1e-6 ? unit(flat) : frameOf(t)[0];
      return { t, u, v: cross(t, u) };
    });
  }

  /* Small label solver with the interface of MathFig.solveLabels, used only when MathFig is absent.
     items: { w, h, x, y, r, prefer, priority, prev }; env: { width, height, knobs, boxes }. Returns top-left corners. */
  const RING = { e: [1, 0], ne: [0.8, -0.8], n: [0, -1], nw: [-0.8, -0.8], w: [-1, 0], sw: [-0.8, 0.8], s: [0, 1], se: [0.8, 0.8] };
  const overlapArea = (a, b, pad = 0) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + pad) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + pad);
  function solveLabels(items, env) {
    const names = Object.keys(RING);
    const fixed = (env.boxes || []).map(b => [b, 60]).concat((env.knobs || []).map(k => [{ x: k.x - k.r, y: k.y - k.r, w: 2 * k.r, h: 2 * k.r }, 160]));
    const placed = [];
    const out = [];
    items.map((item, i) => i).sort((a, b) => (items[b].priority || 0) - (items[a].priority || 0) || a - b).forEach(i => {
      const { x, y, w, h, r = 9, prefer = 'ne', prev } = items[i];
      const area = w * h || 1;
      const home = Math.max(0, names.indexOf(prefer));
      const spots = prefer === 'c' ? [[0, 0, 0]] : [];
      [r, r + 14].forEach((gap, far) => names.forEach((name, k) => {
        const turn = Math.min(Math.abs(k - home), 8 - Math.abs(k - home));
        spots.push([RING[name][0] * (w / 2 + gap), RING[name][1] * (h / 2 + gap), prefer === 'c' ? 15 : turn * 3 + far * 8]);
      }));
      let best = null;
      spots.forEach(([dx, dy, cost], index) => {
        const box = { x: x + dx - w / 2, y: y + dy - h / 2, w, h, index };
        box.cost = cost - (prev === index ? 7 : 0);
        fixed.forEach(([b, weight]) => { box.cost += weight * overlapArea(box, b) / area; });
        placed.forEach(b => { box.cost += 420 * overlapArea(box, b, 2) / area; });
        box.cost += 700 * (area - overlapArea(box, { x: 4, y: 4, w: env.width - 8, h: env.height - 8 })) / area;
        if (!best || box.cost < best.cost) best = box;
      });
      best.hidden = placed.some(b => overlapArea(best, b) > 2);
      if (!best.hidden) placed.push(best);
      out[i] = best;
    });
    return out;
  }

  /* ================= Loading and shared counters ================= */

  const labs = new Set();
  const live = [];                         /* labs holding a WebGL context, least recently used first */
  const count = { contexts: 0, geometries: 0, materials: 0, textures: 0, targets: 0, instances: 0, listeners: 0, observers: 0 };
  let loading = null;

  function load() {
    if (THREE || root.THREE) { THREE = root.THREE || THREE; return Promise.resolve(THREE); }
    if (!doc) return Promise.reject(new Error('Three.js needs a document'));
    if (!loading) {
      loading = new Promise((resolve, reject) => {
        const script = doc.createElement('script');
        script.src = threeUrl;
        script.onload = () => { THREE = root.THREE; if (THREE) resolve(THREE); else reject(new Error('Three.js did not register')); };
        script.onerror = () => { loading = null; script.remove(); reject(new Error('Three.js did not load')); };
        doc.head.appendChild(script);
      });
    }
    return loading;
  }

  const reduced = () => (root.MotionKit ? root.MotionKit.reduced() : !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches));

  /* ================= Theme ================= */

  /* Tones: `pure` is the token, `clay` the lit body of a solid, `bright` a cut face, `soft` a paper tint, `edge` an outline, `mute` a faint line. */
  function readTheme(el) {
    const css = getComputedStyle(el);
    const parse = name => {
      const text = css.getPropertyValue(name).trim();
      const alpha = /^rgba?\([^)]*[,/]\s*([\d.]+)\s*\)$/.exec(text);
      const color = new THREE.Color();
      if (text) color.setStyle(text.replace(/^rgba\(([^)]*),[^,)]*\)$/, 'rgb($1)'));
      return { color, alpha: alpha && /^rgba/.test(text) ? Number(alpha[1]) : 1 };
    };
    const token = hue => {
      if (hue === 'ink') return ['--fig-ink', '--fig-ink', '--fig-grid-strong'];
      if (hue === 'muted') return ['--fig-axis', '--fig-axis', '--fig-grid-strong'];
      if (hue === 'subject') return ['--hue', '--hue-edge', '--hue-soft'];
      return [`--${hue}`, `--${hue}-edge`, `--${hue}-soft`];
    };
    const bg = parse('--fig-bg').color;
    const ink = parse('--fig-ink').color;
    const luminance = c => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
    const dark = luminance(bg) < 0.2;
    const white = new THREE.Color(1, 1, 1);
    const shadow = parse('--fig-shadow');
    /* Mixes in display space, which keeps yellow and orange from turning brown. */
    const lighten = (c, t) => { const d = c.getRGB({}, THREE.SRGBColorSpace); return new THREE.Color().setRGB(d.r + (1 - d.r) * t, d.g + (1 - d.g) * t, d.b + (1 - d.b) * t, THREE.SRGBColorSpace); };
    const cache = new Map();
    const color = (hue, tone = 'pure') => {
      const key = `${hue}/${tone}`;
      if (cache.has(key)) return cache.get(key);
      const [main, edge, soft] = token(hue || 'cobalt').map(name => parse(name).color);
      let c;
      if (tone === 'clay') c = hue === 'muted' || hue === 'ink' ? bg.clone().lerp(main, dark ? 0.12 : 0.1) : dark ? edge.clone().lerp(bg, 0.3) : main.clone().lerp(white, 0.56);
      else if (tone === 'bright') c = dark ? main.clone().lerp(bg, 0.22) : lighten(main, 0.26);
      else if (tone === 'soft') c = dark ? soft.clone().lerp(main, 0.06) : soft.clone();
      else if (tone === 'edge') c = dark ? main.clone().lerp(white, 0.12) : edge.clone();
      else if (tone === 'mute') c = main.clone().lerp(bg, dark ? 0.6 : 0.62);
      else c = main;
      cache.set(key, c);
      return c;
    };
    return { dark, bg, ink, shadow, color, grid: parse('--fig-grid').color, gridStrong: parse('--fig-grid-strong').color };
  }

  /* ================= Shaders ================= */

  const HULL_VERTEX = `
    uniform float uPx; uniform vec2 uRes;
    #include <common>
    #include <clipping_planes_pars_vertex>
    void main() {
      vec3 at = position; vec3 n = normal;
      #ifdef USE_INSTANCING
        at = (instanceMatrix * vec4(at, 1.0)).xyz; n = mat3(instanceMatrix) * n;
      #endif
      vec4 mvPosition = modelViewMatrix * vec4(at, 1.0);
      vec4 clip = projectionMatrix * mvPosition;
      vec2 d = (projectionMatrix * vec4(normalize(normalMatrix * n), 0.0)).xy * uRes;
      clip.xy += d / max(length(d), 1e-5) * uPx * 2.0 / uRes * clip.w;
      clip.z += 0.0006 * clip.w;
      gl_Position = clip;
      #include <clipping_planes_vertex>
    }`;
  const HULL_FRAGMENT = `
    uniform vec3 uColor;
    #include <common>
    #include <clipping_planes_pars_fragment>
    void main() {
      vec4 diffuseColor = vec4(uColor, 1.0);
      #include <clipping_planes_fragment>
      gl_FragColor = diffuseColor;
      #include <colorspace_fragment>
    }`;
  /* The floor draws its grid and the blurred contact shadow in one pass. */
  const FLOOR_VERTEX = `
    varying vec2 vAt; varying vec2 vShadow; uniform mat4 uShadow;
    void main() {
      vec4 world = modelMatrix * vec4(position, 1.0);
      vAt = world.xy; vShadow = (uShadow * world).xy * 0.5 + 0.5;
      gl_Position = projectionMatrix * viewMatrix * world;
    }`;
  const FLOOR_FRAGMENT = `
    varying vec2 vAt; varying vec2 vShadow;
    uniform vec3 uGrid; uniform vec3 uStrong; uniform vec3 uShade; uniform float uShadeAlpha; uniform float uStep;
    uniform float uReach; uniform vec2 uCenter; uniform float uLines; uniform float uWidth; uniform sampler2D uMap;
    void main() {
      vec2 q = vAt / uStep;
      vec2 w = max(fwidth(q), vec2(1e-5));
      vec2 d = abs(fract(q - 0.5) - 0.5) / w;
      vec2 lines = 1.0 - smoothstep(uWidth * 0.5 - 0.5, uWidth * 0.5 + 0.5, d);
      lines *= 1.0 - smoothstep(vec2(0.18), vec2(0.5), w);
      float line = max(lines.x, lines.y);
      vec2 o = 1.0 - smoothstep(uWidth * 0.5 - 0.5, uWidth * 0.5 + 0.5, abs(q) / w);
      float axis = max(o.x, o.y);
      float fade = 1.0 - smoothstep(0.38, 1.0, length(vAt - uCenter) / uReach);
      float grid = max(line, axis) * fade * uLines;
      float inside = step(0.0, vShadow.x) * step(vShadow.x, 1.0) * step(0.0, vShadow.y) * step(vShadow.y, 1.0);
      float shade = texture2D(uMap, vShadow).a * inside * uShadeAlpha * (1.0 - smoothstep(0.75, 1.0, length(vAt - uCenter) / uReach));
      vec3 color = mix(uGrid, uStrong, axis);
      float alpha = shade + grid * (1.0 - shade);
      if (alpha < 0.002) discard;
      gl_FragColor = vec4((uShade * shade + color * grid * (1.0 - shade)) / alpha, alpha);
      #include <colorspace_fragment>
    }`;
  const CASTER_VERTEX = `
    varying float vHeight;
    void main() {
      vec4 at = vec4(position, 1.0);
      #ifdef USE_INSTANCING
        at = instanceMatrix * at;
      #endif
      vec4 world = modelMatrix * at;
      vHeight = world.z;
      gl_Position = projectionMatrix * viewMatrix * world;
    }`;
  const CASTER_FRAGMENT = `
    varying float vHeight; uniform float uFloor; uniform float uRange; uniform float uStrength;
    void main() {
      float h = clamp((vHeight - uFloor) / uRange, 0.0, 1.0);
      gl_FragColor = vec4(0.0, 0.0, 0.0, uStrength * pow(1.0 - h, 2.2));
    }`;
  const QUAD_VERTEX = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const BLUR_FRAGMENT = `
    varying vec2 vUv; uniform sampler2D uMap; uniform vec2 uStep;
    void main() {
      float sum = 0.0; float weight = 0.0;
      for (int i = -8; i <= 8; i++) {
        float x = float(i) / 8.0; float w = exp(-3.2 * x * x);
        sum += w * texture2D(uMap, vUv + uStep * float(i)).a; weight += w;
      }
      gl_FragColor = vec4(0.0, 0.0, 0.0, sum / weight);
    }`;

  /* ================= Camera orbit ================= */

  class Orbit {
    constructor(home) {
      this.home = home;                    /* { theta, phi } */
      this.theta = home.theta;
      this.phi = home.phi;
      this.zoom = 1;
      this.v = { theta: 0, phi: 0, zoom: 0 };
      this.goal = null;
      this.held = false;
      this.minPhi = 0.0015;
      this.maxPhi = 118 * DEG;
    }
    rotate(dTheta, dPhi) {
      this.goal = null;
      this.theta += dTheta;
      this.phi = clamp(this.phi + dPhi, this.minPhi, this.maxPhi);
    }
    zoomBy(factor) {
      const next = clamp(this.zoom * factor, 0.5, 1.9);
      if (this.goal) this.goal.zoom = next;
      const moved = next !== this.zoom;
      this.zoom = next;
      this.v.zoom = 0;
      return moved;
    }
    fling(vTheta, vPhi) {
      const limit = 3.2;                   /* rad/s, so a flick never spins the object away */
      this.v.theta = clamp(vTheta, -limit, limit);
      this.v.phi = clamp(vPhi, -limit, limit);
    }
    to(view) {
      this.goal = {
        theta: nearestTurn(this.theta, view.theta === undefined ? this.theta : view.theta),
        phi: clamp(view.phi === undefined ? this.phi : view.phi, this.minPhi, this.maxPhi),
        zoom: view.zoom === undefined ? 1 : view.zoom
      };
      if (reduced()) { Object.assign(this, this.goal); this.goal = null; this.v = { theta: 0, phi: 0, zoom: 0 }; }
    }
    step(dt) {
      if (this.goal) {
        let rest = true;
        ['theta', 'phi', 'zoom'].forEach(k => {
          [this[k], this.v[k]] = approach(this[k], this.v[k], this.goal[k], 9, dt);
          if (Math.abs(this[k] - this.goal[k]) > 4e-4 || Math.abs(this.v[k]) > 4e-3) rest = false;
        });
        if (rest) { Object.assign(this, this.goal); this.goal = null; this.v = { theta: 0, phi: 0, zoom: 0 }; }
        return true;
      }
      if (this.held || (!this.v.theta && !this.v.phi)) return false;
      if (reduced()) { this.v.theta = this.v.phi = 0; return false; }
      this.theta += this.v.theta * dt;
      this.phi = clamp(this.phi + this.v.phi * dt, this.minPhi, this.maxPhi);
      const decay = Math.exp(-5.5 * dt);
      this.v.theta *= decay;
      this.v.phi *= decay;
      if (Math.hypot(this.v.theta, this.v.phi) < 0.02) this.v.theta = this.v.phi = 0;
      return true;
    }
  }

  /* ================= Contact shadow ================= */

  class ContactShadow {
    constructor(lab) {
      const make = () => lab.own(new THREE.WebGLRenderTarget(384, 384, { type: THREE.HalfFloatType, generateMipmaps: false, depthBuffer: true }), 'targets');
      this.lab = lab;
      this.a = make();
      this.b = make();
      this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      this.camera.layers.set(SHADOW_LAYER);
      this.caster = lab.own(new THREE.ShaderMaterial({
        vertexShader: CASTER_VERTEX, fragmentShader: CASTER_FRAGMENT, side: THREE.DoubleSide, blending: THREE.NoBlending,
        uniforms: { uFloor: { value: 0 }, uRange: { value: 1 }, uStrength: { value: 1 } }
      }), 'materials');
      this.blur = lab.own(new THREE.ShaderMaterial({
        vertexShader: QUAD_VERTEX, fragmentShader: BLUR_FRAGMENT, depthTest: false, depthWrite: false, blending: THREE.NoBlending,
        uniforms: { uMap: { value: null }, uStep: { value: new THREE.Vector2() } }
      }), 'materials');
      this.quad = new THREE.Mesh(lab.own(new THREE.PlaneGeometry(2, 2), 'geometries'), this.blur);
      this.quad.frustumCulled = false;
      this.quad.layers.enable(SHADOW_LAYER);
      this.stage = new THREE.Scene();
      this.stage.add(this.quad);
      this.matrix = new THREE.Matrix4();
    }
    render(renderer, scene, floor) {
      const { z, reach, center, range } = floor;
      const cam = this.camera;
      cam.left = cam.bottom = -reach;
      cam.right = cam.top = reach;
      cam.near = -0.02 * range;
      cam.far = range;
      cam.position.set(center[0], center[1], z);
      cam.up.set(0, 1, 0);
      cam.lookAt(center[0], center[1], z + 1);
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld();
      this.matrix.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
      this.caster.uniforms.uFloor.value = z;
      this.caster.uniforms.uRange.value = range;
      const target = renderer.getRenderTarget();
      const alpha = renderer.getClearAlpha();
      scene.overrideMaterial = this.caster;
      renderer.setClearAlpha(0);
      renderer.setRenderTarget(this.a);
      renderer.clear();
      renderer.render(scene, cam);
      scene.overrideMaterial = null;
      [[0.055, 0], [0, 0.055], [0.022, 0], [0, 0.022]].forEach(([x, y]) => {
        this.blur.uniforms.uMap.value = this.a.texture;
        this.blur.uniforms.uStep.value.set(x / 8, y / 8);
        renderer.setRenderTarget(this.b);
        renderer.render(this.stage, cam);
        [this.a, this.b] = [this.b, this.a];
      });
      renderer.setRenderTarget(target);
      renderer.setClearAlpha(alpha);
      return this.a.texture;
    }
  }

  /* ================= Kit ================= */

  /* Every option may be a value or a function of (state, time). Parts re-evaluate on each state change, or only when a key
     listed in `deps` changes. part.set(...) replaces values, part.show(v) sets visibility, part.pulse() draws attention. */
  function createKit(lab) {
    const scene = lab.scene;
    const u = lab.unit;
    const px = { hull: 1.5, line: 2 };

    function addPart(o, spec) {
      const part = {
        options: o,
        objects: spec.objects || [],
        set(...args) {
          Object.assign(o, spec.args ? spec.args(...args) : args[0]);
          part.refresh(lab.state, lab.time, true);
          lab.touch();
          return part;
        },
        show(v) { o.show = v === undefined ? true : v; part.refresh(lab.state, lab.time, true); lab.touch(); return part; },
        pulse() { lab.pulse(part); return part; },
        refresh(state, time, force) {
          const on = o.show === undefined ? true : !!val(o.show, state, time);
          part.on = on;
          part.objects.forEach(x => { x.visible = on; });
          if (!on) { if (spec.hide) spec.hide(); return; }
          if (!force && o.deps && part.seen && o.deps.every(k => Object.is(part.seen[k], state[k]))) { if (spec.always) spec.always(state, time); return; }
          spec.update(state, time);
          if (spec.always) spec.always(state, time);
          if (o.deps) part.seen = Object.fromEntries(o.deps.map(k => [k, state[k]]));
        },
        recolor: spec.recolor,
        onCamera: spec.onCamera,
        materials: spec.materials || []
      };
      part.objects.forEach(x => { if (!x.parent) scene.add(x); });
      lab.parts.push(part);
      return part;
    }

    /* ---- Materials ---- */
    function setClip(material, clip, state, time) {
      const c = val(clip, state, time);
      if (!c) { if (material.clippingPlanes) { material.clippingPlanes = null; material.needsUpdate = true; } return; }
      if (!material.clippingPlanes) { material.clippingPlanes = [new THREE.Plane()]; material.needsUpdate = true; }
      material.clippingPlanes[0].normal.set(...unit(c.normal));
      material.clippingPlanes[0].constant = -c.offset;
    }
    /* Matte clay. Translucent bodies gain opacity toward their outline, which reads as thin glass without extra lines. */
    function clay(o, defaults = {}) {
      const material = lab.own(new THREE.MeshLambertMaterial({
        side: o.side === 'front' ? THREE.FrontSide : o.side === 'back' ? THREE.BackSide : THREE.DoubleSide,
        polygonOffset: true, polygonOffsetFactor: defaults.recede || 1, polygonOffsetUnits: defaults.recede ? 4 * defaults.recede : 1, vertexColors: !!defaults.vertexColors
      }), 'materials');
      const glass = { value: 0 };
      material.onBeforeCompile = shader => {
        shader.uniforms.uGlass = glass;
        shader.fragmentShader = shader.fragmentShader
          .replace('void main() {', 'uniform float uGlass;\nvoid main() {')
          .replace('#include <opaque_fragment>', `
            float rim = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 3.0);
            diffuseColor.a = mix(diffuseColor.a, min(1.0, diffuseColor.a * 2.6 + 0.16), rim * uGlass);
            #include <opaque_fragment>`);
      };
      const lift = defaults.lift || 0;     /* share of the color that ignores light, so thin parts keep their hue */
      const record = {
        material,
        refresh(state, time) {
          const opacity = val(o.opacity === undefined ? 1 : o.opacity, state, time);
          const solid = opacity >= 0.995;
          material.opacity = opacity;
          /* `overlay` bodies draw after translucent ones, so an arrow inside a glassy solid keeps its color. */
          const blended = !solid || !!defaults.overlay;
          if (material.transparent !== blended) { material.transparent = blended; material.needsUpdate = true; }
          material.depthWrite = solid;
          glass.value = !solid && defaults.smooth ? 1 : 0;
          setClip(material, o.clip, state, time);
          record.recolor(state, time);
        },
        recolor(state = lab.state, time = lab.time) {
          if (defaults.vertexColors) { material.color.setRGB(1, 1, 1); return; }
          const c = lab.theme.color(val(defaults.hue || o.hue, state, time) || 'cobalt', val(defaults.tone || o.tone, state, time) || 'clay');
          material.color.copy(c).multiplyScalar(1 - lift);
          material.emissive.copy(c).multiplyScalar(lift);
        }
      };
      return record;
    }
    function hull(o, defaults = {}) {
      const material = lab.own(new THREE.ShaderMaterial({
        vertexShader: HULL_VERTEX, fragmentShader: HULL_FRAGMENT, side: THREE.BackSide, clipping: true,
        uniforms: { uPx: { value: defaults.px || px.hull }, uRes: { value: lab.resolution }, uColor: { value: new THREE.Color() } }
      }), 'materials');
      const record = {
        material,
        refresh(state, time) { setClip(material, o.clip, state, time); record.recolor(state, time); },
        recolor(state = lab.state, time = lab.time) {
          material.uniforms.uColor.value.copy(defaults.paper ? lab.theme.bg : lab.theme.color(val(defaults.hue || o.hue, state, time) || 'cobalt', defaults.tone || 'edge'));
        }
      };
      return record;
    }
    function mesh(geometry, material, { shadow = true, occlude = true } = {}) {
      const m = new THREE.Mesh(geometry, material);
      m.frustumCulled = false;
      if (shadow) {
        m.layers.enable(SHADOW_LAYER);
        m.onBeforeRender = (renderer, s, c, g, active) => {
          if (active.uniforms && active.uniforms.uStrength) { active.uniforms.uStrength.value = clamp(m.material.opacity, 0, 1); active.uniformsNeedUpdate = true; }
        };
      }
      if (occlude) lab.occluders.push(m);
      return m;
    }

    /* ---- Screen-space lines with preallocated buffers ---- */
    function lineObject(o, defaults = {}) {
      const geometry = lab.own(new THREE.LineSegmentsGeometry(), 'geometries');
      const material = lab.own(new THREE.LineMaterial({ linewidth: px.line, alphaToCoverage: false }), 'materials');
      let capacity = 0;
      let positions;
      let distances;
      const reserve = n => {
        if (n <= capacity) return;
        const old = positions;
        capacity = Math.max(8, Math.ceil(n * 1.5));
        positions = new THREE.InstancedInterleavedBuffer(new Float32Array(capacity * 6), 6, 1).setUsage(THREE.DynamicDrawUsage);
        distances = new THREE.InstancedInterleavedBuffer(new Float32Array(capacity * 2), 2, 1).setUsage(THREE.DynamicDrawUsage);
        if (old) { positions.array.set(old.array); geometry.dispose(); delete geometry._maxInstanceCount; }
        geometry.setAttribute('instanceStart', new THREE.InterleavedBufferAttribute(positions, 3, 0));
        geometry.setAttribute('instanceEnd', new THREE.InterleavedBufferAttribute(positions, 3, 3));
        geometry.setAttribute('instanceDistanceStart', new THREE.InterleavedBufferAttribute(distances, 1, 0));
        geometry.setAttribute('instanceDistanceEnd', new THREE.InterleavedBufferAttribute(distances, 1, 1));
      };
      reserve(8);
      const object = new THREE.LineSegments2(geometry, material);
      object.frustumCulled = false;
      object.raycast = () => {};
      let n = 0;
      let run = 0;
      const line = {
        object, material,
        begin() { n = 0; run = 0; },
        /* `join` continues the dash pattern from the previous segment. */
        push(a, b, join) {
          if (!Number.isFinite(a[0] + a[1] + a[2] + b[0] + b[1] + b[2])) return;
          reserve(n + 1);
          positions.array.set([a[0], a[1], a[2], b[0], b[1], b[2]], n * 6);
          if (!join) run = 0;
          distances.array[n * 2] = run;
          run += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
          distances.array[n * 2 + 1] = run;
          n += 1;
        },
        end() { positions.needsUpdate = true; distances.needsUpdate = true; geometry.instanceCount = n; object.visible = object.visible && n > 0; },
        path(points, closed) {
          for (let i = 1; i < points.length; i++) line.push(points[i - 1], points[i], i > 1);
          if (closed && points.length > 2) line.push(points[points.length - 1], points[0], true);
        },
        refresh(state, time) {
          material.linewidth = val(o.width === undefined ? defaults.width || px.line : o.width, state, time) * (defaults.widthScale || 1);
          const dash = defaults.dash !== undefined ? defaults.dash : val(o.dash, state, time);
          if (material.dashed !== !!dash) { material.dashed = !!dash; material.needsUpdate = true; }
          if (dash) {
            const [on, off] = Array.isArray(dash) ? dash : [0.09 * u, 0.07 * u];
            material.dashSize = on;
            material.gapSize = off;
          }
          setClip(material, defaults.clip || o.clip, state, time);
          line.recolor(state, time);
        },
        recolor(state = lab.state, time = lab.time) {
          material.color.copy(lab.theme.color(val(defaults.hue || o.hue, state, time) || 'ink', val(defaults.tone || o.tone, state, time) || 'pure'));
        }
      };
      object.renderOrder = defaults.order === undefined ? 2 : defaults.order;
      return line;
    }

    /* ---- Grid meshes: surfaces, parametric patches, tubes ---- */
    function gridMesh(nu, nv, colored) {
      const total = (nu + 1) * (nv + 1);
      const geometry = lab.own(new THREE.BufferGeometry(), 'geometries');
      const position = new THREE.BufferAttribute(new Float32Array(total * 3), 3).setUsage(THREE.DynamicDrawUsage);
      const normal = new THREE.BufferAttribute(new Float32Array(total * 3), 3).setUsage(THREE.DynamicDrawUsage);
      geometry.setAttribute('position', position);
      geometry.setAttribute('normal', normal);
      const color = colored ? new THREE.BufferAttribute(new Float32Array(total * 3), 3).setUsage(THREE.DynamicDrawUsage) : null;
      if (color) geometry.setAttribute('color', color);
      const index = new (total > 65535 ? Uint32Array : Uint16Array)(nu * nv * 6);
      const P = position.array;
      const N = normal.array;
      const id = (i, j) => (j * (nu + 1) + i) * 3;
      return {
        geometry, position, normal, color, id,
        /* Rebuilds normals from the grid by central differences; seams listed in `wrap` join smoothly. */
        finish(wrapU, wrapV, flip) {
          const bad = [];
          for (let j = 0; j <= nv; j++) {
            for (let i = 0; i <= nu; i++) {
              const i0 = i > 0 ? i - 1 : wrapU ? nu - 1 : 0;
              const i1 = i < nu ? i + 1 : wrapU ? 1 : nu;
              const j0 = j > 0 ? j - 1 : wrapV ? nv - 1 : 0;
              const j1 = j < nv ? j + 1 : wrapV ? 1 : nv;
              const [a, b, c, d, k] = [id(i0, j), id(i1, j), id(i, j0), id(i, j1), id(i, j)];
              const ux = P[b] - P[a]; const uy = P[b + 1] - P[a + 1]; const uz = P[b + 2] - P[a + 2];
              const vx = P[d] - P[c]; const vy = P[d + 1] - P[c + 1]; const vz = P[d + 2] - P[c + 2];
              let x = uy * vz - uz * vy; let y = uz * vx - ux * vz; let z = ux * vy - uy * vx;
              const l = Math.hypot(x, y, z);
              if (!(l > 1e-10)) { bad.push([i, j]); continue; }
              const s = (flip ? -1 : 1) / l;
              x *= s; y *= s; z *= s;
              N[k] = x; N[k + 1] = y; N[k + 2] = z;
            }
          }
          /* Poles and cone tips have no own normal; they borrow the neighbor in v. */
          bad.forEach(([i, j]) => {
            const k = id(i, j);
            const m = id(i, j < nv ? j + 1 : j - 1);
            N[k] = N[m]; N[k + 1] = N[m + 1]; N[k + 2] = N[m + 2];
          });
          let n = 0;
          for (let j = 0; j < nv; j++) {
            for (let i = 0; i < nu; i++) {
              const [a, b, c, d] = [id(i, j), id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)];
              if (!Number.isFinite(P[a + 2] + P[b + 2] + P[c + 2] + P[d + 2])) continue;
              const q = flip ? [a, c, b, a, d, c] : [a, b, c, a, c, d];
              for (let e = 0; e < 6; e++) index[n++] = q[e] / 3;
            }
          }
          if (!geometry.index) geometry.setIndex(new THREE.BufferAttribute(index, 1).setUsage(THREE.DynamicDrawUsage));
          geometry.index.needsUpdate = true;
          geometry.setDrawRange(0, n);
          position.needsUpdate = true;
          normal.needsUpdate = true;
          geometry.boundingSphere = null;
        }
      };
    }

    /* z = f(x, y, state, time). Undefined values leave a hole. */
    function surface(f, o = {}) {
      o = Object.assign({ hue: 'cobalt' }, o, { f });
      const [nx, ny] = [].concat(o.segments || 56, o.segments || 56).slice(0, 2);
      const g = gridMesh(nx, ny, !!o.hue2);
      const body = clay(o, { smooth: true, vertexColors: !!o.hue2 });
      const m = mesh(g.geometry, body.material, { shadow: o.shadow !== false, occlude: o.occlude !== false });
      const contour = o.isolines === undefined || o.isolines ? lineObject(o, { width: 1.4, tone: 'edge', dash: false }) : null;
      const weave = o.lines ? lineObject(o, { width: 1, tone: 'mute', dash: false }) : null;
      const rim = o.rim === false ? null : lineObject(o, { width: 1.8, tone: 'edge', dash: false });
      let range = [0, 1];
      const heights = new Float32Array((nx + 1) * (ny + 1));
      const paint = () => {
        if (!g.color) return;
        const low = lab.theme.color(val(o.hue, lab.state) || 'cobalt', 'bright');
        const high = lab.theme.color(val(o.hue2, lab.state), 'bright');
        const span = range[1] - range[0] || 1;
        for (let k = 0; k < heights.length; k++) {
          const t = clamp((heights[k] - range[0]) / span, 0, 1);
          const s = t * t * (3 - 2 * t);
          g.color.array[k * 3] = low.r + (high.r - low.r) * s;
          g.color.array[k * 3 + 1] = low.g + (high.g - low.g) * s;
          g.color.array[k * 3 + 2] = low.b + (high.b - low.b) * s;
        }
        g.color.needsUpdate = true;
      };
      return addPart(o, {
        objects: [m, contour && contour.object, weave && weave.object, rim && rim.object].filter(Boolean),
        materials: [body.material],
        args: next => (typeof next === 'function' ? { f: next } : next),
        update(state, time) {
          const [x0, x1] = val(o.x || [-3, 3], state, time);
          const [y0, y1] = val(o.y || [-3, 3], state, time);
          const X = i => x0 + (x1 - x0) * i / nx;
          const Y = j => y0 + (y1 - y0) * j / ny;
          const P = g.position.array;
          let lo = Infinity;
          let hi = -Infinity;
          for (let j = 0; j <= ny; j++) {
            for (let i = 0; i <= nx; i++) {
              let z = o.f(X(i), Y(j), state, time);
              if (!Number.isFinite(z)) z = NaN;
              else { lo = Math.min(lo, z); hi = Math.max(hi, z); }
              const k = g.id(i, j);
              P[k] = X(i); P[k + 1] = Y(j); P[k + 2] = z;
              heights[k / 3] = z;
            }
          }
          range = val(o.range, state, time) || [lo, hi];
          g.finish(false, false, false);
          paint();
          if (contour) {
            contour.begin();
            const given = val(o.isolines, state, time);
            const levels = Array.isArray(given) ? given : niceLevels(range[0], range[1], given === true || given === undefined ? 10 : given);
            isolines(heights, nx, ny, levels, (ax, ay, bx, by, z) => contour.push([X(ax), Y(ay), z], [X(bx), Y(by), z]));
            contour.end();
          }
          const row = (line, j) => { for (let i = 0; i < nx; i++) { const [a, b] = [g.id(i, j), g.id(i + 1, j)]; line.push([P[a], P[a + 1], P[a + 2]], [P[b], P[b + 1], P[b + 2]]); } };
          const col = (line, i) => { for (let j = 0; j < ny; j++) { const [a, b] = [g.id(i, j), g.id(i, j + 1)]; line.push([P[a], P[a + 1], P[a + 2]], [P[b], P[b + 1], P[b + 2]]); } };
          if (weave) {
            const every = Math.max(1, Math.round(nx / (o.lines === true ? 8 : o.lines)));
            weave.begin();
            for (let j = every; j < ny; j += every) row(weave, j);
            for (let i = every; i < nx; i += every) col(weave, i);
            weave.end();
          }
          if (rim) { rim.begin(); row(rim, 0); row(rim, ny); col(rim, 0); col(rim, nx); rim.end(); }
        },
        always(state, time) { body.refresh(state, time); [contour, weave, rim].forEach(l => l && l.refresh(state, time)); },
        recolor() { body.recolor(); paint(); [contour, weave, rim].forEach(l => l && l.recolor()); }
      });
    }

    /* (u, v, state, time) => [x, y, z]. `lines: [a, b]` draws a parameter curves in u and b in v. */
    function parametric(f, o = {}) {
      o = Object.assign({ hue: 'cobalt' }, o, { f });
      const [nu, nv] = [].concat(o.segments || [72, 24]);
      const g = gridMesh(nu, nv, false);
      const body = clay(o, { smooth: o.smooth !== false, lift: o.tone === 'bright' ? 0.6 : 0 });
      const m = mesh(g.geometry, body.material, { shadow: o.shadow !== false, occlude: o.occlude !== false });
      const outline = o.outline ? hull(o) : null;
      const skin = outline ? mesh(g.geometry, outline.material, { shadow: false, occlude: false }) : null;
      const weave = o.lines ? lineObject(o, { width: 1, tone: o.lineTone || 'mute', dash: false }) : null;
      return addPart(o, {
        objects: [m, skin, weave && weave.object].filter(Boolean),
        materials: [body.material],
        args: next => (typeof next === 'function' ? { f: next } : next),
        update(state, time) {
          const [u0, u1] = val(o.u || [0, TAU], state, time);
          const [v0, v1] = val(o.v || [0, 1], state, time);
          const P = g.position.array;
          for (let j = 0; j <= nv; j++) {
            for (let i = 0; i <= nu; i++) {
              const p = o.f(u0 + (u1 - u0) * i / nu, v0 + (v1 - v0) * j / nv, state, time);
              const k = g.id(i, j);
              P[k] = p[0]; P[k + 1] = p[1]; P[k + 2] = p[2];
            }
          }
          g.finish(!!o.wrapU, !!o.wrapV, !!o.flip);
          if (weave) {
            const [a, b] = o.lines;
            const at = (i, j) => { const k = g.id(i, j); return [P[k], P[k + 1], P[k + 2]]; };
            weave.begin();
            for (let s = 0; s < a; s++) { const i = Math.round(nu * s / a); for (let j = 0; j < nv; j++) weave.push(at(i, j), at(i, j + 1)); }
            for (let s = 1; s < b; s++) { const j = Math.round(nv * s / b); for (let i = 0; i < nu; i++) weave.push(at(i, j), at(i + 1, j)); }
            weave.end();
          }
        },
        always(state, time) {
          body.refresh(state, time);
          if (skin) { outline.refresh(state, time); skin.visible = m.visible && !body.material.transparent; }
          if (weave) weave.refresh(state, time);
        },
        recolor() { body.recolor(); if (outline) outline.recolor(); if (weave) weave.recolor(); }
      });
    }

    function tube(points, o = {}) {
      o = Object.assign({ hue: 'cobalt', radius: 0.05 * u, tone: 'pure' }, o, { points });
      const nv = 12;
      let g = null;
      let size = 0;
      const body = clay(o, { smooth: true, lift: 0.35 });
      const m = mesh(new THREE.BufferGeometry(), body.material, { occlude: false });
      const fit = n => {
        if (g && size === n) return;
        if (g) lab.disown(g.geometry, 'geometries');
        size = n;
        g = gridMesh(n, nv, false);
        m.geometry = g.geometry;
      };
      return addPart(o, {
        objects: [m],
        materials: [body.material],
        args: next => (Array.isArray(next) || typeof next === 'function' ? { points: next } : next),
        update(state, time) {
          let list = val(o.points, state, time);
          if (!list || list.length < 2) { m.visible = false; return; }
          if (o.closed) list = list.concat([list[0]]);
          fit(list.length - 1);
          const frames = tubeFrames(o.closed ? list.slice(0, -1) : list, o.closed);
          if (o.closed) frames.push(frames[0]);
          const P = g.position.array;
          list.forEach((p, i) => {
            const r = typeof o.radius === 'function' ? o.radius(state, i / (list.length - 1)) : o.radius;
            for (let j = 0; j <= nv; j++) {
              const a = TAU * j / nv;
              const k = g.id(i, j);
              for (let c = 0; c < 3; c++) P[k + c] = p[c] + r * (Math.cos(a) * frames[i].u[c] + Math.sin(a) * frames[i].v[c]);
            }
          });
          g.finish(!!o.closed, true, true);
        },
        always: body.refresh,
        recolor: () => body.recolor()
      });
    }

    /* ---- Lines ---- */
    function polyline(points, o = {}) {
      o = Object.assign({ hue: 'ink' }, o, { points });
      const line = lineObject(o);
      let drawn = [];
      const part = addPart(o, {
        objects: [line.object],
        args: next => (Array.isArray(next) || typeof next === 'function' ? { points: next } : next),
        update(state, time) { drawn = val(o.points, state, time) || []; line.begin(); line.path(drawn, o.closed); line.end(); },
        always: line.refresh,
        recolor: () => line.recolor()
      });
      if (o.avoid) lab.obstacles.push(() => (part.on ? drawn.filter((_, i) => i % Math.ceil(drawn.length / 28) === 0) : []));
      return part;
    }
    function segments(pairs, o = {}) {
      o = Object.assign({ hue: 'ink' }, o, { pairs });
      const line = lineObject(o);
      return addPart(o, {
        objects: [line.object],
        args: next => (Array.isArray(next) || typeof next === 'function' ? { pairs: next } : next),
        update(state, time) { line.begin(); (val(o.pairs, state, time) || []).forEach(([a, b]) => line.push(a, b)); line.end(); },
        always: line.refresh,
        recolor: () => line.recolor()
      });
    }

    /* ---- Arrows ---- */
    const shared = {};
    const once = (key, make) => (shared[key] = shared[key] || lab.own(make(), 'geometries'));
    const shaftGeometry = () => once('shaft', () => new THREE.CylinderGeometry(1, 1, 1, 20, 1, false).rotateX(Math.PI / 2).translate(0, 0, 0.5));
    const headGeometry = () => once('head', () => new THREE.ConeGeometry(1, 1, 28, 1, false).rotateX(Math.PI / 2).translate(0, 0, 0.5));
    const UP = new THREE.Vector3(0, 0, 1);

    function arrow(o = {}) {
      o = Object.assign({ from: [0, 0, 0], to: [0, 0, 1], hue: 'cobalt', width: 1, tone: 'pure' }, o);
      const body = clay(o, { lift: 0.42, overlay: true });
      const paper = hull(o, { paper: true, px: 2 });
      paper.material.transparent = true;
      const glows = o.glow === undefined ? [] : [9, 14, 20, 27, 35].map(width => {
        const line = lineObject({ width, hue: s => val(o.glowHue, s) || 'marigold', dash: false }, { order: 4 });
        line.material.transparent = true;
        line.material.depthWrite = false;
        return line;
      });
      const group = new THREE.Group();
      const both = material => [mesh(shaftGeometry(), material, { occlude: false }), mesh(headGeometry(), material, { occlude: false })];
      const solid = both(body.material);
      const skin = both(paper.material).map(x => { x.layers.disable(SHADOW_LAYER); return x; });
      solid.forEach(x => { x.renderOrder = 6; });
      skin.forEach(x => { x.renderOrder = 5; });
      group.add(...solid, ...skin);
      const part = addPart(o, {
        objects: [group].concat(glows.map(g => g.object)),
        materials: [body.material],
        args: (from, to) => (to === undefined ? from : { from, to }),
        update(state, time) {
          const from = val(o.from, state, time);
          const to = val(o.to, state, time);
          const d = sub(to, from);
          const length = norm(d);
          part.tip = to;
          part.middle = scale(add(from, to), 0.5);
          const visible = Number.isFinite(length) && length > 1e-3 * u;
          group.visible = group.visible && visible;
          if (!visible) return;
          const w = val(o.width, state, time) * u;
          const head = Math.min(0.25 * w, length * 0.5);
          const k = head / (0.25 * w);
          group.position.set(...from);
          group.quaternion.setFromUnitVectors(UP, new THREE.Vector3(...unit(d)));
          [solid, skin].forEach(([shaft, cone]) => {
            shaft.scale.set(0.032 * w, 0.032 * w, Math.max(1e-4, length - head * 0.9));
            cone.scale.set(0.088 * w * k, 0.088 * w * k, head);
            cone.position.z = length - head;
          });
        },
        always(state, time) {
          body.refresh(state, time);
          paper.refresh(state, time);
          const glow = clamp(val(o.glow || 0, state, time), 0, 1);
          glows.forEach((h, k) => {
            h.object.visible = group.visible && glow > 0.01;
            if (!h.object.visible) return;
            h.begin();
            h.push(val(o.from, state, time), part.tip);
            h.end();
            h.refresh(state, time);
            h.material.opacity = glow * [0.4, 0.26, 0.17, 0.11, 0.07][k];
          });
        },
        recolor() { body.recolor(); paper.recolor(); glows.forEach(h => h.recolor()); }
      });
      if (o.label !== undefined) {
        part.label = label(() => { const l = norm(sub(part.tip, val(o.from, lab.state, lab.time))); return add(part.tip, scale(unit(sub(part.tip, val(o.from, lab.state, lab.time))), l > 1e-3 ? 0.06 * u : 0)); }, o.label,
          { hue: o.hue, prefer: o.prefer || 'ne', priority: o.priority === undefined ? 3 : o.priority, show: () => part.on, occlude: false });
      }
      lab.obstacles.push(() => (part.on && group.visible ? [part.tip, part.middle] : []));
      return part;
    }

    /* ---- Axes, floor, planes ---- */
    function axes(o = {}) {
      o = Object.assign({ x: [-3, 3], y: [-3, 3], z: [0, 3], labels: ['x', 'y', 'z'], hue: 'muted', width: 1.6 }, o);
      const line = lineObject(o);
      const body = clay(o, { lift: 0.7, tone: 'pure' });
      const cones = [0, 1, 2].map(() => mesh(headGeometry(), body.material, { shadow: false, occlude: false }));
      const spans = [o.x, o.y, o.z];
      const point = (k, t) => [0, 1, 2].map(i => (i === k ? t : 0));
      const part = addPart(o, {
        objects: [line.object].concat(cones),
        update(state, time) {
          line.begin();
          spans.forEach((span, k) => {
            const s = val(span, state, time);
            cones[k].visible = cones[k].visible && !!s;
            if (!s) return;
            line.push(point(k, s[0]), point(k, s[1]));
            cones[k].position.set(...point(k, s[1]));
            cones[k].quaternion.setFromUnitVectors(UP, new THREE.Vector3(...point(k, 1)));
            cones[k].scale.set(0.05 * u, 0.05 * u, 0.15 * u);
            if (o.ticks) for (let t = Math.ceil(s[0] / o.ticks); t * o.ticks < s[1] - 1e-9; t++) if (t) {
              const side = k === 2 ? 0 : 1;
              const e = point(side === k ? 1 - side : side, 0.045 * u);
              line.push(sub(point(k, t * o.ticks), e), add(point(k, t * o.ticks), e));
            }
          });
          line.end();
        },
        always(state, time) { line.refresh(state, time); body.refresh(state, time); },
        recolor() { line.recolor(); body.recolor(); }
      });
      spans.forEach((span, k) => {
        if (!span) return;
        if (o.labels && o.labels[k]) label(() => point(k, val(span, lab.state, lab.time)[1] + 0.2 * u), o.labels[k], { hue: 'muted', prefer: 'c', priority: 1, show: () => part.on, occlude: false });
        if (o.ticks && o.numbers) for (let t = Math.ceil(span[0] / o.ticks); t * o.ticks < span[1] - 1e-9; t++) if (t) label(point(k, t * o.ticks), String(+(t * o.ticks).toFixed(4)), { hue: 'muted', small: true, prefer: k === 2 ? 'w' : 's', priority: 0, show: () => part.on });
      });
      return part;
    }

    /* Configures the studio floor. The floor exists in every lab; `grid(false)` hides its lines. */
    function grid(o = {}) {
      Object.assign(lab.floor, o === false ? { lines: false } : o);
      lab.touch();
      return { set: grid };
    }

    function plane(o = {}) {
      o = Object.assign({ point: [0, 0, 0], normal: [0, 0, 1], size: [4, 4], hue: 'muted', opacity: 0.16, tone: 'pure' }, o);
      const g = gridMesh(1, 1, false);
      /* A plane often lies exactly on a cut face, so it recedes in depth and the cut face wins. */
      const body = clay(o, { lift: 0.8, recede: 3 });
      const m = mesh(g.geometry, body.material, { shadow: !!o.shadow, occlude: false });
      m.renderOrder = 3;
      const rim = lineObject(o, { width: 1.6, tone: o.edgeTone || 'pure', order: 4 });
      return addPart(o, {
        objects: [m, rim.object],
        materials: [body.material],
        update(state, time) {
          const n = val(o.normal, state, time);
          const [a, b] = val(o.axes, state, time) || frameOf(n);
          const p = val(o.point, state, time);
          const [w, h] = [].concat(val(o.size, state, time), val(o.size, state, time)).slice(0, 2);
          const corner = (s, t) => add(p, add(scale(a, s * w / 2), scale(b, t * h / 2)));
          const quad = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)];
          [[0, 0, 0], [1, 0, 1], [1, 1, 2], [0, 1, 3]].forEach(([i, j, k]) => g.position.array.set(quad[k], g.id(i, j)));
          g.finish(false, false, false);
          rim.begin();
          rim.path(quad, true);
          const cells = val(o.grid, state, time);
          if (cells) for (let i = 1; i < cells; i++) { const s = 2 * i / cells - 1; rim.push(corner(s, -1), corner(s, 1)); rim.push(corner(-1, s), corner(1, s)); }
          rim.end();
        },
        always(state, time) { body.refresh(state, time); rim.refresh(state, time); },
        recolor() { body.recolor(); rim.recolor(); }
      });
    }

    /* ---- Polygons and solids ---- */
    /* Flat faces from a list of polygons. The number of polygons and corners may change between updates. */
    function faceMesh(o, defaults) {
      const geometry = lab.own(new THREE.BufferGeometry(), 'geometries');
      let capacity = 0;
      const reserve = n => {
        if (n <= capacity) return;
        if (capacity) geometry.dispose();
        capacity = Math.ceil(n * 1.4);
        ['position', 'normal'].forEach(name => geometry.setAttribute(name, new THREE.BufferAttribute(new Float32Array(capacity * 3), 3).setUsage(THREE.DynamicDrawUsage)));
      };
      reserve(12);
      return {
        geometry,
        fill(polygons) {
          reserve(polygons.reduce((sum, p) => sum + Math.max(0, p.length - 2) * 3, 0));
          const P = geometry.attributes.position.array;
          const N = geometry.attributes.normal.array;
          let k = 0;
          polygons.forEach(p => {
            if (p.length < 3) return;
            /* Newell normal: stable for slightly bent or thin polygons. */
            const n = [0, 0, 0];
            p.forEach((a, i) => {
              const b = p[(i + 1) % p.length];
              n[0] += (a[1] - b[1]) * (a[2] + b[2]);
              n[1] += (a[2] - b[2]) * (a[0] + b[0]);
              n[2] += (a[0] - b[0]) * (a[1] + b[1]);
            });
            const l = norm(n);
            const m = l > 1e-12 ? scale(n, 1 / l) : [0, 0, 1];
            for (let i = 1; i < p.length - 1; i++) [p[0], p[i], p[i + 1]].forEach(q => { P.set(q, k); N.set(m, k); k += 3; });
          });
          geometry.attributes.position.needsUpdate = true;
          geometry.attributes.normal.needsUpdate = true;
          geometry.setDrawRange(0, k / 3);
          geometry.boundingSphere = null;
        }
      };
    }

    /* A filled flat polygon with an outline: cross-sections, shaded regions in space. */
    function polygon(points, o = {}) {
      o = Object.assign({ hue: 'marigold', opacity: 1, tone: 'bright' }, o, { points });
      const f = faceMesh(o);
      const body = clay(o, { lift: 0.6 });
      const m = mesh(f.geometry, body.material, { shadow: !!o.shadow, occlude: o.occlude !== false });
      const rim = o.outline === false ? null : lineObject(o, { width: 2.4, tone: 'edge', dash: false });
      return addPart(o, {
        objects: [m, rim && rim.object].filter(Boolean),
        materials: [body.material],
        args: next => (Array.isArray(next) || typeof next === 'function' ? { points: next } : next),
        update(state, time) {
          const p = val(o.points, state, time) || [];
          m.visible = m.visible && p.length > 2;
          f.fill([p]);
          if (rim) { rim.begin(); rim.path(p, true); rim.end(); }
        },
        always(state, time) { body.refresh(state, time); if (rim) rim.refresh(state, time); },
        recolor() { body.recolor(); if (rim) rim.recolor(); }
      });
    }

    /* Shapes: { vertices, faces }, { polygons }, { box: [w, d, h], at }, { extrude: [[x, y], ...], z: [z0, z1] }.
       Faces run counterclockwise seen from outside. Translucent convex solids draw their far edges dashed. */
    function solid(shape, o = {}) {
      o = Object.assign({ hue: 'cobalt', opacity: 1 }, shape, o);
      const f = faceMesh(o);
      const outer = clay(Object.create(o, { side: { value: 'front' } }));   /* inherits, so later changes to o show */
      const inner = clay(o, { tone: o.backTone || 'soft', hue: (state, time) => val(o.backHue === undefined ? o.hue : o.backHue, state, time) });
      inner.material.side = THREE.BackSide;
      const front = mesh(f.geometry, outer.material, { shadow: o.shadow !== false, occlude: o.occlude !== false });
      const back = mesh(f.geometry, inner.material, { shadow: false, occlude: o.occlude !== false });
      back.renderOrder = -1;
      const near = o.edges === false ? null : lineObject(o, { tone: 'edge', width: 2.2, dash: false });
      const far = o.edges === false ? null : lineObject(o, { tone: 'mute', width: 1.6, order: 1 });
      if (far) far.material.dashed = true;
      let shapeNow = null;
      const resolve = (state, time) => {
        if (o.box) {
          const [w, d, h] = val(o.box, state, time);
          const [x, y, z] = val(o.at, state, time) || [0, 0, 0];
          return prismOf([[x - w / 2, y - d / 2], [x + w / 2, y - d / 2], [x + w / 2, y + d / 2], [x - w / 2, y + d / 2]], z - h / 2, z + h / 2);
        }
        if (o.extrude) return prismOf(val(o.extrude, state, time), ...val(o.z || [0, 1], state, time));
        if (o.polygons) return { polygons: val(o.polygons, state, time) };
        return { vertices: val(o.vertices, state, time), faces: val(o.faces, state, time) };
      };
      const drawEdges = eye => {
        if (!near || !shapeNow) return;
        near.begin();
        far.begin();
        const glassy = outer.material.transparent;
        if (shapeNow.faces) {
          const { vertices, faces } = shapeNow;
          const facing = faces.map(face => {
            const n = cross(sub(vertices[face[1]], vertices[face[0]]), sub(vertices[face[2]], vertices[face[0]]));
            return dot(n, sub(eye, vertices[face[0]])) > 0;
          });
          shapeNow.edges.forEach(([a, b, f1, f2]) => (glassy && !facing[f1] && !facing[f2] ? far : near).push(vertices[a], vertices[b]));
        } else {
          shapeNow.polygons.forEach(p => near.path(p, true));
        }
        near.object.visible = far.object.visible = front.visible;
        near.end();
        far.end();
      };
      return addPart(o, {
        objects: [front, back, near && near.object, far && far.object].filter(Boolean),
        materials: [outer.material, inner.material],
        update(state, time) {
          shapeNow = resolve(state, time);
          if (shapeNow.faces) {
            f.fill(shapeNow.faces.map(face => face.map(i => shapeNow.vertices[i])));
            shapeNow.edges = edgeFaces(shapeNow.faces);
          } else f.fill(shapeNow.polygons);
        },
        always(state, time) {
          outer.refresh(state, time);
          inner.refresh(state, time);
          if (near) { near.refresh(state, time); far.refresh(state, time); if (!far.material.dashed) { far.material.dashed = true; far.material.needsUpdate = true; } far.material.dashSize = 0.09 * u; far.material.gapSize = 0.08 * u; }
        },
        onCamera: eye => drawEdges(eye),
        recolor() { outer.recolor(); inner.recolor(); if (near) { near.recolor(); far.recolor(); } }
      });
    }

    /* ---- Spheres, also as ellipsoids through `matrix` (rows of a 3x3 matrix applied to the ball) ---- */
    function sphere(o = {}) {
      o = Object.assign({ center: [0, 0, 0], radius: 1, hue: 'cobalt', opacity: 1 }, o);
      const geometry = once('ball', () => new THREE.SphereGeometry(1, 56, 36));
      const body = clay(o, { smooth: true });
      const m = mesh(geometry, body.material, { shadow: o.shadow !== false, occlude: o.occlude !== false });
      m.matrixAutoUpdate = false;
      const ring = o.outline === false ? null : lineObject(o, { width: 2.2, tone: o.outlineTone || 'edge', dash: false });
      const weave = o.lines ? lineObject(o, { width: 1, tone: 'mute', dash: false }) : null;
      let center = [0, 0, 0];
      let rows = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
      const map = p => add(center, [dot(rows[0], p), dot(rows[1], p), dot(rows[2], p)]);
      const inverse = new THREE.Matrix4();
      return addPart(o, {
        objects: [m, ring && ring.object, weave && weave.object].filter(Boolean),
        materials: [body.material],
        update(state, time) {
          center = val(o.center, state, time);
          const r = val(o.radius, state, time);
          const a = val(o.matrix, state, time) || [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
          rows = a.map(row => row.map(x => x * r));
          /* A flattened image keeps a trace of thickness so its normals stay defined. */
          const det = dot(rows[0], cross(rows[1], rows[2]));
          const pad = Math.abs(det) < 1e-5 ? 2e-3 : 0;
          m.matrix.set(
            rows[0][0] + pad, rows[0][1], rows[0][2], center[0],
            rows[1][0], rows[1][1] + pad, rows[1][2], center[1],
            rows[2][0], rows[2][1], rows[2][2] + pad, center[2],
            0, 0, 0, 1);
          m.matrixWorldNeedsUpdate = true;
          if (weave) {
            weave.begin();
            const [a1, b1] = o.lines === true ? [12, 6] : o.lines;
            const at = (p, q) => map([Math.sin(q) * Math.cos(p), Math.sin(q) * Math.sin(p), Math.cos(q)].map(x => x * 1.001));
            for (let i = 0; i < a1; i++) for (let k = 0; k < 32; k++) weave.push(at(TAU * i / a1, Math.PI * k / 32), at(TAU * i / a1, Math.PI * (k + 1) / 32));
            for (let j = 1; j < b1; j++) for (let k = 0; k < 64; k++) weave.push(at(TAU * k / 64, Math.PI * j / b1), at(TAU * (k + 1) / 64, Math.PI * j / b1));
            weave.end();
          }
        },
        always(state, time) { body.refresh(state, time); if (ring) ring.refresh(state, time); if (weave) weave.refresh(state, time); },
        /* The outline of an ellipsoid is the image of a circle: solve it in the space of the unit ball. */
        onCamera(eye) {
          if (!ring || !m.visible) return;
          inverse.copy(m.matrix).invert();
          const e = new THREE.Vector3(...eye).applyMatrix4(inverse);
          const d2 = e.lengthSq();
          ring.object.visible = true;
          ring.begin();
          if (Number.isFinite(d2) && d2 > 1.0001) {
            const [a, b, w] = frameOf([e.x, e.y, e.z]);
            const c = scale(w, 1 / Math.sqrt(d2));
            const r = Math.sqrt(1 - 1 / d2);
            const points = Array.from({ length: 96 }, (_, i) => map(add(c, add(scale(a, r * Math.cos(TAU * i / 96)), scale(b, r * Math.sin(TAU * i / 96))))));
            ring.path(points, true);
          }
          ring.end();
        },
        recolor() { body.recolor(); if (ring) ring.recolor(); if (weave) weave.recolor(); }
      });
    }

    function points(list, o = {}) {
      o = Object.assign({ hue: 'ink', size: 1, tone: 'pure' }, o, { list });
      const geometry = once('bead', () => new THREE.SphereGeometry(1, 18, 12));
      const body = clay(o, { lift: 0.35 });
      const paper = hull(o, { paper: true, px: 1.6 });
      let capacity = 0;
      let beads = null;
      let skins = null;
      const holder = new THREE.Group();
      const matrix = new THREE.Matrix4();
      const reserve = n => {
        if (n <= capacity) return;
        capacity = Math.ceil(n * 1.4);
        [beads, skins].forEach(x => { if (x) { holder.remove(x); lab.disown(x, 'instances'); } });
        beads = lab.own(new THREE.InstancedMesh(geometry, body.material, capacity), 'instances');
        skins = lab.own(new THREE.InstancedMesh(geometry, paper.material, capacity), 'instances');
        [beads, skins].forEach(x => { x.frustumCulled = false; x.raycast = () => {}; x.instanceMatrix.setUsage(THREE.DynamicDrawUsage); });
        beads.layers.enable(SHADOW_LAYER);
        holder.add(beads, skins);
      };
      return addPart(o, {
        objects: [holder],
        materials: [body.material],
        args: next => (Array.isArray(next) || typeof next === 'function' ? { list: next } : next),
        update(state, time) {
          const all = (val(o.list, state, time) || []).filter(p => p && Number.isFinite(p[0] + p[1] + p[2]));
          reserve(Math.max(1, all.length));
          all.forEach((p, i) => {
            const r = (typeof o.size === 'function' ? o.size(state, i) : o.size) * 0.062 * u;
            matrix.makeScale(r, r, r).setPosition(p[0], p[1], p[2]);
            beads.setMatrixAt(i, matrix);
            skins.setMatrixAt(i, matrix);
          });
          [beads, skins].forEach(x => { x.count = all.length; x.instanceMatrix.needsUpdate = true; });
        },
        always(state, time) { body.refresh(state, time); paper.refresh(state, time); },
        recolor() { body.recolor(); paper.recolor(); }
      });
    }

    /* ---- Labels and handles (HTML above the canvas) ---- */
    function label(position, tex, o = {}) {
      o = Object.assign({ prefer: 'ne', priority: 2, hue: 'ink' }, o, { position, tex });
      const el = make('span', `mf-label mf-off${o.small ? ' mf-label-sm' : ''}${o.text ? ' mf-label-text' : ''}`, lab.labelLayer);
      const inner = make('span', 'mf-label-in', el);
      const entry = { el, o, at: null, w: 0, h: 0, text: null, x: 0, y: 0, last: null, shown: false, hidden: false, occlude: o.occlude !== false };
      lab.labels.push(entry);
      const part = addPart(o, {
        objects: [],
        args: (p, t) => (t === undefined && !Array.isArray(p) && typeof p === 'object' ? p : t === undefined ? { position: p } : { position: p, tex: t }),
        hide() { entry.at = null; },
        update(state, time) {
          entry.at = val(o.position, state, time);
          const text = val(o.tex, state, time);
          if (text !== entry.text) {
            entry.text = text;
            entry.w = 0;
            const fig = root.MathFig;
            if (text === null || text === undefined || text === '') inner.textContent = '';
            else if (fig) inner.innerHTML = o.text ? fig.rich(text) : fig.tex(text);
            else inner.textContent = text;
          }
          el.dataset.hue = val(o.hue, state, time) || 'ink';
        }
      });
      part.el = el;
      return part;
    }

    /* A draggable knob. Give `at(state)` and `to(point, state, via) -> patch`, or name state keys with x, y, z.
       `via` is 'pointer' or 'keys', so a knob can snap under the pointer and still let single key steps through.
       Constraint: line { from, along, range }, plane { point, normal }, plane 'auto' (the axis plane facing the reader),
       or sphere { center, radius }. */
    function handle(o = {}) {
      o = Object.assign({ hue: 'marigold', step: 0.1, label: 'Handle' }, o);
      const el = make('div', 'mf-knob', lab.knobLayer);
      el.setAttribute('role', 'slider');
      el.tabIndex = 0;
      const keys = ['x', 'y', 'z'].map(k => o[k]);
      if (!o.at) o.at = state => keys.map(k => (typeof k === 'string' ? state[k] : k || 0));
      if (!o.to) o.to = p => Object.fromEntries(keys.map((k, i) => [k, p[i]]).filter(([k]) => typeof k === 'string'));
      const entry = { el, o, at: null };
      lab.knobs.push(entry);

      const constrain = ray => {
        const { state, time } = lab;
        const p = entry.at;
        if (o.line) {
          const { from, along, range } = val(o.line, state, time);
          let s = rayLine(ray, from, along);
          if (s === null) return null;
          if (range) s = clamp(s, range[0], range[1]);
          return add(from, scale(unit(along), s));
        }
        if (o.sphere) { const { center, radius } = val(o.sphere, state, time); return raySphere(ray, center, radius); }
        const given = val(o.plane, state, time);
        if (given && given !== 'auto') return rayPlane(ray, given.point || p, unit(given.normal));
        /* The horizontal plane from above, otherwise the upright axis plane that faces the camera. */
        const f = lab.forward().map(Math.abs);
        const n = f[2] > 0.62 ? [0, 0, 1] : f[0] > f[1] ? [1, 0, 0] : [0, 1, 0];
        return rayPlane(ray, p, n);
      };
      const commit = (point, via) => {
        if (!point || !point.every(Number.isFinite)) return;
        const patch = o.to(point, lab.state, via);
        if (patch) lab.set(patch, { source: 'learner' });
      };
      let grab = null;
      lab.listen(el, 'pointerdown', event => {
        if (lab.locked || event.button > 0) return;
        event.preventDefault();
        event.stopPropagation();
        el.focus({ preventScroll: true });
        el.setPointerCapture(event.pointerId);
        const at = lab.project(entry.at);
        const box = lab.view.getBoundingClientRect();
        grab = { id: event.pointerId, dx: event.clientX - box.left - at.x, dy: event.clientY - box.top - at.y };
        lab.used();
        lab.grabbed = grab;
        el.classList.add('mf-grab');
      });
      lab.listen(el, 'pointermove', event => {
        if (!grab || event.pointerId !== grab.id) return;
        const box = lab.view.getBoundingClientRect();
        commit(constrain(lab.rayAt(event.clientX - box.left - grab.dx, event.clientY - box.top - grab.dy)), 'pointer');
      });
      const release = event => {
        if (!grab || event.pointerId !== grab.id) return;
        grab = lab.grabbed = null;
        el.classList.remove('mf-grab');
        lab.release('learner');
        lab.wake();
      };
      lab.listen(el, 'pointerup', release);
      lab.listen(el, 'pointercancel', release);
      lab.listen(el, 'keydown', event => {
        const side = { ArrowRight: [1, 0, 0], ArrowLeft: [-1, 0, 0], ArrowUp: [0, 1, 0], ArrowDown: [0, -1, 0], PageUp: [0, 0, 1], PageDown: [0, 0, -1] }[event.key];
        if (!side || lab.locked || !entry.at) return;
        event.preventDefault();
        event.stopPropagation();
        lab.used();
        const { state, time } = lab;
        const h = val(o.step, state, time) * (event.shiftKey ? 5 : 1);
        /* Read the place now: several presses can arrive between two frames. */
        const p = val(o.at, state, time);
        if (o.line) {
          const { from, along, range } = val(o.line, state, time);
          let s = dot(sub(p, from), unit(along)) + h * (side[0] + side[1] + side[2]);
          if (range) s = clamp(s, range[0], range[1]);
          commit(add(from, scale(unit(along), s)), 'keys');
        } else if (o.sphere) {
          const { center, radius } = val(o.sphere, state, time);
          const a = toSpherical(sub(p, center));
          const turn = (event.shiftKey ? 1 : 4) * DEG;
          commit(add(center, fromSpherical({ theta: a.theta + side[0] * turn, phi: clamp(a.phi - side[1] * turn, 0.001, Math.PI - 0.001), radius })), 'keys');
        } else {
          const given = val(o.plane, state, time);
          const [a, b] = given && given !== 'auto' ? given.axes || frameOf(given.normal) : [[1, 0, 0], [0, 1, 0]];
          commit(add(p, add(scale(a, side[0] * h), add(scale(b, side[1] * h), given && given !== 'auto' ? [0, 0, 0] : [0, 0, side[2] * h]))), 'keys');
        }
        lab.release('learner');
      });
      const part = addPart(o, {
        objects: [],
        hide() { entry.at = null; },
        update(state, time) {
          entry.at = val(o.at, state, time);
          el.dataset.hue = val(o.hue, state, time) || 'marigold';
          const text = o.value ? String(o.value(state)) : entry.at.map(x => (Math.round(x * 100) / 100).toString()).join(', ');
          el.setAttribute('aria-label', val(o.label, state, time));
          el.setAttribute('aria-valuetext', text);
          el.setAttribute('aria-description', `Arrow keys move it${o.line || o.sphere || (o.plane && o.plane !== 'auto') ? '' : '. Page Up and Page Down raise and lower it'}.`);
          if (o.line) {
            const { from, along, range } = val(o.line, state, time);
            el.setAttribute('aria-valuenow', String(+dot(sub(entry.at, from), unit(along)).toFixed(3)));
            if (range) { el.setAttribute('aria-valuemin', String(range[0])); el.setAttribute('aria-valuemax', String(range[1])); }
          } else el.setAttribute('aria-valuenow', '0');
        }
      });
      part.el = el;
      return part;
    }

    /* Escape hatch: any THREE object. The lab disposes what you pass in `resources`. */
    function custom(object, o = {}) {
      (o.resources || []).forEach(r => lab.own(r, r.isMaterial ? 'materials' : r.isTexture ? 'textures' : r.isInstancedMesh ? 'instances' : 'geometries'));
      return addPart(Object.assign({}, o), { objects: [object], update: o.update || (() => {}), recolor: o.recolor });
    }

    return {
      surface, parametric, arrow, axes, grid, plane, tube, polyline, segments, polygon, points, solid, sphere, label, handle, custom,
      unit: u, color: (hue, tone) => lab.theme.color(hue, tone).clone(), clay: o => clay(o), vec: { add, sub, scale, dot, cross, norm, unit, frame: frameOf }
    };
  }

  function prismOf(outline, z0, z1) {
    const n = outline.length;
    const area = outline.reduce((sum, p, i) => { const q = outline[(i + 1) % n]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0);
    const ring = area < 0 ? outline.slice().reverse() : outline;
    return {
      vertices: ring.map(p => [p[0], p[1], z0]).concat(ring.map(p => [p[0], p[1], z1])),
      faces: [ring.map((_, i) => n - 1 - i), ring.map((_, i) => n + i)].concat(ring.map((_, i) => [i, (i + 1) % n, n + (i + 1) % n, n + i]))
    };
  }
  /* Edges as [a, b, face, face]; a boundary edge repeats its only face. */
  function edgeFaces(faces) {
    const map = new Map();
    faces.forEach((face, f) => face.forEach((a, i) => {
      const b = face[(i + 1) % face.length];
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      if (map.has(key)) map.get(key)[3] = f;
      else map.set(key, [a, b, f, f]);
    }));
    return [...map.values()];
  }

  /* A `discrete` parameter, such as a whole number, changes at once, as it does in MathFig. */
  const glides = (param, from, to) => typeof from === 'number' && typeof to === 'number' && !(param && param.discrete);

  /* ================= Lab ================= */

  const ICON = {
    reset: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M4.2 7.2A6.6 6.6 0 1 1 3.4 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M3.6 3.4v4.2h4.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    pause: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M7 5v10M13 5v10" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    play: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M7 4.8v10.4l8-5.2z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    cube: '<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><path d="M32 8 53 20v24L32 56 11 44V20zM11 20l21 12 21-12M32 32v24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>'
  };
  const make = (tag, cls, parent) => { const el = doc.createElement(tag); if (cls) el.className = cls; if (parent) parent.appendChild(el); return el; };

  let supported = null;
  function webglSupported() {
    if (supported !== null) return supported;
    if (!doc) return (supported = false);
    const probe = doc.createElement('canvas');
    const gl = probe.getContext && probe.getContext('webgl2');
    supported = !!gl;
    const ext = gl && gl.getExtension('WEBGL_lose_context');
    if (ext) ext.loseContext();
    return supported;
  }

  /* Free space around a framed scene, in pixels. The view buttons take the strip at the top, the hint the one below. */
  const EDGE = 18;
  const TOOLBAR = 54;
  const FOOT = 36;

  class Lab {
    constructor(container, definition, options) {
      this.def = definition;
      this.options = options;
      this.params = definition.params || {};
      this.target = {};
      Object.keys(this.params).forEach(k => { const p = this.params[k]; this.target[k] = p && typeof p === 'object' && 'default' in p ? p.default : p; });
      const start = Object.assign({}, this.target);
      Object.assign(this.target, options.params || {});
      if (definition.constrain) this.target = definition.constrain(this.target, options.params || {}, start) || this.target;
      this.target = this.limit(this.target);
      this.bare = Object.assign({}, this.target);
      this.state = this.expand(this.bare);
      this.locked = !!options.locked;
      this.time = 0;
      this.playing = true;
      this.parts = [];
      this.labels = [];
      this.knobs = [];
      this.occluders = [];
      this.obstacles = [];
      this.pulses = [];
      this.tweens = new Map();
      this.owned = { geometries: new Set(), materials: new Set(), textures: new Set(), targets: new Set(), instances: new Set() };
      this.offs = [];
      this.dirty = true;
      this.fresh = true;
      this.shadowDirty = true;
      this.onScreen = false;
      this.listeners = { change: [], settle: [], release: [], render: [] };
      this.markup(container);
      labs.add(this);
      if (options.fallback || !webglSupported()) this.flat();
      else load().then(() => { if (!this.destroyed) this.start(); }).catch(error => {
        if (this.destroyed) return;
        if (root.console) root.console.warn(`Lab3D: ${definition.id} uses its 2D figure. ${error.message}`);
        this.flat();
      });
    }

    /* ---- DOM ---- */
    markup(container) {
      const el = make('div', 'mf lab3d is-loading', container);
      el.dataset.widget = this.def.id;
      el.setAttribute('role', 'group');
      el.setAttribute('aria-label', this.def.title || '3D figure');
      const hue = this.options.hue || this.def.hue;
      if (hue) el.dataset.hue = hue;
      el.classList.toggle('mf-locked', this.locked);
      this.root = el;
      this.stage = make('div', 'mf-stage lab3d-stage', el);
      const height = this.options.height || this.def.height;
      if (height) this.stage.style.setProperty('--lab-height', `${height}px`);
      this.view = make('div', 'lab3d-view', this.stage);
      this.view.setAttribute('role', 'application');
      this.view.setAttribute('aria-roledescription', '3D figure');
      this.view.tabIndex = 0;
      this.labelLayer = make('div', 'mf-labels', this.stage);
      this.labelLayer.setAttribute('aria-hidden', 'true');
      this.knobLayer = make('div', 'mf-knobs', this.stage);
      const wait = make('div', 'lab3d-skeleton', this.stage);
      wait.innerHTML = ICON.cube;
      wait.setAttribute('aria-hidden', 'true');
      this.skeleton = wait;
      this.describe();
    }
    describe() {
      const text = val(this.def.describe, this.state) || this.def.title || '3D figure';
      const say = root.MathFig && root.MathFig.plain ? root.MathFig.plain(text) : text;
      this.view.setAttribute('aria-label', `${say} Arrow keys turn the view, plus and minus zoom, zero resets.`);
    }
    tools() {
      const bar = make('div', 'lab3d-tools', this.stage);
      bar.setAttribute('role', 'group');
      bar.setAttribute('aria-label', 'View');
      this.toolbar = bar;
      const button = (cls, name, inner, act) => {
        const b = make('button', cls, bar);
        b.type = 'button';
        b.innerHTML = inner;
        if (name) { b.setAttribute('aria-label', name); b.title = name; }
        this.listen(b, 'click', act);
        return b;
      };
      if (this.lab.animate) {
        const show = () => { b.innerHTML = this.playing ? ICON.pause : ICON.play; const name = this.playing ? 'Pause motion' : 'Play motion'; b.setAttribute('aria-label', name); b.title = name; };
        const b = button('lab3d-tool is-icon', 'Pause motion', ICON.pause, () => { this.playing = !this.playing; show(); this.wake(); });
        this.playing = !reduced();
        show();
      }
      Object.values(this.presets).forEach(preset => button('lab3d-tool', `${preset.name || preset.label} view`, preset.label, () => this.look(preset)));
      button('lab3d-tool is-icon', 'Reset view', ICON.reset, () => { this.orbit.to(this.home()); this.wake(); });
    }

    /* ---- Events with counted cleanup ---- */
    listen(el, type, fn, opts) {
      el.addEventListener(type, fn, opts);
      count.listeners += 1;
      this.offs.push(() => { el.removeEventListener(type, fn, opts); count.listeners -= 1; });
    }
    watch(observer, el, options) {
      observer.observe(el, options);
      count.observers += 1;
      this.offs.push(() => { observer.disconnect(); count.observers -= 1; });
    }
    own(resource, kind) { this.owned[kind].add(resource); count[kind] += 1; return resource; }
    disown(resource, kind) { if (this.owned[kind].delete(resource)) { resource.dispose(); count[kind] -= 1; } }

    /* ---- State ---- */
    limit(state) {
      Object.keys(state).forEach(k => {
        const p = this.params[k];
        if (!p || typeof p !== 'object' || typeof state[k] !== 'number') return;
        if (!Number.isFinite(state[k])) state[k] = p.default;
        state[k] = clamp(state[k], p.min === undefined ? -Infinity : p.min, p.max === undefined ? Infinity : p.max);
      });
      return state;
    }
    expand(bare) { return this.def.derive ? Object.assign({}, bare, this.def.derive(bare)) : Object.assign({}, bare); }
    getState() { return this.expand(this.target); }
    set(patch, o = {}) {
      if (this.destroyed || !patch) return;
      const wanted = typeof patch === 'function' ? patch(this.getState()) : patch;
      let next = Object.assign({}, this.target);
      Object.keys(wanted).forEach(k => { if (wanted[k] !== undefined) next[k] = wanted[k]; });
      /* `constrain(next, patch, previous)` lets one parameter drive others, for example a preset that fills a matrix. */
      if (this.def.constrain) next = this.def.constrain(next, wanted, this.target) || next;
      next = this.limit(next);
      const changed = Object.keys(next).filter(k => !Object.is(next[k], this.target[k]) || (this.tweens.has(k) && !o.animate));
      if (!changed.length) return;
      this.target = next;
      const spring = o.animate === true ? 'glide' : o.animate;
      const glide = spring && root.MotionKit && !reduced() && this.canPaint();
      changed.forEach(k => {
        const run = this.tweens.get(k);
        const velocity = run ? run.tween.velocity() : 0;
        if (run) { run.tween.stop(); this.tweens.delete(k); }
        if (glide && glides(this.params[k], this.bare[k], next[k])) {
          const entry = { snap: spring === 'snap' };
          this.tweens.set(k, entry);
          entry.tween = root.MotionKit.tween(this.bare[k], next[k], {
            spring, velocity, duration: o.duration,
            onUpdate: v => { this.bare[k] = v; this.live(); },
            onComplete: () => { if (this.tweens.get(k) === entry) this.tweens.delete(k); this.bare[k] = this.target[k]; this.live(); }
          });
        } else this.bare[k] = next[k];
      });
      const info = { source: o.source || 'program', silent: !!o.silent };
      this.live();
      this.emit('change', this.getState(), info);
      clearTimeout(this.quiet);
      this.quiet = setTimeout(() => this.settle(info.source), 260);
    }
    live() {
      this.state = this.expand(this.bare);
      this.dirty = true;
      this.emit('render', this.text());
      this.wake();
    }
    /* Readouts show where a snap is going, never its frames. */
    text() {
      const snaps = [...this.tweens].filter(([, r]) => r.snap);
      if (!snaps.length) return this.state;
      const mix = Object.assign({}, this.bare);
      snaps.forEach(([k]) => { mix[k] = this.target[k]; });
      return this.expand(mix);
    }
    settle(source) {
      if (this.destroyed) return;
      clearTimeout(this.quiet);
      if (this.tweens.size) { this.quiet = setTimeout(() => this.settle(source), 260); return; }
      this.describe();
      this.emit('settle', this.getState(), { source });
    }
    release(source) { this.emit('release', this.getState(), { source }); this.settle(source); }
    used() { this.root.classList.add('mf-used'); }
    lock(value = true) { this.locked = !!value; this.root.classList.toggle('mf-locked', this.locked); this.emit('render', this.text()); this.wake(); }
    on(type, fn) { this.listeners[type].push(fn); return () => { this.listeners[type] = this.listeners[type].filter(f => f !== fn); }; }
    emit(type, ...args) { this.listeners[type].slice().forEach(fn => fn(...args)); }

    /* ---- Scene ---- */
    start() {
      const camera = this.def.camera || {};
      this.fov = camera.fov || 30;
      this.aim = val(camera.target || [0, 0, 0], this.state);
      this.aimSpeed = [0, 0, 0];
      const home = this.startView(this.stage.clientWidth / (this.stage.clientHeight || 1));
      this.homeDistance = home.radius;
      this.orbit = new Orbit(home);
      /* Distance and shift of a framed camera, with their speeds. */
      this.framing = [0, 0, 0].map(() => [0, 0]);
      this.reach = this.fitNow();
      this.reachSpeed = 0;
      this.unit = Math.max(this.reach, val(camera.wide, this.state) || 0) / 3;
      this.presets = Object.assign({
        top: { label: 'Top', from: [0, 0, 1] },
        side: { label: 'Side', from: [0, -1, 0.06] }
      }, camera.presets || {});
      Object.keys(this.presets).forEach(k => { if (!this.presets[k]) delete this.presets[k]; });
      this.resolution = new THREE.Vector2(1, 1);
      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(this.fov, 1, 0.1, 100);
      this.camera.up.set(0, 0, 1);
      this.theme = readTheme(this.root);
      this.floor = Object.assign({ z: 0, step: 1, lines: true, reach: this.reach * 1.9, center: [0, 0], range: this.reach * 0.9, shadow: true }, this.def.floor || {});
      this.build();
      this.interact();
      const tick = entries => { this.onScreen = entries[entries.length - 1].isIntersecting; if (this.onScreen) this.wake(); else this.cancelFrame(); };
      if (typeof IntersectionObserver === 'function') this.watch(new IntersectionObserver(tick, { rootMargin: '80px' }), this.stage);
      else this.onScreen = true;
      this.watch(new ResizeObserver(() => this.resize()), this.stage);
      this.watch(new MutationObserver(() => this.retheme()), doc.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-hue'] });
      this.listen(doc, 'visibilitychange', () => { if (doc.hidden) this.cancelFrame(); else this.wake(); });
      /* KaTeX fonts arrive after the first label is drawn, and they change its width. */
      if (doc.fonts && doc.fonts.addEventListener) this.listen(doc.fonts, 'loadingdone', () => { this.labels.forEach(l => { l.w = 0; }); this.wake(); });
      this.resize();
      this.wake();
    }
    /* `camera.narrow` is the starting position for a stage that is not much wider than tall. */
    startView(aspect) {
      const camera = this.def.camera || {};
      return toSpherical(sub((aspect < 1.15 && camera.narrow) || camera.position || [5, -6, 4], this.aim));
    }
    fitNow() {
      const camera = this.def.camera || {};
      if (camera.frame) { const aim = val(camera.target || [0, 0, 0], this.state); return Math.max(...val(camera.frame, this.state).map(p => norm(sub(p, aim)))); }
      const fit = val(camera.fit, this.state);
      return fit || this.homeDistance * Math.sin(this.fov * DEG / 2);
    }
    build() {
      const scene = this.scene;
      this.hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1);
      this.hemi.position.set(0, 0, 1);
      this.key = new THREE.DirectionalLight(0xffffff, 1);
      this.fill = new THREE.DirectionalLight(0xffffff, 1);
      scene.add(this.hemi, this.key, this.key.target, this.fill, this.fill.target);
      const uniforms = {
        uGrid: { value: new THREE.Color() }, uStrong: { value: new THREE.Color() }, uShade: { value: new THREE.Color() }, uShadeAlpha: { value: 0 },
        uStep: { value: 1 }, uReach: { value: 1 }, uCenter: { value: new THREE.Vector2() }, uLines: { value: 1 }, uWidth: { value: 1 }, uMap: { value: null }, uShadow: { value: new THREE.Matrix4() }
      };
      this.ground = new THREE.Mesh(this.own(new THREE.PlaneGeometry(2, 2), 'geometries'), this.own(new THREE.ShaderMaterial({ vertexShader: FLOOR_VERTEX, fragmentShader: FLOOR_FRAGMENT, uniforms, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 3, polygonOffsetUnits: 6 }), 'materials'));
      this.ground.renderOrder = -5;
      this.ground.frustumCulled = false;
      this.ground.raycast = () => {};
      scene.add(this.ground);
      this.shadow = this.floor.shadow === false ? null : new ContactShadow(this);
      const lab = this;
      this.kit = createKit(this);
      this.lab = this.def.build({ THREE, scene, kit: this.kit, get state() { return lab.state; }, params: this.params, lab: this }) || {};
      this.tools();
      this.lights();
      this.root.classList.remove('is-loading');
      this.root.classList.add('is-ready');
    }
    lights() {
      const { theme } = this;
      const PI = Math.PI;
      /* Three lights add up to about the token color on the face nearest the key light. */
      this.hemi.color.set(0xffffff);
      this.hemi.groundColor.copy(theme.bg).lerp(new THREE.Color(1, 1, 1), theme.dark ? 0.1 : 0.4);
      this.hemi.intensity = PI * (theme.dark ? 0.62 : 0.66);
      this.key.intensity = PI * (theme.dark ? 0.62 : 0.46);
      this.fill.intensity = PI * (theme.dark ? 0.08 : 0.05);
      const f = this.ground.material.uniforms;
      f.uGrid.value.copy(theme.grid);
      f.uStrong.value.copy(theme.gridStrong);
      f.uShade.value.copy(theme.shadow.color);
      f.uShadeAlpha.value = theme.dark ? 0.62 : 0.3;
    }
    retheme() {
      if (this.destroyed || !this.scene) return;
      this.theme = readTheme(this.root);
      this.lights();
      if (this.renderer) this.renderer.setClearColor(this.theme.bg, 1);
      this.parts.forEach(p => p.recolor && p.recolor());
      this.stale = true;
      this.wake();
    }

    /* ---- WebGL context ---- */
    acquire() {
      const at = live.indexOf(this);
      if (at >= 0) { if (at !== live.length - 1) { live.splice(at, 1); live.push(this); } return true; }
      while (live.length >= MAX_LIVE) {
        const victim = live.find(l => !l.onScreen) || live.find(l => !l.stage.matches(':hover') && !l.stage.contains(doc.activeElement)) || live[0];
        victim.suspend();
      }
      const canvas = make('canvas', 'lab3d-canvas');
      const attributes = { alpha: false, antialias: true, depth: true, stencil: false, powerPreference: 'default' };
      const context = canvas.getContext('webgl2', attributes);
      if (!context) return false;
      try {
        this.renderer = new THREE.WebGLRenderer(Object.assign({ canvas, context }, attributes));
      } catch (error) { return false; }
      count.contexts += 1;
      live.push(this);
      this.canvas = canvas;
      this.view.prepend(canvas);
      this.renderer.localClippingEnabled = true;
      this.renderer.setClearColor(this.theme.bg, 1);
      this.onLost = event => { event.preventDefault(); this.drop(); this.losses = (this.losses || 0) + 1; if (this.losses > 3) { this.teardown(); this.flat(); } else setTimeout(() => this.wake(), 400); };
      canvas.addEventListener('webglcontextlost', this.onLost);
      this.size();
      this.shadowDirty = true;
      return true;
    }
    /* Frees every GPU object. Geometry and materials stay in memory, so a later frame uploads them again. */
    drop() {
      if (!this.renderer) return;
      Object.values(this.owned).forEach(set => set.forEach(r => r.dispose()));
      this.canvas.removeEventListener('webglcontextlost', this.onLost);
      this.renderer.renderLists.dispose();
      this.renderer.dispose();
      if (!this.renderer.getContext().isContextLost()) this.renderer.forceContextLoss();
      this.canvas.remove();
      this.canvas = this.renderer = null;
      count.contexts -= 1;
      live.splice(live.indexOf(this), 1);
    }
    suspend() {
      if (!this.renderer) return;
      this.cancelFrame();
      const still = this.still || make('canvas', 'lab3d-still');
      still.width = this.canvas.width;
      still.height = this.canvas.height;
      this.draw();
      still.getContext('2d').drawImage(this.canvas, 0, 0);
      this.drop();
      this.still = still;
      this.view.prepend(still);
      this.stale = false;
      this.root.classList.add('is-still');
    }

    /* ---- Size and camera ---- */
    resize() {
      const w = Math.round(this.stage.clientWidth);
      const h = Math.round(this.stage.clientHeight);
      if (!w || !h || (w === this.w && h === this.h)) return;
      this.w = w;
      this.h = h;
      this.resolution.set(w, h);
      this.size();
      if ((this.def.camera || {}).narrow) {
        const { home, theta, phi, goal } = this.orbit;
        const next = this.startView(w / h);
        /* A view that the learner has turned stays as it is. */
        if (!goal && theta === home.theta && phi === home.phi) Object.assign(this.orbit, { theta: next.theta, phi: next.phi });
        this.orbit.home = next;
      }
      this.root.classList.toggle('mf-narrow', w < 480);
      this.labels.forEach(l => { l.w = 0; });
      this.wake();
    }
    size() {
      if (!this.renderer || !this.w) return;
      const ratio = Math.min(2, root.devicePixelRatio || 1);
      this.renderer.setPixelRatio(ratio);
      this.renderer.setSize(this.w, this.h, false);
      this.camera.aspect = this.w / this.h;
      this.camera.updateProjectionMatrix();
    }
    home() { return { theta: this.orbit.home.theta, phi: this.orbit.home.phi, zoom: 1 }; }
    look(preset) {
      const from = val(preset.from, this.state);
      const { theta, phi } = toSpherical(from);
      this.orbit.to({ theta, phi, zoom: preset.zoom || 1 });
      this.wake();
    }
    place(dt) {
      const camera = this.def.camera || {};
      const aim = val(camera.target || [0, 0, 0], this.state);
      const reach = this.fitNow();
      let moving = false;
      const ease = (x, v, goal) => {
        if (reduced() || this.fresh || Math.abs(x - goal) < 1e-4 * this.unit * 3) return [goal, 0];
        moving = true;
        return approach(x, v, goal, 10, dt);
      };
      this.aim = aim.map((g, i) => { const [x, v] = ease(this.aim[i], this.aimSpeed[i], g); this.aimSpeed[i] = v; return x; });
      [this.reach, this.reachSpeed] = ease(this.reach, this.reachSpeed, reach);
      const aspect = this.w / this.h || 1;
      const wide = val(camera.wide, this.state) || 0;
      const size = Math.max(this.reach, wide);
      const { theta, phi } = this.orbit;
      const back = fromSpherical({ theta, phi });
      let distance = fitDistance(this.reach, this.fov, aspect, wide);
      this.sight = this.aim;
      if (camera.frame) {
        const right = unit(cross([0, 0, 1], back));
        const up = cross(back, right);
        const tan = Math.tan(this.fov * DEG / 2);
        const free = px => tan * Math.max(0.3, 1 - 2 * px / this.h);
        /* The camera holds still while a knob is held, so the knob stays under the finger. */
        if (!this.grabbed || !this.framed) this.framed = val(camera.frame, this.state);
        const fit = frameFit(this.framed.map(p => sub(p, this.aim)), { right, up, back },
          { side: tan * aspect * Math.max(0.3, 1 - 2 * EDGE / this.w), top: free(TOOLBAR), bottom: free(FOOT) });
        this.framing = [fit.distance, ...fit.shift].map((goal, i) => ease(...this.framing[i], goal));
        const [[d], [a], [b]] = this.framing;
        distance = d;
        this.sight = add(this.aim, add(scale(right, a), scale(up, b)));
      }
      distance /= this.orbit.zoom;
      this.eye = add(this.sight, scale(back, distance));
      const c = this.camera;
      c.aspect = aspect;
      c.near = Math.max(0.05, distance - size * 4);
      c.far = distance + size * 6;
      c.position.set(...this.eye);
      c.lookAt(...this.sight);
      c.updateProjectionMatrix();
      c.updateMatrixWorld();
      /* The key light follows the camera, as if the object stood on a turntable in a fixed studio. */
      const light = (t, p) => fromSpherical({ theta: theta + t, phi: p, radius: 10 });
      this.key.position.set(...light(-0.75, 0.72));
      this.key.target.position.set(0, 0, 0);
      this.fill.position.set(...light(1.25, 1.35));
      this.key.target.updateMatrixWorld();
      return moving;
    }
    forward() { return unit(sub(this.sight, this.eye)); }
    project(p) {
      const v = (this.scratch = this.scratch || new THREE.Vector3()).set(p[0], p[1], p[2]).applyMatrix4(this.camera.matrixWorldInverse);
      const depth = -v.z;
      v.applyMatrix4(this.camera.projectionMatrix);
      return { x: (v.x + 1) / 2 * this.w, y: (1 - v.y) / 2 * this.h, depth, visible: depth > this.camera.near };
    }
    rayAt(x, y) {
      const v = new THREE.Vector3(x / this.w * 2 - 1, 1 - y / this.h * 2, 0.5).unproject(this.camera);
      return { origin: this.eye, dir: unit(sub([v.x, v.y, v.z], this.eye)) };
    }

    /* ---- Frames ---- */
    canPaint() { return !this.destroyed && !!this.scene && this.onScreen && !doc.hidden; }
    touch() { this.shadowDirty = true; this.wake(); }
    wake() { if (!this.raf && this.canPaint() && !this.refreshing) this.raf = requestAnimationFrame(t => this.frame(t)); }
    cancelFrame() { if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0; this.last = 0; }
    get animating() { return this.playing && !!val(this.lab.animate, this.state); }
    frame(now) {
      this.raf = 0;
      if (!this.canPaint() || !this.w) return;
      if (!this.acquire()) { this.teardown(); this.flat(); return; }
      const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 1 / 60;
      this.last = now;
      const animating = this.animating;
      if (animating) this.time += dt;
      if (this.dirty || animating) {
        this.dirty = false;
        this.refreshing = true;
        try {
          this.parts.forEach(p => p.refresh(this.state, this.time));
          if (this.lab.update) this.lab.update(this.state, this.time);
        } finally { this.refreshing = false; }
        this.shadowDirty = true;
        this.quietFrames = 0;
      }
      let moving = this.orbit.step(dt);
      moving = this.place(dt) || moving;
      moving = this.runPulses(dt) || moving;
      const rest = !moving && !animating && !this.tweens.size;
      const labelsMoving = this.overlay(dt, rest || (this.tick = (this.tick || 0) + 1) % 4 === 0);
      this.draw();
      this.fresh = false;
      if (this.still) { this.still.remove(); this.still = null; this.root.classList.remove('is-still'); }
      if (moving || animating || labelsMoving || this.tweens.size || this.dirty) this.wake();
      else this.last = 0;
    }
    draw() {
      const { renderer, scene, camera, floor } = this;
      if (!renderer) return;
      const eye = this.eye;
      this.parts.forEach(p => { if (p.on && p.onCamera) p.onCamera(eye); });
      const f = this.ground.material.uniforms;
      const z = val(floor.z, this.state);
      const center = val(floor.center, this.state);
      const reach = val(floor.reach, this.state);
      this.ground.position.set(center[0], center[1], z);
      this.ground.scale.set(reach, reach, 1);
      f.uStep.value = val(floor.step, this.state);
      f.uReach.value = reach;
      f.uCenter.value.set(center[0], center[1]);
      f.uLines.value = val(floor.lines, this.state) ? 1 : 0;
      f.uWidth.value = 1.15 * renderer.getPixelRatio();
      if (this.shadow && this.shadowDirty) {
        this.ground.visible = false;
        f.uMap.value = this.shadow.render(renderer, scene, { z, reach, center, range: val(floor.range, this.state) });
        f.uShadow.value.copy(this.shadow.matrix);
        this.ground.visible = true;
        this.shadowDirty = false;
      }
      this.ground.visible = eye[2] > z;
      renderer.render(scene, camera);
    }
    pulse(part) { if (!reduced() && part.materials.length) { this.pulses.push({ part, t: 0 }); this.wake(); } }
    runPulses(dt) {
      this.pulses = this.pulses.filter(p => {
        p.t += dt;
        const k = p.t >= 0.9 ? 0 : Math.sin(Math.PI * p.t / 0.45) ** 2 * 0.35;
        p.part.recolor();
        p.part.materials.forEach(m => { if (m.emissive) m.emissive.lerp(new THREE.Color(1, 1, 1), k); });
        return p.t < 0.9;
      });
      return this.pulses.length > 0;
    }

    /* ---- Labels and knobs ---- */
    hiddenAt(p) {
      const d = sub(p, this.eye);
      const distance = norm(d);
      const caster = (this.caster = this.caster || new THREE.Raycaster());
      caster.set(new THREE.Vector3(...this.eye), new THREE.Vector3(...scale(d, 1 / distance)));
      caster.far = distance - 0.05 * this.unit;
      const solid = this.occluders.filter(m => m.visible && m.parent && m.parent.visible && !m.material.transparent);
      return caster.intersectObjects(solid, false).some(hit => {
        const planes = hit.object.material.clippingPlanes;
        return !planes || planes.every(q => q.distanceToPoint(hit.point) >= 0);
      });
    }
    overlay(dt, exact) {
      const shown = [];
      this.labels.forEach(l => {
        const at = l.at && l.at.every(Number.isFinite) && l.text !== null && l.text !== undefined && l.text !== '' ? this.project(l.at) : null;
        if (!at || !at.visible) { this.fade(l, true); l.px = null; return; }
        if (exact && l.occlude) l.hidden = this.hiddenAt(l.at);
        l.px = at;
        if (l.hidden) { this.fade(l, true); return; }
        if (!l.w) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }
        shown.push(l);
      });
      const knobs = [];
      this.knobs.forEach(k => {
        const at = k.at && k.at.every(Number.isFinite) ? this.project(k.at) : null;
        const on = !!at && at.visible;
        k.el.classList.toggle('mf-off', !on);
        k.on = on;
        if (!on) return;
        k.px = at;
        k.el.style.transform = `translate(${at.x.toFixed(2)}px, ${at.y.toFixed(2)}px)`;
        if (exact) k.el.classList.toggle('is-behind', this.hiddenAt(k.at));
        knobs.push({ x: at.x, y: at.y, r: 14 });
      });
      const boxes = [];
      if (this.toolbar) boxes.push({ x: this.toolbar.offsetLeft, y: this.toolbar.offsetTop, w: this.toolbar.offsetWidth, h: this.toolbar.offsetHeight });
      if (this.hint && !this.hint.classList.contains('is-used')) { const w = this.hint.offsetWidth; boxes.push({ x: (this.w - w) / 2, y: this.hint.offsetTop, w, h: this.hint.offsetHeight }); }
      this.obstacles.forEach(f => f().forEach(p => { if (p) { const q = this.project(p); boxes.push({ x: q.x - 7, y: q.y - 7, w: 14, h: 14 }); } }));
      const items = shown.map(l => ({ w: l.w, h: l.h, x: l.px.x, y: l.px.y, r: l.o.gap === undefined ? 9 : l.o.gap, prefer: l.o.prefer, priority: l.o.priority, prev: l.index }));
      const solve = root.MathFig && root.MathFig.solveLabels ? root.MathFig.solveLabels : solveLabels;
      const spots = solve(items, { width: this.w, height: this.h, knobs, boxes });
      let moving = false;
      shown.forEach((l, i) => {
        const spot = spots[i];
        /* The offset from the anchor eases, so a label that changes side glides over and still tracks its point. */
        const to = [spot.x - l.px.x, spot.y - l.px.y];
        l.index = spot.index;
        if (!l.offset || !l.shown || reduced()) l.offset = to;
        else {
          const k = 1 - Math.exp(-14 * dt);
          l.offset = l.offset.map((v, c) => v + (to[c] - v) * k);
          if (Math.hypot(l.offset[0] - to[0], l.offset[1] - to[1]) > 0.4) moving = true;
          else l.offset = to;
        }
        l.box = { x: l.px.x + l.offset[0], y: l.px.y + l.offset[1], w: l.w, h: l.h };
        l.el.style.transform = `translate(${l.box.x.toFixed(2)}px, ${l.box.y.toFixed(2)}px)`;
        this.fade(l, spot.hidden);
      });
      return moving;
    }
    fade(l, off) {
      if (l.shown === !off) return;
      l.shown = !off;
      l.el.classList.toggle('mf-off', off);
      if (off) l.offset = null;
    }
    /* Overlapping, clipped, or displaced labels, in the format of MathFig's audit. */
    audit() {
      const issues = [];
      const shown = this.labels.filter(l => l.shown && l.box);
      const over = (a, b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 2 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 2;
      shown.forEach((a, i) => {
        shown.slice(i + 1).forEach(b => { if (over(a.box, b.box)) issues.push({ type: 'overlap', message: `Labels "${a.text}" and "${b.text}" overlap.` }); });
        if (a.box.x < 0 || a.box.y < 0 || a.box.x + a.w > this.w || a.box.y + a.h > this.h) issues.push({ type: 'clip', message: `Label "${a.text}" leaves the frame.` });
      });
      this.knobs.filter(k => k.on).forEach(k => { if (k.px.x < 8 || k.px.y < 8 || k.px.x > this.w - 8 || k.px.y > this.h - 8) issues.push({ type: 'knob-frame', message: `Knob "${k.o.label}" is outside the frame.` }); });
      return issues;
    }

    /* ---- Pointer, wheel, and keys ---- */
    interact() {
      const el = this.view;
      const down = new Map();
      let last = null;
      let speed = [0, 0];
      const span = () => { const [a, b] = [...down.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
      const hint = this.hint = make('div', 'lab3d-hint', this.stage);
      hint.textContent = root.matchMedia && root.matchMedia('(pointer: coarse)').matches ? 'Drag sideways to turn' : 'Drag to turn';
      hint.setAttribute('aria-hidden', 'true');
      const used = () => hint.classList.add('is-used');
      if (this.locked) used();
      this.listen(el, 'pointerdown', event => {
        if (event.button > 0) return;
        el.focus({ preventScroll: true });
        el.setPointerCapture(event.pointerId);
        down.set(event.pointerId, { x: event.clientX, y: event.clientY });
        this.orbit.held = true;
        this.orbit.goal = null;
        this.orbit.fling(0, 0);
        speed = [0, 0];
        last = { t: event.timeStamp, span: down.size === 2 ? span() : 0 };
        this.root.classList.add('is-turning');
      });
      this.listen(el, 'pointermove', event => {
        const p = down.get(event.pointerId);
        if (!p) return;
        const dx = event.clientX - p.x;
        const dy = event.clientY - p.y;
        p.x = event.clientX;
        p.y = event.clientY;
        if (down.size === 2) {
          const s = span();
          if (last.span) this.orbit.zoomBy(s / last.span);
          last.span = s;
        } else if (down.size === 1) {
          const k = 2.6 / Math.max(280, Math.min(this.w, this.h));
          this.orbit.rotate(-dx * k, -dy * k);
          const dt = Math.max(1, event.timeStamp - last.t) / 1000;
          speed = [speed[0] * 0.6 + 0.4 * (-dx * k / dt), speed[1] * 0.6 + 0.4 * (-dy * k / dt)];
          if (Math.abs(dx) + Math.abs(dy) > 1) used();
        }
        last.t = event.timeStamp;
        this.wake();
      });
      const up = event => {
        if (!down.delete(event.pointerId)) return;
        const rested = event.timeStamp - last.t;
        last = { t: event.timeStamp, span: 0 };
        if (down.size) return;
        this.orbit.held = false;
        this.root.classList.remove('is-turning');
        /* A release after a pause leaves the view where the learner put it. */
        if (event.type === 'pointerup' && rested < 80) this.orbit.fling(...speed);
        this.wake();
      };
      this.listen(el, 'pointerup', up);
      this.listen(el, 'pointercancel', up);
      this.listen(el, 'lostpointercapture', up);
      /* The wheel scrolls the page until the learner clicks into the figure or holds Ctrl, which is also the trackpad pinch. */
      this.listen(this.stage, 'wheel', event => {
        if (!event.ctrlKey && !event.metaKey && !this.stage.contains(doc.activeElement)) return;
        event.preventDefault();
        const lines = event.deltaMode === 1 ? 18 : 1;
        this.orbit.zoomBy(Math.exp(-clamp(event.deltaY * lines, -120, 120) * (event.ctrlKey ? 0.008 : 0.0016)));
        this.wake();
      }, { passive: false });
      this.listen(el, 'keydown', event => {
        const step = event.shiftKey ? 0.35 : 0.12;
        const turn = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        if (turn) {
          const from = this.orbit.goal || this.orbit;
          this.orbit.to({ theta: from.theta + turn[0], phi: from.phi + turn[1], zoom: from.zoom });
        } else if (event.key === '+' || event.key === '=') this.orbit.zoomBy(1.12);
        else if (event.key === '-' || event.key === '_') this.orbit.zoomBy(1 / 1.12);
        else if (event.key === '0' || event.key === 'Home') this.orbit.to(this.home());
        else if (event.key === 'Escape') { el.blur(); return; } else return;
        event.preventDefault();
        used();
        this.wake();
      });
      /* A lab shown as a still picture comes back to life when the learner reaches for it. */
      this.listen(this.stage, 'pointerenter', () => { if (!this.renderer) this.wake(); });
      this.listen(this.stage, 'focusin', () => { if (!this.renderer) this.wake(); });
    }

    /* ---- 2D fallback: the registry draws definition.fallback with the same controls and readouts ---- */
    flat() {
      if (this.chrome) { this.chrome.destroy(); this.chrome = null; }
      this.root.replaceChildren();
      this.root.className = 'lab3d-flat';
      this.root.removeAttribute('role');
      this.root.removeAttribute('aria-label');
      if (root.MathWidgets && root.MathWidgets.mountFallback && this.def.fallback) {
        this.flatHandle = root.MathWidgets.mountFallback(this.root, this.def, Object.assign({}, this.options, { params: this.target }));
      } else make('p', 'lab3d-note', this.root).textContent = val(this.def.describe, this.state) || this.def.title || '';
    }

    /* ---- End of life ---- */
    teardown() {
      this.cancelFrame();
      if (this.lab && this.lab.destroy) this.lab.destroy();
      this.drop();
      Object.keys(this.owned).forEach(kind => { this.owned[kind].forEach(r => { r.dispose(); count[kind] -= 1; }); this.owned[kind].clear(); });
      this.offs.splice(0).forEach(off => off());
      if (this.scene) this.scene.clear();
      this.parts = [];
      this.labels = [];
      this.knobs = [];
      this.occluders = [];
      this.obstacles = [];
      this.scene = this.shadow = this.ground = this.lab = null;
      [this.toolbar, this.still].forEach(el => el && el.remove());
      this.toolbar = this.still = null;
    }
    destroy() {
      if (this.destroyed) return;
      clearTimeout(this.quiet);
      this.tweens.forEach(t => t.tween && t.tween.stop());
      this.tweens.clear();
      this.teardown();
      this.destroyed = true;
      if (this.chrome) this.chrome.destroy();
      if (this.flatHandle) this.flatHandle.destroy();
      this.root.remove();
      labs.delete(this);
    }
  }

  /* ================= Mounting ================= */

  function mount(container, definition, options = {}) {
    if (!doc) throw new Error('Lab3D.mount needs a document');
    const lab = new Lab(container, definition, options);
    const flat = () => lab.flatHandle;
    const widgets = root.MathWidgets;
    const handle = {
      id: definition.id, kind: '3d', definition, el: lab.root, fig: null,
      getState: () => (flat() ? flat().getState() : lab.getState()),
      setState(patch, o = {}) {
        if (flat()) flat().setState(patch, o);
        else lab.set(patch, { animate: o.animate === undefined ? 'glide' : o.animate, silent: o.silent, duration: o.duration, source: 'program' });
        return handle;
      },
      reset(o) { return handle.setState(Object.assign(widgets ? widgets.defaults(definition) : {}, options.params), o); },
      lock(value = true) { if (flat()) flat().lock(value); else lab.lock(value); return handle; },
      limitHeight(px) {
        if (flat()) { if (flat().limitHeight) flat().limitHeight(px); return handle; }
        lab.stage.style.setProperty('--lab-cap', px ? `${Math.max(230, px)}px` : 'none');
        return handle;
      },
      goalMet: goal => !!widgets && widgets.goalMet(goal || options.goal, handle.getState(), definition.goals),
      celebrate() {
        if (flat()) { flat().celebrate(); return handle; }
        lab.parts.filter(p => p.on && p.options.key).forEach(p => p.pulse());
        if (root.MotionKit && root.MotionKit.burst) root.MotionKit.burst(lab.stage, { hue: 'jade' });
        return handle;
      },
      intro() { if (flat()) flat().intro(); return handle; },
      /* Named view presets; any other name returns to the starting view. */
      look(name) {
        if (!lab.orbit) return handle;
        if (lab.presets[name]) lab.look(lab.presets[name]); else { lab.orbit.to(lab.home()); lab.wake(); }
        return handle;
      },
      audit: () => (flat() ? flat().audit() : lab.audit()),
      get ready() { return !!flat() || !!(lab.scene && !lab.fresh); },
      destroy: () => lab.destroy()
    };
    if (!flat() && widgets && widgets.chrome) {
      lab.chrome = widgets.chrome(lab.root, definition, options, {
        get: () => lab.getState(), text: () => lab.text(), set: (patch, o) => lab.set(patch, o), on: (type, fn) => lab.on(type, fn),
        release: source => lab.release(source), used: () => lab.used(), locked: () => lab.locked, stage: lab.stage, handle
      });
    } else if (!flat() && options.onChange) lab.on('change', state => options.onChange(state));
    return handle;
  }
  function destroyAll() { [...labs].forEach(lab => lab.destroy()); }
  /* Live object counts. Every number returns to zero after destroyAll(). */
  function stats() { return Object.assign({ labs: labs.size, frames: [...labs].filter(l => l.raf).length }, count); }

  root.Lab3D = {
    mount, load, destroyAll, stats,
    get supported() { return webglSupported(); },
    _math: { toSpherical, fromSpherical, nearestTurn, approach, fitDistance, frameFit, rayPlane, rayLine, raySphere, isolines, niceLevels, tubeFrames, solveLabels, prismOf, edgeFaces, frameOf, glides, Orbit }
  };
})(typeof window !== 'undefined' ? window : globalThis);
