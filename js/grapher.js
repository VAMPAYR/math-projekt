/* Grapher: the graphing calculator of the reference pages. GrapherCore does the mathematics.
   Grapher.mount(host, { expressions: [{ latex }], bounds, piLabels, title }) returns { destroy, refresh, setRows, getRows }.
   Rows hold formulas, sliders, notes, or tables. Everything runs in this page, without a connection. */
(function (root) {
  'use strict';

  const HUES = ['cobalt', 'persimmon', 'jade', 'iris', 'rose', 'teal'];
  const HUE_NAMES = { cobalt: 'Blue', persimmon: 'Red', jade: 'Green', iris: 'Purple', rose: 'Pink', teal: 'Teal' };
  const POINT_NAMES = { zero: 'Zero', maximum: 'Maximum', minimum: 'Minimum', start: 'y-intercept', crossing: 'Crossing', hole: 'Hole', point: 'Point', across: 'x-intercept' };
  const ICONS = {
    plus: 'M10 4v12M4 10h12', minus: 'M4 10h12', home: 'M3.5 9.5 10 4l6.5 5.5M5.5 8.5V16h9V8.5', gear: 'M4 6h7M15 6h1M4 14h1M9 14h7M13 4v4M7 12v4',
    undo: 'M7.5 4.5 4 8l3.5 3.5M4 8h7.5a4 4 0 0 1 0 8H9', redo: 'M12.5 4.5 16 8l-3.5 3.5M16 8H8.5a4 4 0 0 0 0 8H11', close: 'M5.5 5.5l9 9M14.5 5.5l-9 9', table: 'M3.5 4.5h13v11h-13zM3.5 8.5h13M10 4.5v11',
    play: 'M7 4.5v11l8.5-5.5z', pause: 'M7 5v10M13 5v10'
  };
  const KEYS = [
    ['x', 'x'], ['y', 'y'], ['^', '^', 'to the power'], ['√', 'sqrt(', 'square root'], ['(', '('], [')', ')'], ['=', '='], ['≤', '<=', 'at most'], ['≥', '>=', 'at least'], ['π', 'pi', 'pi'], ['θ', 'theta', 'theta'],
    ['sin', 'sin('], ['cos', 'cos('], ['tan', 'tan('], ['ln', 'ln('], ['|x|', '|', 'absolute value bar'], ['{ }', '{}', 'condition'], ['d/dx', 'd/dx (', 'derivative'], ['∫', 'int(', 'integral'], ['Σ', 'sum(', 'sum']
  ];
  const core = () => root.GrapherCore;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const reduced = () => typeof root.matchMedia === 'function' && root.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function h(tag, cls, attrs, ...kids) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    Object.entries(attrs || {}).forEach(([k, v]) => { if (v !== null && v !== undefined && v !== false) el.setAttribute(k, v === true ? '' : v); });
    kids.flat().forEach(kid => { if (kid !== null && kid !== undefined) el.append(kid); });
    return el;
  }
  function icon(name) {
    const span = h('span', 'gr-icon', { 'aria-hidden': 'true' });
    span.innerHTML = `<svg viewBox="0 0 20 20" width="20" height="20" fill="${name === 'play' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[name]}"/></svg>`;
    return span;
  }
  const button = (cls, label, name, onClick, attrs) => { const el = h('button', cls, { type: 'button', 'aria-label': label, title: label, ...attrs }, name ? icon(name) : null); el.addEventListener('click', onClick); return el; };
  function typeset(el, tex) {
    if (!tex) { el.textContent = ''; return; }
    try { root.katex.render(tex, el, { throwOnError: false, trust: false }); } catch (error) { el.textContent = tex; }
  }

  let serial = 0;

  function mount(host, options = {}) {
    const C = core();
    let rows = [];
    let results = {};
    let alive = true;
    let frameId = 0;
    let stale = true;
    let selected = null;
    let mark = null;
    let hover = null;
    let playing = false;
    let lastTick = 0;
    let moving = 0;
    let saveTimer = 0;
    let glide = null;
    const views = new Map();
    const cache = new Map();
    const history = { past: [], future: [], now: '' };
    const settings = { degrees: false, grid: true, piLabels: !!options.piLabels };
    const size = { w: 0, h: 0, ratio: 1 };
    let view = null;

    /* ----- Frame ----- */
    const canvas = h('canvas', 'gr-canvas', { tabindex: '0', role: 'img', 'aria-label': 'Graph' });
    const tag = h('div', 'gr-tag', { hidden: true });
    const live = h('p', 'mf-sr', { 'aria-live': 'polite' });
    const settingsButton = button('gr-tool', 'Graph settings', 'gear', () => { panel.hidden = !panel.hidden; settingsButton.setAttribute('aria-expanded', String(!panel.hidden)); if (!panel.hidden) fillPanel(); }, { 'aria-expanded': 'false' });
    const tools = h('div', 'gr-tools', null,
      button('gr-tool', 'Zoom in', 'plus', () => zoomTo(0.6)), button('gr-tool', 'Zoom out', 'minus', () => zoomTo(1 / 0.6)), button('gr-tool', 'Back to the first view', 'home', goHome), settingsButton);
    const panel = h('div', 'gr-panel', { hidden: true, role: 'group', 'aria-label': 'Graph settings' });
    const stage = h('div', 'gr-stage', null, canvas, tag, tools, panel);
    const undoButton = button('gr-tool', 'Undo', 'undo', () => travel(history.past, history.future));
    const redoButton = button('gr-tool', 'Redo', 'redo', () => travel(history.future, history.past));
    const list = h('ol', 'gr-rows', { 'aria-label': 'Formulas' });
    const adders = h('div', 'gr-add', null,
      textButton('Formula', 'plus', () => { const row = addRow(''); render(); focusRow(row); }), textButton('Table', 'table', () => { addTable(); render(); change(); }), h('span', 'gr-gap'), undoButton, redoButton);
    const keys = h('div', 'gr-keys', { role: 'group', 'aria-label': 'Insert a symbol' }, KEYS.map(([face, text, label]) => {
      const el = h('button', 'gr-key', { type: 'button', 'aria-label': label || face, tabindex: '-1' }, face);
      /* The field keeps its focus, so a phone keeps its keyboard open. */
      el.addEventListener('pointerdown', event => event.preventDefault());
      el.addEventListener('click', () => insert(text));
      return el;
    }));
    const side = h('div', 'gr-side', null, list, keys, adders);
    const el = h('div', 'gr', { role: 'group', 'aria-label': `Graphing calculator${options.title ? `: ${options.title}` : ''}` }, stage, side, live);
    host.replaceChildren(el);
    /* A row changes height when its field loses the focus. The buttons leave the focus alone, so none moves away under a press. */
    side.addEventListener('mousedown', event => { if (event.target.closest('button')) event.preventDefault(); });

    function textButton(label, name, onClick) { const b = h('button', 'gr-text', { type: 'button' }, icon(name), label); b.addEventListener('click', onClick); return b; }

    /* ============================================================
       Rows
       ============================================================ */
    const nextHue = () => HUES.find(hue => !rows.some(row => row.hue === hue)) || HUES[rows.length % HUES.length];
    function makeRow(text, extra) { return { id: `r${++serial}`, text, hue: nextHue(), hidden: false, dashed: false, range: null, ...extra }; }
    function addRow(text, after = null, extra = {}) {
      const row = makeRow(text, extra);
      rows.splice(after ? rows.indexOf(after) + 1 : rows.length, 0, row);
      return row;
    }
    function addTable() {
      const used = new Set(rows.flatMap(row => (row.columns || []).map(c => c.name)));
      let n = 1;
      while (used.has(`x${n}`) || used.has(`y${n}`)) n++;
      return addRow(undefined, null, { columns: [{ name: `x${n}`, cells: ['', '', ''] }, { name: `y${n}`, cells: ['', '', ''] }] });
    }
    function removeRow(row) {
      const at = rows.indexOf(row);
      rows.splice(at, 1);
      if (selected === row.id) selected = null;
      mark = null;
      if (!rows.length) addRow('');
      render();
      change();
      focusRow(rows[Math.max(0, at - 1)]);
    }
    const focusRow = row => { const v = views.get(row.id); const field = v && (v.input || v.el.querySelector('input')); if (field) field.focus(); };

    function snapshot() { return JSON.stringify({ rows: rows.map(({ playing: _, ...row }) => row), settings }); }
    function remember() {
      const now = snapshot();
      if (now === history.now) return;
      if (history.now) history.past.push(history.now);
      if (history.past.length > 100) history.past.shift();
      history.future.length = 0;
      history.now = now;
      showHistory();
    }
    function showHistory() { undoButton.disabled = !history.past.length; redoButton.disabled = !history.future.length; }
    function travel(from, to) {
      clearTimeout(saveTimer);
      if (from === history.past) remember();
      if (!from.length) return;
      to.push(history.now);
      history.now = from.pop();
      const back = JSON.parse(history.now);
      rows = back.rows;
      Object.assign(settings, back.settings);
      mark = null;
      if (!rows.some(row => row.id === selected)) selected = null;
      showHistory();
      render();
      compute();
    }
    /* Typing joins into one step of the history. */
    function change() { compute(); clearTimeout(saveTimer); saveTimer = setTimeout(remember, 500); }
    function compute() {
      results = C.readSheet(rows, settings);
      cache.clear();
      if (mark && !mark.free) mark = null;
      rows.forEach(row => { const v = views.get(row.id); if (v) v.sync(); });
      describe();
      redraw();
    }
    const resultOf = row => results[row.id] || { type: 'empty' };
    const drawsOf = row => (row.hidden ? [] : resultOf(row).type === 'table' ? resultOf(row).series.map(points => ({ kind: 'points', points, join: row.join })) : resultOf(row).draw || []);

    function describe() {
      const drawn = rows.filter(row => drawsOf(row).length);
      canvas.setAttribute('aria-label', `Graph of ${drawn.length ? drawn.map(row => (row.columns ? 'a table' : row.text)).join('; ') : 'nothing yet'}. Arrow keys move the view. Press T to follow a curve.`);
    }

    /* ----- The list ----- */
    function render() {
      const known = new Set(rows.map(row => row.id));
      views.forEach((v, id) => { if (!known.has(id) || v.row !== rows.find(row => row.id === id)) { v.el.remove(); views.delete(id); } });
      rows.forEach((row, i) => {
        if (!views.has(row.id)) views.set(row.id, row.columns ? tableView(row) : formulaView(row));
        const v = views.get(row.id);
        if (list.children[i] !== v.el) list.insertBefore(v.el, list.children[i] || null);
        v.number(i + 1);
        v.sync();
      });
      select(selected);
    }
    function select(id) {
      selected = id;
      views.forEach((v, key) => v.el.classList.toggle('is-selected', key === id));
      redraw();
    }

    function shell(row, cell) {
      const dot = h('button', 'gr-dot', { type: 'button', 'aria-expanded': 'false' }, h('span', 'gr-dot-face'));
      const remove = button('gr-remove', 'Remove', 'close', () => removeRow(row));
      const style = h('div', 'gr-style', { hidden: true, role: 'group', 'aria-label': 'Appearance' });
      const item = h('li', 'gr-row', { 'data-hue': row.hue }, dot, h('div', 'gr-cell', null, cell, style), remove);
      const toggle = (label, key) => {
        const b = h('button', 'gr-chip', { type: 'button', 'aria-pressed': String(!!row[key]) }, label);
        b.addEventListener('click', () => { row[key] = !row[key]; b.setAttribute('aria-pressed', String(row[key])); item.classList.toggle('is-hidden', row.hidden); if (row.hidden) mark = null; describe(); redraw(); remember(); });
        return b;
      };
      dot.addEventListener('click', () => {
        style.hidden = !style.hidden;
        dot.setAttribute('aria-expanded', String(!style.hidden));
        if (style.hidden) return;
        style.replaceChildren(h('div', 'gr-colors', null, HUES.map(hue => {
          const b = h('button', 'gr-color', { type: 'button', 'data-hue': hue, 'aria-label': HUE_NAMES[hue], 'aria-pressed': String(row.hue === hue) });
          b.addEventListener('click', () => { row.hue = hue; item.dataset.hue = hue; style.querySelectorAll('.gr-color').forEach(c => c.setAttribute('aria-pressed', String(c === b))); redraw(); remember(); });
          return b;
        })), h('div', 'gr-chips', null, toggle('Hide', 'hidden'), row.columns ? toggle('Join the points', 'join') : toggle('Dashed line', 'dashed')));
      });
      item.classList.toggle('is-hidden', !!row.hidden);
      item.addEventListener('focusin', () => { if (selected !== row.id) { mark = null; select(row.id); } });
      const number = i => { dot.setAttribute('aria-label', `Color and style of row ${i}`); remove.setAttribute('aria-label', `Remove row ${i}`); };
      return { item, dot, number };
    }

    function formulaView(row) {
      const input = h('input', 'gr-input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', maxlength: '400', placeholder: 'y = x^2' });
      const face = h('div', 'gr-face', { 'aria-hidden': 'true' });
      const note = h('div', 'gr-note');
      const field = h('div', 'gr-field', null, input, face);
      const { item, dot, number } = shell(row, h('div', null, null, field, note));
      input.value = row.text;
      let shape = '';
      let parts = null;
      input.addEventListener('input', () => { row.text = input.value; row.playing = false; change(); });
      input.addEventListener('blur', () => { remember(); });
      input.addEventListener('keydown', event => {
        const at = rows.indexOf(row);
        if (event.key === 'Enter') { event.preventDefault(); const next = addRow('', row); render(); focusRow(next); change(); }
        else if (event.key === 'Backspace' && !input.value) { event.preventDefault(); removeRow(row); }
        else if (event.key === 'ArrowDown' && rows[at + 1]) { event.preventDefault(); focusRow(rows[at + 1]); }
        else if (event.key === 'ArrowUp' && rows[at - 1]) { event.preventDefault(); focusRow(rows[at - 1]); }
        else if ((event.ctrlKey || event.metaKey) && /^[zy]$/i.test(event.key)) { event.preventDefault(); if (event.key.toLowerCase() === 'y' || event.shiftKey) travel(history.future, history.past); else travel(history.past, history.future); }
      });
      function sync() {
        const r = resultOf(row);
        if (input.value !== row.text) input.value = row.text;
        item.dataset.kind = r.type;
        dot.disabled = !(r.draw && r.draw.length);
        item.classList.toggle('has-face', !!r.tex);
        if (face.dataset.tex !== (r.tex || '')) { face.dataset.tex = r.tex || ''; typeset(face, r.tex); }
        input.setAttribute('aria-invalid', String(r.type === 'error'));
        const kind = r.type === 'error' ? `error|${r.message}|${r.missing}` : r.type === 'slider' ? `slider|${r.name}` : r.type === 'value' || r.type === 'truth' || r.type === 'fit' ? `text|${wordsFor(r)}` : r.type;
        if (kind !== shape) { shape = kind; parts = null; note.replaceChildren(); parts = fillNote(r); }
        if (parts && parts.sync) parts.sync(r);
      }
      function fillNote(r) {
        if (r.type === 'error') {
          note.append(h('p', 'gr-error', null, r.message));
          if (r.missing && r.missing.length) {
            const add = names => { let after = row; names.forEach(name => { after = addRow(`${name.replace('_', '')} = 1`, after); }); render(); change(); };
            note.append(h('div', 'gr-chips', null, r.missing.map(name => { const b = h('button', 'gr-chip', { type: 'button' }, `Slider for ${C.GREEK[name] || name.replace('_', '')}`); b.addEventListener('click', () => add([name])); return b; }),
              r.missing.length > 1 ? (() => { const b = h('button', 'gr-chip', { type: 'button' }, 'All'); b.addEventListener('click', () => add(r.missing)); return b; })() : null));
          }
          return null;
        }
        if (r.type === 'slider') return slider(row, note);
        const words = wordsFor(r);
        if (words) note.append(h('p', 'gr-value', null, words));
        return null;
      }
      return { row, el: item, input, sync, number(i) { input.setAttribute('aria-label', `Formula ${i}`); number(i); } };
    }

    const pointText = p => `(${C.show(p[0])}, ${C.show(p[1])})`;
    function wordsFor(r) {
      if (r.type === 'truth') return r.value ? 'True' : 'False';
      if (r.type === 'fit') return `${r.params.map(([name, v]) => `${C.GREEK[name] || name.replace('_', '')} = ${C.show(v)}`).join(',  ')}${Number.isFinite(r.r2) ? `,  R² = ${C.show(r.r2, 5)}` : ''}`;
      if (r.type !== 'value') return '';
      const grips = r.draw && r.draw[0].drag;
      if (grips && grips.every(grip => grip && grip.literal)) return '';
      const one = v => (r.t === 'point' ? pointText(v) : C.show(v));
      return r.list ? `= [${r.value.slice(0, 12).map(one).join(', ')}${r.value.length > 12 ? `, … ${r.value.length} values` : ''}]` : `= ${one(r.value)}`;
    }

    /* ----- Sliders ----- */
    function rangeOf(row, value) {
      if (!row.range) { const reach = Math.max(10, Math.abs(value) * 2 || 0); row.range = { min: -reach, max: reach, step: '' }; }
      return row.range;
    }
    const stepOf = range => Number(range.step) || C.niceStep((range.max - range.min) / 200);
    function setSlider(row, value) {
      const range = rangeOf(row, value);
      const step = stepOf(range);
      const v = clamp(range.min + Math.round((value - range.min) / step) * step, range.min, range.max);
      row.text = `${row.text.slice(0, row.text.indexOf('=') + 1)} ${C.plainNumber(v)}`;
    }
    function slider(row, note) {
      const range = rangeOf(row, resultOf(row).value);
      const play = button('gr-play', 'Play', 'play', () => { row.playing = !row.playing; row.way = row.way || 1; lastTick = 0; playing = rows.some(r => r.playing); parts.sync(resultOf(row)); redraw(); if (!row.playing) remember(); });
      const input = h('input', 'mf-range', { type: 'range' });
      const limits = h('button', 'gr-limits', { type: 'button', 'aria-expanded': 'false' });
      const box = h('div', 'gr-range', { hidden: true });
      const field = (label, key) => {
        const f = h('input', 'gr-small', { type: 'text', inputmode: 'text', value: String(range[key]), placeholder: key === 'step' ? 'auto' : '' });
        f.addEventListener('change', () => {
          const v = f.value.trim() === '' && key === 'step' ? '' : numberFrom(f.value);
          const next = { ...range, [key]: v };
          if (v === null || !(next.max > next.min) || (key === 'step' && v !== '' && !(v > 0))) { f.value = String(range[key]); return; }
          range[key] = v;
          f.value = String(v);
          setSlider(row, resultOf(row).value);
          change();
        });
        return h('label', 'gr-label', null, label, f);
      };
      limits.addEventListener('click', () => { box.hidden = !box.hidden; limits.setAttribute('aria-expanded', String(!box.hidden)); if (!box.hidden) box.replaceChildren(field('From', 'min'), field('To', 'max'), field('Step', 'step')); });
      input.addEventListener('input', () => { row.playing = false; setSlider(row, Number(input.value)); change(); });
      note.append(h('div', 'gr-slider', null, play, input), limits, box);
      const parts = {
        sync(r) {
          const now = rangeOf(row, r.value);
          if (r.value < now.min) now.min = r.value;
          if (r.value > now.max) now.max = r.value;
          Object.assign(input, { min: now.min, max: now.max, step: stepOf(now) });
          input.value = String(r.value);
          input.setAttribute('aria-label', `Slider for ${r.name.replace('_', '')}`);
          input.closest('.gr-slider').style.setProperty('--p', clamp((r.value - now.min) / (now.max - now.min), 0, 1).toFixed(4));
          limits.textContent = `${C.show(Number(now.min))} to ${C.show(Number(now.max))}`;
          limits.setAttribute('aria-label', `Change the range, now ${limits.textContent}`);
          const face = row.playing ? 'pause' : 'play';
          if (play.dataset.face !== face) { play.dataset.face = face; play.replaceChildren(icon(face)); play.setAttribute('aria-label', row.playing ? 'Pause' : 'Play'); play.title = row.playing ? 'Pause' : 'Play'; }
        }
      };
      return parts;
    }
    /* "2pi" and "1/3" count as numbers in the small fields. */
    function numberFrom(text) { const r = C.readSheet([{ id: 'n', text }], settings).n; return r.type === 'value' && r.t === 'num' && !r.list && Number.isFinite(r.value) ? Number(C.plainNumber(r.value)) : null; }

    /* ----- Tables ----- */
    function tableView(row) {
      const table = h('table', 'gr-table');
      const note = h('div', 'gr-note');
      const more = h('button', 'gr-chip', { type: 'button' }, 'Add a column');
      const fit = h('button', 'gr-chip', { type: 'button' }, 'Fit a line');
      const { item, dot, number } = shell(row, h('div', null, null, h('div', 'gr-scroll', null, table), note, h('div', 'gr-chips', null, more, fit)));
      let index = 0;
      const name = (r, c) => (r < 0 ? `Name of column ${c + 1}` : `Row ${r + 1}, column ${c + 1}`);
      const plainName = text => /^[A-Za-z](?:_?\w+)?$/.test(text.trim());
      function draw() {
        const count = row.columns[0].cells.length;
        const cell = (r, c) => {
          const column = row.columns[c];
          const field = h('input', 'gr-td', { type: 'text', 'aria-label': name(r, c), autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'data-r': r, 'data-c': c });
          field.value = r < 0 ? column.name : column.cells[r] || '';
          if (r >= 0 && !plainName(column.name)) field.readOnly = true;
          field.addEventListener('input', () => { if (r < 0) column.name = field.value; else column.cells[r] = field.value; if (r === row.columns[0].cells.length - 1 && field.value) { row.columns.forEach(k => k.cells.push('')); grow(); } change(); });
          return h(r < 0 ? 'th' : 'td', null, r < 0 ? { scope: 'col' } : null, field);
        };
        const line = r => h('tr', null, null, row.columns.map((_, c) => cell(r, c)));
        const grow = () => table.tBodies[0].append(line(row.columns[0].cells.length - 1));
        table.replaceChildren(h('thead', null, null, line(-1)), h('tbody', null, null, Array.from({ length: count }, (_, r) => line(r))));
      }
      const go = (r, c) => { const f = table.querySelector(`[data-r="${r}"][data-c="${c}"]`); if (f) { f.focus(); f.select(); } return !!f; };
      table.addEventListener('keydown', event => {
        const { r, c } = event.target.dataset;
        const by = { Enter: 1, ArrowDown: 1, ArrowUp: -1 }[event.key];
        if (by && go(Number(r) + by, Number(c))) event.preventDefault();
      });
      /* Cells copied from a spreadsheet fill the table from the chosen cell on. */
      table.addEventListener('paste', event => {
        const text = (event.clipboardData || { getData: () => '' }).getData('text');
        if (!/[\t\n]/.test(text.trim())) return;
        event.preventDefault();
        const [r0, c0] = [Math.max(0, Number(event.target.dataset.r)), Number(event.target.dataset.c)];
        text.replace(/\r/g, '').replace(/\n$/, '').split('\n').slice(0, 500).forEach((line, i) => line.split('\t').forEach((v, j) => {
          const column = row.columns[c0 + j];
          if (!column) return;
          while (row.columns[0].cells.length <= r0 + i + 1) row.columns.forEach(k => k.cells.push(''));
          column.cells[r0 + i] = v.trim();
        }));
        draw();
        change();
      });
      more.addEventListener('click', () => {
        const letters = 'yzuvw';
        const n = (row.columns[0].name.match(/\d+/) || ['1'])[0];
        const free = [...letters].map(l => `${l}${n}`).find(t => !row.columns.some(c => c.name === t)) || `c${row.columns.length}`;
        row.columns.push({ name: free, cells: row.columns[0].cells.map(() => '') });
        draw();
        change();
      });
      fit.addEventListener('click', () => {
        const [x, y] = row.columns;
        /* A letter with a value stays fixed in a fit, so the line takes letters that are still free. */
        const taken = new Set(rows.flatMap(r => [resultOf(r).name, ...(resultOf(r).params || []).map(([name]) => name)]).filter(Boolean));
        const free = letter => ['', ...'123456789'].map(n => letter + n).find(name => !taken.has(name) && !taken.has(`${name[0]}_${name.slice(1)}`));
        const next = addRow(`${y.name} ~ ${free('m')} ${x.name} + ${free('b')}`, row); render();
        change();
        focusRow(next);
      });
      draw();
      return {
        row, el: item,
        number(i) { index = i; table.setAttribute('aria-label', `Table in row ${index}`); number(i); },
        sync() {
          const r = resultOf(row);
          dot.disabled = false;
          note.replaceChildren(...(r.type === 'error' ? [h('p', 'gr-error', null, r.message)] : []));
          if (r.type !== 'table') return;
          row.columns.forEach((column, c) => { if (!plainName(column.name)) table.querySelectorAll(`td [data-c="${c}"]`).forEach((f, i) => { f.readOnly = true; f.value = Number.isFinite(r.values[c][i]) ? C.show(r.values[c][i]) : ''; }); });
        }
      };
    }

    function insert(text) {
      const field = document.activeElement;
      if (!field || !side.contains(field) || field.tagName !== 'INPUT' || field.readOnly || field.type === 'range') return;
      const [a, b] = [field.selectionStart, field.selectionEnd];
      field.setRangeText(text, a, b, 'end');
      if (text === '{}') field.setSelectionRange(a + 1, a + 1);
      field.dispatchEvent(new Event('input', { bubbles: true }));
    }

    /* ============================================================
       View
       ============================================================ */
    function firstView() {
      const b = options.bounds;
      if (b) return { left: b.left, right: b.right, bottom: b.bottom, top: b.top };
      const half = 10 * (size.h / size.w || 0.6);
      return { left: -10, right: 10, bottom: -half, top: half };
    }
    const toX = x => (x - view.left) / (view.right - view.left) * size.w;
    const toY = y => (view.top - y) / (view.top - view.bottom) * size.h;
    const fromX = px => view.left + px / size.w * (view.right - view.left);
    const fromY = py => view.top - py / size.h * (view.top - view.bottom);
    function setView(next) {
      const [w, t] = [next.right - next.left, next.top - next.bottom];
      if (!(w > 1e-9 && t > 1e-9 && w < 1e12 && t < 1e12) || Object.values(next).some(v => Math.abs(v) > 1e13)) return;
      view = next;
      cache.clear();
      redraw();
    }
    function zoomed(factor, px = size.w / 2, py = size.h / 2, from = view) {
      const cx = from.left + px / size.w * (from.right - from.left);
      const cy = from.top - py / size.h * (from.top - from.bottom);
      return { left: cx + (from.left - cx) * factor, right: cx + (from.right - cx) * factor, bottom: cy + (from.bottom - cy) * factor, top: cy + (from.top - cy) * factor };
    }
    function glideTo(next) {
      if (reduced()) { setView(next); return; }
      glide = { from: view, to: next, at: 0 };
      redraw();
    }
    function zoomTo(factor) { glideTo(zoomed(factor, size.w / 2, size.h / 2, glide ? glide.to : view)); }
    function goHome() { glideTo(firstView()); }

    function fillPanel() {
      const choice = (label, options_) => h('div', 'gr-field-row', { role: 'group', 'aria-label': label }, h('span', 'gr-field-name', null, label), h('div', 'gr-chips', null, options_));
      const chip = (label, on, act) => { const b = h('button', 'gr-chip', { type: 'button', 'aria-pressed': String(on) }, label); b.addEventListener('click', () => { act(); fillPanel(); }); return b; };
      const flip = key => () => { settings[key] = !settings[key]; compute(); remember(); };
      const bound = (label, key) => {
        const f = h('input', 'gr-small', { type: 'text', value: C.plainNumber(view[key]) });
        f.addEventListener('change', () => { const v = numberFrom(f.value); const next = { ...view, [key]: v }; if (v !== null && next.right > next.left && next.top > next.bottom) setView(next); fillPanel(); });
        return h('label', 'gr-label', null, label, f);
      };
      panel.replaceChildren(
        choice('Angles', [chip('Radians', !settings.degrees, () => { settings.degrees = false; compute(); remember(); }), chip('Degrees', settings.degrees, () => { settings.degrees = true; settings.piLabels = false; compute(); remember(); })]),
        choice('Show', [chip('Grid', settings.grid, flip('grid')), chip('π on the x-axis', settings.piLabels, flip('piLabels'))]),
        h('div', 'gr-range', null, bound('x from', 'left'), bound('x to', 'right'), bound('y from', 'bottom'), bound('y to', 'top')),
        h('div', 'gr-chips', null, chip('Same scale on both axes', false, () => { const cy = (view.top + view.bottom) / 2; const half = (view.right - view.left) / size.w * size.h / 2; setView({ ...view, bottom: cy - half, top: cy + half }); })),
        h('p', 'gr-help', null, 'Click the graph, then scroll to zoom. Drag a curve to read its points. Keys: arrows move the view, + and − zoom, T follows a curve, N jumps to the next special point.'));
    }

    /* ============================================================
       Drawing
       ============================================================ */
    function redraw() { stale = true; if (!frameId && alive) frameId = requestAnimationFrame(tick); }
    function tick(now) {
      frameId = 0;
      if (!alive) return;
      if (!el.isConnected) { destroy(); return; }
      if (playing) {
        const dt = lastTick ? Math.min(0.1, (now - lastTick) / 1000) : 0;
        lastTick = now;
        rows.filter(row => row.playing).forEach(row => {
          const r = resultOf(row);
          if (r.type !== 'slider') { row.playing = false; return; }
          const range = rangeOf(row, r.value);
          /* One way takes four seconds. The exact position travels apart from the rounded value. */
          row.at = (Number.isFinite(row.at) && Math.abs(row.at - r.value) <= stepOf(range) ? row.at : r.value) + row.way * dt * (range.max - range.min) / 4;
          if (row.at >= range.max) { row.at = range.max; row.way = -1; }
          if (row.at <= range.min) { row.at = range.min; row.way = 1; }
          setSlider(row, row.at);
        });
        playing = rows.some(row => row.playing);
        compute();
      }
      if (glide) {
        glide.at = Math.min(1, glide.at + 0.09);
        const s = 1 - (1 - glide.at) ** 3;
        const mix = key => glide.from[key] + (glide.to[key] - glide.from[key]) * s;
        view = glide.at === 1 ? glide.to : { left: mix('left'), right: mix('right'), bottom: mix('bottom'), top: mix('top') };
        if (glide.at === 1) glide = null;
        cache.clear();
        stale = true;
      }
      if (stale && size.w && view) { stale = false; paint(); }
      if ((playing || glide) && !frameId) frameId = requestAnimationFrame(tick);
    }

    let colors = {};
    function readColors() {
      const style = getComputedStyle(document.documentElement);
      const get = name => style.getPropertyValue(name).trim();
      colors = { bg: get('--fig-bg'), grid: get('--fig-grid'), strong: get('--fig-grid-strong'), axis: get('--fig-axis'), ink: get('--fig-ink'), soft: get('--ink-3'), font: get('--font-body') };
      HUES.forEach(hue => { colors[hue] = get(`--${hue}`); });
    }

    /* Lines and areas of one row for the present view. */
    function shapesOf(row) {
      if (cache.has(row.id)) return cache.get(row.id);
      const began = performance.now();
      const coarse = moving && row.cost > 24 ? 3 : 1;
      const unitY = (view.top - view.bottom) / size.h;
      const unitX = (view.right - view.left) / size.w;
      const cells = px => [Math.ceil(size.w / px / coarse), Math.ceil(size.h / px / coarse)];
      const shapes = drawsOf(row).map(d => {
        const shape = { d, lines: [] };
        if (d.kind === 'curve') {
          const across = d.axis === 'x';
          const [from, to] = across ? [view.left, view.right] : [view.bottom, view.top];
          shape.raw = C.sampleCurve(d.f, from, to, Math.round((across ? size.w : size.h) * 2 / coarse), across ? unitY : unitX);
          shape.lines = shape.raw.map(line => (across ? line : line.map(([u, v]) => [v, u])));
          if (d.mask) shape.lines = shape.lines.flatMap(line => keep(line, d.mask));
          if (across && d.holes && d.holes.length) shape.holes = C.holesOf(d.f, d.holes, from, to);
        } else if (d.kind === 'path') shape.lines = C.samplePath(d.f, d.domain, Math.round((d.polar ? 1800 : 900) / coarse), Math.hypot(unitX, unitY) * 6);
        else if (d.kind === 'level') shape.lines = C.levelLines(d.F, view, ...cells(4), d.mask);
        else if (d.kind === 'shape' && d.points.flat().every(Number.isFinite)) { shape.lines = [d.closed ? [...d.points, d.points[0]] : d.points]; if (d.closed) shape.areas = [d.points]; }
        else if (d.kind === 'region') shape.areas = C.regionShapes(d.F, view, ...cells(4));
        return shape;
      });
      row.cost = performance.now() - began;
      if (coarse === 1) cache.set(row.id, shapes);
      return shapes;
    }
    function keep(line, mask) {
      const out = [];
      let part = [];
      line.forEach(p => { if (mask(p[0], p[1])) part.push(p); else { if (part.length > 1) out.push(part); part = []; } });
      if (part.length > 1) out.push(part);
      return out;
    }

    /* ----- Axis steps ----- */
    const PI_STEPS = [1 / 12, 1 / 6, 1 / 4, 1 / 2, 1, 2, 4, 10, 20, 50, 100].map(v => v * Math.PI);
    function stepsFor(span, pixels, pi) {
      const target = span / pixels * 72;
      if (pi) { const step = PI_STEPS.find(v => v >= target); if (step && target > PI_STEPS[0] / 4) return { step, minor: step / (step < 1 ? 2 : 4), pi: true }; }
      const step = C.niceStep(target);
      const lead = Math.round(step / 10 ** Math.floor(Math.log10(step) + 1e-9));
      return { step, minor: step / (lead === 2 ? 4 : 5) };
    }
    function axisText(v, { step, pi }) {
      if (pi) {
        const n = Math.round(v / Math.PI * 12);
        if (!n) return '0';
        let [p, q] = [Math.abs(n), 12];
        for (const d of [2, 2, 3]) if (p % d === 0 && q % d === 0) { p /= d; q /= d; }
        return `${n < 0 ? '−' : ''}${p === 1 ? '' : p}π${q === 1 ? '' : `/${q}`}`;
      }
      const digits = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
      if (Math.abs(v) >= 1e6 || digits > 5) return C.show(v, 4);
      return v.toFixed(digits).replace('-', '−');
    }

    function paint() {
      const g = canvas.getContext('2d');
      if (!g) return;
      const { w, h: tall, ratio } = size;
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.fillStyle = colors.bg;
      g.fillRect(0, 0, w, tall);
      const xs = stepsFor(view.right - view.left, w, settings.piLabels);
      const ys = stepsFor(view.top - view.bottom, tall * (tall < 400 ? 1.4 : 1), false);
      const crisp = v => Math.round(v * ratio) / ratio + 0.5 / ratio;
      const lines = (step, color, width) => {
        g.beginPath();
        for (let i = Math.ceil(view.left / step.x); i <= view.right / step.x; i++) { const x = crisp(toX(i * step.x)); g.moveTo(x, 0); g.lineTo(x, tall); }
        for (let i = Math.ceil(view.bottom / step.y); i <= view.top / step.y; i++) { const y = crisp(toY(i * step.y)); g.moveTo(0, y); g.lineTo(w, y); }
        g.strokeStyle = color;
        g.lineWidth = width;
        g.stroke();
      };
      if (settings.grid) { lines({ x: xs.minor, y: ys.minor }, colors.grid, 1); lines({ x: xs.step, y: ys.step }, colors.strong, 1); }
      g.beginPath();
      const [ax, ay] = [crisp(toX(0)), crisp(toY(0))];
      g.moveTo(ax, 0); g.lineTo(ax, tall); g.moveTo(0, ay); g.lineTo(w, ay);
      g.strokeStyle = colors.axis;
      g.lineWidth = 1.5;
      g.stroke();

      const clampPx = p => [clamp(toX(p[0]), -1e4, w + 1e4), clamp(toY(p[1]), -1e4, tall + 1e4)];
      const shown = rows.filter(row => !row.hidden).map(row => ({ row, shapes: shapesOf(row) }));
      shown.forEach(({ row, shapes }) => shapes.forEach(({ areas }) => {
        if (!areas) return;
        g.beginPath();
        areas.forEach(shape => { shape.forEach((p, i) => { const [x, y] = clampPx(p); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); });
        g.fillStyle = colors[row.hue];
        g.globalAlpha = 0.2;
        g.fill();
        g.globalAlpha = 1;
      }));
      g.lineJoin = 'round';
      const names = [];
      const late = [];
      shown.forEach(({ row, shapes }) => shapes.forEach(shape => {
        const { d } = shape;
        g.strokeStyle = colors[row.hue];
        g.lineWidth = row.id === selected ? 3.5 : 2.75;
        const dashed = d.dashed || row.dashed;
        g.setLineDash(dashed ? [9, 8] : []);
        g.lineCap = dashed ? 'butt' : 'round';
        const stroke = lines_ => { g.beginPath(); lines_.forEach(line => line.forEach((p, i) => { const [x, y] = clampPx(p); if (i) g.lineTo(x, y); else g.moveTo(x, y); })); g.stroke(); };
        stroke(shape.lines);
        if (d.kind === 'points') {
          const ok = d.points.filter(p => p.every(Number.isFinite));
          if (d.join) stroke([ok]);
          g.setLineDash([]);
          late.push(() => ok.forEach(p => dot(g, p, d.drag ? 7 : 5.5, colors[row.hue], !!d.drag)));
          if (d.label && ok.length) names.push([d.label, toX(ok[0][0]) + 12, toY(ok[0][1]) - 12, colors[row.hue]]);
        }
        g.setLineDash([]);
        late.push(() => (shape.holes || []).forEach(p => dot(g, [p.x, p.y], 5, colors[row.hue], false, true)));
      }));
      late.forEach(draw => draw());
      labels(g, xs, ys, ax, ay);
      g.font = `700 16px ${colors.font}`;
      g.textAlign = 'left';
      g.textBaseline = 'bottom';
      names.forEach(([text, x, y, color]) => { g.fillStyle = color; g.strokeText(text, x, y); g.fillText(text, x, y); });
      const chosen = rows.find(row => row.id === selected && !row.hidden);
      if (chosen && !moving && !playing && !glide) specials(chosen).forEach(p => { if (p.kind !== 'hole') dot(g, [p.x, p.y], 4.5, colors.soft); });
      const focus = mark || hover;
      if (focus) { const owner = rows.find(row => row.id === focus.row); dot(g, [focus.x, focus.y], 6.5, owner ? colors[owner.hue] : colors.ink, false, focus.kind === 'hole'); }
      showTag(focus);
    }
    function dot(g, p, radius, color, halo, open) {
      const [x, y] = [toX(p[0]), toY(p[1])];
      if (!(x > -40 && x < size.w + 40 && y > -40 && y < size.h + 40)) return;
      if (halo) { g.beginPath(); g.arc(x, y, radius + 7, 0, 7); g.fillStyle = color; g.globalAlpha = 0.2; g.fill(); g.globalAlpha = 1; }
      g.beginPath();
      g.arc(x, y, radius, 0, 7);
      g.fillStyle = open ? colors.bg : color;
      g.fill();
      g.lineWidth = 2.5;
      g.strokeStyle = open ? color : colors.bg;
      g.stroke();
    }
    function labels(g, xs, ys, ax, ay) {
      g.font = `500 13px ${colors.font}`;
      g.lineWidth = 4;
      g.strokeStyle = colors.bg;
      g.fillStyle = colors.soft;
      const put = (text, x, y) => { g.strokeText(text, x, y); g.fillText(text, x, y); };
      const row = clamp(ay + 6, 6, size.h - 20);
      g.textAlign = 'center';
      g.textBaseline = 'top';
      for (let i = Math.ceil(view.left / xs.step); i <= view.right / xs.step; i++) { if (!i) continue; const text = axisText(i * xs.step, xs); const x = toX(i * xs.step); const half = g.measureText(text).width / 2; if (x - half > 2 && x + half < size.w - 2) put(text, x, row); }
      g.textBaseline = 'middle';
      const wide = Math.max(...Array.from({ length: 2 }, (_, k) => g.measureText(axisText((k ? Math.ceil(view.bottom / ys.step) : Math.floor(view.top / ys.step)) * ys.step, ys)).width));
      const column = clamp(ax - 7, wide + 7, size.w - 6);
      g.textAlign = 'right';
      for (let i = Math.ceil(view.bottom / ys.step); i <= view.top / ys.step; i++) { if (!i) continue; const y = toY(i * ys.step); if (y > 10 && y < size.h - 10) put(axisText(i * ys.step, ys), column, y); }
      if (ax > 14 && ax < size.w && ay > 0 && ay < size.h - 18) { g.textBaseline = 'top'; put('0', ax - 7, ay + 6); }
    }

    /* ----- Special points ----- */
    const gapOf = d => (d.kind === 'curve' ? (d.axis === 'x' ? (x, y) => y - d.f(x) : (x, y) => x - d.f(y)) : d.kind === 'level' ? d.F : null);
    function polish(p, A, B) {
      let { x, y } = p;
      for (let i = 0; i < 8; i++) {
        const [a, b] = [A(x, y), B(x, y)];
        const e = 1e-6 * Math.max(1, Math.abs(x), Math.abs(y));
        const [ax, ay, bx, by] = [(A(x + e, y) - a) / e, (A(x, y + e) - a) / e, (B(x + e, y) - b) / e, (B(x, y + e) - b) / e];
        const det = ax * by - ay * bx;
        if (!Number.isFinite(det) || Math.abs(det) < 1e-9) break;
        x -= (a * by - b * ay) / det;
        y -= (ax * b - bx * a) / det;
      }
      const near = Math.abs(toX(x) - toX(p.x)) < 6 && Math.abs(toY(y) - toY(p.y)) < 6;
      const neat = v => { const n = Number(v.toFixed(9)); return n + 0; };
      return near ? { ...p, x: neat(x), y: neat(y) } : p;
    }
    function specials(row) {
      const shapes = shapesOf(row);
      if (shapes.points) return shapes.points;
      const found = [];
      const others = rows.filter(r => r !== row && !r.hidden).flatMap(r => shapesOf(r).map(shape => ({ shape })));
      shapes.forEach((shape, k) => {
        const { d } = shape;
        if (d.kind === 'points' || d.kind === 'shape') { d.points.forEach(p => found.push({ kind: 'point', x: p[0], y: p[1] })); return; }
        if (d.kind === 'region' || shape.d.mask) return;
        const mine = gapOf(d);
        const exact = d.kind === 'curve' && d.axis === 'x' ? u => [u, d.f(u)] : null;
        if (exact) { found.push(...C.specialPoints(d.f, shape.raw), ...(shape.holes || [])); }
        else [['across', (x, y) => y], ['start', x => x]].forEach(([kind, axis]) => C.crossings(shape.lines, axis).forEach(p => found.push({ ...(mine ? polish(p, mine, axis) : p), kind })));
        [...others, ...shapes.slice(k + 1).map(other => ({ shape: other }))].forEach(({ shape: other }) => {
          if (other.d.kind === 'points' || other.d.kind === 'region') return;
          const theirs = gapOf(other.d);
          const meets = theirs ? C.crossings(shape.lines, theirs, exact) : mine ? C.crossings(other.lines, mine) : [];
          meets.forEach(p => found.push(mine && theirs ? polish(p, mine, theirs) : p));
        });
      });
      /* One dot per place. A crossing on an axis says more than a zero. */
      const rank = { hole: 0, crossing: 1, point: 1, maximum: 2, minimum: 2, zero: 3, across: 3, start: 4 };
      const [ex, ey] = [(view.right - view.left) / size.w, (view.top - view.bottom) / size.h];
      const sorted = found.filter(p => Number.isFinite(p.x) && Number.isFinite(p.y)).sort((a, b) => rank[a.kind] - rank[b.kind]);
      const kept = [];
      for (const p of sorted) { if (kept.length > 300) break; if (!kept.some(q => Math.abs(q.x - p.x) < ex && Math.abs(q.y - p.y) < ey)) kept.push({ ...p, row: row.id }); }
      shapes.points = kept.sort((a, b) => a.x - b.x);
      return shapes.points;
    }

    const neatNumber = (v, unit) => { const digits = clamp(Math.ceil(-Math.log10(unit)), 0, 8); return C.show(Number(v.toFixed(digits)) + 0, 8); };
    function showTag(focus) {
      if (!focus) { tag.hidden = true; return ''; }
      const [ux, uy] = [(view.right - view.left) / size.w, (view.top - view.bottom) / size.h];
      const at = focus.kind ? `${C.show(focus.x)}, ${C.show(focus.y)}` : `${neatNumber(focus.x, ux)}, ${neatNumber(focus.y, uy)}`;
      const text = `${focus.kind && focus.kind !== 'point' ? `${POINT_NAMES[focus.kind]} ` : ''}(${at})`;
      const [x, y] = [toX(focus.x), toY(focus.y)];
      tag.hidden = !(x >= -4 && x <= size.w + 4 && y >= -4 && y <= size.h + 4);
      if (tag.textContent !== text) tag.textContent = text;
      if (tag.hidden) return text;
      const [w, tall] = [tag.offsetWidth, tag.offsetHeight];
      tag.style.transform = `translate(${clamp(x - w / 2, 4, size.w - w - 4)}px, ${y - tall - 14 > 4 ? y - tall - 14 : y + 14}px)`;
      return text;
    }
    const say = focus => { live.textContent = showTag(focus); };

    /* ============================================================
       Pointer, wheel, and keys
       ============================================================ */
    const place = event => { const box = canvas.getBoundingClientRect(); return [event.clientX - box.left, event.clientY - box.top]; };
    function nearestSpecial(px, py, reach) {
      const row = rows.find(r => r.id === selected && !r.hidden);
      if (!row) return null;
      let best = null;
      specials(row).forEach(p => { const d = Math.hypot(toX(p.x) - px, toY(p.y) - py); if (d < reach && (!best || d < best.d)) best = { ...p, d }; });
      return best;
    }
    function nearestPoint(px, py, reach) {
      let best = null;
      rows.filter(r => !r.hidden).forEach(row => shapesOf(row).forEach(({ d }) => {
        if (d.kind !== 'points') return;
        d.points.forEach(p => { const far = Math.hypot(toX(p[0]) - px, toY(p[1]) - py); if (far < reach && (!best || far < best.d)) best = { row: row.id, kind: 'point', x: p[0], y: p[1], d: far, drag: d.drag }; });
      }));
      return best;
    }
    /* The closest place on any curve, or on the curves of one row. */
    function nearestCurve(px, py, reach, only) {
      let best = null;
      rows.filter(r => !r.hidden && (!only || r.id === only)).forEach(row => shapesOf(row).forEach(shape => {
        const { d } = shape;
        if (d.kind === 'points' || d.kind === 'region') return;
        shape.lines.forEach(line => { for (let i = 0; i + 1 < line.length; i++) {
          const [ax, ay, bx, by] = [toX(line[i][0]), toY(line[i][1]), toX(line[i + 1][0]), toY(line[i + 1][1])];
          if (Math.min(ax, bx) - px > reach || px - Math.max(ax, bx) > reach || Math.min(ay, by) - py > reach || py - Math.max(ay, by) > reach) continue;
          const [dx, dy] = [bx - ax, by - ay];
          const s = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          const far = Math.hypot(ax + dx * s - px, ay + dy * s - py);
          if (far < reach && (!best || far < best.d)) best = { row: row.id, x: line[i][0] + (line[i + 1][0] - line[i][0]) * s, y: line[i][1] + (line[i + 1][1] - line[i][1]) * s, d: far, shape };
        } });
      }));
      if (best && best.shape.d.kind === 'curve') { const { f, axis } = best.shape.d; if (axis === 'x') { const v = f(best.x); if (Number.isFinite(v)) best.y = v; } else { const v = f(best.y); if (Number.isFinite(v)) best.x = v; } }
      return best;
    }
    /* Follows an explicit curve under the pointer, even when the pointer leaves the curve. */
    function follow(from, px, py) {
      const { d } = from.shape;
      if (d.kind === 'curve' && !d.mask) {
        const u = d.axis === 'x' ? fromX(px) : fromY(py);
        const v = d.f(u);
        if (!Number.isFinite(v)) return null;
        const special = nearestSpecial(px, d.axis === 'x' ? toY(v) : py, 9);
        return special || (d.axis === 'x' ? { row: from.row, x: u, y: v } : { row: from.row, x: v, y: u });
      }
      return nearestCurve(px, py, Infinity, from.row);
    }

    const pointers = new Map();
    let act = null;
    let armed = false;
    function begin(event) {
      if (event.button) return;
      const p = place(event);
      pointers.set(event.pointerId, p);
      canvas.setPointerCapture(event.pointerId);
      armed = true;
      glide = null;
      if (pointers.size === 2) { const [a, b] = [...pointers.values()]; act = { kind: 'pinch', gap: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, middle: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], view }; hover = mark = null; moving = 1; return; }
      const touch = event.pointerType === 'touch';
      const point = nearestPoint(...p, touch ? 26 : 16);
      const special = point || nearestSpecial(...p, touch ? 22 : 12);
      if (point && point.drag) { act = { kind: 'point', point, start: p }; mark = { ...point }; select(point.row); return; }
      if (special) { act = { kind: 'tap', start: p }; mark = { ...special, free: true }; if (special.row !== selected) select(special.row); say(mark); redraw(); return; }
      const curve = nearestCurve(...p, touch ? 20 : 11);
      if (curve) { if (curve.row !== selected) select(curve.row); act = { kind: 'trace', from: curve }; mark = follow(curve, ...p) || curve; redraw(); return; }
      act = { kind: 'pan', start: p, view, moved: false };
    }
    function move(event) {
      const p = place(event);
      if (!pointers.has(event.pointerId)) {
        if (event.pointerType === 'touch' || act) return;
        const next = nearestPoint(...p, 14) || nearestSpecial(...p, 12) || null;
        const curve = next ? null : nearestCurve(...p, 9);
        canvas.style.cursor = next || curve ? 'pointer' : 'grab';
        const same = hover === next || (hover && next && hover.x === next.x && hover.y === next.y && hover.kind === next.kind);
        if (!same) { hover = next; redraw(); }
        return;
      }
      pointers.set(event.pointerId, p);
      if (!act) return;
      if (act.kind === 'pinch' && pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const next = zoomed(act.gap / (Math.hypot(a[0] - b[0], a[1] - b[1]) || 1), ...act.middle, act.view);
        const [dx, dy] = [(middle[0] - act.middle[0]) / size.w * (next.right - next.left), (middle[1] - act.middle[1]) / size.h * (next.top - next.bottom)];
        setView({ left: next.left - dx, right: next.right - dx, bottom: next.bottom + dy, top: next.top + dy });
      } else if (act.kind === 'pan') {
        const [dx, dy] = [p[0] - act.start[0], p[1] - act.start[1]];
        if (!act.moved && Math.hypot(dx, dy) < 4) return;
        act.moved = true;
        moving = 1;
        hover = null;
        canvas.style.cursor = 'grabbing';
        const [ux, uy] = [dx / size.w * (act.view.right - act.view.left), dy / size.h * (act.view.top - act.view.bottom)];
        setView({ left: act.view.left - ux, right: act.view.right - ux, bottom: act.view.bottom + uy, top: act.view.top + uy });
      } else if (act.kind === 'trace') { mark = follow(act.from, clamp(p[0], 0, size.w), clamp(p[1], 0, size.h)) || mark; redraw(); }
      else if (act.kind === 'point') dragPoint(act.point, p);
    }
    function dragPoint(point, [px, py]) {
      const row = rows.find(r => r.id === point.row);
      const snap = (v, unit, to, at) => { const { minor } = stepsFor(unit * 100, 100, false); const line = Math.round(v / minor) * minor; const fine = C.niceStep(unit); return Math.abs(to(line) - at) < 6 ? line : Math.round(v / fine) * fine; };
      const wanted = [snap(fromX(px), (view.right - view.left) / size.w, toX, px), snap(fromY(py), (view.top - view.bottom) / size.h, toY, py)];
      const now = [point.x, point.y];
      let literal = false;
      point.drag.forEach((grip, i) => {
        if (!grip) return;
        if (grip.literal) { now[i] = wanted[i]; literal = true; } else setSlider(rows.find(r => r.id === grip.row), wanted[i]);
      });
      if (literal) {
        const parts = row.text.match(/^(.*?\()([^,()]*),([^,()]*)(\).*)$/);
        if (parts) row.text = `${parts[1]}${point.drag[0] && point.drag[0].literal ? C.plainNumber(now[0]) : parts[2].trim()}, ${point.drag[1] && point.drag[1].literal ? C.plainNumber(now[1]) : parts[3].trim()}${parts[4]}`;
      }
      mark = null;
      change();
      const p = (drawsOf(row)[0] || { points: [] }).points[0];
      if (p) mark = { row: row.id, kind: 'point', x: p[0], y: p[1] };
    }
    function end(event) {
      if (!pointers.delete(event.pointerId)) return;
      if (act && act.kind === 'pan' && !act.moved) { mark = null; select(null); }
      if (act && act.kind === 'point') remember();
      if (act && (act.kind === 'trace' || act.kind === 'point') && mark) say(mark);
      if (pointers.size) { const [[, p]] = [...pointers]; act = { kind: 'pan', start: p, view, moved: true }; return; }
      act = null;
      moving = 0;
      canvas.style.cursor = '';
      cache.clear();
      redraw();
    }
    /* The page keeps its own scrolling until the learner has touched the graph. */
    function wheel(event) {
      if (!armed && !event.ctrlKey) return;
      event.preventDefault();
      glide = null;
      const lines = event.deltaMode === 1 ? 16 : 1;
      moving = 1;
      clearTimeout(wheel.timer);
      wheel.timer = setTimeout(() => { moving = 0; cache.clear(); redraw(); }, 160);
      setView(zoomed(Math.exp(clamp(event.deltaY * lines, -120, 120) * 0.0022), ...place(event)));
    }
    function key(event) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key];
      const done = () => { event.preventDefault(); event.stopPropagation(); };
      if (arrows && mark && mark.shape && arrows[0]) {
        const px = clamp(toX(mark.x) + arrows[0] * (event.shiftKey ? 20 : 4), 0, size.w);
        const next = mark.shape.d.kind === 'curve' && mark.shape.d.axis === 'x' ? follow(mark, px, 0) : along(mark, arrows[0] * (event.shiftKey ? 20 : 4));
        if (next) { mark = { ...next, row: mark.row, shape: mark.shape, free: true }; say(mark); redraw(); }
        done();
      } else if (arrows) {
        const [w, t] = [(view.right - view.left) / 12, (view.top - view.bottom) / 12];
        setView({ left: view.left + arrows[0] * w, right: view.right + arrows[0] * w, bottom: view.bottom + arrows[1] * t, top: view.top + arrows[1] * t });
        done();
      } else if (event.key === '+' || event.key === '=') { zoomTo(0.75); done(); }
      else if (event.key === '-') { zoomTo(1 / 0.75); done(); }
      else if (event.key === '0') { goHome(); done(); }
      else if (/^t$/i.test(event.key)) {
        const able = rows.filter(row => drawsOf(row).some(d => d.kind !== 'points' && d.kind !== 'region'));
        if (!able.length) return;
        const at = able.findIndex(row => row.id === selected);
        const row = mark && mark.shape ? able[(at + 1) % able.length] : able[Math.max(0, at)];
        select(row.id);
        const start = nearestCurve(size.w / 2, size.h / 2, Infinity, row.id);
        if (start) { mark = { ...start, free: true }; say(mark); redraw(); }
        done();
      } else if (/^n$/i.test(event.key)) {
        const row = rows.find(r => r.id === selected) || rows.find(r => drawsOf(r).length);
        if (!row) return;
        select(row.id);
        const inside = specials(row).filter(p => p.x >= view.left && p.x <= view.right && p.y >= view.bottom && p.y <= view.top);
        if (!inside.length) { live.textContent = 'No special points in view.'; return; }
        mark = { ...(inside.find(p => mark && p.x > mark.x + 1e-9) || inside[0]), free: true };
        say(mark);
        redraw();
        done();
      } else if (event.key === 'Escape' && mark) { mark = null; redraw(); done(); }
    }
    /* A step along a drawn line, in pixels. */
    function along(from, by) {
      const line = from.shape.lines.map(points => ({ points, d: Math.min(...points.map(p => Math.hypot(toX(p[0]) - toX(from.x), toY(p[1]) - toY(from.y)))) })).sort((a, b) => a.d - b.d)[0];
      if (!line) return null;
      const { points } = line;
      let i = points.reduce((best, p, k) => (Math.hypot(toX(p[0]) - toX(from.x), toY(p[1]) - toY(from.y)) < Math.hypot(toX(points[best][0]) - toX(from.x), toY(points[best][1]) - toY(from.y)) ? k : best), 0);
      let left = Math.abs(by);
      while (left > 0) { const next = i + Math.sign(by); const p = points[(next + points.length) % points.length]; left -= Math.max(0.5, Math.hypot(toX(p[0]) - toX(points[i][0]), toY(p[1]) - toY(points[i][1]))); i = (next + points.length) % points.length; }
      return { x: points[i][0], y: points[i][1] };
    }
    canvas.addEventListener('pointerdown', begin);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('pointerleave', () => { if (hover) { hover = null; redraw(); } });
    canvas.addEventListener('wheel', wheel, { passive: false });
    canvas.addEventListener('keydown', key);
    const outside = event => { if (!el.contains(event.target)) armed = false; };
    document.addEventListener('pointerdown', outside, true);

    /* ----- Size ----- */
    function measure() {
      const box = stage.getBoundingClientRect();
      const [w, tall] = [Math.round(box.width), Math.round(box.height)];
      if (!w || !tall) return;
      const ratio = Math.min(3, root.devicePixelRatio || 1);
      if (w === size.w && tall === size.h && ratio === size.ratio) return;
      const before = { ...size };
      Object.assign(size, { w, h: tall, ratio });
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(tall * ratio);
      if (!view) view = firstView();
      else { const half = (view.right - view.left) / before.w * w / 2; const cx = (view.left + view.right) / 2; const rise = (view.top - view.bottom) / before.h * tall / 2; const cy = (view.top + view.bottom) / 2; if (!options.bounds) view = { left: cx - half, right: cx + half, bottom: cy - rise, top: cy + rise }; }
      cache.clear();
      redraw();
    }
    const watcher = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    if (watcher) watcher.observe(stage);

    function destroy() {
      if (!alive) return;
      alive = false;
      cancelAnimationFrame(frameId);
      clearTimeout(saveTimer);
      clearTimeout(wheel.timer);
      if (watcher) watcher.disconnect();
      document.removeEventListener('pointerdown', outside, true);
      el.remove();
    }
    function setRows(items) {
      rows = [];
      items.forEach(item => rows.push(makeRow(typeof item === 'string' ? item : item.text !== undefined ? item.text : plainText(item.latex || ''), typeof item === 'object' && item.columns ? { text: undefined, columns: item.columns } : {})));
      if (!rows.length) addRow('');
      history.past.length = history.future.length = 0;
      history.now = '';
      mark = null;
      selected = null;
      render();
      compute();
      remember();
    }
    /* Course pages store TeX. A learner should meet text that can be typed. */
    function plainText(latex) { return C.fromTex(latex).replace(/\(\(([^()]*)\)\/\(([^()]*)\)\)/g, (all, a, b) => `${/^[\w.]+$/.test(a) ? a : `(${a.trim()})`}/${/^[\w.]+$/.test(b) ? b : `(${b.trim()})`}`).replace(/\^\{(\w)\}/g, '^$1').replace(/\s+/g, ' ').trim(); }

    readColors();
    setRows(options.expressions || []);
    measure();
    return {
      destroy, el, setRows,
      refresh() { readColors(); redraw(); },
      getRows: () => rows.map(row => (row.columns ? { columns: row.columns } : { text: row.text })),
      getResults: () => rows.map(row => resultOf(row)),
      getView: () => ({ ...view }), setView
    };
  }

  root.Grapher = { mount };
})(typeof window !== 'undefined' ? window : globalThis);
