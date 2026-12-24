/* MathMap: the Map route. Every course is an isometric tile on a walkway, grouped by the stages of
   js/learning_paths.js. The rim of a tile fills with the subject color as topics are completed.
   A selected course shows its topics and the courses it builds on. The same content exists as a plain list.
   js/engine.js supplies the learner's data; this file never reads storage. */
const MathMap = (() => {
  'use strict';

  const COS = Math.cos(Math.PI / 6);
  const U = 20;                                  // pixels per world unit, as in IsoArt
  const SLAB = { k: 3.55, top: -0.42, base: -1.36 };
  const VIEW = '-118 -121 236 195';              // the frame of IsoArt.module, so both drawings share one origin

  const esc = value => String(value ?? '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const icon = (id, cls = 'icon') => `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#i-${id}"/></svg>`;
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

  /* ---------- Data: which course belongs to which stage, and what it builds on ---------- */
  /* A course joins the first stage that names one of its topics. A course that no stage names stays with
     the course before it. Courses in `aside` leave the route and stand on an island of their own at the end. */
  function plan(modules, paths, { aside = [], asideTitle = 'Beside the route', asideText = '' } = {}) {
    const ordered = modules.slice().sort((a, b) => (a.order || 0) - (b.order || 0));
    const source = (paths && paths.stages) || [];
    const place = new Map();
    source.forEach((stage, i) => stage.items.forEach(([id]) => { if (!place.has(id)) place.set(id, i); }));
    const stages = (source.length ? source : [{ title: 'Courses', description: '' }]).map(({ title, description }) => ({ title, description, courses: [] }));
    const branch = { title: asideTitle, description: asideText, courses: [], aside: true };
    let last = 0;
    ordered.forEach(mod => {
      if (aside.includes(mod.id)) { branch.courses.push(mod); return; }
      last = place.has(mod.id) ? place.get(mod.id) : last;
      stages[last].courses.push(mod);
    });
    const list = stages.concat(branch).filter(stage => stage.courses.length);
    const rank = new Map(list.flatMap(stage => stage.courses).map((mod, i) => [mod.id, i]));
    const weight = new Map();
    ((paths && paths.edges) || []).forEach(([[from], [to]]) => {
      if (from === to || !rank.has(from) || !rank.has(to)) return;
      const key = rank.get(from) < rank.get(to) ? `${from}>${to}` : `${to}>${from}`;
      weight.set(key, (weight.get(key) || 0) + 1);
    });
    ordered.forEach(mod => mod.topics.forEach(topic => (topic.foundationRefs || []).forEach(ref => {
      if (rank.has(ref.moduleId) && rank.get(ref.moduleId) < rank.get(mod.id)) weight.set(`${ref.moduleId}>${mod.id}`, (weight.get(`${ref.moduleId}>${mod.id}`) || 0) + 1);
    })));
    const pairs = [...weight].map(([key, n]) => [...key.split('>'), n]).sort((a, b) => b[2] - a[2]);
    /* The five strongest ties, in the order of the route. */
    const near = ids => ids.slice(0, 5).sort((a, b) => rank.get(a) - rank.get(b));
    return {
      stages: list.map(stage => ({
        ...stage,
        courses: stage.courses.map(mod => ({
          mod,
          needs: near(pairs.filter(([, to]) => to === mod.id).map(([from]) => from)),
          leads: near(pairs.filter(([from]) => from === mod.id).map(([, to]) => to))
        }))
      }))
    };
  }

  /* ---------- Drawing ---------- */
  const at = ([x, y, z]) => `${((x - y) * COS * U).toFixed(1)} ${(((x + y) / 2 - z) * U).toFixed(1)}`;
  const face = (cls, points) => `<path class="${cls}" d="M${points.map(at).join('L')}Z"/>`;

  /* A stone slab whose two front faces fill from the left corner to the right one. */
  function slab(hue, share) {
    const { k, top, base } = SLAB;
    const side = (cls, a, b) => face(cls, [[...a, top], [...b, top], [...b, base], [...a, base]]);
    const run = Math.max(0, Math.min(1, share)) * 4 * k;
    const left = Math.min(run, 2 * k);
    const right = Math.max(0, run - 2 * k);
    return `<svg class="iso atlas-slab" viewBox="${VIEW}" aria-hidden="true" focusable="false">
      <g data-hue="${share >= 1 ? hue : 'stone'}">${face('s7', [[-k, -k, top], [k, -k, top], [k, k, top], [-k, k, top]])}</g>
      <g data-hue="stone">${side('s5', [-k, k], [k, k])}${side('s3', [k, k], [k, -k])}</g>
      <g data-hue="${hue}">${left ? side('s4', [-k, k], [-k + left, k]) : ''}${right ? side('s1', [k, k], [k, k - right]) : ''}</g></svg>`;
  }

  const stageWord = info => (info.done === info.total ? 'Completed' : info.done ? `${info.done} of ${plural(info.total, 'topic')}` : plural(info.total, 'topic'));

  function tile(course, view) {
    const { mod } = course;
    const info = view.info(mod);
    const hue = view.hue(mod.id);
    const spoken = [mod.title, `${info.done} of ${plural(info.total, 'topic')} completed`, info.due ? `${info.due} to review` : '', info.here ? 'you are here' : ''].filter(Boolean).join(', ');
    return `<li class="atlas-stop${info.here ? ' is-here' : ''}${info.due ? ' has-due' : ''}" data-hue="${hue}" data-course="${mod.id}">
      <button type="button" class="atlas-tile" aria-label="${esc(spoken)}">
        <span class="atlas-art">${slab(hue, info.total ? info.done / info.total : 0)}${view.art(mod.id)}</span>
        ${info.due ? `<span class="due atlas-due">${info.due}</span>` : ''}
        <span class="atlas-name"><strong>${esc(mod.title)}</strong></span>
        <span class="atlas-meta">${info.here ? 'You are here' : `${info.done === info.total ? icon('check', 'icon icon-sm') : ''}${stageWord(info)}`}</span>
      </button></li>`;
  }

  const stageHead = (stage, i, view) => {
    const [, number = '', title = stage.title] = /^(\d+)\.\s*(.*)$/.exec(stage.title) || [];
    const done = stage.courses.filter(({ mod }) => { const info = view.info(mod); return info.done === info.total; }).length;
    return `<header class="atlas-stage-head"><span class="atlas-marker">${view.marker(number, done === stage.courses.length)}</span>
      <div><h2 id="atlas-stage-${i}">${number ? `<span class="visually-hidden">Stage ${number}: </span>` : ''}${esc(title)}</h2><p>${esc(stage.description)}</p></div></header>`;
  };

  function mapHtml(data, view) {
    return `<svg class="walkway atlas-walk" aria-hidden="true" focusable="false"></svg>
      ${data.stages.map((stage, i) => `<section class="atlas-stage${stage.aside ? ' is-aside' : ''}" aria-labelledby="atlas-stage-${i}">${stageHead(stage, i, view)}
        <ol class="atlas-row">${stage.courses.map(course => tile(course, view)).join('')}</ol></section>`).join('')}`;
  }

  const topicRows = (mod, info) => `<ol class="atlas-topics">${info.topics.map(topic => `<li><a href="#/learn/${mod.id}/${topic.id}">
      <span class="atlas-dot${topic.done ? ' is-done' : topic.started ? ' is-started' : ''}">${topic.done ? icon('check', 'icon icon-sm') : ''}</span>
      <span>${esc(topic.title)}<span class="visually-hidden">${topic.done ? ', completed' : topic.started ? ', started' : ''}</span></span>
      ${topic.due ? `<span class="due">${topic.due}<span class="visually-hidden"> to review</span></span>` : ''}</a></li>`).join('')}</ol>`;

  function listHtml(data, view) {
    return data.stages.map((stage, i) => `<section class="atlas-stage${stage.aside ? ' is-aside' : ''}" aria-labelledby="atlas-stage-${i}">${stageHead(stage, i, view)}
      <ul class="atlas-list">${stage.courses.map(course => {
        const { mod } = course;
        const info = view.info(mod);
        return `<li data-hue="${view.hue(mod.id)}"${info.due ? ' class="has-due"' : ''}><details class="ref-fold"${info.here ? ' open' : ''}><summary><span>${esc(mod.title)}
          <span class="atlas-meta">${[stageWord(info), info.due ? `${info.due} to review` : '', info.here ? 'you are here' : ''].filter(Boolean).join(', ')}</span></span>${icon('chevron')}</summary>
          <div class="ref-fold-body">${course.needs.length ? `<p class="atlas-needs">Builds on ${course.needs.map(id => esc(view.title(id))).join(', ')}.</p>` : ''}${topicRows(mod, info)}
          <p><a class="link" href="#/course/${mod.id}">Open the course</a></p></div></details></li>`;
      }).join('')}</ul></section>`).join('');
  }

  /* What a selected course shows, beside the map or in a sheet. */
  function cardHtml(course, view, { titleId = 'atlas-card-title', close = '' } = {}) {
    const { mod, needs, leads } = course;
    const info = view.info(mod);
    const next = info.next;
    const share = info.total ? Math.round((info.done / info.total) * 100) : 0;
    const names = (label, ids) => (ids.length ? `<h3>${label}</h3><ul class="atlas-names">${ids.map(id => `<li data-hue="${view.hue(id)}"><button type="button" data-select="${id}">${esc(view.title(id))}</button></li>`).join('')}</ul>` : '');
    return `<div data-hue="${view.hue(mod.id)}">
      <div class="sheet-head"><div>${info.here ? '<p class="kicker">You are here</p>' : ''}<h2 id="${titleId}" tabindex="-1">${esc(mod.title)}</h2></div>${close}</div>
      <p class="atlas-about">${esc(view.about(mod))}</p>
      <div class="meter" role="img" aria-label="${info.done} of ${plural(info.total, 'topic')} completed"><span style="width:${share}%"${share ? '' : ' data-empty="true"'}></span></div>
      <p class="atlas-count">${info.done} of ${plural(info.total, 'topic')} completed${info.due ? `, ${info.due} to review` : ''}</p>
      <a class="btn btn-primary atlas-go" href="#/learn/${mod.id}/${next.id}">${info.done === info.total ? 'Start again' : info.done || info.begun ? 'Continue' : 'Start'}: ${esc(next.title)}</a>
      <div class="atlas-more">${names('Builds on', needs)}${names('Leads to', leads)}
        <h3>Topics</h3>${topicRows(mod, info)}
        <p><a class="link" href="#/course/${mod.id}">Open the course page</a></p></div></div>`;
  }

  /* ---------- The view ---------- */
  function columnsFor(width) {
    return width >= 680 ? 5 : width >= 520 ? 4 : width >= 420 ? 3 : 2;
  }

  /* options: { modules, paths, aside, asideTitle, asideText, info(mod), hue(id), art(id), marker(label, done), about(mod), title(id),
               filter, view, openSheet(html, titleId), narrow(), onView(name), here, lid(host) } */
  function mount(root, options) {
    const data = plan(options.modules, options.paths, options);
    const courses = new Map(data.stages.flatMap(stage => stage.courses).map(course => [course.mod.id, course]));
    const title = id => (courses.get(id) ? courses.get(id).mod.title : id);
    const view = { ...options, title };
    const dueTotal = [...courses.values()].reduce((sum, { mod }) => sum + view.info(mod).due, 0);
    const state = { view: options.view === 'list' ? 'list' : 'map', due: options.filter === 'due' && dueTotal > 0, selected: courses.has(options.here) ? options.here : [...courses.keys()][0] };
    let lid = null;
    let watcher = null;

    root.innerHTML = `<div class="atlas page-wide">
      <header class="view-head atlas-head"><div><h1>Map</h1>
        <p>${plural(courses.size, 'course')}, from numbers to field theory. The walkway suggests an order, and every course is open.</p></div>
        <div class="atlas-tools">
          ${dueTotal ? `<button type="button" class="btn atlas-filter" aria-pressed="${state.due}" data-due>${dueTotal} to review</button>` : ''}
          <div class="atlas-switch" role="group" aria-label="Show the courses as">
            <button type="button" data-view="map" aria-pressed="${state.view === 'map'}">Map</button><button type="button" data-view="list" aria-pressed="${state.view === 'list'}">List</button></div></div></header>
      <div class="atlas-body"><div class="atlas-map"></div><aside class="atlas-card" aria-label="Selected course"></aside></div></div>`;
    if (typeof root.querySelector !== 'function' || !root.querySelector('.atlas-map')) return { destroy() {}, data };

    const map = root.querySelector('.atlas-map');
    const card = root.querySelector('.atlas-card');

    function drawWalk() {
      const walk = map.querySelector('.atlas-walk');
      if (!walk || !map.clientWidth) return;
      const columns = columnsFor(map.clientWidth);
      map.style.setProperty('--columns', columns);
      const stops = [...map.querySelectorAll('.atlas-row')].map(row => [...row.children].map((stop, i, all) => {
        const each = Math.ceil(all.length / Math.ceil(all.length / columns));   // even rows, so no tile stands alone
        const line = Math.floor(i / each);
        const at = i % each;
        const column = line % 2 ? each - at : at + 1;
        stop.style.gridColumn = column;
        stop.style.gridRow = line + 1;
        stop.classList.toggle('is-low', column % 2 === 0);
        return stop;
      }));
      const frame = map.getBoundingClientRect();
      const box = (el, y) => { const r = el.getBoundingClientRect(); return { x: r.left - frame.left + r.width / 2, y: r.top - frame.top + r.height * y, bottom: r.bottom - frame.top }; };
      const paths = [];
      const line = (a, b, cls = '') => paths.push(`<path class="${cls}" d="M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}"/>`);
      const finished = stop => { const info = view.info(courses.get(stop.dataset.course).mod); return info.done === info.total; };
      const markers = [...map.querySelectorAll('.atlas-marker')].map(el => box(el, 0.55));
      stops.forEach((row, i) => {
        const seats = row.map(stop => box(stop.querySelector('.atlas-art'), 0.66));
        line(markers[i], seats[0]);
        seats.slice(1).forEach((seat, n) => line(seats[n], seat, finished(row[n]) ? `is-done" data-hue="${row[n].dataset.hue}` : ''));
        const next = markers[i + 1];
        if (!next || data.stages[i + 1].aside) return;   // no walkway leads to the island
        const from = seats[seats.length - 1];
        const gap = Math.max(...row.map(stop => stop.getBoundingClientRect().bottom - frame.top)) + 14;
        const r = 18;
        paths.push(Math.abs(from.x - next.x) < 2 * r ? `<path d="M${from.x} ${from.y}L${next.x} ${next.y}"/>`
          : `<path d="M${from.x.toFixed(1)} ${from.y.toFixed(1)}V${(gap - r).toFixed(1)}q0 ${r} ${-r} ${r}H${(next.x + r).toFixed(1)}q${-r} 0 ${-r} ${r}V${next.y.toFixed(1)}"/>`);
      });
      walk.setAttribute('viewBox', `0 0 ${map.clientWidth} ${map.clientHeight}`);
      walk.innerHTML = paths.join('');
    }

    /* Selection changes the tiles and the card, never the page. */
    function mark() {
      if (state.view === 'list') {
        map.querySelectorAll('.atlas-list > li').forEach(item => { item.hidden = state.due && !item.classList.contains('has-due'); });
        map.querySelectorAll('.atlas-stage').forEach(stage => { stage.hidden = state.due && !stage.querySelector('.has-due'); });
        return;
      }
      const { needs, leads } = courses.get(state.selected);
      map.querySelectorAll('.atlas-stop').forEach(stop => {
        const id = stop.dataset.course;
        const button = stop.firstElementChild;
        stop.classList.toggle('is-picked', id === state.selected);
        stop.classList.toggle('is-need', needs.includes(id));
        stop.classList.toggle('is-lead', leads.includes(id));
        stop.classList.toggle('is-dim', state.due && !stop.classList.contains('has-due'));
        if (id === state.selected) button.setAttribute('aria-current', 'true'); else button.removeAttribute('aria-current');
        const meta = stop.querySelector('.atlas-meta');
        meta.dataset.tie = needs.includes(id) ? 'Comes before' : leads.includes(id) ? 'Comes after' : '';
      });
    }

    function select(id, { open = false } = {}) {
      if (!courses.has(id)) return;
      state.selected = id;
      const course = courses.get(id);
      card.innerHTML = cardHtml(course, view);
      mark();
      if (open && options.narrow()) {
        const close = `<button type="button" class="icon-btn" data-close aria-label="Close">${icon('close')}</button>`;
        const sheet = options.openSheet(cardHtml(course, view, { titleId: 'atlas-sheet-title', close }), 'atlas-sheet-title');
        sheet.addEventListener('click', event => {
          const other = event.target.closest('[data-select]');
          if (other) select(other.dataset.select, { open: true });
          else if (event.target.closest('[data-close]')) options.closeSheet();
        });
      }
    }

    function draw() {
      if (lid) { lid.destroy(); lid = null; }
      map.innerHTML = state.view === 'list' ? listHtml(data, view) : mapHtml(data, view);
      root.querySelector('.atlas').dataset.view = state.view;
      if (state.view === 'map') drawWalk();
      mark();
      if (state.view === 'list') return;
      const seat = map.querySelector('.is-here .atlas-art');
      if (seat && options.lid) lid = options.lid(seat);
    }

    root.querySelector('.atlas').addEventListener('click', event => {
      const target = event.target.closest('[data-view], [data-due], [data-select], .atlas-tile');
      if (!target) return;
      if (target.dataset.view) {
        state.view = target.dataset.view;
        root.querySelectorAll('[data-view][aria-pressed]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === state.view)));
        if (options.onView) options.onView(state.view);
        draw();
      } else if (target.hasAttribute('data-due')) {
        state.due = !state.due;
        target.setAttribute('aria-pressed', String(state.due));
        mark();
        if (state.due) map.querySelector('.has-due')?.scrollIntoView({ block: 'center' });
      } else if (target.dataset.select) {
        const id = target.dataset.select;
        select(id);
        map.querySelector(`[data-course="${id}"]`)?.scrollIntoView({ block: 'nearest' });
        card.querySelector('h2')?.focus({ preventScroll: true });
      } else select(target.parentElement.dataset.course, { open: true });
    });

    select(state.selected);
    draw();
    if (typeof ResizeObserver === 'function') {
      watcher = new ResizeObserver(() => { if (state.view === 'map') drawWalk(); });
      watcher.observe(map);
    }
    return {
      data, select,
      destroy() { if (watcher) watcher.disconnect(); if (lid) lid.destroy(); watcher = lid = null; }
    };
  }

  return { plan, mount, columnsFor };
})();
if (typeof window !== 'undefined') window.MathMap = MathMap;
