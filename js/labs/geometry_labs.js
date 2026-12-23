/* 3D labs for solid geometry: solids and their nets, equal cross-sections, and sections of a cone.
   See docs/widget-sdk.md section 4. z points up in every lab. */
(function (root) {
  'use strict';
  const DEG = Math.PI / 180;
  const TAU = Math.PI * 2;

  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const norm = a => Math.hypot(a[0], a[1], a[2]);
  const unit = a => scale(a, 1 / (norm(a) || 1));
  const mean = list => scale(list.reduce(add, [0, 0, 0]), 1 / list.length);

  /* ---------- Polyhedra ---------- */
  const PHI = (1 + Math.sqrt(5)) / 2;
  const signs = [-1, 1];
  const cyclic = ([a, b, c]) => [[a, b, c], [c, a, b], [b, c, a]];
  const RAW = {
    tetrahedron: () => [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]],
    cube: () => signs.flatMap(x => signs.flatMap(y => signs.map(z => [x, y, z]))),
    octahedron: () => signs.flatMap(s => cyclic([s, 0, 0])),
    dodecahedron: () => RAW.cube().concat(signs.flatMap(a => signs.flatMap(b => cyclic([0, a / PHI, b * PHI])))),
    icosahedron: () => signs.flatMap(a => signs.flatMap(b => cyclic([0, a, b * PHI])))
  };

  /* Faces of the convex hull, counterclockwise seen from outside. Coplanar points share one face. */
  function hullFaces(points) {
    const eps = 1e-7 * Math.max(1, ...points.map(norm));
    const found = new Map();
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        for (let k = j + 1; k < points.length; k++) {
          let n = cross(sub(points[j], points[i]), sub(points[k], points[i]));
          if (norm(n) < eps) continue;
          n = unit(n);
          const side = points.map(p => dot(n, sub(p, points[i])));
          if (Math.max(...side) > eps && Math.min(...side) < -eps) continue;
          if (Math.max(...side) > eps) n = scale(n, -1);
          const on = points.map((p, q) => q).filter(q => Math.abs(side[q]) <= eps);
          if (!found.has(on.join())) found.set(on.join(), { on, n });
        }
      }
    }
    return [...found.values()].map(({ on, n }) => {
      const c = mean(on.map(q => points[q]));
      const u = unit(sub(points[on[0]], c));
      const v = cross(n, u);
      const turn = q => Math.atan2(dot(sub(points[q], c), v), dot(sub(points[q], c), u));
      return on.slice().sort((a, b) => turn(a) - turn(b));
    });
  }
  const faceNormal = (vertices, face) => unit(cross(sub(vertices[face[1]], vertices[face[0]]), sub(vertices[face[2]], vertices[face[1]])));

  function edgesOf(faces) {
    const seen = new Map();
    faces.forEach((face, f) => face.forEach((a, i) => {
      const b = face[(i + 1) % face.length];
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      if (!seen.has(key)) seen.set(key, { a: Math.min(a, b), b: Math.max(a, b), faces: [] });
      seen.get(key).faces.push(f);
    }));
    return [...seen.values()];
  }

  /* Surface area and volume from the faces: triangles for the area, the divergence theorem for the volume. */
  function measure(vertices, faces) {
    let area = 0;
    let volume = 0;
    faces.forEach(face => {
      for (let i = 1; i < face.length - 1; i++) {
        const [a, b, c] = [vertices[face[0]], vertices[face[i]], vertices[face[i + 1]]];
        area += norm(cross(sub(b, a), sub(c, a))) / 2;
        volume += dot(a, cross(b, c)) / 6;
      }
    });
    return { area, volume };
  }

  const cache = new Map();
  /* A convex polyhedron resting on the floor: face 0 is its base, the base center lies on the z axis. */
  function polyhedron({ solid, n = 5, edge = 1, height = 1 }) {
    const key = [solid, n, edge, height].join('|');
    if (cache.has(key)) return cache.get(key);
    let vertices;
    if (solid === 'prism' || solid === 'pyramid') {
      const r = edge / (2 * Math.sin(Math.PI / n));
      const ring = z => Array.from({ length: n }, (_, i) => {
        const a = TAU * (i + 0.5) / n - Math.PI / 2;
        return [r * Math.cos(a), r * Math.sin(a), z];
      });
      vertices = solid === 'prism' ? ring(0).concat(ring(height)) : ring(0).concat([[0, 0, height]]);
    } else {
      vertices = RAW[solid]();
      const e = edgesOf(hullFaces(vertices))[0];
      const k = edge / norm(sub(vertices[e.a], vertices[e.b]));
      vertices = vertices.map(v => scale(v, k));
    }
    let faces = hullFaces(vertices);
    if (solid === 'prism' || solid === 'pyramid') {
      const base = faces.findIndex(face => faceNormal(vertices, face)[2] < -1 + 1e-9);
      faces = [faces[base]].concat(faces.filter((_, i) => i !== base));
    } else {
      /* Lay face 0 on the floor with one of its edges parallel to the x axis, nearest the reader. */
      const down = faceNormal(vertices, faces[0]);
      const x = unit(sub(vertices[faces[0][0]], vertices[faces[0][1]]));
      const y = cross(scale(down, -1), x);
      const o = mean(faces[0].map(i => vertices[i]));
      vertices = vertices.map(p => { const q = sub(p, o); return [dot(q, x), dot(q, y), -dot(q, down)]; });
      const mid = mean([vertices[faces[0][0]], vertices[faces[0][1]]]);
      if (mid[1] > 0) vertices = vertices.map(p => [-p[0], -p[1], p[2]]);
    }
    const edges = edgesOf(faces);
    const poly = Object.assign({
      solid, vertices, faces, edges, V: vertices.length, E: edges.length, F: faces.length,
      chi: vertices.length - edges.length + faces.length
    }, measure(vertices, faces));
    poly.net = net(poly);
    if (cache.size > 200) cache.clear();
    cache.set(key, poly);
    return poly;
  }

  /* ---------- Nets ----------
     A net is a spanning tree of the faces. Each child turns about the edge it shares with its parent. */
  function spanningTree(poly, visit) {
    const next = poly.faces.map((face, f) => face.map((a, i) => {
      const b = face[(i + 1) % face.length];
      const e = poly.edges.find(q => (q.a === a && q.b === b) || (q.a === b && q.b === a));
      return { child: e.faces[0] === f ? e.faces[1] : e.faces[0], a, b };
    }));
    const tree = [{ face: 0, parent: -1 }];
    const used = new Set([0]);
    const attach = (parent, link) => {
      if (used.has(link.child)) return false;
      used.add(link.child);
      tree.push({ face: link.child, parent, a: link.a, b: link.b });
      return true;
    };
    visit(next, attach, tree, used);
    for (let i = 0; i < tree.length; i++) next[tree[i].face].forEach(link => attach(tree[i].face, link));
    return tree;
  }

  function net(poly) {
    const candidates = [];
    /* Breadth first from the base, starting each face at a different edge. */
    for (let start = 0; start < poly.faces[0].length; start++) {
      candidates.push(spanningTree(poly, (next, attach) => {
        next[0].map((_, i) => next[0][(i + start) % next[0].length]).forEach(link => attach(0, link));
      }));
    }
    /* Two flowers: the base with its ring, then the opposite face with its ring. */
    const base = faceNormal(poly.vertices, poly.faces[0]);
    const far = poly.faces.findIndex((face, f) => f > 0 && dot(faceNormal(poly.vertices, face), base) < -1 + 1e-6);
    if (far > 0) {
      candidates.push(spanningTree(poly, (next, attach, tree, used) => {
        next[0].forEach(link => attach(0, link));
        for (let i = 0; i < tree.length && !used.has(far); i++) {
          const f = tree[i].face;
          const step = next[f].find(link => link.child === far) || next[f].find(link => !used.has(link.child) && next[link.child].some(l => l.child === far));
          if (step) { attach(f, step); i = tree.length - 2; }
        }
        if (used.has(far)) next[far].forEach(link => attach(far, link));
      }));
    }
    /* A belt with caps, for a solid whose faces ring the axis through two opposite corners. This is the usual icosahedron net. */
    const corners = poly.vertices;
    const heart = mean(corners);
    const belts = [];
    corners.forEach((p, a) => {
      const b = corners.findIndex(q => norm(sub(add(p, q), scale(heart, 2))) < 1e-6);
      if (b < a || poly.faces[0].includes(a) || poly.faces[0].includes(b)) return;
      const belt = new Set(poly.faces.map((face, i) => i).filter(i => !poly.faces[i].includes(a) && !poly.faces[i].includes(b)));
      if (belt.size < 8 || poly.faces.some(face => face.length > 3)) return;
      belts.push(spanningTree(poly, (next, attach, tree, used) => {
        /* Walk both ways around the belt, so the base stays near the middle of the strip. */
        for (let i = 0; i < tree.length && used.size < belt.size; i++) {
          next[tree[i].face].filter(link => belt.has(link.child)).forEach(link => { if (used.size < belt.size) attach(tree[i].face, link); });
        }
      }));
    });
    const flatBelts = belts.map(tree => { const flat = unfold(poly, tree, 1); return Object.assign({ tree, bad: overlaps(flat) }, bounds(flat)); }).filter(x => !x.bad);
    if (flatBelts.length) return flatBelts.reduce((x, y) => (y.depth < x.depth - 1e-9 ? y : x));
    let best = null;
    candidates.forEach(tree => {
      const flat = unfold(poly, tree, 1);
      if (overlaps(flat)) return;
      const box = bounds(flat);
      if (!best || box.radius < best.radius - 1e-9) best = Object.assign({ tree }, box);
    });
    return best || Object.assign({ tree: candidates[0] }, bounds(unfold(poly, candidates[0], 1)));
  }

  const turnAbout = (p, a, axis, angle) => {
    const q = sub(p, a);
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return add(a, add(add(scale(q, c), scale(cross(axis, q), s)), scale(axis, dot(axis, q) * (1 - c))));
  };

  /* Polygons of the partly opened solid, indexed like poly.faces. t = 0 is the solid, t = 1 the flat net. */
  function unfold(poly, tree, t) {
    const moves = [];
    const out = [];
    tree.forEach(({ face, parent, a, b }) => {
      const chain = parent < 0 ? [] : moves[parent].slice();
      if (parent >= 0) {
        const np = faceNormal(poly.vertices, poly.faces[parent]);
        const nc = faceNormal(poly.vertices, poly.faces[face]);
        const angle = Math.acos(Math.max(-1, Math.min(1, dot(np, nc))));
        chain.push({ at: poly.vertices[a], axis: unit(sub(poly.vertices[b], poly.vertices[a])), angle });
      }
      moves[face] = chain;
      out[face] = poly.faces[face].map(i => {
        let p = poly.vertices[i];
        for (let k = chain.length - 1; k >= 0; k--) p = turnAbout(p, chain[k].at, chain[k].axis, -chain[k].angle * t);
        return p;
      });
    });
    return out;
  }

  function bounds(polygons) {
    const all = polygons.flat();
    const lo = [0, 1].map(k => Math.min(...all.map(p => p[k])));
    const hi = [0, 1].map(k => Math.max(...all.map(p => p[k])));
    const center = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2];
    return { center, radius: Math.max(...all.map(p => Math.hypot(p[0] - center[0], p[1] - center[1]))), width: hi[0] - lo[0], depth: hi[1] - lo[1] };
  }

  /* Separating axis test on the flat polygons; touching along an edge does not count as overlap. */
  function overlaps(polygons) {
    const axes = polygon => polygon.map((p, i) => {
      const q = polygon[(i + 1) % polygon.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return [(q[1] - p[1]) / l, (p[0] - q[0]) / l];
    });
    const span = (polygon, axis) => {
      const d = polygon.map(p => p[0] * axis[0] + p[1] * axis[1]);
      return [Math.min(...d), Math.max(...d)];
    };
    for (let i = 0; i < polygons.length; i++) {
      for (let j = i + 1; j < polygons.length; j++) {
        const apart = axes(polygons[i]).concat(axes(polygons[j])).some(axis => {
          const [a, b] = span(polygons[i], axis);
          const [c, d] = span(polygons[j], axis);
          return b <= c + 1e-6 || d <= a + 1e-6;
        });
        if (!apart) return true;
      }
    }
    return false;
  }

  /* ---------- Equal cross-sections ---------- */
  function slices(R, h) {
    const ball = Math.sqrt(Math.max(0, R * R - h * h));
    return {
      ballRadius: ball, holeRadius: h,
      ball: Math.PI * ball * ball,
      ring: Math.PI * R * R - Math.PI * h * h,
      volume: 2 / 3 * Math.PI * R ** 3
    };
  }

  /* ---------- Sections of a cone ----------
     Cone: x^2 + y^2 = k^2 z^2 with k = tan(half). Plane: n . p = shift with n = (sin tilt, 0, cos tilt).
     In the plane, u runs along (cos tilt, 0, -sin tilt) and w along y, both from the point shift * n, and
     w^2 = A u^2 + B u + C. Then A = e^2 - 1, and e = sin tilt / cos half. Angles are in degrees. */
  function conic({ tilt, half, shift }) {
    const b = tilt * DEG;
    const a = half * DEG;
    const [sb, cb] = [Math.sin(b), Math.cos(b)];
    const k = Math.tan(a);
    const n = [sb, 0, cb];
    const e1 = [cb, 0, -sb];
    const e2 = [0, 1, 0];
    const e = sb / Math.cos(a);
    const A = k * k * sb * sb - cb * cb;
    const B = -2 * shift * sb * cb * (k * k + 1);
    const C = shift * shift * (k * k * cb * cb - sb * sb);
    const same = Math.abs(tilt - (90 - half)) < 0.25;
    let type;
    if (Math.abs(shift) < 1e-9) type = same ? 'line' : tilt < 90 - half ? 'point' : 'crossing lines';
    else if (Math.abs(tilt) < 0.25) type = 'circle';
    else type = same ? 'parabola' : tilt < 90 - half ? 'ellipse' : 'hyperbola';
    /* Spheres tangent to the cone and the plane touch the plane at the foci. */
    const spheres = [];
    if (Math.abs(shift) > 1e-9) {
      [cb + Math.sin(a), cb - Math.sin(a)].forEach(d => {
        if (Math.abs(d) < 5e-3) return;
        const z = shift / d;
        const center = [0, 0, z];
        spheres.push({ center, radius: Math.abs(z) * Math.sin(a), focus: add(center, scale(n, shift - z * cb)) });
      });
    }
    return { type, e: type === 'circle' ? 0 : same ? 1 : e, A, B, C, n, e1, e2, k, tilt, half, shift, spheres, foci: spheres.map(s => s.focus) };
  }

  /* The visible arcs of the section on the cone cut off at |z| = H. Each arc is a list of points; `closed` marks a full loop.
     A generator at angle p meets the plane at z = shift / (k cos p sin tilt + cos tilt). */
  function conicArcs(c, H, samples = 160) {
    if (Math.abs(c.shift) < 1e-9) return [];
    const ks = c.k * c.n[0];
    const cb = c.n[2];
    const lim = Math.abs(c.shift) / H;
    const at = p => {
      const z = c.shift / (ks * Math.cos(p) + cb);
      return [c.k * z * Math.cos(p), c.k * z * Math.sin(p), z];
    };
    const sweep = (from, to) => Array.from({ length: samples + 1 }, (_, i) => {
      /* Ease toward both ends, where equal angle steps leave long gaps. */
      const t = (1 - Math.cos(Math.PI * i / samples)) / 2;
      return at(from + (to - from) * t);
    });
    const arcs = [];
    if (ks < 1e-9) {
      if (cb >= lim) arcs.push({ closed: true, points: sweep(-Math.PI, Math.PI) });
      return arcs;
    }
    const near = (lim - cb) / ks;
    if (near <= -1) arcs.push({ closed: true, points: sweep(-Math.PI, Math.PI) });
    else if (near < 1) arcs.push({ closed: false, points: sweep(-Math.acos(near), Math.acos(near)) });
    const opposite = (-lim - cb) / ks;
    if (opposite > -1 && opposite < 1) arcs.push({ closed: false, points: sweep(Math.acos(opposite), TAU - Math.acos(opposite)) });
    return arcs;
  }

  const _math = {
    hullFaces, edgesOf, measure, polyhedron, unfold, overlaps, bounds, faceNormal, slices, conic, conicArcs,
    dot, cross, sub, add, scale, norm, unit
  };

  /* ---------- Shared drawing helpers ---------- */
  const text = (x, digits = 2) => {
    const s = (Math.abs(x) < 0.5 * Math.pow(10, -digits) ? 0 : x).toFixed(digits);
    return s.replace('-', '\u2212');
  };
  const circle = (r, z, n = 96, cx = 0, cy = 0) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(TAU * i / n), cy + r * Math.sin(TAU * i / n), z]);
  /* Parallel projection for the 2D fallbacks: turned by `yaw` and seen from `lift` degrees above the floor. */
  const projector = (yaw, lift) => {
    const [cy, sy, cl, sl] = [Math.cos(yaw * DEG), Math.sin(yaw * DEG), Math.cos(lift * DEG), Math.sin(lift * DEG)];
    const flat = p => [p[0] * cy - p[1] * sy, (p[0] * sy + p[1] * cy) * sl + p[2] * cl];
    flat.depth = p => (p[0] * sy + p[1] * cy) * cl - p[2] * sl;
    return flat;
  };

  /* ================= Solids and nets ================= */
  const NAMES = {
    tetrahedron: 'Tetrahedron', cube: 'Cube', octahedron: 'Octahedron', dodecahedron: 'Dodecahedron', icosahedron: 'Icosahedron',
    prism: 'Prism', pyramid: 'Pyramid'
  };
  const SIDES = { 3: 'triangular', 4: 'square', 5: 'pentagonal', 6: 'hexagonal', 7: 'heptagonal', 8: 'octagonal' };
  const isFamily = s => s.solid === 'prism' || s.solid === 'pyramid';
  const nameOf = s => (isFamily(s) ? `${SIDES[s.n]} ${s.solid}` : NAMES[s.solid].toLowerCase());
  const polyOf = s => polyhedron({ solid: s.solid, n: Math.round(s.n), edge: s.edge, height: s.height });
  const ease = t => t * t * (3 - 2 * t);

  /* Polygons in place on the floor: the net slides so that its middle ends under the camera target. */
  let opened = { key: '' };
  function openFaces(s) {
    const key = [s.solid, s.n, s.edge, s.height, s.unfold, s.mark].join('|');
    if (opened.key !== key) opened = { key, faces: placeFaces(s) };
    return opened.faces;
  }
  function placeFaces(s) {
    const poly = polyOf(s);
    const t = s.unfold;
    const [cx, cy] = poly.net.center;
    const shift = [-cx * ease(t), -cy * ease(t), 0];
    let faces = unfold(poly, poly.net.tree, t).map(p => p.map(q => add(q, shift)));
    if (s.mark === 'faces') {
      const gap = 0.16 * (1 - t);
      faces = faces.map(p => {
        const c = mean(p);
        const n = unit(cross(sub(p[1], p[0]), sub(p[2], p[1])));
        return p.map(q => add(add(c, scale(sub(q, c), 0.94)), scale(n, gap)));
      });
      const low = Math.min(...faces.flat().map(q => q[2]));
      faces = faces.map(p => p.map(q => [q[0], q[1], q[2] - low]));
    }
    return faces;
  }
  /* Edge lists of the open solid. Hinges join a face to its parent in the net; every other edge is cut. */
  function openEdges(s) {
    const poly = polyOf(s);
    const faces = openFaces(s);
    const cut = [];
    const hinge = [];
    const folds = new Set(poly.net.tree.filter(k => k.parent >= 0).map(k => `${Math.min(k.a, k.b)}-${Math.max(k.a, k.b)}`));
    poly.faces.forEach((face, f) => face.forEach((a, i) => {
      const b = face[(i + 1) % face.length];
      const pair = [faces[f][i], faces[f][(i + 1) % face.length]];
      const fold = folds.has(`${Math.min(a, b)}-${Math.max(a, b)}`) && s.mark !== 'faces';
      if (!fold) cut.push(pair);
      else if (a < b) hinge.push(pair);   /* both faces share it; one copy keeps the dashes clean */
    }));
    return { cut, hinge };
  }
  const middle = s => [0, 0, Math.max(...openFaces(s).flat().map(p => p[2])) / 2];

  const solids = {
    id: 'lab.solids-explorer',
    kind: '3d',
    title: 'Solids and their nets',
    tags: ['geometry', 'solids', 'nets', 'euler', 'surface area', 'volume'],
    params: {
      solid: { default: 'cube' },
      n: { default: 5, min: 3, max: 8, step: 1 },
      height: { default: 1.5, min: 0.5, max: 3, step: 0.1 },
      edge: { default: 1, min: 1, max: 2, step: 0.1 },
      unfold: { default: 0, min: 0, max: 1, step: 0.01 },
      mark: { default: 'none' }
    },
    controls: [
      { type: 'segmented', key: 'solid', label: 'Solid', options: Object.keys(NAMES).map(value => ({ value, label: NAMES[value] })) },
      { type: 'slider', key: 'unfold', min: 0, max: 1, step: 0.01, label: 'Unfold', format: v => `${Math.round(v * 100)}%` },
      { type: 'stepper', key: 'n', min: 3, max: 8, step: 1, label: 'Base sides', show: isFamily },
      { type: 'slider', key: 'height', min: 0.5, max: 3, step: 0.1, label: 'Height', show: isFamily },
      { type: 'slider', key: 'edge', min: 1, max: 2, step: 0.1, label: 'Edge length' },
      { type: 'segmented', key: 'mark', label: 'Count', options: [{ value: 'none', label: 'None' }, { value: 'corners', label: 'Corners' }, { value: 'edges', label: 'Edges' }, { value: 'faces', label: 'Faces' }] }
    ],
    derive(s) {
      const { V, E, F, chi, area, volume } = polyOf(s);
      return { V, E, F, euler: chi, area, volume };
    },
    readout: [
      { label: 'Corners V', value: s => String(s.V) },
      { label: 'Edges E', value: s => String(s.E) },
      { label: 'Faces F', value: s => String(s.F) },
      { label: 'V \u2212 E + F', value: s => String(s.euler) },
      { label: 'Surface area', value: s => text(s.area) },
      { label: 'Volume', value: s => text(s.volume) }
    ],
    describe: s => `A ${nameOf(s)} with ${s.V} corners, ${s.E} edges, and ${s.F} faces. ${s.unfold > 0.985 ? 'It lies flat as a net.' : s.unfold > 0.015 ? `It is ${Math.round(s.unfold * 100)} percent unfolded.` : 'It is closed.'} Surface area ${text(s.area)}, volume ${text(s.volume)}.`,
    goals: {
      net: { prompt: 'Unfold the solid until every face lies flat.', check: s => s.unfold >= 0.985, solution: { unfold: 1 } },
      twenty: { prompt: 'Find a solid with 20 faces.', check: s => s.F === 20, solution: { solid: 'icosahedron' } },
      tenCorners: { prompt: 'Build a solid with 10 corners and 15 edges.', check: s => s.V === 10 && s.E === 15, solution: { solid: 'prism', n: 5 } },
      eightEdges: { prompt: 'Build a solid with exactly 8 edges.', check: s => s.E === 8, solution: { solid: 'pyramid', n: 4 } }
    },
    camera: {
      position: [3.1, -6.4, 3.9],
      fov: 26,
      target: middle,
      /* Leaves room around a closed solid, so a longer edge visibly makes it grow; a net fills the frame. */
      fit(s) {
        const c = middle(s);
        const radius = Math.max(...openFaces(s).flat().map(p => norm(sub(p, c))));
        const room = 1.42 * Math.pow(s.edge, -0.4);
        return radius * (room + (1.02 - room) * ease(s.unfold));
      }
    },
    floor: { reach: s => Math.max(3, polyOf(s).net.radius * 1.7), range: s => Math.max(1.2, middle(s)[2] * 2), step: 1 },
    build({ kit }) {
      kit.solid({ polygons: openFaces }, { hue: 'cobalt', backTone: 'soft', edges: false });
      const loud = s => s.mark === 'edges';
      kit.segments(s => openEdges(s).cut, { hue: s => (loud(s) ? 'persimmon' : 'cobalt'), tone: s => (loud(s) ? 'pure' : 'edge'), width: s => (loud(s) ? 5 : 2.4) });
      kit.segments(s => openEdges(s).hinge, {
        hue: s => (loud(s) ? 'persimmon' : 'cobalt'), tone: s => (loud(s) ? 'pure' : 'edge'), width: s => (loud(s) ? 5 : s.unfold > 0.02 ? 1.8 : 2.4),
        dash: s => { const k = polyOf(s).net.radius * 0.045; return s.unfold > 0.02 && !loud(s) ? [k, k * 0.75] : false; }
      });
      kit.points(s => openFaces(s).flat(), { hue: 'persimmon', size: s => 1.25 * Math.sqrt(s.edge), show: s => s.mark === 'corners' });
      kit.label(s => {
        const base = openFaces(s)[0];
        const front = base.map((p, i) => scale(add(p, base[(i + 1) % base.length]), 0.5)).sort((a, b) => a[1] - b[1])[0];
        return front;
      }, s => `a=${+s.edge.toFixed(1)}`, { hue: 'cobalt', prefer: 's', show: s => s.unfold < 0.02 || s.solid === 'pyramid', occlude: false });
      return {};
    },
    view: { x: [-3.4, 3.4], y: [-2, 3] },
    fallback(fig) {
      const flat = projector(-24, 28);
      const sorted = s => {
        const k = 2.1 / this.camera.fit(s);
        return openFaces(s).map(p => p.map(q => scale(q, k))).sort((a, b) => flat.depth(mean(b)) - flat.depth(mean(a)));
      };
      for (let i = 0; i < 20; i++) {
        fig.polygon(s => (sorted(s)[i] || [[0, 0, 0], [0, 0, 0], [0, 0, 0]]).map(flat), { hue: 'cobalt', fill: true, show: s => i < s.F });
      }
      fig.custom(({ state: s, px, el }) => {
        const faces = sorted(s).map(p => p.map(q => px(flat(q))));
        if (s.mark === 'corners') return faces.flat().map(([cx, cy]) => el('circle', { cx, cy, r: 5, hue: 'persimmon', fill: 'solid', stroke: 'paper' }));
        if (s.mark === 'edges') return faces.map(p => el('path', { d: `M${p.map(q => q.join(' ')).join('L')}Z`, hue: 'persimmon', stroke: 'hue', width: 4, fill: false }));
        return [];
      });
    }
  };

  /* ================= Equal slices, equal volumes ================= */
  const R = 3;
  const AT = { ball: [-3.7, 0], drum: [3.7, 0] };
  const place = ([x, y], p) => [p[0] + x, p[1] + y, p[2]];
  /* Points on the two solids that must stay in the picture. */
  const OUTLINE = {
    ball: [0, 25, 50, 75].flatMap(a => circle(R * Math.cos(a * DEG), R * Math.sin(a * DEG), 24, ...AT.ball)),
    drum: [0, R].flatMap(z => circle(R, z, 24, ...AT.drum))
  };
  const cavalieri = {
    id: 'lab.cavalieri',
    kind: '3d',
    title: 'Equal slices, equal volumes',
    tags: ['geometry', 'volume', 'sphere', 'cavalieri', 'cross-section'],
    params: { h: { default: 1.5, min: 0, max: R, step: 0.05 }, proof: { default: false } },
    controls: [
      { type: 'slider', key: 'h', min: 0, max: R, step: 0.05, label: 'Slice height h', format: v => text(v) },
      { type: 'toggle', key: 'proof', label: 'Show the radii' }
    ],
    derive(s) {
      const c = slices(R, s.h);
      return { ballArea: c.ball, ringArea: c.ring, share: c.ball / (Math.PI * R * R), radius: c.ballRadius };
    },
    readout: [
      { label: 'Disc area', value: s => text(s.ballArea) },
      { label: 'Ring area', value: s => text(s.ringArea) },
      { label: 'Volume of each solid', value: () => text(slices(R, 0).volume) }
    ],
    describe: s => `A hemisphere of radius 3 stands beside a cylinder of radius 3 and height 3 with a cone removed. A level plane at height ${text(s.h)} cuts a disc of area ${text(s.ballArea)} and a ring of area ${text(s.ringArea)}.`,
    goals: {
      half: { prompt: 'Raise the plane until each slice has half the area of the base.', check: s => Math.abs(s.share - 0.5) < 0.02, solution: { h: R * Math.SQRT1_2 } },
      base: { prompt: 'Lower the plane to the base, where both slices are full discs.', check: s => s.h <= 0.03, solution: { h: 0 } },
      top: { prompt: 'Raise the plane until both slices vanish.', check: s => s.h >= R - 0.03, solution: { h: R } }
    },
    /* Side by side when the stage is wide. A narrow stage starts from a corner, so the solids share its height. */
    camera: {
      position: [0, -15, 8.4], narrow: [-10, -10, 10.7], fov: 26, target: [0, 0, 1.15], frame: [...OUTLINE.ball, ...OUTLINE.drum],
      presets: { side: { label: 'Side', from: [0, -1, 0.1] } }
    },
    floor: { step: 1, reach: 12, range: 4 },
    build({ kit }) {
      const ghost = 0.12;
      const angle = s => Math.asin(Math.min(1, s.h / R));
      const dome = (u, a) => place(AT.ball, [R * Math.cos(a) * Math.cos(u), R * Math.cos(a) * Math.sin(u), R * Math.sin(a)]);
      const wall = (u, z) => place(AT.drum, [R * Math.cos(u), R * Math.sin(u), z]);
      const funnel = (u, z) => place(AT.drum, [z * Math.cos(u), z * Math.sin(u), z]);
      const some = s => s.h > 0.004;
      const rest = s => s.h < R - 0.004;
      kit.parametric(dome, { v: s => [0, angle(s)], segments: [96, 24], wrapU: true, hue: 'cobalt', outline: true, show: some });
      kit.parametric(dome, { v: s => [angle(s), Math.PI / 2], segments: [96, 20], wrapU: true, hue: 'cobalt', opacity: ghost, tone: 'pure', shadow: false, show: rest });
      kit.parametric(wall, { v: s => [0, s.h], segments: [96, 2], wrapU: true, hue: 'iris', outline: true, show: some });
      kit.parametric(funnel, { v: s => [0, s.h], segments: [96, 6], wrapU: true, hue: 'iris', show: some });
      kit.parametric(wall, { v: s => [s.h, R], segments: [96, 2], wrapU: true, hue: 'iris', opacity: ghost, tone: 'pure', shadow: false, show: rest });
      kit.parametric(funnel, { v: s => [s.h, R], segments: [96, 6], wrapU: true, hue: 'iris', opacity: ghost, tone: 'pure', shadow: false, show: rest });
      /* The two cross-sections. */
      kit.polygon(s => circle(s.radius, s.h, 96, ...AT.ball), { hue: 'marigold', show: s => s.radius > 0.02 });
      kit.parametric((u, v, s) => { const r = s.h + (R - s.h) * v; return place(AT.drum, [r * Math.cos(u), r * Math.sin(u), s.h]); }, { v: [0, 1], segments: [96, 1], hue: 'marigold', tone: 'bright', show: rest });
      kit.polyline(s => circle(s.h, s.h, 96, ...AT.drum), { closed: true, hue: 'marigold', tone: 'edge', width: 2.4, show: s => some(s) && rest(s) });
      kit.polyline(s => circle(R, s.h, 96, ...AT.drum), { closed: true, hue: 'marigold', tone: 'edge', width: 2.4, show: rest });
      /* Resting outlines. */
      kit.polyline(circle(R, 0, 96, ...AT.ball), { closed: true, hue: 'cobalt', tone: 'edge', width: 2 });
      [0, R].forEach(z => kit.polyline(circle(R, z, 96, ...AT.drum), { closed: true, hue: 'iris', tone: z ? 'mute' : 'edge', width: 2, show: z ? rest : true }));
      kit.plane({ point: s => [0, 0, s.h], normal: [0, 0, 1], size: [15, 7.4], hue: 'muted', opacity: 0.07 });
      /* The height ruler between the solids. */
      kit.polyline([[0, 0, 0], [0, 0, R]], { hue: 'muted', width: 1.6 });
      kit.segments([0, 1, 2, 3].map(z => [[-0.12, 0, z], [0.12, 0, z]]), { hue: 'muted', width: 1.6 });
      kit.handle({
        line: { from: [0, 0, 0], along: [0, 0, 1], range: [0, R] }, at: s => [0, 0, s.h], to: p => ({ h: Math.round(p[2] * 20) / 20 }),
        step: 0.05, hue: 'marigold', label: 'Slice height', value: s => text(s.h)
      });
      kit.label(s => [0, 0, s.h], s => `h=${text(s.h)}`, { prefer: 'n', gap: 17, priority: 4, occlude: false });
      kit.label(s => [AT.ball[0], 0, s.h], String.raw`\pi\,(R^2-h^2)`, { prefer: 'c', hue: 'ink', priority: 3, show: s => !s.proof && s.radius > 1.9, occlude: false });
      kit.label(s => [AT.drum[0], -(s.h + R) / 2, s.h], String.raw`\pi R^2-\pi h^2`, { prefer: 'c', hue: 'ink', priority: 3, show: s => !s.proof && R - s.h > 1.1, occlude: false });
      /* Why the areas agree: r^2 = R^2 - h^2 in the ball, and the cone has radius h at height h. */
      const c = AT.ball;
      const d = AT.drum;
      const on = s => s.proof && some(s) && rest(s);
      const side = { ball: s => [c[0] + s.radius * 0.8, -s.radius * 0.6, s.h], cone: s => [d[0] + s.h * 0.8, -s.h * 0.6, s.h], drum: s => [d[0] + R * 0.8, -R * 0.6, s.h] };
      kit.polyline(s => [[c[0], 0, s.h], side.ball(s)], { hue: 'ink', width: 3, show: on });
      kit.label(s => scale(add([c[0], 0, s.h], side.ball(s)), 0.5), String.raw`r=\sqrt{R^2-h^2}`, { hue: 'ink', prefer: 'sw', priority: 3, show: on, occlude: false });
      kit.polyline(s => [[d[0], 0, s.h], side.cone(s)], { hue: 'ink', width: 3, show: on });
      kit.label(s => scale(add([d[0], 0, s.h], side.cone(s)), 0.5), 'h', { hue: 'ink', prefer: 'n', priority: 3, show: on, occlude: false });
      kit.polyline(s => [[d[0], 0, s.h + 0.004], [d[0] - R * 0.8, -R * 0.6, s.h + 0.004]], { hue: 'ink', width: 3, show: on });
      kit.label(s => [d[0] - R * 0.6, -R * 0.45, s.h], 'R', { hue: 'ink', prefer: 's', priority: 3, show: on, occlude: false });
      return {};
    },
    view: { x: [-7.4, 7.4], y: [-1.4, 4] },
    fallback(fig) {
      const wide = 0.3;
      const oval = (cx, r, z) => Array.from({ length: 49 }, (_, i) => [cx + r * Math.cos(TAU * i / 48), z + wide * r * Math.sin(TAU * i / 48)]);
      const [a, b] = [AT.ball[0], AT.drum[0]];
      fig.polyline(Array.from({ length: 41 }, (_, i) => [a + R * Math.cos(Math.PI * i / 40), R * Math.sin(Math.PI * i / 40)]), { hue: 'cobalt' });
      fig.polyline(oval(a, R, 0), { hue: 'cobalt' });
      [0, R].forEach(z => fig.polyline(oval(b, R, z), { hue: 'iris' }));
      fig.segment([b - R, 0], [b - R, R], { hue: 'iris' });
      fig.segment([b + R, 0], [b + R, R], { hue: 'iris' });
      fig.segment([b, 0], [b - R, R], { hue: 'iris', dash: true });
      fig.segment([b, 0], [b + R, R], { hue: 'iris', dash: true });
      fig.polygon(s => oval(a, s.radius, s.h), { hue: 'marigold', fill: true });
      fig.polygon(s => oval(b, R, s.h).concat(oval(b, s.h, s.h).reverse()), { hue: 'marigold', fill: true, stroke: false });
      [() => R, s => s.h].forEach(r => fig.polyline(s => oval(b, r(s), s.h), { hue: 'ink' }));
      const on = s => s.proof && s.h > 0.05 && s.h < R - 0.05;
      fig.segment(s => [a, s.h], s => [a + s.radius, s.h], { hue: 'persimmon', width: 3, label: { tex: 'r', prefer: 'n', show: on }, show: on });
      fig.segment(s => [b, s.h], s => [b + s.h, s.h], { hue: 'persimmon', width: 3, label: { tex: 'h', prefer: 'n', show: on }, show: on });
      fig.segment(s => [b, s.h], s => [b - R, s.h], { hue: 'ink', width: 2, label: { tex: 'R', prefer: 's', show: on }, show: on });
      fig.handle({ x: 0, y: 'h', axis: 'y', hue: 'marigold', name: 'Slice height' });
      fig.label(s => [0, s.h], s => `h=${text(s.h)}`, { prefer: 'n' });
    }
  };

  /* ================= Sections of a cone ================= */
  const H = 2.7;
  const KIND = { circle: 'Circle', ellipse: 'Ellipse', parabola: 'Parabola', hyperbola: 'Hyperbola', point: 'A point', line: 'One line', 'crossing lines': 'Two crossing lines' };
  const arcsOf = s => conicArcs(conic(s), H);
  /* The drawn piece of the cutting plane: half-width L, cut off where it would rise past the ends of the cone.
     Returns its range along the direction of steepest descent, measured from the point nearest the tip. */
  const L = 3.05;
  const TOP = H + 0.15;
  function patchOf(tilt, shift) {
    const sine = Math.sin(tilt * DEG);
    const z = shift * Math.cos(tilt * DEG);
    return sine < 1e-6 ? [-L, L] : [Math.max(-L, (z - TOP) / sine), Math.min(L, (z + TOP) / sine)];
  }
  /* A tangent sphere is drawn only while it is not much larger than the cone. */
  const fits = q => !!q && Math.abs(q.center[2]) + q.radius < 5.3;
  /* The tilt whose plane, at distance `shift` from the tip, passes through p on its lower side. The knob uses 0 to 90 degrees,
     so the answer is the one within half a turn of 45. */
  function tiltThrough(p, shift) {
    const degrees = (Math.atan2(p[0], p[2]) - Math.acos(Math.min(1, Math.max(-1, shift / (Math.hypot(p[0], p[2]) || 1))))) / DEG;
    return degrees - 360 * Math.round((degrees - 45) / 360);
  }
  const ROOM = [-H, H].flatMap(z => circle(3.2, z, 24)).concat([-2.2, 2.2].map(z => [0, -L, z]), [-1, 1].flatMap(i => [-1, 1].map(j => [i * L, j * L, 0])));
  /* A distance for the plane that keeps its side, misses the tip, and keeps the section on the drawn cone.
     The far end of the section lies at height distance / reach. */
  const roomy = (s, reach, part) => {
    const most = part * H * reach;
    const size = Math.abs(s.shift) < 0.3 ? Math.min(1.15, most) : Math.min(Math.abs(s.shift), most);
    return Number((Math.sign(s.shift || 1) * Math.floor(size * 20 + 1e-6) / 20).toFixed(2));
  };
  const cutAt = (s, tilt, part) => ({ tilt, shift: roomy(s, Math.abs(Math.cos(tilt * DEG) - Math.sin(tilt * DEG) * Math.tan(s.half * DEG)), part) });

  const cones = {
    id: 'lab.cone-sections',
    kind: '3d',
    title: 'Sections of a cone',
    tags: ['geometry', 'conics', 'ellipse', 'parabola', 'hyperbola', 'eccentricity'],
    params: {
      tilt: { default: 20, min: 0, max: 90, step: 1 },
      shift: { default: 1.15, min: -2.2, max: 2.2, step: 0.05 },
      half: { default: 35, min: 25, max: 50, step: 1 },
      spheres: { default: false }
    },
    controls: [
      { type: 'slider', key: 'tilt', min: 0, max: 90, step: 1, label: 'Plane tilt', format: v => `${Math.round(v)}\u00b0` },
      { type: 'slider', key: 'shift', min: -2.2, max: 2.2, step: 0.05, label: 'Plane distance from the tip', format: v => text(v) },
      { type: 'slider', key: 'half', min: 25, max: 50, step: 1, label: 'Cone half-angle', format: v => `${Math.round(v)}\u00b0` },
      { type: 'toggle', key: 'spheres', label: 'Tangent spheres and foci' }
    ],
    derive(s) { const c = conic(s); return { type: c.type, e: c.e, critical: 90 - s.half }; },
    readout: [
      { label: 'Section', value: s => KIND[s.type] },
      { label: 'Eccentricity', value: s => (['point', 'line', 'crossing lines'].includes(s.type) ? '\u2013' : text(s.e)) },
      { label: 'Side of the cone', value: s => `${Math.round(s.critical)}\u00b0 from level` }
    ],
    describe: s => `A double cone with half-angle ${Math.round(s.half)} degrees, cut by a plane tilted ${Math.round(s.tilt)} degrees. The section is ${{ point: 'a single point', line: 'one line', 'crossing lines': 'two crossing lines', ellipse: 'an ellipse' }[s.type] || `a ${s.type}`}${s.e && Math.abs(s.shift) > 1e-9 ? ` with eccentricity ${text(s.e)}` : ''}.`,
    goals: {
      circle: { prompt: 'Cut a circle.', check: s => s.type === 'circle', solution: s => cutAt(s, 0, 0.85) },
      ellipse: { prompt: 'Cut a long ellipse, with eccentricity above 0.6.', check: s => s.type === 'ellipse' && s.e > 0.6, solution: s => cutAt(s, Math.round(Math.asin(0.7 * Math.cos(s.half * DEG)) / DEG), 0.85) },
      parabola: { prompt: 'Cut a parabola. The plane must be parallel to the side of the cone.', check: s => s.type === 'parabola', solution: s => ({ tilt: 90 - s.half, shift: roomy(s, 2 * Math.sin(s.half * DEG), 0.6) }) },
      hyperbola: { prompt: 'Cut both halves of the cone to get a hyperbola.', check: s => s.type === 'hyperbola' && arcsOf(s).length === 2, solution: s => cutAt(s, 90, 0.6) },
      degenerate: { prompt: 'Move the plane through the tip of the cone.', check: s => Math.abs(s.shift) < 1e-9, solution: { shift: 0 } }
    },
    /* The picture holds the widest cone and every place of the plane, so it stays still while the plane moves. */
    camera: {
      position: [6.4, -6.6, 3.6], fov: 26, target: [0, 0, 0], frame: s => (s.spheres ? ROOM.concat(conic(s).spheres.filter(fits).flatMap(q => [-1, 1].map(k => [0, 0, q.center[2] + k * q.radius]))) : ROOM),
      presets: { side: { label: 'Side', from: [0, -1, 0.02] }, face: { label: 'Face on', name: 'Face the cutting plane', from: s => [Math.sin(s.tilt * DEG), 0, Math.cos(s.tilt * DEG) + 1e-6] } }
    },
    floor: { z: -H, step: 1, reach: 7.5, range: 5.4 },
    build({ kit }) {
      const k = s => Math.tan(s.half * DEG);
      const n = s => [Math.sin(s.tilt * DEG), 0, Math.cos(s.tilt * DEG)];
      const below = s => ({ normal: scale(n(s), -1), offset: -s.shift });
      const above = s => ({ normal: n(s), offset: s.shift });
      const nappe = (u, z, s) => [k(s) * z * Math.cos(u), k(s) * z * Math.sin(u), z];
      const body = s => (s.spheres ? 0.16 : 1);
      [[-H, 0], [0, H]].forEach(v => {
        kit.parametric(nappe, { v, segments: [96, 10], wrapU: true, hue: 'iris', tone: s => (s.spheres ? 'pure' : 'clay'), opacity: body, clip: below, outline: true, flip: v[0] < 0 });
        kit.parametric(nappe, { v, segments: [96, 10], wrapU: true, hue: 'iris', tone: 'pure', opacity: 0.1, clip: above, shadow: false });
        const z = v[0] < 0 ? -H : H;
        const cap = s => circle(k(s) * H, z);
        kit.polygon(cap, { hue: 'iris', outline: false, clip: below, show: s => !s.spheres });
        kit.polyline(cap, { closed: true, hue: 'iris', tone: 'edge', width: 2, clip: below });
        kit.polyline(cap, { closed: true, hue: 'iris', tone: 'mute', width: 1.6, clip: above });
      });
      /* The cut face and the conic on it. */
      [0, 1].forEach(i => {
        const arc = s => arcsOf(s)[i];
        kit.polygon(s => (arc(s) ? arc(s).points : []), { hue: 'marigold', outline: false, opacity: s => (s.spheres ? 0.3 : 1), show: s => !!arc(s) });
        kit.polyline(s => (arc(s) ? arc(s).points : []), { hue: 'persimmon', width: 4.5, avoid: true, show: s => !!arc(s) });
      });
      /* Through the tip the section falls apart into a point, one line, or two lines. */
      kit.points([[0, 0, 0]], { hue: 'persimmon', size: 1.5, show: s => s.type === 'point' });
      kit.segments(s => {
        const c = conic(s);
        const root2 = Math.sqrt(Math.max(0, c.A));
        /* w^2 = A u^2 through the tip, scaled to the ends of the cone. */
        const reach = H / Math.max(0.05, Math.abs(c.e1[2]));
        return [1, -1].map(sign => [-1, 1].map(t => add(scale(c.e1, t * reach), scale(c.e2, sign * t * reach * root2))));
      }, { hue: 'persimmon', width: 4.5, show: s => s.type === 'line' || s.type === 'crossing lines' });
      const e1 = s => [Math.cos(s.tilt * DEG), 0, -Math.sin(s.tilt * DEG)];
      const onPlane = (s, t) => add(scale(n(s), s.shift), scale(e1(s), t));
      const patch = s => patchOf(s.tilt, s.shift);
      kit.plane({ point: s => onPlane(s, (patch(s)[0] + patch(s)[1]) / 2), normal: n, axes: s => [e1(s), [0, 1, 0]], size: s => [patch(s)[1] - patch(s)[0], 2 * L], hue: 'ink', opacity: 0.07, grid: 6, tone: 'pure', edgeTone: 'mute', width: 1.2 });
      /* Spheres that touch the cone in a circle and the plane in a focus. */
      const inPlane = (s, q) => { const t = q && dot(q.focus, e1(s)); return q && t > patch(s)[0] && t < patch(s)[1]; };
      [0, 1].forEach(i => {
        const q = s => conic(s).spheres[i];
        const show = s => s.spheres && inPlane(s, q(s));
        kit.sphere({ center: s => q(s).center, radius: s => q(s).radius, hue: i ? 'rose' : 'teal', opacity: 0.4, show: s => s.spheres && fits(q(s)) });
        kit.points(s => [q(s).focus], { hue: 'ink', size: 1.1, show });
        kit.label(s => q(s).focus, i ? 'F_2' : 'F_1', { hue: 'ink', prefer: i ? 'w' : 'e', priority: 4, show, occlude: false });
      });
      kit.label(s => { const a = arcsOf(s)[0]; return a ? a.points[Math.round(a.points.length * 0.32)] : [0, 0, 0]; }, s => (s.type === 'crossing lines' || s.type === 'line' || s.type === 'point' ? `\\text{${KIND[s.type]}}` : String.raw`\text{${KIND[s.type]}},\; e=${s.e.toFixed(2)}`),
        { hue: 'persimmon', prefer: 'e', gap: 14, priority: 5, occlude: false });
      kit.handle({
        line: s => ({ from: [0, -L, 0], along: n(s), range: [-2.2, 2.2] }), at: s => add([0, -L, 0], scale(n(s), s.shift)),
        to: (p, s) => ({ shift: Math.round(dot(p, n(s)) * 20) / 20 }), step: 0.05, hue: 'marigold', label: 'Distance of the plane from the tip', value: s => text(s.shift)
      });
      kit.handle({
        plane: { point: [0, 0, 0], normal: [0, -1, 0], axes: [[1, 0, 0], [0, 0, 1]] }, at: s => onPlane(s, patch(s)[1]),
        to: (p, s) => ({ tilt: Math.min(90, Math.max(0, Math.round(tiltThrough(p, s.shift)))) }),
        step: 0.12, hue: 'marigold', label: 'Tilt of the plane', value: s => `${Math.round(s.tilt)} degrees`
      });
      return {};
    },
    view: { x: [-4.9, 4.9], y: [-2.4, 2.9] },
    fallback(fig) {
      /* Side view of the cone on the left, the section in its own plane on the right. */
      const x0 = -2.4;
      const x1 = 2.5;
      const q = 0.72;
      const k = s => Math.tan(s.half * DEG);
      [1, -1].forEach(sign => fig.polygon(s => [[x0, 0], [x0 + k(s) * H * q, sign * H * q], [x0 - k(s) * H * q, sign * H * q]], { hue: 'iris', fill: true }));
      const end = t => s => { const c = conic(s); return [x0 + q * (c.n[0] * s.shift + 2.9 * t * c.e1[0]), q * (c.n[2] * s.shift + 2.9 * t * c.e1[2])]; };
      fig.segment(end(-1), end(1), { hue: 'marigold', width: 3 });
      /* In the side view each tangent sphere is a circle, and it touches the plane at a focus. */
      [0, 1].forEach(i => {
        const ball = s => conic(s).spheres[i];
        const show = s => { const c = ball(s); return s.spheres && !!c && Math.abs(c.center[2]) + c.radius < 3.9; };
        fig.circle(s => [x0, show(s) ? q * ball(s).center[2] : 0], s => (show(s) ? q * ball(s).radius : 0.01), { hue: i ? 'rose' : 'teal', fill: true, show });
        const near = s => s.spheres && !!ball(s) && Math.abs(ball(s).focus[2]) < H;
        fig.point(s => (near(s) ? [x0 + q * ball(s).focus[0], q * ball(s).focus[2]] : [x0, 0]), { hue: 'ink', r: 4, label: { tex: i ? 'F_2' : 'F_1', prefer: i ? 'nw' : 'e', show: near }, show: near });
      });
      /* The section, centered and shrunk when it is long. */
      const section = s => {
        const c = conic(s);
        const arcs = conicArcs(c, H).map(arc => arc.points.map(p => [p[1], dot(sub(p, scale(c.n, s.shift)), c.e1)]));
        const all = arcs.flat();
        const range = i => [Math.min(...all.map(p => p[i])), Math.max(...all.map(p => p[i]))];
        const [lo, hi] = all.length ? range(1) : [0, 0];
        const wide = all.length ? Math.max(...range(0).map(Math.abs)) * 2 : 1;
        const m = Math.min(q, 4 / Math.max(hi - lo, wide, 1e-6));
        return arcs.map(points => points.map(p => [x1 + m * p[0], m * (p[1] - (lo + hi) / 2)]));
      };
      [0, 1].forEach(i => fig.polyline(s => section(s)[i] || [[x1, 0], [x1, 0]], { hue: 'persimmon', show: s => !!section(s)[i] }));
      fig.label([x1, 2.5], s => `\\text{${KIND[s.type]}}`, { prefer: 'c', hue: 'persimmon' });
    }
  };

  Object.assign(_math, { patchOf, tiltThrough });
  const definitions = [solids, cavalieri, cones];
  if (root.MathWidgets && root.MathWidgets.register) definitions.forEach(d => root.MathWidgets.register(d));

  root.GeometryLabs = { definitions, _math };
})(typeof window !== 'undefined' ? window : globalThis);
