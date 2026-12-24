/* CodePractice: the "Explain and build" part of a reference page, for topics with codeTasks.
   The learner explains the idea in writing, compares the text with the key points, and then solves the tasks in an editor.
   Drafts are saved in this browser under math_projekt_code. js/engine.js places the part on the page. See docs/widget-sdk.md section 3. */
(function (root) {
  'use strict';

  const KEY = 'math_projekt_code';
  const LONGEST = 20000;
  const isObject = value => !!value && typeof value === 'object' && !Array.isArray(value);
  const escape = value => String(value == null ? '' : value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const same = value => String(value == null ? '' : value);

  /* ---------- Saved drafts: { topics: { 'module::topic': { at, explain, said, tasks: { title: { code, solved } } } } } ---------- */
  let memory = null;                    // the drafts of this page when the storage refuses them

  const draft = value => (typeof value === 'string' ? value.slice(0, LONGEST) : '');
  function clean(data) {
    const topics = Object.create(null);
    const source = isObject(data) && isObject(data.topics) ? data.topics : {};
    Object.keys(source).forEach(key => {
      const entry = source[key];
      if (!isObject(entry)) return;
      const tasks = Object.create(null);
      Object.keys(isObject(entry.tasks) ? entry.tasks : {}).forEach(title => {
        const task = entry.tasks[title];
        if (!isObject(task)) return;
        const kept = {};
        if (draft(task.code)) kept.code = draft(task.code);
        if (task.solved === true) kept.solved = true;
        if (Object.keys(kept).length) tasks[title] = kept;
      });
      topics[key] = {
        at: Number.isFinite(entry.at) ? entry.at : 0,
        explain: draft(entry.explain),
        said: Array.isArray(entry.said) ? entry.said.filter(i => Number.isInteger(i) && i >= 0 && i < 20) : [],
        tasks
      };
    });
    return { topics };
  }
  function load() {
    if (memory) return memory;
    try { return clean(JSON.parse(root.localStorage.getItem(KEY))); } catch (error) { return clean(null); }
  }
  function save(data) {
    try { root.localStorage.setItem(KEY, JSON.stringify(data)); memory = null; return true; } catch (error) { memory = data; return false; }
  }
  /* The storage is read again before each change, so a second tab loses nothing of another topic. */
  function change(moduleId, topicId, edit) {
    const data = load();
    const key = `${moduleId}::${topicId}`;
    const entry = data.topics[key] || (data.topics[key] = { explain: '', said: [], tasks: Object.create(null) });
    edit(entry);
    entry.at = Date.now();
    return save(data);
  }
  const taskOf = (entry, title) => entry.tasks[title] || (entry.tasks[title] = {});
  const store = {
    read(moduleId, topicId) {
      const entry = load().topics[`${moduleId}::${topicId}`];
      return entry ? { explain: entry.explain, said: entry.said, tasks: entry.tasks } : { explain: '', said: [], tasks: {} };
    },
    explain: (moduleId, topicId, text) => change(moduleId, topicId, entry => { entry.explain = draft(text); }),
    said: (moduleId, topicId, list) => change(moduleId, topicId, entry => { entry.said = list; }),
    code: (moduleId, topicId, title, code, starter) => change(moduleId, topicId, entry => {
      const task = taskOf(entry, title);
      if (code === starter) delete task.code; else task.code = draft(code);
    }),
    solved: (moduleId, topicId, title) => change(moduleId, topicId, entry => { taskOf(entry, title).solved = true; })
  };

  const exportData = () => load();
  /* The newer version of each topic wins. Returns false when the data is unusable or does not fit. */
  function importData(data) {
    if (!isObject(data) || !isObject(data.topics)) return false;
    const incoming = clean(data).topics;
    const merged = load();
    Object.keys(incoming).forEach(key => { if (!merged.topics[key] || incoming[key].at > merged.topics[key].at) merged.topics[key] = incoming[key]; });
    return save(merged);
  }

  /* ---------- Markup ---------- */
  const SOLVED = '<span class="cp-state">Solved</span>';
  const defaultFold = (title, body) => `<details class="ref-fold"><summary><span>${title}</span></summary><div class="ref-fold-body">${body}</div></details>`;

  function render(mod, topic, { tex = same, fold = defaultFold } = {}) {
    if (!topic.codeTasks) return '';
    const { explain, tasks } = topic.codeTasks;
    const saved = store.read(mod.id, topic.id);
    const id = `cp-${topic.id}`;
    return `<div class="cp" data-topic="${escape(topic.id)}">
      <div class="cp-explain">
        <h3>Explain it</h3>
        <p class="ref-text" id="${id}-prompt">${tex(explain.prompt)}</p>
        <textarea class="cp-text" id="${id}-text" rows="6" maxlength="${LONGEST}" aria-labelledby="${id}-prompt" placeholder="Write as you would to a friend who has never programmed.">${escape(saved.explain)}</textarea>
        <button type="button" class="btn" data-cp="compare" aria-expanded="false" aria-controls="${id}-points">Compare with the key points</button>
        <div class="cp-points" id="${id}-points" hidden></div>
        <p class="cp-note" role="status"></p>
      </div>
      ${tasks.map((task, i) => `<article class="cp-task" data-task="${i}">
        <header><h3>${tex(task.title)}</h3>${saved.tasks[task.title] && saved.tasks[task.title].solved ? SOLVED : ''}</header>
        <div class="ref-text">${tex(task.prompt)}</div>
        <div class="cp-stage"></div>
        <div class="ref-folds">${fold('Hint', `<div class="ref-text">${tex(task.hint)}</div>`)}${fold('Solution', `${root.PyText ? root.PyText.block(task.solution.trim()) : `<pre>${escape(task.solution)}</pre>`}<div class="ref-text">${tex(task.explanation)}</div>`)}</div>
      </article>`).join('')}
    </div>`;
  }

  /* ---------- Behavior ---------- */
  function mount(content, mod, topic, { tex = same, watchers = [], alive = () => true } = {}) {
    const box = content && typeof content.querySelector === 'function' ? content.querySelector('.cp') : null;
    if (!box || !topic.codeTasks) return;
    const { explain, tasks } = topic.codeTasks;
    explanation(box.querySelector('.cp-explain'), explain);
    box.querySelectorAll('.cp-task').forEach((card, i) => near(card, () => editor(card, tasks[i])));

    function explanation(part, { points }) {
      const text = part.querySelector('.cp-text');
      const button = part.querySelector('[data-cp="compare"]');
      const list = part.querySelector('.cp-points');
      const note = part.querySelector('.cp-note');
      let asked = false;
      text.addEventListener('input', () => { store.explain(mod.id, topic.id, text.value); if (list.hidden) note.textContent = ''; });
      const count = () => {
        const said = [...list.querySelectorAll('input')].map((input, i) => (input.checked ? i : -1)).filter(i => i >= 0);
        note.textContent = said.length === points.length ? 'Your explanation holds every key point.' : `You covered ${said.length} of ${points.length}. Add what is missing, in your own words.`;
        return said;
      };
      button.addEventListener('click', () => {
        if (!list.hidden) { list.hidden = true; note.textContent = ''; button.textContent = 'Compare with the key points'; button.setAttribute('aria-expanded', 'false'); return; }
        /* An own attempt first makes the comparison worth more. A second press opens the points anyway. */
        if (!asked && text.value.trim().split(/\s+/).length < 12) {
          asked = true;
          note.textContent = 'Write two or three sentences first, then compare. Press again to see the points now.';
          text.focus();
          return;
        }
        const said = store.read(mod.id, topic.id).said;
        list.innerHTML = `<p>Tick each point that your text contains.</p>${points.map((point, i) => `<label><input type="checkbox"${said.includes(i) ? ' checked' : ''}><span>${tex(point)}</span></label>`).join('')}`;
        list.hidden = false;
        button.textContent = 'Hide the key points';
        button.setAttribute('aria-expanded', 'true');
        count();
      });
      list.addEventListener('change', () => store.said(mod.id, topic.id, count()));
    }

    function editor(card, task) {
      if (!alive() || !root.MathWidgets) return;
      const saved = store.read(mod.id, topic.id).tasks[task.title] || {};
      const handle = root.MathWidgets.mount(card.querySelector('.cp-stage'), 'python.write', {
        params: { code: task.starter, tests: task.tests },
        onInput: code => store.code(mod.id, topic.id, task.title, code, task.starter),
        onRun(run) {
          if (!run.passed || card.querySelector('.cp-state')) return;
          store.solved(mod.id, topic.id, task.title);
          card.querySelector('header').insertAdjacentHTML('beforeend', SOLVED);
        }
      });
      /* The task starts from the starter, so "Start again" leads there and the draft can be brought back. */
      if (saved.code && handle.setState) handle.setState({ code: saved.code }, { animate: false, silent: true });
    }

    /* An editor is built when it comes near the screen. */
    function near(card, build) {
      if (typeof root.IntersectionObserver !== 'function') { build(); return; }
      const watcher = new root.IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        watcher.disconnect();
        build();
      }, { rootMargin: '400px 0px' });
      watcher.observe(card);
      watchers.push(watcher);
    }
  }

  root.CodePractice = { render, mount, store, exportData, importData, KEY };
})(typeof window !== 'undefined' ? window : globalThis);
