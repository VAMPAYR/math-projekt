/* MathWidgets: one registry for 2D widgets and 3D labs, plus mounting, controls, readouts, and goals.
   See docs/widget-sdk.md section 3. */
(function (root) {
  'use strict';

  const registry = new Map();
  const handles = new Set();
  const errors = [];
  const CONTROL_TYPES = ['slider', 'stepper', 'toggle', 'segmented', 'play', 'button'];
  const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+(?:-[a-z0-9]+)*)+$/;
  const fig = () => root.MathFig;
  const motion = () => root.MotionKit;
  const warn = (...args) => { if (root.console && root.console.warn) root.console.warn(...args); };
  const isNumber = v => typeof v === 'number' && Number.isFinite(v);
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  let serial = 0;

  /* ---------- Goals ---------- */
  function goalMet(goal, state, named, depth = 0) {
    if (!goal || typeof goal !== 'object' || depth > 8) return false;
    if (Array.isArray(goal.all)) return goal.all.length > 0 && goal.all.every(g => goalMet(g, state, named, depth + 1));
    if (Array.isArray(goal.any)) return goal.any.some(g => goalMet(g, state, named, depth + 1));
    if (goal.named !== undefined) {
      const entry = named && named[goal.named];
      if (!entry) return false;
      return typeof entry.check === 'function' ? !!entry.check(state) : goalMet(entry.goal, state, named, depth + 1);
    }
    if (goal.state === undefined || !state || !(goal.state in state)) return false;
    const value = state[goal.state];
    if (goal.near !== undefined) return isNumber(value) && Math.abs(value - goal.near) <= (goal.tolerance === undefined ? 1e-6 : goal.tolerance) + 1e-12;
    if (goal.between !== undefined) return isNumber(value) && value >= goal.between[0] && value <= goal.between[1];
    if (goal.is !== undefined) return Array.isArray(goal.is) ? JSON.stringify(goal.is) === JSON.stringify(value) : value === goal.is;
    return false;
  }

  function goalErrors(goal, def, keys, path = 'goal') {
    if (!goal || typeof goal !== 'object') return [`${path} must be an object`];
    for (const group of ['all', 'any']) {
      if (goal[group] !== undefined) {
        if (!Array.isArray(goal[group]) || !goal[group].length) return [`${path}.${group} must be a list`];
        return [].concat(...goal[group].map((g, i) => goalErrors(g, def, keys, `${path}.${group}[${i}]`)));
      }
    }
    if (goal.named !== undefined) return def.goals && def.goals[goal.named] ? [] : [`${path} names the unknown goal "${goal.named}"`];
    if (typeof goal.state !== 'string') return [`${path} needs state, named, all, or any`];
    const out = [];
    if (keys && !keys.includes(goal.state)) out.push(`${path} reads the unknown state "${goal.state}"`);
    if (goal.near === undefined && goal.between === undefined && goal.is === undefined) out.push(`${path} needs near, between, or is`);
    if (goal.near !== undefined && !isNumber(goal.near)) out.push(`${path}.near must be a number`);
    if (goal.between !== undefined && !(Array.isArray(goal.between) && goal.between.length === 2 && goal.between[0] <= goal.between[1])) out.push(`${path}.between must be [low, high]`);
    return out;
  }

  /* Calls onGoal once for each entry into the satisfied region: on release, or after 250 ms inside it. */
  function trackGoal(goal, named, host, onGoal) {
    let inside = goalMet(goal, host.get(), named);
    let fired = inside;
    let cancel = null;
    const fire = source => {
      if (cancel) { cancel(); cancel = null; }
      if (fired || !goalMet(goal, host.get(), named)) return;
      fired = true;
      onGoal(host.get(), { source });
    };
    host.on('change', (state, info = {}) => {
      const now = goalMet(goal, state, named);
      if (now && !inside && info.silent) fired = true;
      if (!now) { fired = false; if (cancel) { cancel(); cancel = null; } }
      inside = now;
      if (now && !fired && !cancel) cancel = motion().after(250, () => { cancel = null; fire(info.source); });
    });
    host.on('release', (state, info = {}) => { if (inside || goalMet(goal, state, named)) fire(info.source); });
    return () => { if (cancel) cancel(); };
  }

  /* ---------- Validation ---------- */
  function paramSpec(def, key) {
    const p = def.params && def.params[key];
    return p && typeof p === 'object' && !Array.isArray(p) ? p : { default: p };
  }
  function defaults(def) {
    const out = {};
    Object.keys(def.params || {}).forEach(key => {
      const value = paramSpec(def, key).default;
      out[key] = Array.isArray(value) ? value.slice() : value;
    });
    return out;
  }
  function validate(def) {
    const out = [];
    const need = (ok, message) => { if (!ok) out.push(message); };
    if (!def || typeof def !== 'object') return ['definition must be an object'];
    need(typeof def.id === 'string' && ID.test(def.id), 'id must look like "group.name" in lowercase');
    need(typeof def.title === 'string' && def.title.trim(), 'title is required');
    need(def.tags === undefined || (Array.isArray(def.tags) && def.tags.every(t => typeof t === 'string')), 'tags must be a list of strings');
    if (def.kind === 'code') need(def.mode === 'trace' || def.mode === 'write', 'a code widget needs mode "trace" or "write"');
    else need(typeof def.build === 'function', 'build must be a function');
    need(typeof def.describe === 'function' || (typeof def.describe === 'string' && def.describe), 'describe is required, for screen readers');
    need(def.derive === undefined || typeof def.derive === 'function', 'derive must be a function');
    if (def.kind !== undefined) need(['2d', '3d', 'code'].includes(def.kind), 'kind must be "2d", "3d", or "code"');
    if (def.kind === '3d') need(typeof def.fallback === 'function', 'a 3D lab needs a fallback');
    else if (def.view && typeof def.view !== 'function') {
      need(['x', 'y'].every(k => Array.isArray(def.view[k]) && isNumber(def.view[k][0]) && isNumber(def.view[k][1]) && def.view[k][0] < def.view[k][1]), 'view needs increasing x and y ranges');
    }
    const params = def.params || {};
    need(typeof params === 'object' && !Array.isArray(params), 'params must be an object');
    Object.keys(params).forEach(key => {
      const p = paramSpec(def, key);
      need(p.default !== undefined, `param "${key}" needs a default`);
      if (isNumber(p.default)) {
        if (p.min !== undefined) need(p.default >= p.min, `param "${key}" starts below its min`);
        if (p.max !== undefined) need(p.default <= p.max, `param "${key}" starts above its max`);
      }
      if (p.min !== undefined && p.max !== undefined) need(p.min < p.max, `param "${key}" has min >= max`);
    });
    need(def.controls === undefined || Array.isArray(def.controls), 'controls must be a list');
    (Array.isArray(def.controls) ? def.controls : []).forEach((c, i) => {
      const at = `control ${i + 1}`;
      if (!c || !CONTROL_TYPES.includes(c.type)) { out.push(`${at} has an unknown type`); return; }
      need(typeof c.label === 'string' && c.label, `${at} (${c.type}) needs a label`);
      if (c.type === 'button') { need(c.set !== undefined || typeof c.action === 'function', `${at} needs set or action`); return; }
      need(typeof c.key === 'string' && c.key in params, `${at} (${c.type}) uses the unknown param "${c.key}"`);
      const p = paramSpec(def, c.key);
      if (c.type === 'slider' || c.type === 'stepper') {
        const lo = c.min === undefined ? p.min : c.min;
        const hi = c.max === undefined ? p.max : c.max;
        need(isNumber(lo) && isNumber(hi) && lo < hi, `${at} (${c.type}) needs min < max`);
      }
      if (c.type === 'segmented') need(Array.isArray(c.options) && c.options.length > 1, `${at} (segmented) needs options`);
    });
    need(def.readout === undefined || (Array.isArray(def.readout) && def.readout.every(r => r && typeof r.label === 'string' && r.value !== undefined)), 'readout entries need label and value');
    Object.keys(def.goals || {}).forEach(key => {
      const g = def.goals[key];
      need(g && typeof g.prompt === 'string' && g.prompt, `goal "${key}" needs a prompt`);
      need(g && (typeof g.check === 'function' || g.goal), `goal "${key}" needs check or goal`);
      if (g && g.goal && !g.check) out.push(...goalErrors(g.goal, def, null, `goal "${key}"`));
    });
    return out;
  }
  function register(def) {
    const issues = validate(def);
    const id = def && def.id;
    if (!issues.length && registry.has(id)) issues.push('id is already registered');
    if (issues.length) {
      errors.push({ id, issues });
      if (root.console && root.console.error) root.console.error(`MathWidgets: "${id}" was not registered. ${issues.join('; ')}.`);
      return false;
    }
    registry.set(id, def);
    return true;
  }

  /* ---------- Controls and readouts. `host` hides whether a figure or a 3D lab is behind them. ----------
     host: { get(), text(), set(patch, options), on(type, fn), release(), used(), locked(), handle } */
  const h = (tag, cls, attrs, ...children) => {
    const el = fig().dom.html(tag, cls);
    Object.keys(attrs || {}).forEach(k => { if (attrs[k] !== undefined && attrs[k] !== null) el.setAttribute(k, attrs[k]); });
    children.forEach(c => { if (c) el.appendChild(c); });
    return el;
  };
  const textEl = (tag, cls, text) => { const el = h(tag, cls); el.innerHTML = fig().rich(text); return el; };
  const once = (el, key, value, apply) => { const memo = el.mwMemo || (el.mwMemo = {}); if (memo[key] !== value) { memo[key] = value; apply(value); } };
  const attr = (el, name, value) => once(el, name, value, v => (v === null ? el.removeAttribute(name) : el.setAttribute(name, v)));

  function icon(paths) {
    const { svg } = fig().dom;
    const el = svg('svg', { viewBox: '0 0 20 20', width: 18, height: 18, 'aria-hidden': 'true', class: 'mf-icon' });
    paths.forEach(d => el.appendChild(svg('path', { d })));
    return el;
  }
  const ICONS = {
    play: ['M6 4.2c0-.8.9-1.3 1.6-.9l8.2 5.6c.6.4.6 1.4 0 1.8l-8.2 5.9c-.7.5-1.6 0-1.6-.9z'],
    pause: ['M5.5 3.5h2.6c.5 0 .9.4.9.9v11.2c0 .5-.4.9-.9.9H5.5a.9.9 0 0 1-.9-.9V4.4c0-.5.4-.9.9-.9zM11.9 3.5h2.6c.5 0 .9.4.9.9v11.2c0 .5-.4.9-.9.9h-2.6a.9.9 0 0 1-.9-.9V4.4c0-.5.4-.9.9-.9z'],
    minus: ['M4 8.6h12v2.8H4z'],
    plus: ['M8.6 4h2.8v4.6H16v2.8h-4.6V16H8.6v-4.6H4V8.6h4.6z']
  };
  const digitsOf = step => { const s = String(Number((step || 1).toPrecision(6))); return s.includes('e-') ? Number(s.split('e-')[1]) : (s.split('.')[1] || '').length; };

  function numberControl(def, c) {
    const p = paramSpec(def, c.key);
    const min = c.min === undefined ? p.min : c.min;
    const max = c.max === undefined ? p.max : c.max;
    const step = c.step || p.step || (c.type === 'stepper' ? 1 : (max - min) / 200);
    const digits = c.digits === undefined ? Math.min(3, digitsOf(step)) : c.digits;
    const show = v => (c.format ? String(c.format(v)) : `${fig().format(v, digits)}${c.unit ? (c.unit === '°' || c.unit === '%' ? c.unit : ` ${c.unit}`) : ''}`);
    const snapTo = v => clamp(Number((min + Math.round((v - min) / step) * step).toPrecision(12)), min, max);
    const coarse = step >= (max - min) / 60;
    const animate = c.animate !== undefined ? c.animate : p.discrete ? null : coarse ? 'snap' : null;
    return { min, max, step, show, snapTo, animate };
  }

  const builders = {
    slider(def, c, host) {
      const n = numberControl(def, c);
      const id = `mfc${++serial}`;
      const input = h('input', 'mf-range', { type: 'range', id, min: n.min, max: n.max, step: n.step });
      const value = h('output', 'mf-value', { for: id });
      const name = textEl('label', 'mf-name', c.label);
      name.setAttribute('for', id);
      const wide = Math.max(n.show(n.min).length, n.show(n.max).length);
      value.style.minWidth = `${Math.min(14, wide)}ch`;
      const el = h('div', 'mf-ctl mf-slider', c.hue ? { 'data-hue': c.hue } : null, name, input, value);
      input.addEventListener('input', () => {
        if (host.locked()) return;
        host.used();
        host.set({ [c.key]: n.snapTo(Number(input.value)) }, { source: 'learner', animate: n.animate });
      });
      input.addEventListener('change', () => { if (!host.locked()) host.release('learner'); });
      return {
        el,
        sync(s) {
          const v = Number(s[c.key]);
          if (Number(input.value) !== v) input.value = String(v);
          once(el, 'p', clamp((v - n.min) / (n.max - n.min), 0, 1), p => el.style.setProperty('--p', p.toFixed(4)));
          const text = n.show(v);
          once(value, 'text', text, t => { value.innerHTML = fig().rich(t); });
          attr(input, 'aria-valuetext', fig().plain(text));
          input.disabled = host.locked();
        }
      };
    },

    stepper(def, c, host) {
      const n = numberControl(def, c);
      const name = textEl('span', 'mf-name', c.label);
      const value = h('output', 'mf-value');
      value.style.minWidth = `${Math.max(n.show(n.min).length, n.show(n.max).length) + 1}ch`;
      const button = (kind, dir) => {
        const b = h('button', 'mf-btn mf-square', { type: 'button', 'aria-label': `${dir > 0 ? 'Increase' : 'Decrease'} ${fig().plain(c.label)}` }, icon(ICONS[kind]));
        b.addEventListener('click', () => {
          if (host.locked()) return;
          const next = n.snapTo(Number(host.get()[c.key]) + dir * n.step);
          if (next === host.get()[c.key]) return;
          host.used();
          host.set({ [c.key]: next }, { source: 'learner', animate: n.animate });
          host.release('learner');
        });
        return b;
      };
      const less = button('minus', -1);
      const more = button('plus', 1);
      const el = h('div', 'mf-ctl mf-stepper', { role: 'group', 'aria-label': fig().plain(c.label), 'data-hue': c.hue }, name, h('div', 'mf-steps', null, less, value, more));
      return {
        el,
        sync(s) {
          const v = Number(host.get()[c.key]);
          once(value, 'text', n.show(Number(s[c.key])), t => { value.innerHTML = fig().rich(t); });
          attr(less, 'aria-disabled', host.locked() || v <= n.min ? 'true' : null);
          attr(more, 'aria-disabled', host.locked() || v >= n.max ? 'true' : null);
        }
      };
    },

    toggle(def, c, host) {
      const [off, on] = c.values || [false, true];
      const el = h('button', 'mf-ctl mf-toggle', { type: 'button', role: 'switch', 'data-hue': c.hue }, h('span', 'mf-track', { 'aria-hidden': 'true' }, h('span', 'mf-thumb')), textEl('span', 'mf-name', c.label));
      el.addEventListener('click', () => {
        if (host.locked()) return;
        host.used();
        host.set({ [c.key]: host.get()[c.key] === on ? off : on }, { source: 'learner', animate: c.animate });
        host.release('learner');
      });
      return { el, sync() { attr(el, 'aria-checked', String(host.get()[c.key] === on)); attr(el, 'aria-disabled', host.locked() ? 'true' : null); } };
    },

    segmented(def, c, host) {
      const items = c.options.map(o => (o && typeof o === 'object' ? o : { value: o, label: String(o) }));
      const group = h('div', 'mf-segments', { role: 'radiogroup', 'aria-label': fig().plain(c.label) });
      const choose = (i, focus) => {
        if (host.locked()) return;
        host.used();
        host.set({ [c.key]: items[i].value }, { source: 'learner', animate: c.animate === undefined ? 'glide' : c.animate });
        host.release('learner');
        if (focus) buttons[i].focus();
      };
      const buttons = items.map((item, i) => {
        const b = h('button', 'mf-segment', { type: 'button', role: 'radio', 'data-hue': item.hue });
        b.innerHTML = fig().rich(item.label);
        b.addEventListener('click', () => choose(i));
        b.addEventListener('keydown', event => {
          const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
          if (!dir) return;
          event.preventDefault();
          choose((i + dir + items.length) % items.length, true);
        });
        group.appendChild(b);
        return b;
      });
      const el = h('div', 'mf-ctl mf-segmented', { 'data-hue': c.hue }, c.hideLabel ? null : textEl('span', 'mf-name', c.label), group);
      return {
        el,
        sync() {
          const now = host.get()[c.key];
          const at = items.findIndex(item => item.value === now);
          buttons.forEach((b, i) => {
            attr(b, 'aria-checked', String(i === at));
            attr(b, 'tabindex', i === Math.max(0, at) ? '0' : '-1');
            attr(b, 'aria-disabled', host.locked() ? 'true' : null);
          });
        }
      };
    },

    play(def, c, host) {
      const p = paramSpec(def, c.key);
      const from = c.from === undefined ? (p.min === undefined ? 0 : p.min) : c.from;
      const to = c.to === undefined ? (p.max === undefined ? 1 : p.max) : c.to;
      const span = c.duration || 4000;
      const loop = !!c.loop;
      const playIcon = icon(ICONS.play);
      const pauseIcon = icon(ICONS.pause);
      const name = textEl('span', 'mf-btn-text', c.label);
      const el = h('button', 'mf-ctl mf-btn mf-btn-hue mf-play', { type: 'button', 'data-hue': c.hue }, playIcon, pauseIcon, name);
      let playing = false;
      let away = false;
      let cancel = null;
      let held = 0;
      let wrote = null;
      const write = v => { host.set({ [c.key]: v }, { source: 'play' }); wrote = host.get()[c.key]; };
      const progress = () => (Number(host.get()[c.key]) - from) / (to - from);
      function show() { el.classList.toggle('mf-playing', playing); attr(el, 'aria-pressed', String(playing)); }
      function tick(dt) {
        cancel = null;
        if (!playing || away) return;
        if (host.handle && host.handle.el && host.handle.el.isConnected === false) { stop(); return; }
        /* Someone else moved this value: the learner took over. */
        if (host.get()[c.key] !== wrote) { stop(); return; }
        let advance = dt / span;
        if (motion().reduced()) {
          held += dt;
          advance = held >= 700 ? 1 / 12 : 0;
          if (advance) held = 0;
        }
        let q = progress() + advance;
        let ended = false;
        if (q >= 1 - 1e-9) { if (loop) q -= Math.floor(q); else { q = 1; ended = true; } }
        if (advance) write(from + (to - from) * q);
        if (ended) { stop(); host.release('play'); } else next();
      }
      function next() { if (!cancel && playing && !away) cancel = motion().frame(tick); }
      function stop() { playing = false; if (cancel) { cancel(); cancel = null; } show(); }
      function start() {
        if (motion().reduced() && !loop) { write(progress() >= 1 - 1e-9 ? from : to); host.release('play'); return; }
        write(progress() >= 1 - 1e-9 || progress() < 0 ? from : host.get()[c.key]);
        playing = true;
        held = 700;
        show();
        next();
      }
      el.addEventListener('click', () => { if (host.locked()) return; host.used(); if (playing) { stop(); host.release('play'); } else start(); });
      const doc = typeof document !== 'undefined' ? document : null;
      let offscreen = false;
      const check = () => { away = offscreen || !!(doc && doc.hidden); if (!away) next(); };
      if (doc && doc.addEventListener) doc.addEventListener('visibilitychange', check);
      let watcher = null;
      if (typeof IntersectionObserver === 'function' && !fig().dom.headless) {
        watcher = new IntersectionObserver(entries => { offscreen = !entries[entries.length - 1].isIntersecting; check(); });
        watcher.observe(host.stage || el);
      }
      show();
      return {
        el, start, stop,
        sync() { attr(el, 'aria-disabled', host.locked() ? 'true' : null); if (host.locked() && playing) stop(); },
        destroy() { stop(); if (doc && doc.removeEventListener) doc.removeEventListener('visibilitychange', check); if (watcher) watcher.disconnect(); }
      };
    },

    button(def, c, host) {
      const el = h('button', `mf-ctl mf-btn${c.primary ? ' mf-btn-hue' : ''}`, { type: 'button', 'data-hue': c.hue }, textEl('span', 'mf-btn-text', c.label));
      el.addEventListener('click', () => {
        if (host.locked()) return;
        host.used();
        if (c.set !== undefined) host.set(typeof c.set === 'function' ? c.set(host.get()) : c.set, { source: 'learner', animate: c.animate === undefined ? 'glide' : c.animate });
        if (c.action) c.action(host.handle, host.get());
        host.release('learner');
      });
      return { el, sync() { attr(el, 'aria-disabled', host.locked() || (c.disabled && c.disabled(host.get())) ? 'true' : null); } };
    }
  };

  function pickControls(def, wanted) {
    const all = def.controls || [];
    if (wanted === undefined || wanted === true) return all;
    if (!Array.isArray(wanted)) return [];
    const out = [];
    wanted.forEach(w => {
      if (w && typeof w === 'object') out.push(w);
      else {
        const hits = all.filter(c => (c.id || c.key) === w || c.id === w || c.key === w);
        if (!hits.length) warn(`MathWidgets: "${def.id}" has no control "${w}".`);
        out.push(...hits.filter(c => !out.includes(c)));
      }
    });
    return out;
  }

  /* Builds controls, readouts, the live region, and goal tracking under a figure. Lab3D uses it too. */
  function chrome(parent, def, options, host) {
    const cleanup = [];
    const parts = [];
    const readouts = (options.readout === false ? [] : def.readout || []).map(r => {
      const dd = h('dd', 'mf-read-value');
      const el = h('div', 'mf-read', { 'data-hue': r.hue }, textEl('dt', 'mf-read-name', r.label), dd);
      return { r, el, dd, wide: 0 };
    });
    if (readouts.length) {
      const list = h('dl', 'mf-readout');
      readouts.forEach(r => list.appendChild(r.el));
      parent.appendChild(list);
    }
    const controls = pickControls(def, options.controls);
    if (controls.length) {
      const row = h('div', 'mf-controls');
      controls.forEach(c => {
        if (!builders[c.type]) { warn(`MathWidgets: unknown control type "${c.type}".`); return; }
        const part = builders[c.type](def, c, host);
        part.spec = c;
        parts.push(part);
        row.appendChild(part.el);
        if (part.destroy) cleanup.push(part.destroy);
      });
      parent.appendChild(row);
    }
    const live = h('p', 'mf-sr', { 'aria-live': 'polite' });
    parent.appendChild(live);

    function sync() {
      const s = host.text();
      parts.forEach(part => {
        if (part.spec.show) part.el.classList.toggle('mf-gone', !part.spec.show(s));
        part.sync(s);
      });
      readouts.forEach(item => {
        const { r, dd } = item;
        const raw = typeof r.value === 'function' ? r.value(s) : r.value;
        const text = typeof raw === 'number' ? fig().format(raw, r.digits) + (r.unit || '') : String(raw);
        once(dd, 'text', text, t => {
          dd.innerHTML = fig().rich(t);
          const wide = fig().plain(t).length;
          if (wide > item.wide) { item.wide = wide; dd.style.minWidth = `${Math.min(18, wide)}ch`; }
        });
        if (r.show) item.el.classList.toggle('mf-gone', !r.show(s));
      });
    }
    host.on('render', sync);
    let spoken = '';
    host.on('settle', (state, info) => {
      const text = fig().plain(typeof def.describe === 'function' ? def.describe(state) : def.describe || '');
      if (text !== spoken && info && info.source !== 'program') live.textContent = text;
      spoken = text;
    });
    if (options.onChange) host.on('change', state => options.onChange(state));
    if (options.goal) {
      goalErrors(options.goal, def, Object.keys(host.get())).forEach(m => warn(`MathWidgets: "${def.id}": ${m}.`));
      cleanup.push(trackGoal(options.goal, def.goals, host, (state, info) => { if (options.onGoal) options.onGoal(state, info); }));
    }
    sync();
    return { sync, parts, destroy() { cleanup.splice(0).forEach(fn => fn()); } };
  }

  /* ---------- Mounting ---------- */
  function placeholder(container, id, reason) {
    warn(`MathWidgets: ${reason}`);
    let el = null;
    try {
      el = h('div', 'mf mf-missing', { role: 'note' }, textEl('p', 'mf-missing-text', 'This figure could not load. The text around it covers the same idea.'), textEl('code', 'mf-missing-id', String(id)));
      if (container && container.appendChild) container.appendChild(el);
    } catch (error) { /* A missing container still gets a handle. */ }
    const noop = () => {};
    return {
      id: String(id), el, missing: true, reason, fig: null, getState: () => ({}), setState: noop, celebrate: noop, reset: noop, lock: noop, intro: noop,
      goalMet: () => false, audit: () => [{ type: 'missing', message: reason }], destroy() { if (el) el.remove(); }
    };
  }
  function initial(def, params) {
    const state = defaults(def);
    Object.keys(params || {}).forEach(key => {
      if (!(key in state)) warn(`MathWidgets: "${def.id}" has no param "${key}".`);
      const p = paramSpec(def, key);
      let v = params[key];
      if (isNumber(v)) v = clamp(v, p.min === undefined ? -Infinity : p.min, p.max === undefined ? Infinity : p.max);
      state[key] = v;
    });
    return state;
  }
  function track(handle) {
    const destroy = handle.destroy;
    let gone = false;
    handle.destroy = () => {
      if (gone) return;
      gone = true;
      handles.delete(handle);
      try { destroy.call(handle); } catch (error) { warn(`MathWidgets: "${handle.id}" did not clean up.`, error); }
    };
    handle.wasConnected = !!(handle.el && handle.el.isConnected);
    handles.add(handle);
    return handle;
  }
  /* Figures whose container was emptied without destroy() are released at the next mount. */
  function sweep() {
    handles.forEach(handle => {
      const el = handle.el;
      if (!el || el.isConnected === undefined) return;
      if (el.isConnected) handle.wasConnected = true;
      else if (handle.wasConnected) handle.destroy();
    });
  }

  function mount2d(container, def, options) {
    const state = initial(def, options.params);
    const limits = {};
    const discrete = [];
    Object.keys(state).forEach(key => {
      const p = paramSpec(def, key);
      if (isNumber(p.min) || isNumber(p.max)) limits[key] = [isNumber(p.min) ? p.min : -Infinity, isNumber(p.max) ? p.max : Infinity];
      if (p.discrete) discrete.push(key);
    });
    const figure = fig().create(container, {
      view: def.view, equal: def.equal, height: options.height || def.height, minHeight: def.minHeight, maxHeight: def.maxHeight, pad: def.pad,
      hue: options.hue || def.hue, describe: def.describe, derive: def.derive, state, limits, discrete, locked: options.locked, width: options.width
    });
    const el = figure.root;
    let bar = null;
    try {
      el.setAttribute('data-widget', def.id);
      el.setAttribute('role', 'group');
      el.setAttribute('aria-label', def.title);
      def.build(figure, Object.assign({}, state));
      figure.render();
      const handle = {
        id: def.id, el, fig: figure, definition: def,
        getState: () => Object.assign({}, figure.target),
        setState(patch, o = {}) { figure.set(patch, { animate: o.animate === undefined ? 'glide' : o.animate, silent: o.silent, duration: o.duration, source: 'program' }); return handle; },
        reset(o) { return handle.setState(initial(def, options.params), o); },
        lock(value = true) { figure.lock(value); return handle; },
        limitHeight(px) { figure.limitHeight(px); return handle; },
        goalMet: goal => goalMet(goal || options.goal, figure.target, def.goals),
        celebrate() {
          const parts = figure.keyElements();
          parts.forEach((part, i) => motion().after(i * 40, () => { if (handles.has(handle)) pulse(part); }));
          motion().burst(figure.stage, { hue: 'jade' });
          return handle;
        },
        intro() { motion().stagger(figure.svg.children ? Array.from(figure.svg.children).slice(1) : [], { opacity: [0, 1] }, { spring: 'glide', gap: 60 }); return handle; },
        audit: () => figure.audit().concat(overflow(el)),
        destroy() { if (bar) bar.destroy(); figure.destroy(); }
      };
      const narrow = () => el.classList.toggle('mf-narrow', figure.narrow);
      figure.on('resize', narrow);
      narrow();
      bar = chrome(el, def, options, {
        get: () => figure.target, text: () => figure.textState, set: figure.set, on: figure.on, release: figure.release, used: figure.used,
        locked: () => figure.locked, stage: figure.stage, handle
      });
      return handle;
    } catch (error) {
      if (bar) bar.destroy();
      figure.destroy();
      throw error;
    }
  }
  function pulse(el) {
    if (!el || !el.classList || motion().reduced()) return;
    el.classList.remove('mf-pulse');
    el.getBoundingClientRect();
    el.classList.add('mf-pulse');
    motion().after(700, () => el.classList.remove('mf-pulse'));
  }
  function overflow(el) {
    const out = [];
    if (fig().dom.headless || !el.querySelectorAll) return out;
    const box = el.getBoundingClientRect();
    el.querySelectorAll('.mf-ctl, .mf-read').forEach(part => {
      const r = part.getBoundingClientRect();
      if (r.width && (r.left < box.left - 1 || r.right > box.right + 1)) out.push({ type: 'control', message: `"${part.textContent.trim().slice(0, 40)}" is wider than the figure.` });
    });
    return out;
  }

  /* The 2D drawing of a 3D lab, for browsers without WebGL. */
  function mountFallback(container, def, options = {}) {
    return mount2d(container, Object.assign({ view: { x: [-5, 5], y: [-3.5, 3.5] }, equal: true }, def, { view: def.fallbackView || def.view || { x: [-5, 5], y: [-3.5, 3.5] }, kind: '2d', build: def.fallback }), options);
  }

  function mount(container, id, options = {}) {
    sweep();
    const def = id && typeof id === 'object' ? id : registry.get(id);
    if (!def) return track(placeholder(container, id, `unknown widget "${id}".`));
    try {
      if (def.kind === '3d') {
        if (root.Lab3D && typeof root.Lab3D.mount === 'function') {
          const lab = root.Lab3D.mount(container, def, options);
          if (lab && typeof lab.destroy === 'function') { if (!lab.id) lab.id = def.id; return track(lab); }
          throw new Error('Lab3D.mount returned no handle');
        }
        return track(mountFallback(container, def, options));
      }
      if (def.kind === 'code') {
        if (!root.CodeLab) throw new Error('js/sdk/code_lab.js is not loaded');
        return track(root.CodeLab.mount(container, def, options));
      }
      return track(mount2d(container, def, options));
    } catch (error) {
      return track(placeholder(container, def.id, `"${def.id}" failed to build: ${error && error.stack ? error.stack : error}`));
    }
  }
  function destroyAll() { Array.from(handles).forEach(handle => handle.destroy()); }

  root.MathWidgets = {
    register, validate, mount, mountFallback, destroyAll, chrome, goalMet, goalErrors, trackGoal, defaults, errors,
    get: id => registry.get(id),
    has: id => registry.has(id),
    list: (filter = {}) => Array.from(registry.values()).filter(d => (!filter.tag || (d.tags || []).includes(filter.tag)) && (!filter.kind || (d.kind || '2d') === filter.kind)),
    active: () => handles.size,
    handles: () => Array.from(handles)
  };
})(typeof window !== 'undefined' ? window : globalThis);
