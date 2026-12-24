/* Tutor: the optional study companion. A drawer with a conversation, its settings, and an exact view of what is shared.
   Works with nothing configured: guided hints run on the device. Contract and privacy model: docs/tutor.md */
(() => {
  'use strict';

  const win = typeof window !== 'undefined' ? window : {};
  const doc = typeof document !== 'undefined' ? document : null;
  const kit = () => win.TutorProviders;
  const voiceKit = () => win.TutorVoice;

  /* ============================================================
     SAFE RENDERING
     Everything is escaped first. Only the tags written in this section can appear.
     ============================================================ */

  const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = text => String(text == null ? '' : text).replace(/[&<>"']/g, char => ESCAPES[char]);

  const texCache = new Map();
  function renderTex(tex, display) {
    const id = `${display ? 'D' : 'I'}${tex}`;
    if (texCache.has(id)) return texCache.get(id);
    const katex = win.katex;
    let html = `<code class="tutor-tex">${esc(tex)}</code>`;
    if (katex && typeof katex.renderToString === 'function' && tex.length <= 4000) {
      try { html = katex.renderToString(win.MathTex ? win.MathTex.stack(tex) : tex, { displayMode: Boolean(display), throwOnError: true, trust: false, strict: 'ignore', maxSize: 12, maxExpand: 200 }); } catch (error) { /* the source stays readable */ }
      if (texCache.size > 400) texCache.clear();
      texCache.set(id, html);
    }
    return html;
  }

  const EMPHASIS = { '***': ['<strong><em>', '</em></strong>'], '**': ['<strong>', '</strong>'], __: ['<strong>', '</strong>'], '*': ['<em>', '</em>'], _: ['<em>', '</em>'] };
  const LINK = /(!?)\[([^[\]\n]{0,300})\]\(\s*([^()\s]{0,600})(?:\s+"[^"\n]{0,200}")?\s*\)/g;

  /** Text, math, code, bold, and italic. A link becomes its words and its address, both as plain text. */
  function renderInline(source, streaming) {
    const segments = win.TutorContext ? win.TutorContext.splitMath(source) : [{ type: 'text', value: String(source) }];
    const out = [];
    const open = [];
    const near = (text, i, side) => (i >= 0 && i < text.length ? text[i] : segments[side] ? 'a' : ' ');
    segments.forEach((segment, index) => {
      if (segment.type === 'code') { out.push(`<code>${esc(segment.value)}</code>`); return; }
      if (segment.type === 'math') {
        if (segment.closed) out.push(segment.display ? `<span class="tutor-display">${renderTex(segment.value, true)}</span>` : renderTex(segment.value, false));
        else out.push(streaming ? '<span class="tutor-pending"></span>' : esc(segment.raw));
        return;
      }
      let words = segment.value;
      /* A displayed formula already stands on its own line. */
      if (segments[index - 1] && segments[index - 1].display) words = words.replace(/^\s*\n/, '');
      if (segments[index + 1] && segments[index + 1].display) words = words.replace(/\n\s*$/, '');
      const text = words.replace(LINK, (match, image, label, url) => (image || !url || label === url ? label || url : `${label} (${url})`));
      let from = 0;
      for (const match of text.matchAll(/\\([\\`*_#[\]()~>+.!-])|\*\*\*|\*\*|__|\*|_/g)) {
        out.push(esc(text.slice(from, match.index)));
        from = match.index + match[0].length;
        if (match[1]) { out.push(esc(match[1])); continue; }
        const mark = match[0];
        const before = near(text, match.index - 1, index - 1);
        const after = near(text, from, index + 1);
        const word = /[\p{L}\p{N}]/u;
        const opens = /\S/.test(after) && !(mark[0] === '_' && word.test(before));
        const closes = /\S/.test(before) && !(mark[0] === '_' && word.test(after));
        let at = -1;
        if (closes) for (let i = open.length - 1; i >= 0; i--) if (open[i].mark === mark) { at = i; break; }
        if (at >= 0) {
          out[open[at].index] = EMPHASIS[mark][0];
          open.length = at;
          out.push(EMPHASIS[mark][1]);
        } else {
          if (opens) open.push({ mark, index: out.length });
          out.push(esc(mark));
        }
      }
      out.push(esc(text.slice(from)));
    });
    /* While text is arriving, an unfinished bold phrase is already shown in bold. */
    if (streaming) {
      const pending = open.filter(item => item.mark.length > 1);
      pending.forEach(item => { out[item.index] = EMPHASIS[item.mark][0]; });
      pending.reverse().forEach(item => out.push(EMPHASIS[item.mark][1]));
    }
    return out.join('').replace(/\n/g, '<br>');
  }

  const LIST_ITEM = /^([ \t]*)([-*+]|\d{1,3}[.)])[ \t]+([\s\S]*)$/;
  const HEADING = /^[ \t]{0,3}#{1,6}[ \t]+([\s\S]*?)[ \t]*#*$/;
  const RULE = /^[ \t]*([-*_])(?:[ \t]*\1){2,}[ \t]*$/;
  const indentOf = line => line.match(/^[ \t]*/)[0].replace(/\t/g, '    ').length;

  /** Joins lines that belong together: fenced code, and displayed math that spans several lines. */
  function logicalLines(source, streaming) {
    const raw = String(source == null ? '' : source).replace(/\r\n?/g, '\n').split('\n');
    const out = [];
    for (let i = 0; i < raw.length; i++) {
      const fence = raw[i].match(/^([ \t]*)(`{3,}|~{3,})[^`]*$/);
      if (fence) {
        const body = [];
        while (++i < raw.length && !(raw[i].trim().startsWith(fence[2]) && /^[`~]+$/.test(raw[i].trim()))) body.push(raw[i]);
        out.push({ code: body.join('\n'), indent: fence[1].length });
        continue;
      }
      let closer = '';
      for (const [mark] of raw[i].matchAll(/\\\\|\\\$|\$\$|\\\[|\\\]/g)) {
        if (closer) { if (mark === closer) closer = ''; } else if (mark === '$$') closer = '$$'; else if (mark === '\\[') closer = '\\]';
      }
      if (closer) {
        let end = i + 1;
        while (end < raw.length && !raw[end].includes(closer)) end++;
        if (end < raw.length || streaming) { out.push(raw.slice(i, end + 1).join('\n')); i = end; continue; }
      }
      out.push(raw[i]);
    }
    return out;
  }

  function parseBlocks(lines, streaming, depth = 0) {
    const blocks = [];
    const isText = line => typeof line === 'string';
    const blank = line => isText(line) && !line.trim();
    const starts = line => !isText(line) || RULE.test(line) || HEADING.test(line) || /^[ \t]{0,3}>/.test(line) || (depth < 5 && LIST_ITEM.test(line));
    for (let i = 0; i < lines.length;) {
      const line = lines[i];
      if (blank(line)) { i++; continue; }
      if (!isText(line)) { blocks.push(`<pre><code>${esc(line.code)}</code></pre>`); i++; continue; }
      if (RULE.test(line)) { blocks.push('<hr>'); i++; continue; }
      const heading = line.match(HEADING);
      if (heading) { blocks.push(`<p class="tutor-heading"><strong>${renderInline(heading[1], streaming)}</strong></p>`); i++; continue; }
      if (depth < 5 && /^[ \t]{0,3}>/.test(line)) {
        const quote = [];
        while (i < lines.length && isText(lines[i]) && /^[ \t]{0,3}>/.test(lines[i])) quote.push(lines[i++].replace(/^[ \t]{0,3}>[ \t]?/, ''));
        blocks.push(`<blockquote>${parseBlocks(quote, streaming, depth + 1).join('')}</blockquote>`);
        continue;
      }
      const first = depth < 5 && line.match(LIST_ITEM);
      if (first) {
        const base = indentOf(line);
        const ordered = /\d/.test(first[2]);
        const items = [];
        while (i < lines.length) {
          const current = lines[i];
          const match = isText(current) && current.match(LIST_ITEM);
          const indent = isText(current) ? indentOf(current) : current.indent;
          if (match && indent <= base + 1) {
            if (/\d/.test(match[2]) !== ordered || indent < base - 1 || RULE.test(current)) break;
            items.push([match[3]]);
          } else if (blank(current)) {
            const next = lines.slice(i + 1).find(item => !blank(item));
            const again = isText(next) && next.match(LIST_ITEM);
            if (next === undefined || !((again && /\d/.test(again[2]) === ordered) || (isText(next) ? indentOf(next) : next.indent) >= base + 2)) break;
            items[items.length - 1].push('');
          } else if (indent >= base + 2) items[items.length - 1].push(isText(current) ? current.replace(/^[ \t]+/, lead => ' '.repeat(Math.max(0, lead.replace(/\t/g, '    ').length - base - 2))) : current);
          else if (isText(current) && !starts(current) && !blank(lines[i - 1])) items[items.length - 1].push(current);
          else break;
          i++;
        }
        const start = ordered ? Number.parseInt(first[2], 10) : 1;
        const body = items.map(item => {
          const inner = parseBlocks(item, streaming, depth + 1);
          return `<li>${inner.length === 1 ? inner[0].replace(/^<p>([\s\S]*)<\/p>$/, '$1') : inner.join('')}</li>`;
        }).join('');
        blocks.push(ordered ? `<ol${start !== 1 ? ` start="${start}"` : ''}>${body}</ol>` : `<ul>${body}</ul>`);
        continue;
      }
      const paragraph = [line.trim()];
      i++;
      while (i < lines.length && !blank(lines[i]) && !starts(lines[i])) paragraph.push(lines[i++].trim());
      blocks.push(`<p>${renderInline(paragraph.join('\n'), streaming)}</p>`);
    }
    return blocks;
  }

  /** Model output to an array of safe HTML blocks. */
  const renderBlocks = (source, { streaming = false } = {}) => parseBlocks(logicalLines(source, streaming), streaming);
  const renderMarkdown = (source, options) => renderBlocks(source, options).join('');

  /** The learner's own words: formulas are typeset, everything else stays exactly as typed. */
  function renderPlain(source) {
    const segments = win.TutorContext ? win.TutorContext.splitMath(source) : [{ type: 'text', value: String(source) }];
    return segments.map(segment => {
      if (segment.type === 'math') return segment.closed ? renderTex(segment.value, segment.display) : esc(segment.raw);
      return segment.type === 'code' ? `<code>${esc(segment.value)}</code>` : esc(segment.value);
    }).join('');
  }

  /* ============================================================
     PREFERENCES AND KEYS
     Preferences and keys live in separate records, so a preference export can never contain a key.
     ============================================================ */

  const PREFS = 'math_projekt_tutor';
  const KEYS = 'math_projekt_tutor_keys';

  function readRecord(area, name) {
    try { const text = win[area].getItem(name); return text ? JSON.parse(text) : null; } catch (error) { return null; }
  }
  function writeRecord(area, name, value) {
    try {
      if (value == null) win[area].removeItem(name); else win[area].setItem(name, JSON.stringify(value));
      return true;
    } catch (error) { return false; }
  }

  const SECRET_FIELD = /key|token|secret|password|authorization/i;
  const looksSecret = text => Boolean(kit()) && kit().redact(text) !== text;

  /** Keeps short plain values only. Anything named or shaped like a secret is dropped. */
  function cleanConfigs(raw) {
    const out = {};
    for (const [id, config] of Object.entries(raw && typeof raw === 'object' ? raw : {})) {
      if (!/^[a-z0-9][a-z0-9-]*$/.test(id) || !config || typeof config !== 'object') continue;
      const entries = Object.entries(config).filter(([name, value]) => /^[a-zA-Z]\w*$/.test(name) && !SECRET_FIELD.test(name)
        && (typeof value === 'number' || (typeof value === 'string' && value.length <= 2000 && !looksSecret(value) && !savedKeys().some(key => value.includes(key)))));
      out[id] = Object.fromEntries(entries);
    }
    return out;
  }

  function cleanPrefs(raw) {
    const source = raw && typeof raw === 'object' ? raw : {};
    const spoken = source.voice && typeof source.voice === 'object' ? source.voice : {};
    const text = (value, fallback) => (typeof value === 'string' && value.length <= 300 ? value : fallback);
    const rate = Number(spoken.rate);
    return {
      version: 1,
      provider: text(source.provider, 'guided'),
      shareLesson: source.shareLesson !== false,
      configs: cleanConfigs(source.configs),
      consent: (Array.isArray(source.consent) ? source.consent : []).filter(item => typeof item === 'string' && item.length < 300).slice(-40),
      voice: {
        readAloud: spoken.readAloud === true,
        sendOnRelease: spoken.sendOnRelease === true,
        live: spoken.live === true,
        stt: text(spoken.stt, 'browser'),
        tts: text(spoken.tts, 'browser'),
        realtime: text(spoken.realtime, 'openai-webrtc'),
        voice: text(spoken.voice, ''),
        rate: rate >= 0.5 && rate <= 2 ? rate : 1,
        configs: cleanConfigs(spoken.configs)
      }
    };
  }

  let keys = null;
  let prefs = null;

  function loadKeys() {
    if (keys) return keys;
    keys = {};
    for (const area of ['localStorage', 'sessionStorage']) {
      const saved = readRecord(area, KEYS);
      for (const [slot, value] of Object.entries(saved && typeof saved === 'object' ? saved : {})) {
        if (/^[a-z0-9][a-z0-9-]*$/.test(slot) && typeof value === 'string' && value) keys[slot] = value;
      }
    }
    return keys;
  }
  const savedKeys = () => Object.values(loadKeys()).filter(value => value.length > 3);
  const isRemembered = () => readRecord('localStorage', KEYS) !== null;

  let remember = false;
  /** The copy for this tab goes away only after the device has taken the keys. */
  function saveKeys() {
    const full = Object.keys(loadKeys()).length ? keys : null;
    if (remember && !writeRecord('localStorage', KEYS, full)) remember = false;
    if (!remember) writeRecord('localStorage', KEYS, null);
    writeRecord('sessionStorage', KEYS, remember ? null : full);
  }
  function setKey(slot, value) {
    const clean = kit().checkKey(value, 'this service');
    loadKeys();
    if (clean) keys[slot] = clean; else delete keys[slot];
    saveKeys();
  }
  function setRemember(on) { remember = Boolean(on); saveKeys(); }

  /** Clears every key from memory and from both kinds of storage, here and in every other open tab. */
  function wipeKeys() {
    keys = {};
    remember = false;
    writeRecord('localStorage', KEYS, null);
    writeRecord('sessionStorage', KEYS, null);
    /* An empty record that comes and goes tells the other tabs, even when no key was on the device. */
    writeRecord('localStorage', KEYS, {});
    writeRecord('localStorage', KEYS, null);
    withdrawCard();
  }

  /** Another tab changed the keys on the device. An empty record means that it wiped them. */
  function adoptKeys(text) {
    if (text === '{}') writeRecord('sessionStorage', KEYS, null);
    keys = null;
    remember = isRemembered();
    withdrawCard();
    if (!ui) return;
    if (state.view === 'settings') renderSettings();
    refresh();
  }
  if (typeof win.addEventListener === 'function') win.addEventListener('storage', event => { if (event.key === KEYS || event.key === null) adoptKeys(event.newValue); });

  function getPrefs() {
    if (!prefs) { remember = isRemembered(); prefs = cleanPrefs(readRecord('localStorage', PREFS)); }
    return prefs;
  }
  function savePrefs() { prefs = cleanPrefs(getPrefs()); writeRecord('localStorage', PREFS, prefs); }

  /** Throws when a saved key, or anything shaped like a key, occurs in the value. The message never repeats the key. */
  function assertNoSecrets(value) {
    const secrets = savedKeys();
    const seen = new Set();
    const check = (item, path) => {
      if (typeof item === 'string') {
        if (secrets.some(secret => item.includes(secret)) || looksSecret(item)) throw new Error(`Tutor.assertNoSecrets: a key was found at ${path}.`);
      } else if (item && typeof item === 'object' && !seen.has(item)) {
        seen.add(item);
        /* Object.entries sees nothing inside a Map or a Set. */
        const list = !Array.isArray(item) && typeof item[Symbol.iterator] === 'function' ? [...item] : item;
        for (const [name, child] of Object.entries(list)) { check(name, `${path} (property name)`); check(child, `${path}.${name}`); }
      }
    };
    check(value, 'value');
    return true;
  }

  /* ---------- Adapters with their settings ---------- */

  function currentAdapter() {
    const wanted = kit().get(getPrefs().provider);
    return wanted && (!wanted.available || wanted.available()) ? wanted : kit().get('guided');
  }
  const slotOf = adapter => adapter.slot || adapter.id;
  const usesKey = adapter => (adapter.fields || []).some(field => field.type === 'password');
  function configOf(adapter, group = getPrefs().configs) {
    return { ...kit().withDefaults(adapter, group[adapter.id] || {}), ...(usesKey(adapter) ? { key: loadKeys()[slotOf(adapter)] || '' } : {}) };
  }
  const voiceConfig = adapter => configOf(adapter, getPrefs().voice.configs);

  function isConfigured() {
    if (!kit()) return false;
    const adapter = currentAdapter();
    return adapter.id !== 'guided' && !kit().missing(adapter, configOf(adapter));
  }

  /* ============================================================
     VIEW HELPERS
     ============================================================ */

  /** Flattens nested lists of children and drops the ones a condition switched off. */
  const present = kids => kids.flat(3).filter(kid => kid != null && kid !== false);

  function h(tag, props = {}, ...kids) {
    const el = doc.createElement(tag);
    for (const [name, value] of Object.entries(props)) {
      if (value == null || value === false) continue;
      if (name.startsWith('on')) el.addEventListener(name.slice(2), value);
      else if (name === 'class') el.className = value;
      else if (name === 'text') el.textContent = value;
      else if (name === 'value' || name === 'checked' || name === 'disabled' || name === 'selected') el[name] = value;
      else el.setAttribute(name, value === true ? '' : value);
    }
    el.append(...present(kids));
    return el;
  }

  const ICONS = {
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    settings: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>',
    back: '<path d="M14.5 5.5L8 12l6.5 6.5"/>',
    sound: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.5z"/><path d="M15.500 9a4.200 4.200 0 010 6M18 6.500a8 8 0 010 11"/>',
    mute: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.5z"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>',
    mic: '<rect x="9" y="3.500" width="6" height="11" rx="3"/><path d="M5.500 12a6.500 6.500 0 0013 0M12 18.500V21"/>',
    send: '<path d="M12 19V5.500M6 11.500l6-6 6 6"/>',
    stop: '<rect class="solid" x="7" y="7" width="10" height="10" rx="2"/>',
    retry: '<path d="M19 12a7 7 0 11-2.200-5.100M19 4v4h-4"/>',
    trash: '<path d="M4.500 7h15M9.500 7V4.500h5V7M7 7l.8 12.500h8.400L17 7"/>',
    page: '<path d="M6 3.500h8l4 4v13H6zM9 12h6M9 16h4"/>',
    down: '<path d="M7 10l5 5 5-5"/>',
    question: '<path d="M9 9a3 3 0 115 2.200c-1 .8-2 1.400-2 2.800"/><path d="M12 18v.01"/>',
    hint: '<path d="M9 17h6M10 20.500h4M8.500 14a6 6 0 117 0c-.5.400-.5 1-.5 3H9c0-2 0-2.600-.5-3z"/>',
    limit: '<path d="M4 20V4M4 20h16"/><path d="M7 7c1.500 7 5 9.500 13 9.500"/><path d="M8 19.900" /><path d="M7 18h.01M11 18h.01M15 18h.01M19 18h.01"/>',
    why: '<path d="M5 18L12 5.500 19 18z"/><path d="M5 18h.01M19 18h.01M12 5.500v.01"/>',
    mistake: '<path d="M8.500 5L4.500 9l4 4"/><path d="M4.500 9H14a5 5 0 010 10H8"/>',
    solution: '<path d="M4.500 12.500l4.500 4.500 10.500-11"/>',
    alert: '<path d="M12 4l9 16H3zM12 10v4.500M12 17.500v.01"/>',
    check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
    device: '<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2.500 19.500h19"/>',
    cloud: '<path d="M7 18.500a4 4 0 01-.4-8A5.500 5.500 0 0117 9.500a4.500 4.500 0 01.5 9z"/>',
    live: '<path d="M4 10v4M8 7v10M12 4.500v15M16 7v10M20 10v4"/>'
  };
  function icon(name, small) {
    const holder = doc.createElement('span');
    holder.innerHTML = `<svg class="icon${small ? ' icon-sm' : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;
    return holder.firstChild;
  }

  /* Shown until the site supplies Brand.companion: a cube with a lifted lid that looks at the learner. */
  const FALLBACK_AVATAR = '<svg class="tutor-cube" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path class="cube-left" d="M8 20l16 9v16L8 36z"/><path class="cube-right" d="M40 20l-16 9v16l16-9z"/><path class="cube-inside" d="M8 20l16-9 16 9-16 9z"/><path class="cube-lid" d="M8 13l16-9 16 9-16 9z"/><path class="cube-lid-left" d="M8 13l16 9v3L8 16z"/><path class="cube-lid-right" d="M40 13l-16 9v3l16-9z"/><g class="cube-eyes"><ellipse cx="13.500" cy="29" rx="1.800" ry="2.600"/><ellipse cx="19" cy="32" rx="1.800" ry="2.600"/></g></svg>';

  /* The companion knows no pose for speech; css/tutor.css moves it while it speaks. */
  const POSES = { idle: 'idle', thinking: 'thinking', speaking: 'idle', listening: 'idle' };

  /** Puts the companion into a container. Returns { setPose, destroy }. */
  function mountAvatar(host, size) {
    const brand = win.Brand;
    if (brand && typeof brand.companion === 'function') {
      try {
        const handle = brand.companion(host, { pose: 'idle', size, follow: true });
        if (handle && typeof handle.setPose === 'function') return handle;
      } catch (error) { /* the drawing below stands in */ }
    }
    host.innerHTML = FALLBACK_AVATAR;
    return { setPose() {}, destroy() { host.replaceChildren(); } };
  }

  /* ============================================================
     STATE
     ============================================================ */

  const QUICK = [
    { id: 'question', icon: 'question', label: 'Ask me a question' },
    { id: 'hint', icon: 'hint', label: 'Give me a hint' },
    { id: 'limit', icon: 'limit', label: 'Check a limiting case' },
    { id: 'why', icon: 'why', label: 'Why does this work?' },
    { id: 'mistake', icon: 'mistake', label: 'Explain my last mistake' },
    { id: 'solution', icon: 'solution', label: 'Show the full solution' }
  ];
  const WANTS_HINT = /\b(hint|stuck|clue|next step)\b/i;
  const HISTORY = { messages: 16, chars: 12000 };

  const state = {
    open: false, view: 'chat', mode: 'idle',
    messages: [], hints: new Map(), context: null,
    busy: null, listening: null, live: null, speaking: null,
    models: {}, returnFocus: null, follow: true, locked: false
  };
  let ui = null;
  let serial = 0;

  function readContext() {
    const builder = win.TutorContext;
    if (!builder) return { key: 'none', label: 'No lesson open', sections: [], text: '', attempts: [], hintsGiven: 0, local: null };
    const place = builder.build();
    return { ...place, hintsGiven: state.hints.get(place.key) || 0 };
  }
  /** What a model receives. The learner can keep the lesson out of it. */
  const promptFor = context => (win.TutorContext ? win.TutorContext.systemPrompt(getPrefs().shareLesson ? context : { ...context, text: '' }) : '');

  function historyBefore(message) {
    const end = state.messages.indexOf(message);
    const past = (end < 0 ? state.messages : state.messages.slice(0, end)).filter(item => item.content.trim() && item.status !== 'error');
    const out = [];
    let chars = 0;
    for (let i = past.length - 1; i >= 0 && out.length < HISTORY.messages; i--) {
      chars += past[i].content.length;
      if (out.length && chars > HISTORY.chars) break;
      out.unshift({ role: past[i].role, content: past[i].content });
    }
    return out;
  }

  /* ============================================================
     DRAWER
     ============================================================ */

  const isPhone = () => Boolean(win.matchMedia && win.matchMedia('(max-width: 767px)').matches);
  const isStill = () => Boolean(win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function build() {
    if (ui || !doc || !doc.body) return ui;
    ui = {};
    const iconButton = (name, label, onclick, extra = {}) => h('button', { type: 'button', class: 'tutor-icon-btn', 'aria-label': label, title: label, onclick, ...extra }, icon(name));

    ui.avatar = h('span', { class: 'tutor-avatar', 'aria-hidden': 'true' });
    ui.face = mountAvatar(ui.avatar, 50);
    ui.title = h('h2', { id: 'tutor-title', class: 'tutor-title', tabindex: '-1', text: 'Tutor' });
    ui.where = h('p', { class: 'tutor-where' });
    ui.back = iconButton('back', 'Back to the conversation', () => showView('chat'), { hidden: true });
    ui.aloud = iconButton('mute', 'Read replies aloud', toggleReadAloud, { 'aria-pressed': 'false' });
    ui.settings = iconButton('settings', 'Tutor settings', () => showView(state.view === 'settings' ? 'chat' : 'settings'));
    ui.head = h('header', { class: 'tutor-head' }, ui.back, ui.avatar, h('div', { class: 'tutor-heading-box' }, ui.title, ui.where), ui.aloud, ui.settings, iconButton('close', 'Close the tutor', close));

    ui.log = h('div', { class: 'tutor-log', role: 'log', 'aria-live': 'off', 'aria-label': 'Conversation', tabindex: '0' });
    for (const type of ['wheel', 'touchmove', 'keydown']) ui.log.addEventListener(type, () => { state.follow = false; }, { passive: true });
    ui.panel = h('div', { class: 'tutor-panel', hidden: true });

    ui.contextLabel = h('span', { class: 'tutor-context-label' });
    ui.contextChip = h('button', { type: 'button', class: 'tutor-context', 'aria-expanded': 'false', onclick: () => showView(state.view === 'context' ? 'chat' : 'context') }, icon('page', true), ui.contextLabel);
    ui.clear = h('button', { type: 'button', class: 'tutor-text-btn', onclick: clearConversation, hidden: true }, icon('trash', true), 'Clear');
    ui.liveButton = h('button', { type: 'button', class: 'tutor-text-btn', onclick: toggleLive, hidden: true }, icon('live', true), h('span', { text: 'Live voice' }));
    ui.chips = h('div', { class: 'tutor-chips', role: 'group', 'aria-label': 'Quick questions', hidden: true },
      QUICK.map(item => h('button', { type: 'button', class: 'tutor-chip', 'data-chip': item.id, onclick: () => quick(item) }, item.label)));

    /* A mouse wheel moves the row sideways, since it shows no scrollbar. */
    ui.chips.addEventListener('wheel', event => {
      if (!event.deltaY || ui.chips.scrollWidth <= ui.chips.clientWidth) return;
      event.preventDefault();
      ui.chips.scrollLeft += event.deltaY;
    }, { passive: false });

    ui.input = h('textarea', { class: 'tutor-input', rows: '1', 'aria-label': 'Message to the tutor', placeholder: 'Ask, or explain your reasoning', enterkeyhint: 'send', autocomplete: 'off' });
    ui.input.addEventListener('input', fitInput);
    ui.input.addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); submit(); } });
    ui.mic = h('button', { type: 'button', class: 'tutor-icon-btn tutor-mic', 'aria-label': 'Hold to talk', title: 'Hold to talk', 'aria-pressed': 'false', hidden: true }, icon('mic'));
    bindPushToTalk(ui.mic);
    ui.send = h('button', { type: 'button', class: 'tutor-send', 'aria-label': 'Send', title: 'Send', onclick: () => (state.busy ? stop() : submit()) }, icon('send'));
    ui.hearing = h('p', { class: 'tutor-hearing', hidden: true });
    ui.dock = h('div', { class: 'tutor-dock' },
      h('div', { class: 'tutor-dock-row' }, ui.contextChip, ui.liveButton, ui.clear),
      ui.chips, ui.hearing,
      h('div', { class: 'tutor-composer' }, ui.mic, ui.input, ui.send));
    ui.status = h('div', { class: 'visually-hidden', role: 'status' });

    ui.root = h('aside', { id: 'tutor', class: 'tutor', role: 'dialog', 'aria-labelledby': 'tutor-title', 'data-mode': 'idle', 'data-view': 'chat', hidden: true }, ui.head, ui.log, ui.panel, ui.dock, ui.status);
    ui.root.addEventListener('keydown', onKeyDown);
    ui.root.addEventListener('keyup', onKeyUp);
    doc.body.append(ui.root);

    /* The lesson moves on beside an open drawer, so the context label follows. */
    const follow = () => { if (state.open) setTimeout(refreshContext, 120); };
    win.addEventListener('hashchange', follow);
    doc.addEventListener('click', event => { if (!ui.root.contains(event.target)) follow(); });
    const runner = win.LessonRunner;
    if (runner && typeof runner.on === 'function') for (const name of ['card', 'attempt']) runner.on(name, follow);
    win.addEventListener('resize', layout);
    if (win.visualViewport) { win.visualViewport.addEventListener('resize', layout); win.visualViewport.addEventListener('scroll', layout); }
    setMode('idle');
    renderLog();
    refresh();
    return ui;
  }

  /** On a phone the sheet follows the visible area, so the keyboard never covers the composer. */
  function layout() {
    if (!ui || !state.open) return;
    const phone = isPhone();
    ui.root.setAttribute('aria-modal', String(phone));
    if (phone !== state.locked) { doc.body.classList.toggle('is-locked', phone); state.locked = phone; }
    const visible = win.visualViewport;
    if (phone && visible) {
      ui.root.style.setProperty('--tutor-height', `${Math.round(visible.height)}px`);
      ui.root.style.setProperty('--tutor-top', `${Math.round(visible.offsetTop)}px`);
    } else { ui.root.style.removeProperty('--tutor-height'); ui.root.style.removeProperty('--tutor-top'); }
  }

  function open() {
    if (!build() || state.open) return Boolean(ui);
    state.open = true;
    state.returnFocus = doc.activeElement;
    ui.root.hidden = false;
    layout();
    refreshContext();
    refresh();
    void ui.root.offsetWidth;
    ui.root.classList.add('is-open');
    doc.documentElement.setAttribute('data-tutor', 'open');
    /* A phone keeps its keyboard down until the learner wants to type. */
    (isPhone() ? ui.title : ui.input).focus({ preventScroll: true });
    announceChange();
    return true;
  }

  function close() {
    if (!ui || !state.open) return;
    state.open = false;
    cancelListening();
    hush();
    endLive();
    ui.root.classList.remove('is-open');
    doc.documentElement.removeAttribute('data-tutor');
    if (state.locked) { doc.body.classList.remove('is-locked'); state.locked = false; }
    setTimeout(() => { if (!state.open) ui.root.hidden = true; }, isStill() ? 0 : 280);
    /* The lesson may have redrawn its own button while the drawer was open. */
    const before = state.returnFocus;
    const target = before && before !== doc.body && before.isConnected ? before : [...doc.querySelectorAll('[aria-label*="tutor" i]')].find(el => !ui.root.contains(el) && el.getClientRects().length);
    if (target && target.focus) target.focus({ preventScroll: true });
    announceChange();
  }
  const toggle = () => (state.open ? close() : open());

  function announceChange() {
    if (typeof win.CustomEvent === 'function') doc.dispatchEvent(new win.CustomEvent('tutor:change', { detail: { open: state.open } }));
  }

  function onKeyDown(event) {
    if (event.key === 'Escape') {
      if (doc.getElementById('glossary-popover')) return;
      event.stopPropagation();
      if (state.listening) cancelListening();
      else if (state.view !== 'chat') showView('chat');
      else close();
      return;
    }
    /* Typing here must not trigger the shortcuts of the lesson behind the drawer. */
    event.stopPropagation();
    if (event.key === ' ' && canPushToTalk(event.target)) { event.preventDefault(); if (!event.repeat) press(); return; }
    if (event.key === 'Tab' && isPhone()) {
      const stops = [...ui.root.querySelectorAll('button, input, select, textarea, summary, [tabindex="0"]')].filter(el => !el.disabled && el.getClientRects().length);
      const edge = event.shiftKey ? stops[0] : stops[stops.length - 1];
      if (doc.activeElement === edge || !ui.root.contains(doc.activeElement)) { event.preventDefault(); stops[event.shiftKey ? stops.length - 1 : 0].focus(); }
    }
  }
  function onKeyUp(event) {
    if (event.key === ' ' && state.pressed && state.pressed.key) { event.preventDefault(); release(); }
  }
  /** Space talks when the drawer itself has focus, never while a control or a text field wants the key. */
  const canPushToTalk = target => !ui.mic.hidden && state.view === 'chat' && (target === ui.root || target === ui.log || target === ui.title || target === ui.mic);

  /* ---------- Status and context ---------- */

  function setMode(mode) {
    state.mode = mode;
    if (!ui) return;
    ui.root.dataset.mode = mode;
    ui.face.setPose(POSES[mode] || 'idle');
    ui.root.setAttribute('aria-busy', String(mode === 'thinking'));
  }

  function describeDestination(adapter, config) {
    const { place, host } = kit().destination(adapter, config);
    if (place === 'device') return { place, text: 'Runs on this device', short: 'on device' };
    if (place === 'computer') return { place, text: `On your computer, ${host}`, short: 'on your computer' };
    if (place === 'network') return { place, text: `On your network, ${host}`, short: 'on your network' };
    return { place, text: host ? `Online, ${host}` : 'Online', short: 'online' };
  }

  function refresh() {
    if (!ui) return;
    const adapter = currentAdapter();
    const target = describeDestination(adapter, configOf(adapter));
    ui.where.replaceChildren(icon(target.place === 'remote' ? 'cloud' : 'device', true), h('span', { text: `${adapter.label.replace(/ \(no AI\)$/, '')}, ${target.short}` }));
    ui.where.title = `${adapter.label}. ${target.text}.`;
    const spoken = getPrefs().voice;
    ui.aloud.hidden = !voiceKit() || !voiceKit().tts.list().length;
    ui.aloud.setAttribute('aria-pressed', String(spoken.readAloud));
    ui.aloud.replaceChildren(icon(spoken.readAloud ? 'sound' : 'mute'));
    ui.mic.hidden = !sttAdapter();
    const live = voiceKit() && voiceKit().realtime.get(spoken.realtime);
    ui.liveButton.hidden = !(spoken.live && live && live.available());
    ui.liveButton.lastChild.textContent = state.live ? 'End live voice' : 'Live voice';
    ui.clear.hidden = !state.messages.length;
    ui.chips.hidden = !state.messages.length;
    const hintsUsed = (state.context && state.context.hintsGiven) || 0;
    ui.chips.querySelector('[data-chip="solution"]').hidden = hintsUsed < 4;
    const busy = Boolean(state.busy);
    ui.send.replaceChildren(icon(busy ? 'stop' : 'send'));
    ui.send.setAttribute('aria-label', busy ? 'Stop the reply' : 'Send');
    ui.send.title = busy ? 'Stop' : 'Send';
    ui.send.classList.toggle('is-stop', busy);
    ui.chips.querySelectorAll('button').forEach(chip => chip.setAttribute('aria-disabled', String(busy)));
  }

  function refreshContext() {
    if (!ui) return;
    state.context = readContext();
    const shared = getPrefs().shareLesson || currentAdapter().id === 'guided';
    ui.contextLabel.textContent = state.context.key === 'none' ? 'No lesson open' : shared ? state.context.label : 'Lesson not shared';
    ui.contextChip.setAttribute('aria-label', `What the tutor sees: ${ui.contextLabel.textContent}`);
    ui.contextChip.title = 'What the tutor sees';
    if (state.view === 'context') renderContext();
    refresh();
  }

  function showView(view) {
    state.view = view;
    ui.root.dataset.view = view;
    const chat = view === 'chat';
    ui.log.hidden = !chat;
    ui.panel.hidden = chat;
    ui.back.hidden = chat;
    ui.avatar.hidden = !chat;
    ui.dock.hidden = view === 'settings';
    ui.title.textContent = { chat: 'Tutor', settings: 'Tutor settings', context: 'What the tutor sees' }[view];
    ui.settings.setAttribute('aria-pressed', String(view === 'settings'));
    ui.contextChip.setAttribute('aria-expanded', String(view === 'context'));
    if (view === 'settings') renderSettings();
    if (view === 'context') renderContext();
    if (chat) refreshContext(); else ui.panel.scrollTop = 0;
    ui.title.focus({ preventScroll: true });
  }

  /** The context panel shows the same text that a request carries, word for word. */
  function renderContext() {
    const adapter = currentAdapter();
    const context = state.context;
    const place = describeDestination(adapter, configOf(adapter)).place;
    const guided = adapter.id === 'guided';
    const lead = guided ? 'Guided hints read this on your device. Nothing is sent anywhere.'
      : place === 'device' || place === 'computer' ? `${adapter.label} reads this on your computer. It does not leave it.`
        : `When you send a message, ${adapter.label} (${kit().destination(adapter, configOf(adapter)).host}) receives your message, up to ${HISTORY.messages} earlier messages of this conversation, and the text below. Your name, progress, and other lessons stay here.`;
    const share = guided ? null : switchRow('Share the open lesson', 'Without it, the tutor sees only what you write.', getPrefs().shareLesson, on => { getPrefs().shareLesson = on; savePrefs(); refreshContext(); });
    const visible = guided || getPrefs().shareLesson ? context.sections : [];
    ui.panel.replaceChildren(...present([
      h('p', { class: 'tutor-lead', text: lead }), share,
      visible.filter(section => !section.spoiler).map(section => h('section', { class: 'tutor-section' }, h('h3', { text: section.label }), h('div', { class: 'tutor-quote', text: section.text }))),
      visible.filter(section => section.spoiler).map(section => disclosure('Show the answer key the tutor uses', h('div', { class: 'tutor-quote', text: section.text }))),
      !visible.length && h('p', { class: 'tutor-note', text: context.key === 'none' ? 'Open a lesson and its card, figure, and definitions appear here.' : 'No lesson text is shared.' }),
      !guided && disclosure('Show the full instructions, word for word', h('p', { class: 'tutor-note', text: 'This text goes ahead of every message. It contains the answer key.' }), h('div', { class: 'tutor-quote tutor-raw', text: promptFor(context) }))]));
  }

  const disclosure = (label, ...body) => h('details', { class: 'tutor-details' }, h('summary', {}, icon('down', true), label), h('div', { class: 'tutor-details-body' }, body));

  /* ============================================================
     CONVERSATION
     ============================================================ */

  /**
   * A control that removes itself drops focus to the page, and the next Escape would then leave the lesson.
   * This keeps focus in the drawer: on the replacement when there is one, otherwise on the conversation.
   */
  function keepFocus(change, replacement) {
    const held = ui.root.contains(doc.activeElement);
    change();
    if (held && !ui.root.contains(doc.activeElement)) ((replacement && replacement()) || ui.log).focus({ preventScroll: true });
  }
  /** A phone keeps its keyboard down so that the reply stays in view. */
  const rest = () => (isPhone() ? ui.log : ui.input).focus({ preventScroll: true });

  function emptyLog() {
    if (state.greeter) state.greeter.destroy();
    state.greeter = null;
    keepFocus(() => ui.log.replaceChildren());
  }
  /** A consent card names one service and holds its settings, so it closes when either changes. */
  function withdrawCard() { if (state.asking && state.dismissCard) state.dismissCard(); }
  const dropCards = () => keepFocus(() => ui.log.querySelectorAll('.tutor-card').forEach(card => card.remove()));

  function renderLog() {
    emptyLog();
    if (!state.messages.length) { ui.log.append(renderWelcome()); return; }
    state.messages.forEach(message => ui.log.append(viewOf(message)));
  }

  function renderWelcome() {
    const art = h('div', { class: 'tutor-welcome-art', 'aria-hidden': 'true' });
    state.greeter = mountAvatar(art, 132);
    const guided = currentAdapter().id === 'guided';
    return h('div', { class: 'tutor-welcome' }, art,
      h('h3', { text: 'Think it through with me' }),
      h('p', { text: guided ? 'I ask questions and give hints from the lesson you have open. I run on this device and need no account.' : 'I ask one question at a time and help you find the next step yourself.' }),
      h('div', { class: 'tutor-starters' }, QUICK.slice(0, 5).map(item => h('button', { type: 'button', class: 'tutor-starter', onclick: () => quick(item) }, icon(item.icon), h('span', { text: item.label })))),
      guided && h('p', { class: 'tutor-note' }, 'Want open conversation? ', h('button', { type: 'button', class: 'tutor-link', onclick: () => showView('settings'), text: 'Connect an AI model' }), '. This is optional.'));
  }

  function viewOf(message) {
    if (message.view) return message.view.root;
    const body = h('div', { class: 'tutor-body' });
    const foot = h('div', { class: 'tutor-foot' });
    const speaker = h('span', { class: 'visually-hidden', text: message.role === 'user' ? 'You: ' : 'Tutor: ' });
    const root = h('div', { class: `tutor-message is-${message.role}` }, message.divider && h('p', { class: 'tutor-divider', text: message.divider }), speaker, body, foot);
    message.view = { root, body, foot, blocks: [] };
    paint(message);
    return root;
  }

  /** Repaints only the blocks that changed, so finished formulas stay in place while text streams. */
  function paint(message) {
    const view = message.view;
    if (!view) return;
    if (message.role === 'user') { view.body.innerHTML = renderPlain(message.content); return; }
    const streaming = message.status === 'streaming';
    const blocks = renderBlocks(message.content, { streaming });
    /* The first words replace the thinking marks. */
    if (blocks.length && view.waiting) { view.body.replaceChildren(); view.waiting = false; }
    blocks.forEach((html, i) => {
      if (view.blocks[i] === html) return;
      const block = view.body.children[i] || view.body.appendChild(h('div', { class: 'tutor-block' }));
      block.innerHTML = html;
    });
    while (view.body.children.length > blocks.length) view.body.lastChild.remove();
    view.blocks = blocks;
    if (!streaming) view.waiting = false;
    else if (!blocks.length) {
      view.waiting = true;
      view.body.replaceChildren(h('div', { class: 'tutor-thinking', role: 'img', 'aria-label': 'Thinking' }, h('i'), h('i'), h('i')));
    }
    view.root.classList.toggle('is-streaming', streaming);
    if (streaming) return;
    if (message.role === 'assistant' && message.content && win.MathGlossary && typeof win.MathGlossary.enhanceContainer === 'function') {
      try { win.MathGlossary.enhanceContainer(view.body, message.moduleId || undefined); } catch (error) { /* links are a convenience */ }
      view.blocks = [];
    }
    paintFoot(message);
  }

  function paintFoot(message) {
    const { foot } = message.view;
    const last = state.messages[state.messages.length - 1] === message;
    const parts = [];
    if (message.error) {
      parts.push(h('div', { class: 'tutor-error' }, icon('alert'), h('div', {},
        h('p', { text: message.error.message }),
        message.error.detail && disclosure('Details from the provider', h('p', { class: 'tutor-note', text: message.error.detail })))));
    } else if (message.status === 'stopped') parts.push(h('p', { class: 'tutor-note', text: 'Stopped.' }));
    else if (message.truncated) parts.push(h('p', { class: 'tutor-note', text: 'The reply reached its length limit. Ask me to continue.' }));
    const actions = [];
    if (message.content && message.status === 'done' && voiceKit() && voiceKit().tts.list().length) {
      const speaking = state.speaking === message;
      actions.push(h('button', { type: 'button', class: 'tutor-text-btn', onclick: () => (state.speaking === message ? hush() : say(message)) }, icon(speaking ? 'stop' : 'sound', true), speaking ? 'Stop reading' : 'Read aloud'));
    }
    if (last && !message.live) {
      actions.push(h('button', { type: 'button', class: 'tutor-text-btn', onclick: () => retry() }, icon('retry', true), 'Try again'));
      if (message.error && currentAdapter().id !== 'guided') {
        if (/^(auth|cors|billing|forbidden|model|local|address|format)$/.test(message.error.code)) actions.push(h('button', { type: 'button', class: 'tutor-text-btn', onclick: () => showView('settings') }, icon('settings', true), 'Settings'));
        actions.push(h('button', { type: 'button', class: 'tutor-text-btn', onclick: () => retry(kit().get('guided')) }, icon('hint', true), 'Use guided hints'));
      }
    }
    if (actions.length) parts.push(h('div', { class: 'tutor-actions' }, actions));
    const place = [...foot.querySelectorAll('button')].indexOf(doc.activeElement);
    keepFocus(() => foot.replaceChildren(...parts), () => foot.querySelectorAll('button')[place]);
  }

  let frame = 0;
  function schedulePaint(message) {
    if (frame) return;
    frame = win.requestAnimationFrame(() => { frame = 0; if (message.status === 'streaming') { paint(message); scrollToReply(message); } });
  }

  /** Follows the text until the question reaches the top, so a long reply is read from its beginning. */
  function scrollToReply(message) {
    if (!state.follow || !message.view) return;
    const index = state.messages.indexOf(message);
    const anchor = message.role === 'assistant' && index > 0 ? state.messages[index - 1].view.root : message.view.root;
    ui.log.scrollTop = Math.min(ui.log.scrollHeight - ui.log.clientHeight, anchor.offsetTop - 12);
  }

  function addMessage(message) {
    if (!state.messages.length) emptyLog();
    const previous = state.messages[state.messages.length - 1];
    state.messages.push(message);
    if (previous && previous.view && previous.role === 'assistant' && previous.status !== 'streaming') paintFoot(previous);
    ui.log.append(viewOf(message));
    return message;
  }

  function fitInput() {
    ui.input.style.height = 'auto';
    ui.input.style.height = `${Math.min(ui.input.scrollHeight, 148)}px`;
  }
  function fill(text) { ui.input.value = text; fitInput(); }

  function submit() { const text = ui.input.value.trim(); if (text) send(text); }
  function quick(item) { if (!state.busy) send(item.label, { chip: item.id }); }

  /**
   * Sends one message. Before the first message to a service that is not on this computer,
   * a card names the recipient and the content, and nothing leaves until the learner agrees.
   */
  async function send(text, { chip = '' } = {}) {
    if (state.busy || state.asking || !text.trim()) return false;
    if (state.view !== 'chat') showView('chat');
    hush();
    refreshContext();
    if (state.live) { addMessage({ id: ++serial, role: 'user', content: text, status: 'done', live: true }); fill(''); state.live.send(text); return true; }
    const adapter = currentAdapter();
    const config = configOf(adapter);
    const lacking = kit().missing(adapter, config);
    if (lacking) {
      const need = { key: 'an API key', model: 'a model', baseUrl: 'a server address' }[lacking];
      notice(`${adapter.label} still needs ${need}.`, 'Add it in the settings, or use guided hints, which need nothing.', [
        ['Open settings', () => showView('settings'), true],
        ['Use guided hints', () => { choose('guided'); send(text, { chip }); }]
      ]);
      if (!chip) fill(text);
      return false;
    }
    if (!await agree(adapter, config)) { if (!chip) fill(text); return false; }
    const context = state.context;
    const previous = [...state.messages].reverse().find(message => message.contextKey);
    const divider = previous && previous.contextKey !== context.key && context.key !== 'none' ? `Now on ${context.label}` : '';
    if (!chip || ui.input.value.trim() === text) fill('');
    state.follow = true;
    addMessage({ id: ++serial, role: 'user', content: text, status: 'done', contextKey: context.key, chip, divider });
    await answer(adapter, config, context, text, chip);
    return true;
  }

  async function agree(adapter, config) {
    const { place, host } = kit().destination(adapter, config);
    if (place === 'device' || place === 'computer') return true;
    const id = `chat:${adapter.id}@${host}`;
    if (getPrefs().consent.includes(id)) return true;
    const shared = getPrefs().shareLesson && state.context.key !== 'none';
    const spoken = getPrefs().voice.readAloud && voiceKit() ? voiceKit().tts.get(getPrefs().voice.tts) : null;
    return askConsent({
      id,
      title: `This goes to ${adapter.label}`,
      lines: [
        `Recipient: ${host}${config.key ? ', under your own account and key' : ''}.`,
        'Each time you press Send or a quick question, it receives your message and the recent messages of this conversation.',
        shared ? `It also receives the open lesson: ${state.context.sections.map(section => section.label.toLowerCase()).join(', ')}.` : 'The open lesson is not shared.',
        spoken && spoken.id !== 'browser' ? `Replies are read aloud by ${spoken.destination(voiceConfig(spoken))}, which receives their text.` : '',
        'Your name, progress, and other lessons stay in this browser.'
      ],
      confirm: `Send to ${adapter.label}`,
      extra: ['See the exact text', () => showView('context')]
    });
  }

  /** An inline card. Resolves to true only when the learner presses the confirming button. */
  function askConsent({ id, title, lines, confirm, extra }) {
    return new Promise(resolve => {
      state.asking = true;
      const finish = agreed => {
        state.asking = false;
        card.remove();
        if (!state.messages.length && !ui.log.children.length) renderLog();
        if (agreed) { getPrefs().consent.push(id); savePrefs(); }
        rest();
        resolve(agreed);
      };
      const card = h('div', { class: 'tutor-card', role: 'group', 'aria-label': title, tabindex: '-1' },
        h('h3', { text: title }),
        h('ul', {}, lines.filter(Boolean).map(line => h('li', { text: line }))),
        h('div', { class: 'tutor-card-actions' },
          h('button', { type: 'button', class: 'btn btn-primary', onclick: () => finish(true), text: confirm }),
          h('button', { type: 'button', class: 'btn', onclick: () => finish(false), text: 'Cancel' })),
        extra && h('button', { type: 'button', class: 'tutor-link', onclick: extra[1], text: extra[0] }));
      state.dismissCard = () => finish(false);
      if (!state.messages.length) emptyLog();
      dropCards();
      ui.log.append(card);
      ui.log.scrollTop = ui.log.scrollHeight;
      card.focus({ preventScroll: true });
      announce(title);
    });
  }

  function notice(title, text, buttons) {
    if (!state.messages.length) emptyLog();
    dropCards();
    const card = h('div', { class: 'tutor-card', role: 'group', 'aria-label': title, tabindex: '-1' }, h('h3', { text: title }), h('p', { text }),
      h('div', { class: 'tutor-card-actions' }, buttons.map(([label, action, primary]) => h('button', { type: 'button', class: `btn${primary ? ' btn-primary' : ''}`, onclick: () => { dropCards(); if (!ui.log.children.length) renderLog(); action(); }, text: label }))));
    ui.log.append(card);
    ui.log.scrollTop = ui.log.scrollHeight;
    announce(`${title} ${text}`);
  }

  async function answer(adapter, config, context, question, chip) {
    const reply = addMessage({ id: ++serial, role: 'assistant', content: '', status: 'streaming', contextKey: context.key, moduleId: context.moduleId });
    const control = new AbortController();
    state.busy = control;
    setMode('thinking');
    refresh();
    scrollToReply(reply);
    announce('The tutor is thinking.');
    try {
      const onDevice = adapter.kind === 'device';
      const result = await adapter.stream({
        system: promptFor(context), messages: historyBefore(reply), signal: control.signal,
        config: adapter.id === 'guided' ? { pace: isStill() ? 0 : 14 } : config,
        onDelta(piece) { if (state.mode === 'thinking') setMode('speaking'); reply.content += piece; schedulePaint(reply); },
        ...(onDevice ? { context } : {})
      });
      reply.content = result.text || reply.content;
      reply.truncated = Boolean(result.truncated);
      reply.status = 'done';
      if (!reply.content.trim()) throw new (kit().TutorError)('format', `${adapter.label} sent an empty reply. Try again.`);
      if (result.kind ? result.kind === 'hint' : chip === 'hint' || WANTS_HINT.test(question)) {
        state.hints.set(context.key, Math.min(5, (state.hints.get(context.key) || 0) + 1));
        reply.countedHint = true;
      }
    } catch (thrown) {
      const error = kit().toTutorError(thrown, config);
      if (error.code === 'aborted') reply.status = 'stopped';
      else {
        reply.status = 'error';
        reply.error = { code: error.code, message: error.message, detail: error.detail };
        if (error.code === 'refused') reply.content = '';
      }
    }
    if (state.busy === control) state.busy = null;
    if (!state.messages.includes(reply)) { setMode('idle'); refresh(); return; }
    setMode('idle');
    refreshContext();
    paint(reply);
    scrollToReply(reply);
    if (reply.error) announce(reply.error.message);
    else if (reply.status === 'done') {
      announce(voiceKit() ? voiceKit().toSpeech(reply.content) : reply.content);
      if (getPrefs().voice.readAloud && state.open) say(reply);
    }
  }

  function stop() { if (state.busy) state.busy.abort(); }

  /** Answers the last question again, with the current provider or the one given. */
  async function retry(adapter = currentAdapter()) {
    if (state.busy) return;
    const last = state.messages[state.messages.length - 1];
    if (!last) return;
    if (last.role === 'assistant') {
      if (last.countedHint) state.hints.set(last.contextKey, Math.max(0, (state.hints.get(last.contextKey) || 1) - 1));
      state.messages.pop();
      keepFocus(() => last.view.root.remove());
    }
    const question = state.messages[state.messages.length - 1];
    if (!question || question.role !== 'user') return;
    hush();
    refreshContext();
    const config = configOf(adapter);
    if (kit().missing(adapter, config) || !await agree(adapter, config)) { state.messages.pop(); question.view.root.remove(); fill(question.content); if (!state.messages.length) renderLog(); refresh(); return; }
    state.follow = true;
    rest();
    await answer(adapter, config, state.context, question.content, question.chip);
  }

  function clearConversation() {
    stop();
    hush();
    withdrawCard();
    state.messages = [];
    state.hints.clear();
    renderLog();
    refreshContext();
    rest();
    announce('Conversation cleared.');
  }

  function announce(text) { if (ui) ui.status.textContent = text; }

  /* ============================================================
     VOICE
     ============================================================ */

  function sttAdapter() {
    const speech = voiceKit();
    if (!speech) return null;
    const usable = speech.stt.list();
    return usable.find(adapter => adapter.id === getPrefs().voice.stt) || usable[0] || null;
  }
  function ttsAdapter() {
    const usable = voiceKit() ? voiceKit().tts.list() : [];
    return usable.find(adapter => adapter.id === getPrefs().voice.tts) || usable[0] || null;
  }

  function toggleReadAloud() {
    const spoken = getPrefs().voice;
    spoken.readAloud = !spoken.readAloud;
    savePrefs();
    if (!spoken.readAloud) hush();
    refresh();
    announce(spoken.readAloud ? 'Replies are read aloud.' : 'Replies are silent.');
  }

  async function consentTo(kind, adapter, config, title) {
    const where = adapter.destination ? adapter.destination(config) : '';
    if (where === 'this device') return true;
    const id = `${kind}:${adapter.id}@${where}`;
    if (getPrefs().consent.includes(id)) return true;
    if (state.asking) return false;
    if (state.view !== 'chat') showView('chat');
    return askConsent({ id, title, lines: [adapter.privacy(config), 'You can change this in the tutor settings at any time.'], confirm: 'Allow' });
  }

  /** Reads one reply aloud. Problems appear as a note and never block the conversation. */
  async function say(message) {
    const adapter = ttsAdapter();
    if (!adapter) return;
    hush();
    const config = voiceConfig(adapter);
    if (!await consentTo('tts', adapter, config, `${adapter.label} reads replies aloud`)) return;
    state.speaking = message;
    paintFoot(message);
    setMode('speaking');
    try { await voiceKit().speak(message.content, { adapter: adapter.id, voice: adapter.voices ? getPrefs().voice.voice : config.voice, rate: getPrefs().voice.rate, config }); }
    catch (error) { showHearing(kit().toTutorError(error, config).message, true); }
    if (state.speaking === message) { state.speaking = null; if (!state.busy) setMode(state.listening ? 'listening' : 'idle'); }
    if (message.view && message.view.root.isConnected) paintFoot(message);
  }

  /** The voice services that this learner has set up. The lesson narration offers them beside its own voices. */
  function speakers() {
    if (!voiceKit() || !kit()) return [];
    const spoken = getPrefs().voice;
    return voiceKit().tts.list()
      .filter(adapter => adapter.id !== 'browser' && (spoken.tts === adapter.id || spoken.configs[adapter.id] || (slotOf(adapter) !== 'voice-custom' && voiceConfig(adapter).key)))
      .map(adapter => ({ id: adapter.id, label: adapter.label }));
  }

  /** Reads lesson text with one of those services. The first use asks for consent in the tutor panel. */
  async function speakAs(id, text, options = {}) {
    const adapter = voiceKit().tts.get(id);
    const config = voiceConfig(adapter);
    const known = getPrefs().consent.includes(`tts:${id}@${adapter.destination(config)}`);
    if (!known) open();
    if (!await consentTo('tts', adapter, config, `${adapter.label} reads lessons and replies aloud`)) return false;
    if (!known) close();
    try { return await voiceKit().speak(text, { ...options, adapter: id, voice: config.voice, config }); }
    catch (error) { throw kit().toTutorError(error, config); }
  }

  function openVoiceSettings() {
    if (!open()) return;
    showView('settings');
    const heading = [...ui.panel.querySelectorAll('h3')].find(item => item.textContent === 'Voice');
    if (heading) heading.scrollIntoView({ block: 'start' });
  }

  function hush() {
    if (!voiceKit()) return;
    const message = state.speaking;
    state.speaking = null;
    voiceKit().stopSpeaking();
    if (message && message.view.root.isConnected) paintFoot(message);
    if (message && !state.busy) setMode('idle');
  }

  function showHearing(text, problem) {
    ui.hearing.hidden = !text;
    ui.hearing.textContent = text;
    ui.hearing.classList.toggle('is-problem', Boolean(problem));
    if (text) announce(text);
  }

  /** Hold to talk with a pointer or the space key. A short tap switches listening on until the next tap. */
  function bindPushToTalk(button) {
    button.addEventListener('pointerdown', event => {
      if (event.button) return;
      event.preventDefault();
      button.focus({ preventScroll: true });
      try { button.setPointerCapture(event.pointerId); } catch (error) { /* synthetic pointer */ }
      press(true);
    });
    const up = () => { if (state.pressed && !state.pressed.key) release(); };
    button.addEventListener('pointerup', up);
    button.addEventListener('pointercancel', up);
    button.addEventListener('contextmenu', event => event.preventDefault());
    /* Enter and assistive technology arrive as a click without a pointer. */
    button.addEventListener('click', event => { if (event.detail === 0 && !state.pressed) { if (state.listening) finishListening(); else startListening(); } });
  }
  function press(pointer) {
    if (state.listening) { state.pressed = { key: !pointer, ending: true }; finishListening(); return; }
    state.pressed = { key: !pointer, at: Date.now() };
    startListening();
  }
  function release() {
    const pressed = state.pressed;
    state.pressed = null;
    if (pressed && !pressed.ending && Date.now() - pressed.at > 350) finishListening();
  }

  async function startListening() {
    const adapter = sttAdapter();
    if (!adapter || state.listening || state.busy) return;
    /* The learner speaks, so the tutor stops speaking. */
    hush();
    const config = voiceConfig(adapter);
    if (!await consentTo('stt', adapter, config, 'Before you speak')) return;
    if (adapter.needsKey !== false && usesKey(adapter) && !config.key && slotOf(adapter) !== 'voice-custom') { showHearing(`${adapter.label} needs a key. Add it in the tutor settings.`, true); return; }
    const typed = ui.input.value.trim();
    const write = text => fill([typed, text].filter(Boolean).join(' '));
    const session = { adapter };
    state.listening = session;
    ui.mic.setAttribute('aria-pressed', 'true');
    ui.mic.setAttribute('aria-label', 'Stop listening');
    setMode('listening');
    showHearing('Listening. Release the button, or press it again, when you are done.');
    const done = () => {
      if (state.listening !== session) return false;
      state.listening = null;
      ui.mic.setAttribute('aria-pressed', 'false');
      ui.mic.setAttribute('aria-label', 'Hold to talk');
      if (!state.busy) setMode('idle');
      return true;
    };
    session.done = done;
    session.control = adapter.start({
      lang: (win.navigator && win.navigator.language) || 'en-US', config,
      onPartial: write,
      onState: name => { if (name === 'transcribing' && state.listening === session) showHearing('Writing down what you said.'); },
      onFinal(text) {
        if (!done()) return;
        showHearing('');
        if (!text) { showHearing('I heard nothing. Hold the button while you speak.', true); return; }
        write(text);
        if (getPrefs().voice.sendOnRelease) submit(); else ui.input.focus({ preventScroll: true });
      },
      onError(error) { if (done()) showHearing(kit().toTutorError(error, config).message, true); }
    });
  }
  function finishListening() { if (state.listening && state.listening.control) state.listening.control.stop(); }
  function cancelListening() {
    const session = state.listening;
    if (!session) return;
    if (session.control) session.control.abort();
    if (session.done) session.done();
    showHearing('');
  }

  /* ---------- Live voice (experimental) ---------- */

  async function toggleLive() {
    if (state.live || state.connecting) { endLive(); return; }
    const adapter = voiceKit().realtime.get(getPrefs().voice.realtime);
    const config = voiceConfig(adapter);
    hush();
    refreshContext();
    if (!await consentTo('live', adapter, config, 'Live voice streams your microphone')) return;
    let reply = null;
    const attempt = { ended: false };
    state.connecting = attempt;
    showHearing('Connecting.');
    try {
      const session = await adapter.connect({
        config, instructions: promptFor(state.context),
        onTranscript({ role, text, final }) {
          if (role === 'user') {
            if (!text.trim()) return;
            const message = { id: ++serial, role: 'user', content: text, status: 'done', live: true };
            addMessage(message);
            /* The transcript of a question can arrive after its answer has begun. */
            if (reply) { state.messages.splice(state.messages.indexOf(message), 1); state.messages.splice(state.messages.indexOf(reply), 0, message); reply.view.root.before(message.view.root); }
          } else {
            if (!reply) reply = addMessage({ id: ++serial, role: 'assistant', content: '', status: 'streaming', live: true });
            reply.content = final ? text || reply.content : reply.content + text;
            if (final) { reply.status = 'done'; paint(reply); reply = null; } else schedulePaint(reply);
          }
          ui.log.scrollTop = ui.log.scrollHeight;
          refresh();
        },
        onState(name, detail) {
          if (name === 'idle') { if (state.live) endLive(); return; }
          if (name === 'error') { showHearing(detail, true); return; }
          setMode(name === 'speaking' || name === 'thinking' ? name : 'listening');
          showHearing({ connecting: 'Connecting.', listening: 'Live. Speak when you are ready.', thinking: 'Thinking.', speaking: 'Speaking. Talk to interrupt.' }[name] || '');
        }
      });
      if (attempt.ended) { session.stop(); return; }
      state.live = session;
    } catch (error) { if (!attempt.ended) showHearing(kit().toTutorError(error, config).message, true); setMode('idle'); }
    state.connecting = null;
    refresh();
  }
  function endLive() {
    if (state.connecting) { state.connecting.ended = true; state.connecting = null; showHearing(''); }
    const session = state.live;
    if (!session) return;
    state.live = null;
    session.stop();
    showHearing('');
    setMode('idle');
    refresh();
  }

  /* ============================================================
     SETTINGS
     ============================================================ */

  function choose(id) { withdrawCard(); getPrefs().provider = id; savePrefs(); if (!state.messages.length) renderLog(); refreshContext(); }

  function switchRow(label, help, on, change) {
    const input = h('input', { type: 'checkbox', role: 'switch', checked: on, onchange: () => change(input.checked) });
    return h('label', { class: 'tutor-switch' }, h('span', { class: 'tutor-switch-text' }, h('span', { text: label }), help && h('small', { text: help })), input, h('span', { class: 'tutor-switch-track', 'aria-hidden': 'true' }));
  }
  function labelled(label, control, help) {
    const id = `tutor-field-${++serial}`;
    control.id = id;
    const note = help && h('p', { class: 'tutor-help', id: `${id}-help`, text: help });
    if (note) control.setAttribute('aria-describedby', `${id}-help`);
    return h('div', { class: 'tutor-field' }, h('label', { for: id, text: label }), control, note);
  }
  const chooser = (options, value, change) => {
    const select = h('select', { class: 'tutor-control', onchange: () => change(select.value) }, options);
    select.value = value;
    return select;
  };
  const option = (value, label) => h('option', { value, text: label });

  function fieldRow(adapter, field, group, refreshPanel) {
    if (field.type === 'password') return keyRow(adapter, field, refreshPanel);
    const save = value => {
      const text = String(value).trim();
      if (looksSecret(text) || savedKeys().some(key => text.includes(key))) { control.value = ''; announce('That looks like a key. Paste it into the API key field.'); control.setAttribute('placeholder', 'Keys go in the API key field'); return; }
      group[adapter.id] = { ...(group[adapter.id] || {}), [field.key]: text };
      savePrefs();
      refreshContext();
    };
    const value = (group[adapter.id] || {})[field.key] || field.default || '';
    const known = field.type === 'model' && state.models[adapter.id];
    let control;
    if (known && known.length) {
      const names = value && !known.includes(value) ? [value, ...known] : known;
      control = chooser([option('', 'Choose a model'), names.map(name => option(name, name)), option('\u0000', 'Type another name')], value, picked => {
        if (picked === '\u0000') { delete state.models[adapter.id]; refreshPanel(); return; }
        save(picked);
      });
    } else if (field.type === 'select') control = chooser(field.options.map(([id, label]) => option(id, label)), value, save);
    else control = h('input', { class: 'tutor-control', type: field.type === 'url' ? 'url' : 'text', inputmode: field.type === 'url' ? 'url' : null, value, placeholder: field.placeholder || null, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', onchange: () => save(control.value) });
    return labelled(field.label, control, field.help);
  }

  /** The saved key never returns to the page. The field shows only that one exists. */
  function keyRow(adapter, field, refreshPanel) {
    const slot = slotOf(adapter);
    const saved = Boolean(loadKeys()[slot]);
    const report = h('p', { class: 'tutor-help is-problem', role: 'alert', hidden: true });
    const input = h('input', {
      class: 'tutor-control', type: 'password', placeholder: saved ? 'Key saved. Paste a new one to replace it.' : 'Paste your key',
      autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'data-1p-ignore': true, 'data-lpignore': 'true',
      onchange() {
        if (!input.value.trim()) return;
        try { setKey(slot, input.value); input.value = ''; announce('Key saved.'); refreshPanel(); refresh(); } catch (error) { input.value = ''; report.hidden = false; report.textContent = error.message; }
      }
    });
    const row = labelled(field.label, input, field.help);
    if (saved) row.append(h('div', { class: 'tutor-saved' }, h('span', {}, icon('check', true), remember ? 'Saved on this device' : 'Saved until you close this tab'), h('button', { type: 'button', class: 'tutor-text-btn', onclick: () => { setKey(slot, ''); announce('Key removed.'); refreshPanel(); refresh(); } }, icon('trash', true), 'Remove')));
    row.append(report);
    return row;
  }

  function renderSettings() {
    const provider = h('section', { class: 'tutor-section' });
    const speech = h('section', { class: 'tutor-section' });
    const privacy = h('section', { class: 'tutor-section' });
    const drawProvider = () => redraw(provider, providerSection(drawProvider, drawPrivacy));
    const drawSpeech = () => redraw(speech, voiceSection(() => { drawSpeech(); drawPrivacy(); }));
    const drawPrivacy = () => redraw(privacy, privacySection(() => { drawProvider(); drawSpeech(); drawPrivacy(); }));
    ui.panel.replaceChildren(provider, speech, privacy);
    drawProvider();
    drawSpeech();
    drawPrivacy();
    if (win.speechSynthesis && win.speechSynthesis.addEventListener) win.speechSynthesis.addEventListener('voiceschanged', () => { if (state.view === 'settings' && speech.isConnected) drawSpeech(); }, { once: true });
  }

  /** Replaces a section and puts the focus back on the control at the same position. */
  function redraw(section, content) {
    const stops = () => [...section.querySelectorAll('button, input, select, summary')];
    const at = stops().indexOf(doc.activeElement);
    const opened = [...section.querySelectorAll('details')].map(item => item.open);
    section.replaceChildren(...present(content));
    [...section.querySelectorAll('details')].forEach((item, i) => { if (opened[i]) item.open = true; });
    if (at >= 0) { const next = stops()[at] || stops().pop(); if (next) next.focus({ preventScroll: true }); }
  }

  function providerSection(again, drawPrivacy) {
    const adapter = currentAdapter();
    const group = getPrefs().configs;
    const groups = [['device', 'On this device'], ['local', 'On your computer'], ['remote', 'Online, with your own key']];
    const listed = kit().list();
    const select = chooser(groups.map(([kind, label]) => {
      const items = listed.filter(item => item.kind === kind);
      return items.length ? h('optgroup', { label }, items.map(item => option(item.id, item.label))) : null;
    }), adapter.id, id => { choose(id); again(); });
    const target = describeDestination(adapter, configOf(adapter));
    const update = () => { again(); drawPrivacy(); };
    const main = adapter.fields.filter(field => !field.advanced);
    const advanced = adapter.fields.filter(field => field.advanced);
    const result = h('p', { class: 'tutor-result', role: 'status', hidden: true });
    const report = (ok, text) => { result.hidden = false; result.className = `tutor-result ${ok ? 'is-good' : 'is-problem'}`; result.replaceChildren(icon(ok ? 'check' : 'alert', true), h('span', { text })); };
    const work = (button, busyText, job) => async () => {
      if (button().getAttribute('aria-disabled') === 'true') return;
      const label = button().textContent;
      button().setAttribute('aria-disabled', 'true');
      button().textContent = busyText;
      try { await job(configOf(adapter)); } catch (error) { report(false, kit().toTutorError(error, configOf(adapter)).message); }
      button().removeAttribute('aria-disabled');
      button().textContent = label;
    };
    const test = h('button', { type: 'button', class: 'btn', text: 'Test connection' });
    test.addEventListener('click', work(() => test, 'Testing', async config => {
      const lacking = kit().missing(adapter, { ...config, model: config.model || 'any' });
      if (lacking) { report(false, lacking === 'key' ? 'Add your API key first.' : 'Add the server address first.'); return; }
      const outcome = await adapter.test(config);
      report(outcome.ok, outcome.message);
    }));
    const load = h('button', { type: 'button', class: 'btn', text: 'Load models' });
    load.addEventListener('click', work(() => load, 'Loading', async config => {
      const ids = await adapter.models(config);
      if (!ids.length) { report(false, 'The server listed no models. Type the name yourself.'); return; }
      state.models[adapter.id] = ids;
      again();
      announce(`${ids.length} models loaded.`);
    }));
    const guided = adapter.id === 'guided';
    return [
      h('h3', { text: 'Who answers' }),
      labelled('Provider', select, adapter.about),
      h('p', { class: 'tutor-place' }, icon(target.place === 'remote' ? 'cloud' : 'device', true), target.text),
      main.map(field => fieldRow(adapter, field, group, update)),
      advanced.length ? disclosure('Advanced', advanced.map(field => fieldRow(adapter, field, group, update))) : null,
      usesKey(adapter) ? rememberRow(update) : null,
      guided ? null : h('div', { class: 'tutor-buttons' }, test, typeof adapter.models === 'function' ? load : null),
      result,
      guided ? null : h('p', { class: 'tutor-help', text: 'Testing asks for the list of models. It sends nothing about you or the lesson.' })
    ];
  }

  const rememberRow = again => switchRow('Remember on this device', remember
    ? 'Your keys stay in this browser until you wipe them. Anyone who can use this browser profile can use them.'
    : 'Off: your keys disappear when you close this tab.', remember, on => { setRemember(on); again(); });

  function voiceSection(again) {
    const speech = voiceKit();
    const out = [h('h3', { text: 'Voice' })];
    if (!speech) return out;
    const spoken = getPrefs().voice;
    const set = (name, value) => { spoken[name] = value; savePrefs(); refresh(); };
    const speaker = ttsAdapter();
    const listener = sttAdapter();
    if (speaker) {
      const config = voiceConfig(speaker);
      out.push(
        switchRow('Read replies aloud', 'You can also press "Read aloud" under any reply.', spoken.readAloud, on => { set('readAloud', on); if (!on) hush(); }),
        labelled('Speaking voice from', chooser(speech.tts.list().map(item => option(item.id, item.label)), speaker.id, id => { set('tts', id); again(); }), `${speaker.privacy(config)}${speaker.id === 'browser' ? '' : ' The voice is generated by AI.'}`),
        speaker.fields.map(field => fieldRow(speaker, field, spoken.configs, again)));
      if (speaker.voices) {
        const pick = chooser([option('', 'Automatic')], '', id => set('voice', id));
        speaker.voices(config, (win.navigator && win.navigator.language) || 'en-US').then(voices => {
          pick.append(...voices.map(item => option(item.id, item.label)));
          pick.value = voices.some(item => item.id === spoken.voice) ? spoken.voice : '';
        }).catch(() => {});
        out.push(labelled('Voice', pick));
      }
      const shown = h('output', { text: `${spoken.rate.toFixed(1)}×` });
      const rate = h('input', { class: 'tutor-range', type: 'range', min: '0.6', max: '1.6', step: '0.1', value: String(spoken.rate), oninput: () => { shown.textContent = `${Number(rate.value).toFixed(1)}×`; }, onchange: () => set('rate', Number(rate.value)) });
      const row = labelled('Speed', rate);
      row.firstChild.append(' ', shown);
      const outcome = h('p', { class: 'tutor-help', role: 'status' });
      out.push(row, h('div', { class: 'tutor-buttons' }, h('button', { type: 'button', class: 'btn', text: 'Hear a sample', async onclick() {
        outcome.textContent = '';
        try { await speech.speak('The derivative $\\frac{dy}{dx}$ of $x^2$ is $2x$.', { adapter: speaker.id, voice: speaker.voices ? spoken.voice : voiceConfig(speaker).voice, rate: spoken.rate, config: voiceConfig(speaker) }); }
        catch (error) { outcome.textContent = kit().toTutorError(error, voiceConfig(speaker)).message; }
      } })), outcome);
    }
    if (listener) {
      out.push(
        labelled('Speech recognition by', chooser(speech.stt.list().map(item => option(item.id, item.label)), listener.id, id => { set('stt', id); again(); }), listener.privacy(voiceConfig(listener))),
        listener.fields.map(field => fieldRow(listener, field, spoken.configs, again)),
        listener.id === 'browser' && voiceConfig(listener).onDevice === 'yes' && onDeviceSetup(speech),
        switchRow('Send when I release the button', 'Off: your words wait in the message field so that you can edit them.', spoken.sendOnRelease, on => set('sendOnRelease', on)));
    } else out.push(h('p', { class: 'tutor-help', text: 'This browser offers no way to record speech. Typing works everywhere.' }));
    const live = speech.realtime.list()[0];
    if (live) {
      out.push(disclosure('Live voice (experimental)',
        switchRow('Offer live voice', live.privacy(voiceConfig(live)), spoken.live, on => { set('live', on); again(); }),
        spoken.live && live.fields.map(field => fieldRow(live, field, spoken.configs, again))));
    }
    return out;
  }

  /** On-device recognition may need a language pack. The download starts only when the learner asks for it. */
  function onDeviceSetup(speech) {
    const outcome = h('p', { class: 'tutor-help', role: 'status', text: 'The browser may need to download a language pack once.' });
    const button = h('button', { type: 'button', class: 'btn', text: 'Prepare on-device recognition', async onclick() {
      if (button.getAttribute('aria-disabled') === 'true') return;
      button.setAttribute('aria-disabled', 'true');
      outcome.textContent = 'Preparing. A download can take a few minutes.';
      outcome.textContent = await speech.installOnDevice() ? 'Ready. Your speech stays on this device.' : 'This browser cannot recognize your language on the device. Choose "The browser decides" to use its speech service.';
      button.removeAttribute('aria-disabled');
    } });
    return [h('div', { class: 'tutor-buttons' }, button), outcome];
  }

  function privacySection(again) {
    const total = Object.keys(loadKeys()).length;
    return [
      h('h3', { text: 'Privacy and keys' }),
      h('p', { class: 'tutor-help', text: 'Nothing is sent until you send a message. Your browser talks to the provider directly; this site has no server that sees your messages or keys. Progress exports never contain keys.' }),
      h('div', { class: 'tutor-buttons' }, h('button', { type: 'button', class: 'btn', onclick() { wipeKeys(); again(); refresh(); announce('All keys are removed from this browser.'); } }, icon('trash', true), 'Wipe keys')),
      h('p', { class: 'tutor-help', text: total ? `${total === 1 ? 'One key is' : `${total} keys are`} saved ${remember ? 'on this device' : 'for this tab'}.` : 'No keys are saved.' })
    ];
  }

  /* ============================================================
     PUBLIC INTERFACE
     ============================================================ */

  /** Opens the drawer with a question. It is sent at once only when the answer comes from this computer. */
  function ask(text) {
    const question = String(text || '').trim();
    if (!open() || !question) return Promise.resolve(false);
    if (state.view !== 'chat') showView('chat');
    const adapter = currentAdapter();
    const { place } = kit().destination(adapter, configOf(adapter));
    if ((place === 'device' || place === 'computer') && !state.busy) return send(question);
    fill(question);
    ui.input.focus({ preventScroll: true });
    return Promise.resolve(false);
  }

  /** For contributors and tests: Tutor.configure({ provider: 'mock', config: { reply: '...' } }). */
  function configure({ provider, config, key, voice } = {}) {
    const current = getPrefs();
    withdrawCard();
    if (provider && kit().get(provider)) current.provider = provider;
    if (config) current.configs[current.provider] = { ...(current.configs[current.provider] || {}), ...config };
    if (voice) Object.assign(current.voice, voice);
    if (key !== undefined) setKey(slotOf(currentAdapter()), key);
    savePrefs();
    if (ui) { if (!state.messages.length) renderLog(); refreshContext(); }
  }

  win.Tutor = {
    open, close, toggle, ask, isConfigured, configure,
    isOpen: () => state.open,
    assertNoSecrets, wipeKeys, renderMarkdown, speakers, speakAs, openVoiceSettings
  };
})();
