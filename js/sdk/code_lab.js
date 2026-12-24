/* CodeLab: the step-through viewer and the code editor of the Python course.
   MathWidgets.mount sends every widget with kind: 'code' here. Definitions live in js/widgets/python.js.
   What a learner typed reaches the page as text only, never as markup. See docs/widget-sdk.md section 3. */
(function (root) {
  'use strict';

  const doc = root.document;
  const python = () => root.MiniPython;
  const widgets = () => root.MathWidgets;
  const motion = () => root.MotionKit;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const reduced = () => !!(motion() && motion().reduced());
  const LIMITS = { ticks: 1500000 };
  let serial = 0;

  /* ---------- Running, with a memory of the last few programs ---------- */
  const kept = new Map();
  function once(key, make) {
    if (kept.has(key)) { const value = kept.get(key); kept.delete(key); kept.set(key, value); return value; }
    const value = make();
    kept.set(key, value);
    if (kept.size > 12) kept.delete(kept.keys().next().value);
    return value;
  }
  /* A slow phone must not freeze, so the page also limits the time. Checks in Node count steps only. */
  const limits = extra => Object.assign({}, LIMITS, doc ? { time: 2500 } : null, extra);
  const trace = (code, boxAll) => once(`t${boxAll ? 1 : 0}${code}`, () => python().run(code, limits({ trace: true, steps: 600, boxAll: !!boxAll })));
  const grade = (code, tests) => once(`g${tests}\u0000${code}`, () => python().check(code, tests, limits()));

  /* What to look at first, for the errors that beginners meet. */
  const ADVICE = {
    NameError: 'No object has this name yet. Check the spelling, and check that the line that assigns it runs first.',
    UnboundLocalError: 'The function assigns this name somewhere, so the name is local in the whole function. Here it has no object yet.',
    TypeError: 'The operation does not accept an object of this type. Look at the type of each value on this line.',
    ValueError: 'The type is right, but this value is not allowed here.',
    IndexError: 'The last index is one less than the length.',
    KeyError: 'The dictionary has no such key. Use get, or test with in first.',
    AttributeError: 'This object has no such method or attribute. A None here often means that a function returned nothing.',
    ZeroDivisionError: 'Something became zero before this line. Follow it back to the line that made it.',
    RecursionError: 'The calls never reached the base case.',
    AssertionError: 'A statement that the program relies on is false at this point.',
    SyntaxError: 'Python could not read the program, so no line has run. The mistake is on this line or just before it.',
    IndentationError: 'The spaces at the start of a line show which block it belongs to. Lines of one block start at the same place.'
  };
  const errorText = error => `${error.type === 'NotInThisPython' || error.type === 'Stopped' ? '' : error.type}${error.line ? `${error.type === 'NotInThisPython' ? 'Line' : error.type === 'Stopped' ? 'Stopped on line' : ' on line'} ${error.line}` : ''}`.trim();

  /* ---------- Small builders ---------- */
  function make(tag, cls, text, attrs) {
    const el = doc.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined && text !== null) el.textContent = text;
    Object.keys(attrs || {}).forEach(key => el.setAttribute(key, attrs[key]));
    return el;
  }
  function paintInto(el, code) {
    el.replaceChildren(...python().paint(code).map(([kind, text]) => (kind ? make('span', `py-${kind}`, text) : doc.createTextNode(text))));
  }
  function button(text, cls, act) {
    const el = make('button', `mf-btn ${cls || ''}`.trim(), text, { type: 'button' });
    el.addEventListener('click', act);
    return el;
  }

  /* ---------- The picture of the memory ---------- */
  function memory(parent) {
    const el = make('div', 'cl-memory');
    const names = make('div', 'cl-names');
    const objects = make('div', 'cl-objects');
    const arrows = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    arrows.setAttribute('class', 'cl-arrows');
    arrows.setAttribute('aria-hidden', 'true');
    el.append(names, objects, arrows);
    parent.appendChild(el);
    let before = new Map();
    let links = [];

    function draw(step, options) {
      const heap = new Map(step.heap.map(entry => [entry.id, entry]));
      const now = new Map();
      links = [];
      const fresh = (key, text) => { now.set(key, text); return before.size > 0 && before.get(key) !== text; };
      const signature = value => (value.ref ? `#${value.ref}` : value.text);
      const isDefinition = value => { const entry = value.ref && heap.get(value.ref); return !!entry && (entry.kind === 'function' || entry.type === 'class'); };
      const seen = new Map();
      const queue = [];
      const reach = (value, depth) => {
        if (!value.ref || seen.has(value.ref)) return;
        seen.set(value.ref, depth);
        queue.push(value.ref);
        const entry = heap.get(value.ref);
        entry.cells.forEach(cell => reach(cell.value, depth + 1));
      };
      const valueInto = (box, value) => {
        if (!value.ref) { box.textContent = value.text; box.classList.add(`cl-${value.type}`); return; }
        const dot = make('span', 'cl-dot');
        box.appendChild(dot);
        links.push([dot, value.ref]);
      };

      const cards = step.frames.map((frame, i) => {
        const card = make('div', 'cl-frame');
        if (i === step.frames.length - 1) card.dataset.now = 'true';
        card.appendChild(make('p', 'cl-frame-name', frame.name === 'module' ? 'Program' : frame.name));
        const rows = frame.vars.filter(item => options.defs || !isDefinition(item.value));
        const list = make('dl', 'cl-vars');
        rows.forEach(({ name, value }) => {
          const row = make('div', 'cl-var');
          if (fresh(`${frame.id}.${name}`, signature(value))) row.dataset.fresh = 'true';
          const data = make('dd', 'cl-value');
          valueInto(data, value);
          row.append(make('dt', '', name), data);
          list.appendChild(row);
          reach(value, 0);
        });
        /* Names of an outer call that the body uses. They belong to that call, so they stand apart. */
        (frame.outer || []).filter(item => options.defs || !isDefinition(item.value)).forEach(({ name, value, from }) => {
          const row = make('div', 'cl-var cl-outer');
          const data = make('dd', 'cl-value');
          valueInto(data, value);
          const key = make('dt', '', name);
          key.append(make('span', '', ` from ${from}`));
          row.append(key, data);
          list.appendChild(row);
          reach(value, 0);
        });
        if (step.value && i === step.frames.length - 1) {
          const row = make('div', 'cl-var cl-back');
          const data = make('dd', 'cl-value');
          valueInto(data, step.value);
          row.append(make('dt', '', step.event === 'yield' ? 'yields' : 'returns'), data);
          list.appendChild(row);
          reach(step.value, 0);
        }
        if (list.children.length) card.appendChild(list);
        else card.appendChild(make('p', 'cl-empty', 'no names yet'));
        return card;
      });
      names.replaceChildren(...cards);

      const boxes = queue.map(id => {
        const entry = heap.get(id);
        const box = make('div', 'cl-object');
        box.dataset.id = id;
        box.dataset.kind = entry.kind;
        box.style.setProperty('--depth', Math.min(3, seen.get(id)));
        const head = make('p', 'cl-type', entry.kind === 'function' ? 'function' : entry.type);
        if (entry.title) head.append(' ', make('strong', '', entry.title));
        if (entry.state) head.append(make('span', 'cl-state', entry.state));
        box.appendChild(head);
        if (entry.text) { box.appendChild(make('p', 'cl-plain', entry.text)); box.dataset.kind = 'value'; }
        if (entry.cells.length) {
          const cells = make('div', 'cl-cells');
          entry.cells.forEach((cell, k) => {
            const item = make('div', 'cl-cell');
            if (fresh(`${id}:${entry.kind === 'pairs' ? cell.name : k}`, signature(cell.value))) item.dataset.fresh = 'true';
            if (cell.name) item.appendChild(make('span', 'cl-key', cell.name));
            const data = make('span', 'cl-value');
            valueInto(data, cell.value);
            item.appendChild(data);
            cells.appendChild(item);
          });
          if (entry.more) cells.appendChild(make('span', 'cl-more', `and ${entry.more} more`));
          box.appendChild(cells);
        } else if (['sequence', 'members'].includes(entry.kind) || entry.type === 'dict') box.appendChild(make('p', 'cl-empty', 'empty'));
        return box;
      });
      objects.replaceChildren(...boxes);
      el.dataset.objects = String(boxes.length > 0);
      before = now;
      connect();
    }

    /* An arrow runs from the dot of a name or a cell to the object. */
    function connect() {
      const box = el.getBoundingClientRect();
      if (!box.width) return;
      arrows.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
      const paths = [];
      links.forEach(([dot, id]) => {
        const target = objects.querySelector(`[data-id="${id}"]`);
        if (!target) return;
        const a = dot.getBoundingClientRect();
        const b = target.getBoundingClientRect();
        const [x1, y1] = [(a.left + a.right) / 2 - box.left, (a.top + a.bottom) / 2 - box.top];
        const inside = objects.contains(dot);
        const y2 = b.top - box.top + Math.min(17, b.height / 2);
        let x2 = b.left - box.left - 2;
        let d;
        let angle = 0;
        if (!inside) {
          const pull = Math.max(16, (x2 - x1) * 0.5);
          d = `M${x1} ${y1}C${x1 + pull} ${y1} ${x2 - pull} ${y2} ${x2} ${y2}`;
        } else if (y2 > y1 && dot.closest('.cl-object').nextElementSibling === target) d = `M${x1} ${y1}C${x1} ${y1 + 34} ${x2 - 30} ${y2} ${x2} ${y2}`;
        else {
          /* Another box lies between, or the arrow points back up: go around on the right. */
          const own = [...objects.children];
          const [from, to] = [own.indexOf(dot.closest('.cl-object')), own.indexOf(target)].sort((p, q) => p - q);
          const edge = Math.max(...own.slice(from, to + 1).map(o => o.getBoundingClientRect().right)) - box.left;
          x2 = b.right - box.left + 2;
          angle = 180;
          const far = Math.min(edge + 18 + 6 * (to - from), box.width - 3);
          const turn = Math.min(16, Math.abs(y2 - y1) / 2, far - x2);
          const down = y2 > y1 ? 1 : -1;
          const floor = dot.closest('.cl-object').getBoundingClientRect().bottom - box.top + 4;
          const y0 = down > 0 ? floor : dot.closest('.cl-object').getBoundingClientRect().top - box.top - 4;
          d = `M${x1} ${y1}V${y0 - down * 6}Q${x1} ${y0} ${x1 + 6} ${y0}H${far - turn}Q${far} ${y0} ${far} ${y0 + down * turn}V${y2 - down * turn}Q${far} ${y2} ${far - turn} ${y2}H${x2}`;
        }
        ['cl-halo', 'cl-line'].forEach(cls => {
          const path = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
          path.setAttribute('class', cls);
          path.setAttribute('d', d);
          paths.push(path);
        });
        const head = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
        head.setAttribute('class', 'cl-head');
        head.setAttribute('d', 'M1 0L-8 -4.5L-8 4.5Z');
        head.setAttribute('transform', `translate(${x2} ${y2}) rotate(${angle})`);
        paths.push(head);
      });
      arrows.replaceChildren(...paths);
    }
    return { el, draw, connect, clear() { before = new Map(); links = []; names.replaceChildren(); objects.replaceChildren(); arrows.replaceChildren(); delete el.dataset.objects; } };
  }

  /* ---------- The viewer: program, names, objects, output, and the step controls ---------- */
  function viewer(parent, options) {
    const el = make('div', 'cl-view');
    const body = make('div', 'cl-body');
    const lines = make('ol', 'cl-lines', null, { 'aria-label': 'Program' });
    const code = make('div', 'cl-code');
    code.appendChild(lines);
    const side = make('div', 'cl-side');
    const picture = memory(side);
    const out = make('div', 'cl-output');
    const printed = make('pre', 'cl-printed');
    out.append(make('span', 'cl-tag', 'Printed'), printed);
    side.appendChild(out);
    const say = make('p', 'cl-say', null, { role: 'status' });
    body.append(code, side);
    const bar = make('div', 'cl-steps');
    const back = button('Back', 'cl-step-back', () => learner(shown - 1));
    const next = button('Next step', 'mf-btn-hue cl-step-next', () => learner(shown + 1));
    const range = make('input', 'mf-range', null, { type: 'range', min: '0', step: '1', 'aria-label': 'Step of the program' });
    range.addEventListener('input', () => learner(Number(range.value)));
    bar.append(back, range, next);
    el.append(body, say);
    if (options.controls !== false) el.appendChild(bar);
    parent.appendChild(el);

    let run = { steps: [], error: null, output: '' };
    let shown = 0;
    let locked = !!options.locked;
    let cancel = null;
    const stop = () => { if (cancel) { cancel(); cancel = null; } };
    const last = () => Math.max(0, run.steps.length - 1);

    function sentence(step) {
      if (!step) return run.error ? `${errorText(run.error)}: ${run.error.message}` : '';
      if (step.event === 'end') return 'The program has ended.';
      if (step.event === 'error') return `${errorText(run.error)}: ${run.error.message}`;
      const where = step.frames[step.frames.length - 1].name;
      if (step.event === 'return') return `${where} returns ${step.value.ref ? 'the object at the arrow' : step.value.text}.`;
      if (step.event === 'yield') return `${where} yields ${step.value.ref ? 'the object at the arrow' : step.value.text} and pauses.`;
      return `Line ${step.line} runs next.`;
    }
    function render() {
      const step = run.steps[shown];
      [...lines.children].forEach((line, i) => {
        const mine = step && step.line === i + 1 && step.event !== 'end';
        if (mine) line.dataset.now = step.event === 'error' ? 'error' : step.event === 'line' ? 'next' : 'done'; else delete line.dataset.now;
        if (mine) line.setAttribute('aria-current', 'step'); else line.removeAttribute('aria-current');
      });
      const waiting = new Set(step ? step.frames.slice(0, -1).map(frame => frame.line) : []);
      [...lines.children].forEach((line, i) => { if (waiting.has(i + 1) && !line.dataset.now) line.dataset.waits = 'true'; else delete line.dataset.waits; });
      if (step) picture.draw(step, options); else picture.clear();
      const text = step ? run.output.slice(0, step.output) : run.output;
      printed.textContent = text;
      out.hidden = !run.output && !text;
      out.dataset.empty = String(!text);
      const tone = step && step.event === 'error' ? 'error' : !step && run.error ? 'error' : '';
      say.textContent = sentence(step);
      if (tone && run.error && ADVICE[run.error.type]) say.append(' ', make('span', 'cl-advice', ADVICE[run.error.type]));
      if (tone) say.dataset.tone = tone; else delete say.dataset.tone;
      range.max = String(last());
      range.value = String(shown);
      range.setAttribute('aria-valuetext', `Step ${shown + 1} of ${last() + 1}. ${say.textContent}`);
      range.style.setProperty('--p', last() ? (shown / last()).toFixed(4) : '0');
      bar.style.setProperty('--p', last() ? (shown / last()).toFixed(4) : '0');
      range.disabled = locked;
      back.setAttribute('aria-disabled', String(locked || shown === 0));
      next.setAttribute('aria-disabled', String(locked || shown >= last()));
      /* The page would jump if the picture shrank and grew again. */
      side.style.minHeight = '';
      const height = side.offsetHeight;
      tallest = Math.max(tallest, height);
      side.style.minHeight = `${tallest}px`;
    }
    let tallest = 0;
    function show(i) { shown = clamp(i, 0, last()); render(); }
    function learner(i) {
      if (locked) return;
      stop();
      const at = clamp(i, 0, last());
      if (at === shown) return;
      show(at);
      if (options.onStep) options.onStep(shown);
    }
    /* Plays the steps on the way, so that a guess is answered by the program itself. */
    function go(i, animate) {
      stop();
      const to = clamp(i, 0, last());
      const count = Math.abs(to - shown);
      if (!animate || reduced() || count < 2 || !motion()) { show(to); return; }
      const jump = Math.max(1, Math.ceil(count / 24));
      const wait = clamp(2600 / (count / jump), 90, 480);
      const move = () => {
        cancel = null;
        show(Math.abs(to - shown) <= jump ? to : shown + Math.sign(to - shown) * jump);
        if (shown !== to) cancel = motion().after(wait, move);
      };
      cancel = motion().after(250, move);
    }
    function load(source, at) {
      stop();
      run = trace(source, options.boxes);
      tallest = 0;
      picture.clear();
      lines.style.setProperty('--chars', String(Math.max(...source.split('\n').map(text => text.length), 1)));
      lines.replaceChildren(...source.replace(/\n+$/, '').split('\n').map((text, i) => {
        const line = make('li', 'cl-row');
        const inner = make('code', '');
        paintInto(inner, text || ' ');
        line.append(make('span', 'cl-num', String(i + 1), { 'aria-hidden': 'true' }), inner);
        return line;
      }));
      if (options.added) [...lines.children].slice(-options.added).forEach(line => { line.dataset.added = 'true'; });
      bar.hidden = run.steps.length < 2;
      show(at || 0);
    }
    let watcher = null;
    if (root.ResizeObserver) {
      let width = 0;
      watcher = new root.ResizeObserver(() => {
        const wide = Math.round(el.clientWidth);
        if (wide !== width) { width = wide; tallest = 0; if (run.steps.length) render(); } else picture.connect();
      });
      watcher.observe(el);
      if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(() => picture.connect());
    }
    return {
      el, load, go, code,
      get step() { return shown; },
      get count() { return run.steps.length; },
      lock(value) { locked = !!value; render(); },
      set added(n) { options.added = n; },
      destroy() { stop(); if (watcher) watcher.disconnect(); }
    };
  }

  /* ---------- The editor ---------- */
  function editor(parent, options) {
    const id = `cl-${++serial}`;
    const el = make('div', 'cl-editor');
    const gutter = make('div', 'cl-gutter', null, { 'aria-hidden': 'true' });
    const pad = make('div', 'cl-pad');
    const ink = make('pre', 'cl-ink', null, { 'aria-hidden': 'true' });
    const area = make('textarea', 'cl-area', null, { id, spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', wrap: 'off', 'aria-label': options.label || 'Your program', 'aria-describedby': `${id}-help`, rows: '1' });
    pad.append(ink, area);
    el.append(gutter, pad);
    parent.append(el, make('p', 'mf-sr', 'Tab indents a line. Press Escape and then Tab to leave the editor.', { id: `${id}-help` }));
    let free = false;                  // after Escape, Tab moves the focus again

    function draw() {
      paintInto(ink, `${area.value}\n`);
      const count = area.value.split('\n').length;
      if (gutter.children.length !== count) gutter.replaceChildren(...Array.from({ length: count }, (_, i) => make('span', '', String(i + 1))));
    }
    function mark(line) { [...gutter.children].forEach((n, i) => { if (i + 1 === line) n.dataset.error = 'true'; else delete n.dataset.error; }); }
    /* execCommand keeps the undo history of the browser; setRangeText is the way that remains without it. */
    function insert(text, from, to) {
      area.setSelectionRange(from, to);
      let done = false;
      try { done = doc.execCommand(text ? 'insertText' : 'delete', false, text); } catch (error) { done = false; }
      if (!done) { area.setRangeText(text, from, to, 'end'); changed(); }
    }
    function changed() { mark(0); draw(); options.onInput(area.value); }
    function onKey(event) {
      const { value, selectionStart: a, selectionEnd: b } = area;
      const start = value.lastIndexOf('\n', a - 1) + 1;
      if (event.key === 'Escape') { if (!free) { free = true; event.preventDefault(); event.stopPropagation(); } return; }
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') { event.preventDefault(); event.stopPropagation(); options.onRun(); return; }
      if (event.key === 'Tab' && !free && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        const block = value.slice(start, b);
        if (event.shiftKey || block.includes('\n')) {
          const next = block.split('\n').map(line => (event.shiftKey ? line.replace(/^ {1,4}/, '') : `    ${line}`)).join('\n');
          if (next !== block) { insert(next, start, b); if (block.includes('\n')) area.setSelectionRange(start, start + next.length); }
        } else insert(' '.repeat(4 - ((a - start) % 4)), a, b);
        return;
      }
      if (event.key !== 'Shift' && event.key !== 'Tab') free = false;
      if (event.key === 'Enter' && !event.isComposing) {
        event.preventDefault();
        event.stopPropagation();
        const line = value.slice(start, a);
        const lead = /^ */.exec(line)[0].length;
        const now = line.replace(/#.*$/, '').trim();
        const more = now.endsWith(':') ? 4 : /^(?:return|break|continue|pass|raise)\b/.test(now) ? -4 : 0;
        insert(`\n${' '.repeat(Math.max(0, lead + more))}`, a, b);
        return;
      }
      if (event.key === 'Backspace' && a === b && a > start && !value.slice(start, a).trim()) {
        event.preventDefault();
        insert('', a - (((a - start - 1) % 4) + 1), a);
      }
    }
    area.addEventListener('keydown', onKey);
    area.addEventListener('blur', () => { free = false; });
    area.addEventListener('input', changed);
    area.addEventListener('scroll', () => { ink.style.transform = `translateX(${-area.scrollLeft}px)`; });
    return {
      el, area, mark,
      get value() { return area.value; },
      set(text) { area.value = text; mark(0); draw(); },
      lock(value) { area.readOnly = !!value; }
    };
  }

  /* ---------- What a run gave ---------- */
  function results(parent) {
    const el = make('div', 'cl-results', null, { role: 'status' });
    parent.appendChild(el);
    const icon = ok => make('span', 'cl-mark', ok ? '✓' : '✗', { 'aria-hidden': 'true' });
    return {
      el,
      clear() { el.replaceChildren(); },
      show(run, hasTests) {
        const parts = [];
        if (run.error) {
          const box = make('div', 'cl-error');
          box.append(make('strong', '', errorText(run.error)), make('span', '', run.error.message));
          if (ADVICE[run.error.type]) box.append(make('span', 'cl-advice', ADVICE[run.error.type]));
          parts.push(box);
        }
        if (hasTests && run.results.length) {
          const real = run.results.filter(r => !r.setup);
          parts.push(make('p', 'cl-score', run.passed ? 'Every test passes.' : `${real.filter(r => r.ok).length} of ${real.length} tests pass.`));
          const list = make('ul', 'cl-tests');
          run.results.forEach(r => {
            const item = make('li', '');
            item.dataset.ok = String(r.ok);
            const text = make('span', 'cl-test-text');
            const code = make('code', '');
            paintInto(code, r.test);
            if (r.setup && r.ok) { item.dataset.setup = 'true'; text.append(code); item.append(text); list.appendChild(item); return; }
            text.append(make('span', 'mf-sr', r.ok ? 'Passed: ' : 'Failed: '), code);
            if (r.error) text.append(' stopped with ', make('b', '', r.error.type), r.error.message ? `: ${r.error.message}` : '');
            else if (r.ok) text.append(r.want === 'True' && r.got === 'True' ? ' holds' : ' gave ', ...(r.want === 'True' && r.got === 'True' ? [] : [make('code', '', r.got)]));
            else text.append(' gave ', make('code', '', r.got), ', expected ', make('code', '', r.want));
            item.append(icon(r.ok), text);
            list.appendChild(item);
          });
          parts.push(list);
        }
        if (run.output || (!hasTests && !run.error)) {
          const out = make('div', 'cl-output');
          out.append(make('span', 'cl-tag', 'Printed'), make('pre', 'cl-printed', run.output || 'nothing'));
          parts.push(out);
        }
        el.replaceChildren(...parts);
      }
    };
  }

  /* ---------- Mounting ---------- */
  function mount(container, definition, options = {}) {
    if (!doc || !doc.createElement || !python()) throw new Error('CodeLab needs a page and MiniPython');
    const W = widgets();
    const start = Object.assign(W.defaults(definition), options.params);
    const params = Object.assign({}, start);
    const listeners = { change: [], release: [] };
    const emit = (type, info) => listeners[type].slice().forEach(fn => fn(state(), info || {}));
    const state = () => Object.assign({}, definition.derive ? definition.derive(params) : null, params);
    const el = make('div', 'mf cl', null, { 'data-widget': definition.id, role: 'group', 'aria-label': definition.title });
    if (options.hue || definition.hue) el.dataset.hue = options.hue || definition.hue;
    container.appendChild(el);
    const cleanup = [];
    let locked = !!options.locked;
    const show = !(Array.isArray(options.controls) && !options.controls.length);
    const handle = {
      id: definition.id, kind: 'code', definition, el, fig: null,
      getState: () => Object.assign({}, params),
      reset(o) { return handle.setState(start, o); },
      lock(value = true) { locked = !!value; part.lock(locked); return handle; },
      limitHeight: () => handle,
      goalMet: goal => W.goalMet(goal || options.goal, state(), definition.goals),
      celebrate() { if (motion() && motion().burst) motion().burst(el, { hue: 'jade' }); return handle; },
      intro: () => handle,
      destroy() { cleanup.splice(0).forEach(fn => fn()); part.destroy(); el.remove(); }
    };
    const part = definition.mode === 'write' ? writeMode() : traceMode();
    part.lock(locked);
    if (options.onChange) listeners.change.push(options.onChange);
    if (options.goal) cleanup.push(W.trackGoal(options.goal, definition.goals, { get: state, on(type, fn) { if (listeners[type]) listeners[type].push(fn); } }, (s, info) => { if (options.onGoal) options.onGoal(s, info); }));
    return handle;

    function traceMode() {
      const view = viewer(el, { boxes: params.boxes, defs: params.defs, controls: show, locked, onStep(i) { params.step = i; emit('change', { source: 'learner' }); emit('release', { source: 'learner' }); } });
      view.load(params.code, params.step);
      handle.setState = (patch, o = {}) => {
        const same = !('code' in patch) || patch.code === params.code;
        Object.keys(patch).forEach(key => { if (key in params) params[key] = patch[key]; });
        params.step = clamp(params.step, 0, Math.max(0, trace(params.code, params.boxes).steps.length - 1));
        if (same) view.go(params.step, o.animate !== false); else view.load(params.code, params.step);
        emit('change', { source: 'program', silent: o.silent });
        return handle;
      };
      handle.audit = () => {
        const wide = [...el.querySelectorAll('.cl-row')].findIndex(row => row.scrollWidth > row.clientWidth + 1);
        const out = wide < 0 ? [] : [{ type: 'overflow', message: `Program line ${wide + 1} is wider than the figure.` }];
        const memoryBox = el.querySelector('.cl-memory');
        if (memoryBox.scrollWidth > memoryBox.clientWidth + 1) out.push({ type: 'overflow', message: 'The memory picture is wider than the figure.' });
        return out;
      };
      return view;
    }

    function writeMode() {
      let undo = null;
      /* A page that saves drafts passes onInput and onRun. They cost no run of the program at each key. */
      const typed = () => { if (options.onInput) options.onInput(params.code); };
      const edit = editor(el, {
        label: definition.title,
        onInput(text) { params.code = text; undo = null; again.textContent = 'Start again'; answers.clear(); typed(); emit('change', { source: 'learner' }); },
        onRun: () => runNow()
      });
      const bar = make('div', 'cl-actions');
      const go = button('Run', 'mf-btn-hue', () => runNow());
      const walk = button('Step through', '', () => stepNow());
      const again = button('Start again', '', () => {
        if (locked) return;
        const next = undo === null ? start.code : undo;
        const old = params.code;
        edit.set(next);
        params.code = next;
        undo = undo === null && old !== next ? old : null;
        again.textContent = undo === null ? 'Start again' : 'Bring my code back';
        answers.clear();
        typed();
        emit('change', { source: 'learner' });
      });
      bar.append(go, walk, again);
      if (show) el.appendChild(bar);
      const answers = results(el);
      const stage = make('div', 'cl-walk');
      stage.hidden = true;
      el.appendChild(stage);
      let view = null;
      edit.set(params.code);

      function report() {
        const run = grade(params.code, params.tests);
        answers.show(run, !!params.tests.trim());
        if (run.error && run.error.line) edit.mark(run.error.line);
        return run;
      }
      function runNow() { if (locked) return; const run = report(); if (options.onRun) options.onRun(run); emit('release', { source: 'learner' }); }
      /* A program that only defines a function does nothing by itself, so the viewer also runs the first test that fails. */
      function stepNow() {
        if (locked) return;
        const run = report();
        const at = Math.max(0, run.results.findIndex(r => !r.ok && !r.setup));
        const calls = run.results.filter((r, i) => (i < at && r.setup) || i === at).map(r => r.test).filter(line => !/^(?:output\b|raises\()/.test(line));
        const source = `${params.code.replace(/\s+$/, '')}\n${calls.map(line => `${line}\n`).join('')}`;
        if (view) { view.destroy(); stage.replaceChildren(); }
        view = viewer(stage, { boxes: false, defs: false, added: calls.length });
        view.load(source, 0);
        const close = button('Back to the editor', '', leave);
        view.el.appendChild(close);
        stage.hidden = false;
        [edit.el, bar, answers.el].forEach(item => { item.hidden = true; });
        close.focus({ preventScroll: true });
      }
      function leave() {
        if (view) { view.destroy(); view = null; }
        stage.replaceChildren();
        stage.hidden = true;
        [edit.el, bar, answers.el].forEach(item => { item.hidden = false; });
        edit.area.focus({ preventScroll: true });
      }
      handle.setState = (patch, o = {}) => {
        Object.keys(patch).forEach(key => { if (key in params) params[key] = patch[key]; });
        if (view) leave();
        edit.set(params.code);
        if (o.animate !== false) report();
        emit('change', { source: 'program', silent: o.silent });
        return handle;
      };
      /* The page asks for this after a wrong attempt. */
      handle.missed = () => { if (view) leave(); report(); return handle; };
      handle.audit = () => [];
      return {
        lock(value) { edit.lock(value); [go, walk, again].forEach(b => b.setAttribute('aria-disabled', String(!!value))); },
        destroy() { if (view) view.destroy(); }
      };
    }
  }

  root.CodeLab = { mount, trace, grade, ADVICE };
})(typeof window !== 'undefined' ? window : globalThis);
