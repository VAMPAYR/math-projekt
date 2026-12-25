/* LessonLibrary: lesson card specs, on-demand loading, validation, and the automatic compiler.
   Contract: docs/widget-sdk.md section 5. Everything except load() is pure and runs without a DOM. */
(function (root) {
  'use strict';

  const doc = typeof document !== 'undefined' ? document : null;
  const specs = new Map();
  const loads = new Map();
  const keyOf = (moduleId, topicId) => `${moduleId}::${topicId}`;
  const isObject = value => !!value && typeof value === 'object' && !Array.isArray(value);
  const isText = value => typeof value === 'string' && value.trim().length > 0;

  /* ============================================================
     Text helpers shared with the runner
     ============================================================ */
  const MATH = /\$\$[\s\S]*?\$\$|\$(?:\\\$|[^$])+?\$/g;
  const BLOCK_TAG = /<\/?(?:p|li|ul|ol|div|td|tr|table|h[1-6]|br)\b/i;

  /* Plain words in a string. A formula and a listing of code count as one word each; figures and optional expansions count as none. */
  function wordCount(html) {
    return String(html || '')
      .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
      .replace(/<pre\b[\s\S]*?<\/pre>|<code\b[\s\S]*?<\/code>/gi, ' x ')
      .replace(MATH, m => (BLOCK_TAG.test(m) ? m : ' x '))
      .replace(/<[^<>]+>/g, ' ')
      .replace(/&[a-z#0-9]+;/gi, 'x')
      .split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
  }

  function plainText(html) {
    return String(html || '').replace(/<svg[\s\S]*?<\/svg>/gi, ' ').replace(/<\/(?:p|li|div|h\d|tr)>/gi, ' ')
      .replace(/<[a-zA-Z/][^<>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ').trim();
  }

  function hash(text) {
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
    return h >>> 0;
  }

  /* Reads a typed answer: 12, -3/4, 1.5e-3, 3×10^8, 5√2, √3/2, 2π/3. Sums are refused, because
     typing the unevaluated expression is not an answer. Returns null when the text is not a number. */
  function parseNumber(input) {
    if (typeof input === 'number') return Number.isFinite(input) ? input : null;
    let text = String(input === undefined || input === null ? '' : input).trim().toLowerCase();
    if (!text || /[\d.]\s+[\d.]/.test(text)) return null;
    text = text.replace(/^\$|\$$/g, '').replace(/\\left|\\right/g, '').replace(/[\u2212\u2013]/g, '-').replace(/\\d?frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)')
      .replace(/\\?sqrt\{([^{}]+)\}/g, '√($1)').replace(/\\?sqrt/g, '√').replace(/\\?pi/g, 'π').replace(/\\(?:times|cdot)/g, '*')
      .replace(/[×·]/g, '*').replace(/\s+/g, '').replace(/(\d),(?=\d{3}(?:\D|$))/g, '$1');
    let sign = 1;
    const head = text.match(/^([+-]?)\(([^()]*)\)$/);
    if (head) text = head[1] + head[2];
    if (/^[+-]/.test(text)) { if (text[0] === '-') sign = -1; text = text.slice(1); }
    const parts = text.split('/');
    if (parts.length > 2) return null;
    const values = parts.map(product);
    if (values.some(v => v === null) || values[1] === 0) return null;
    const value = sign * (values.length === 2 ? values[0] / values[1] : values[0]);
    return Number.isFinite(value) ? value : null;
  }

  function product(text) {
    let rest = text.replace(/^\(([^()]*)\)$/, '$1');
    if (!rest) return null;
    let value = 1;
    let first = true;
    while (rest) {
      if (!first && rest[0] === '*') rest = rest.slice(1);
      const m = rest.match(/^(?:10\^\(?([+-]?\d+)\)?|(\d+(?:\.\d*)?(?:e[+-]?\d+)?|\.\d+(?:e[+-]?\d+)?)|(π)|√(?:\((\d+(?:\.\d+)?)\)|(\d+(?:\.\d+)?)))/);
      if (!m) return null;
      if (m[1] !== undefined) value *= Math.pow(10, Number(m[1]));
      else if (m[2] !== undefined) value *= Number(m[2]);
      else if (m[3]) value *= Math.PI;
      else value *= Math.sqrt(Number(m[4] === undefined ? m[5] : m[4]));
      rest = rest.slice(m[0].length);
      first = false;
      if (rest && !/^[*√π]/.test(rest)) return null;
    }
    return value;
  }

  const closeTo = (a, b, tolerance) => Math.abs(a - b) <= (tolerance > 0 ? tolerance : 0) + 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

  /* Display order for options. Authors tend to write the correct option first, so the order is shuffled.
     The same seed gives the same order; a new visit brings a new seed, so nobody can answer from the place of an option.
     A sorted list of numbers stays sorted and runs up or down, unless its middle would never move. A short option about the others, such as "Both" or
     "None of the above", stays at the end. A list keeps the authored order when an option names another one by its letter. */
  const ABOUT_OTHERS = /^\W*(?:both|neither|none|all of|any of)(?:\s+\S+){0,3}$|\bof the above\b/i;
  const NAMES_LETTER = /\boptions? [a-f]\b|\b(?:[Bb]oth|[Nn]either|[Ee]ither) \(?[A-F]\)? (?:and|n?or) \(?[A-F]\b/;
  const newVisit = () => Math.random().toString(36).slice(2, 10);
  /* A pseudorandom generator (xorshift). Each call gives a number from 0 up to 1, and the same seed always gives the same row. */
  function random(seed) {
    let state = hash(String(seed)) || 1;
    const next = () => { state ^= state << 13; state ^= state >>> 17; state ^= state << 5; return (state >>> 0) / 4294967296; };
    next();
    return next;
  }
  function displayOrder(count, seed, options) {
    const order = Array.from({ length: count }, (_, i) => i);
    const next = random(seed);
    const raw = options && options.map(o => String(isObject(o) ? o.text : o));
    const texts = raw && raw.map(plainText);
    if (texts) {
      if (texts.some(t => NAMES_LETTER.test(t))) return order;
      const numbers = texts.map(t => parseNumber(t));
      if (count % 2 === 0 && numbers.every(n => n !== null) && (numbers.every((n, i) => !i || n > numbers[i - 1]) || numbers.every((n, i) => !i || n < numbers[i - 1]))) return next() < 0.5 ? order : order.reverse();
    }
    for (let i = count - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const last = i => !!texts && ABOUT_OTHERS.test(texts[i]) && !raw[i].includes('<code'); /* None is also a value in Python. */
    return order.filter(i => !last(i)).concat(order.filter(last).sort((a, b) => a - b));
  }

  /* ============================================================
     Validation
     ============================================================ */
  const SHARED = ['id', 'type', 'title', 'body', 'figure', 'film', 'more', 'say', 'sayWhy'];
  const ANSWERED = ['question', 'answer', 'hint', 'reveal', 'difficulty', 'source'];
  const TYPES = {
    discover: ANSWERED,
    predict: ANSWERED.concat('then'),
    idea: [],
    check: ANSWERED.concat('confidence', 'then'),
    define: ['term', 'symbol', 'statement', 'hypotheses'],
    counterexample: ANSWERED.concat('claim', 'drops'),
    limits: ANSWERED.concat('tests'),
    derive: ['steps'],
    recap: ['points']
  };
  const KINDS = {
    choice: ['options', 'keepOrder'],
    multi: ['options', 'keepOrder'],
    number: ['accept', 'tolerance', 'unit', 'feedback', 'verify', 'placeholder'],
    manipulate: ['goal', 'prompt', 'solution'],
    order: ['items', 'feedback'],
    slots: ['template', 'tiles', 'solution', 'also', 'feedback'],
    estimate: ['min', 'max', 'step', 'value', 'tolerance', 'unit', 'verify']
  };
  const FIGURE_FIELDS = ['widget', 'params', 'controls', 'readout', 'caption', 'locked', 'html'];
  const LIMITS = {
    cards: [8, 16], objective: 32, title: 12, body: 80, question: 60, option: 32, feedback: 45, hint: 45, reveal: 110,
    statement: 80, hypothesis: 24, step: 60, why: 60, test: 45, point: 32, caption: 40, prompt: 30, more: 140, claim: 45, drops: 45, say: 75, sayWhy: 50
  };
  const COMMANDS = 'frac|dfrac|sqrt|times|cdot|theta|alpha|beta|gamma|delta|lambda|sigma|omega|phi|psi|rho|mu|tau|partial|nabla|infty|int|sum|prod|vec|mathbf|mathrm|text|left|right|langle|rangle|leq|geq|neq|approx|hbar|begin|end';
  const BARE_COMMAND = new RegExp(`(?<![\\\\a-zA-Z])(?:${COMMANDS})(?![a-zA-Z])`);
  const LOST_ESCAPE = /[\x00-\x08\x0b\x0c\x0e-\x1f]|(?<![\\a-zA-Z])(?:rac\{|imes\b|heta\b|ext\{|abla\b|artial\b|egin\{)/;
  const VOID = /^(?:br|hr|img|wbr|input|col)$/i;

  /* Every TeX or markup problem in one string. */
  function textProblems(text) {
    const found = [];
    if (LOST_ESCAPE.test(text)) found.push('a TeX command lost its backslash; use String.raw');
    const prose = text.replace(/<svg[\s\S]*?<\/svg>/gi, ' ').replace(MATH, ' ');
    if (prose.replace(/\\\$/g, '').includes('$')) found.push('unbalanced $ delimiter');
    const outside = prose.match(new RegExp(`\\\\(?:${COMMANDS}|pi|in|to|pm|quad|ne|le|ge)(?![a-zA-Z])`));
    if (outside) found.push(`TeX command ${outside[0]} sits outside $...$`);
    (text.match(MATH) || []).forEach(segment => {
      const tex = segment.replace(/^\$+|\$+$/g, '');
      const short = segment.length > 60 ? `${segment.slice(0, 57)}...` : segment;
      if (/[^\s\\{(]<|<[^\s]|[^\s\\{(]>|>[^\s]/.test(tex)) found.push(`put spaces around < and > in ${short}`);
      const bare = tex.replace(/\\(?:text|textbf|textit|mathrm|operatorname\*?|mbox)\{[^{}]*\}/g, ' ');
      const lost = bare.replace(/\\(?:begin|end)\{[^{}]*\}/g, ' ').match(BARE_COMMAND);
      if (lost) found.push(`"${lost[0]}" has no backslash in ${short}`);
      const words = bare.replace(/\\[a-zA-Z]+/g, ' ').match(/[a-zA-Z]{3,}\s+[a-zA-Z]{3,}/);
      if (words && !lost) found.push(`prose between dollar signs in ${short}; write USD or \\$ for currency`);
      let depth = 0;
      let broken = false;
      tex.replace(/\\[{}]/g, '').split('').forEach(ch => { if (ch === '{') depth++; if (ch === '}' && --depth < 0) broken = true; });
      if (depth !== 0 || broken) found.push(`unbalanced braces in ${short}`);
      if ((tex.match(/\\left(?![a-zA-Z])/g) || []).length !== (tex.match(/\\right(?![a-zA-Z])/g) || []).length) found.push(`\\left without \\right in ${short}`);
    });
    if (/<script\b/i.test(prose) || /<[^<>]+\son\w+\s*=/i.test(prose)) found.push('scripts and inline event handlers are not allowed');
    const stack = [];
    let stray = null;
    prose.replace(/<(\/?)([a-zA-Z][\w-]*)([^<>]*)>/g, (_, closing, tag, rest) => {
      if (VOID.test(tag) || /\/$/.test(rest)) return '';
      if (!closing) stack.push(tag.toLowerCase());
      else if (stack[stack.length - 1] === tag.toLowerCase()) stack.pop();
      else if (!stray) stray = tag;
      return '';
    });
    if (stray || stack.length) found.push(`unbalanced HTML tag <${stray || stack[stack.length - 1]}>`);
    return found;
  }

  /* Accepts the MathWidgets global, a Map, an array of definitions or ids, or a plain object keyed by id. */
  function widgetLookup(registry) {
    if (!registry) return null;
    if (Array.isArray(registry)) return id => registry.find(w => w === id || (w && w.id === id)) || null;
    if (typeof registry.get === 'function') return id => { try { return registry.get(id) || null; } catch (error) { return null; } };
    if (typeof registry.has === 'function') return id => (registry.has(id) ? { id } : null);
    return id => (Object.prototype.hasOwnProperty.call(registry, id) ? registry[id] : null);
  }

  function validate(spec, registry) {
    const errors = [];
    const lookup = widgetLookup(registry);
    if (!isObject(spec)) return ['spec: expected an object'];
    const compiled = spec.compiled === true;
    const add = (where, message) => errors.push(`${where}: ${message}`);

    const unknown = (object, allowed, where) => Object.keys(object).forEach(k => { if (!allowed.includes(k)) add(where, `unknown field "${k}"`); });
    const text = (value, where, limit, required = true) => {
      if (value === undefined || value === null) { if (required) add(where, 'is required'); return; }
      if (!isText(value)) { add(where, 'must be non-empty text'); return; }
      const count = wordCount(value);
      /* A compiled card may keep a whole list or table; authored cards never need to. */
      const allowed = compiled && /<(?:ul|ol|table)\b/i.test(value) ? Math.round(limit * 1.75) : limit;
      if (count > allowed) add(where, `${count} words; the limit is ${allowed}`);
      textProblems(value).forEach(p => add(where, p));
    };
    /* A script holds the words as they are spoken, so it has no formulas and no markup. */
    const script = (value, where, limit) => {
      if (value === undefined) return;
      if (!isText(value)) { add(where, 'must be non-empty text'); return; }
      const odd = value.match(/[^\p{L}\d\s.,;:?!'"()-]/u);
      if (odd) add(where, `write "${odd[0]}" as a word; a script is spoken`);
      const count = wordCount(value);
      if (count > limit) add(where, `${count} words; the limit is ${limit}`);
    };
    const texts = (value, where, limit, min, max) => {
      if (!Array.isArray(value)) { add(where, 'must be a list'); return []; }
      if (value.length < min || value.length > max) add(where, `needs ${min} to ${max} entries, has ${value.length}`);
      return value;
    };

    unknown(spec, ['objective', 'minutes', 'cards', 'compiled', 'also'], 'spec');
    text(spec.objective, 'objective', LIMITS.objective);
    if (!(Number.isFinite(spec.minutes) && spec.minutes >= 1 && spec.minutes <= 30)) add('minutes', 'must be a number from 1 to 30');
    if (!Array.isArray(spec.cards)) { add('cards', 'must be a list'); return errors; }
    const cards = spec.cards;
    if (cards.length < LIMITS.cards[0] || cards.length > LIMITS.cards[1]) add('cards', `needs ${LIMITS.cards[0]} to ${LIMITS.cards[1]} cards, has ${cards.length}`);
    if (cards[0] && !['discover', 'predict'].includes(cards[0].type)) add('card 1', 'a lesson opens with a discover or predict card');
    if (cards.length && cards[cards.length - 1].type !== 'recap') add(`card ${cards.length}`, 'a lesson ends with a recap card');
    if (cards.filter(c => c && c.type === 'check').length < 2) add('cards', 'needs at least 2 check cards');
    if (!compiled && new Set(cards.filter(c => c && isObject(c.answer)).map(c => c.answer.kind)).size < 3) add('cards', 'needs at least 3 different answer kinds');
    const ids = new Set();
    let reading = 0;

    cards.forEach((card, i) => {
      const at = `card ${i + 1}`;
      if (!isObject(card)) { add(at, 'must be an object'); return; }
      if (!Object.prototype.hasOwnProperty.call(TYPES, card.type)) { add(at, `unknown card type "${card.type}"`); return; }
      const where = `${at} (${card.type})`;
      unknown(card, SHARED.concat(TYPES[card.type]), where);
      if (card.id !== undefined) {
        if (!/^[a-z0-9][a-z0-9-]*$/.test(card.id)) add(`${where}.id`, 'use lowercase letters, digits, and hyphens');
        if (ids.has(card.id)) add(`${where}.id`, `repeats "${card.id}"`);
        ids.add(card.id);
      }
      reading = (card.type === 'idea' || card.type === 'define') ? reading + 1 : 0;
      if (reading === 3) add(where, 'three reading cards in a row; put a question between them');
      text(card.title, `${where}.title`, LIMITS.title, !isText(card.question));
      if (/<(?:p|div|ul|ol|table)\b/i.test(card.title || '')) add(`${where}.title`, 'use inline text only');
      text(card.body, `${where}.body`, LIMITS.body, card.type === 'idea');
      script(card.say, `${where}.say`, LIMITS.say);
      script(card.sayWhy, `${where}.sayWhy`, LIMITS.sayWhy);
      if (card.more !== undefined) {
        if (!isObject(card.more)) add(`${where}.more`, 'must be { title, body }');
        else {
          unknown(card.more, ['title', 'body'], `${where}.more`);
          text(card.more.title, `${where}.more.title`, LIMITS.title);
          text(card.more.body, `${where}.more.body`, LIMITS.more);
        }
      }
      if (card.film !== undefined) {
        if (typeof card.film !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(card.film)) add(`${where}.film`, 'must be the name of a film, such as "area-rate"');
        if (card.figure !== undefined) add(`${where}.film`, 'a card shows a film or a figure, not both');
        if (card.answer !== undefined) add(`${where}.film`, 'a film belongs on a card without a question');
      }
      const widget = card.figure === undefined ? null : figure(card.figure, `${where}.figure`);
      if (TYPES[card.type].includes('answer')) answered(card, where, widget);
      if (card.type === 'define') {
        text(card.term, `${where}.term`, LIMITS.title);
        text(card.symbol, `${where}.symbol`, LIMITS.title, false);
        text(card.statement, `${where}.statement`, LIMITS.statement);
        if (card.hypotheses !== undefined) texts(card.hypotheses, `${where}.hypotheses`, 0, 1, 5).forEach((h, k) => text(h, `${where}.hypotheses[${k}]`, LIMITS.hypothesis));
      }
      if (card.type === 'counterexample') {
        text(card.claim, `${where}.claim`, LIMITS.claim, false);
        text(card.drops, `${where}.drops`, LIMITS.drops);
      }
      if (card.type === 'limits') {
        texts(card.tests, `${where}.tests`, 0, 1, 5).forEach((t, k) => {
          const spot = `${where}.tests[${k}]`;
          if (!isObject(t)) { add(spot, 'must be { name, result }'); return; }
          unknown(t, ['name', 'result'], spot);
          text(t.name, `${spot}.name`, LIMITS.title);
          text(t.result, `${spot}.result`, LIMITS.test);
        });
      }
      if (card.type === 'derive') {
        texts(card.steps, `${where}.steps`, 0, 2, 8).forEach((s, k) => {
          const spot = `${where}.steps[${k}]`;
          if (!isObject(s)) { add(spot, 'must be { tex or text, why }'); return; }
          unknown(s, ['tex', 'text', 'why', 'label', 'ask', 'say'], spot);
          script(s.say, `${spot}.say`, LIMITS.sayWhy);
          if (!isText(s.tex) && !isText(s.text)) add(spot, 'needs tex or text');
          if (isText(s.tex)) {
            if (s.tex.includes('$')) add(`${spot}.tex`, 'write TeX without $; use text for a sentence');
            else textProblems(`$${s.tex}$`).forEach(p => add(`${spot}.tex`, p));
          }
          text(s.text, `${spot}.text`, LIMITS.step, false);
          text(s.why, `${spot}.why`, LIMITS.why, !compiled);
          text(s.label, `${spot}.label`, LIMITS.title, false);
          text(s.ask, `${spot}.ask`, LIMITS.prompt * 2, false);
        });
      }
      if (card.type === 'recap') texts(card.points, `${where}.points`, 0, 2, 6).forEach((p, k) => text(p, `${where}.points[${k}]`, LIMITS.point));
    });

    /* Returns the widget definition when the registry knows it. */
    function figure(fig, where) {
      if (!isObject(fig)) { add(where, 'must be an object'); return null; }
      unknown(fig, FIGURE_FIELDS, where);
      text(fig.caption, `${where}.caption`, LIMITS.caption, false);
      if (fig.html !== undefined) {
        if (fig.widget) add(where, 'use widget or html, not both');
        if (!isText(fig.html)) add(`${where}.html`, 'must be markup');
        return null;
      }
      if (!isText(fig.widget)) { add(`${where}.widget`, 'needs a widget id'); return null; }
      if (fig.params !== undefined && !isObject(fig.params)) add(`${where}.params`, 'must be an object');
      if (fig.controls !== undefined && !Array.isArray(fig.controls)) add(`${where}.controls`, 'must be a list of parameter keys');
      if (!lookup) return null;
      const def = lookup(fig.widget);
      if (!def) { add(`${where}.widget`, `unknown widget "${fig.widget}"`); return null; }
      if (isObject(def.params)) {
        Object.keys(isObject(fig.params) ? fig.params : {}).forEach(k => {
          const p = def.params[k];
          const v = fig.params[k];
          if (!p) add(`${where}.params`, `"${fig.widget}" has no parameter "${k}"`);
          else if (typeof v === 'number' && ((Number.isFinite(p.min) && v < p.min) || (Number.isFinite(p.max) && v > p.max))) add(`${where}.params.${k}`, `${v} is outside ${p.min} to ${p.max}`);
        });
      }
      if (Array.isArray(def.controls) && Array.isArray(fig.controls)) {
        const known = def.controls.flatMap(c => [c.id, c.key]).filter(Boolean);
        fig.controls.forEach(k => {
          if (isObject(k)) { if (!k.type || !k.label || !isObject(def.params) || !(k.key in def.params)) add(`${where}.controls`, 'an extra control needs type, label, and the key of a parameter'); }
          else if (!known.includes(k)) add(`${where}.controls`, `"${fig.widget}" has no control "${k}"`);
        });
      }
      return isObject(def) ? def : null;
    }

    function stateKeys(def) {
      if (!def || !isObject(def.params)) return null;
      const defaults = {};
      Object.keys(def.params).forEach(k => { defaults[k] = def.params[k] && def.params[k].default; });
      let derived = {};
      if (typeof def.derive === 'function') { try { derived = def.derive(defaults) || {}; } catch (error) { return null; } }
      return Object.keys(defaults).concat(Object.keys(derived));
    }

    function goal(g, where, def) {
      if (!isObject(g)) { add(where, 'must be a goal object'); return; }
      const forms = ['state', 'all', 'any', 'named'].filter(k => g[k] !== undefined);
      if (forms.length !== 1) { add(where, 'needs exactly one of state, all, any, named'); return; }
      if (forms[0] === 'named') {
        unknown(g, ['named'], where);
        if (def && !(isObject(def.goals) && def.goals[g.named])) add(where, `"${def.id}" has no goal named "${g.named}"`);
        return;
      }
      if (forms[0] !== 'state') {
        unknown(g, [forms[0]], where);
        if (!Array.isArray(g[forms[0]]) || !g[forms[0]].length) add(where, `${forms[0]} needs a list of goals`);
        else g[forms[0]].forEach((part, k) => goal(part, `${where}.${forms[0]}[${k}]`, def));
        return;
      }
      unknown(g, ['state', 'near', 'tolerance', 'between', 'is'], where);
      const tests = ['near', 'between', 'is'].filter(k => g[k] !== undefined);
      if (tests.length !== 1) add(where, 'needs exactly one of near, between, is');
      if (g.near !== undefined && !Number.isFinite(g.near)) add(where, 'near must be a number');
      if (g.near !== undefined && !(Number.isFinite(g.tolerance) && g.tolerance > 0)) add(where, 'near needs a tolerance above 0');
      if (g.between !== undefined && !(Array.isArray(g.between) && g.between.length === 2 && g.between[0] < g.between[1])) add(where, 'between needs [low, high]');
      const keys = stateKeys(def);
      if (keys && !keys.includes(g.state)) add(where, `"${def.id}" has no state "${g.state}"`);
      const p = def && isObject(def.params) ? def.params[g.state] : null;
      if (p && Number.isFinite(g.near) && ((Number.isFinite(p.min) && g.near < p.min) || (Number.isFinite(p.max) && g.near > p.max))) add(where, `near ${g.near} is outside ${p.min} to ${p.max}`);
    }

    /* The independent computation must agree with the authored answer. */
    function verified(answer, values, where, tolerance) {
      let value;
      try { value = answer.verify(); } catch (error) { add(where, `verify threw: ${error.message}`); return; }
      if (typeof value !== 'number' || !Number.isFinite(value)) { add(where, `verify returned ${value}`); return; }
      const ok = v => closeTo(v, value, tolerance);
      if (compiled ? !values.some(ok) : !values.every(ok)) add(where, `the answer is ${values.join(' or ')} but verify gives ${value} (tolerance ${tolerance || 0})`);
    }

    function answered(card, where, def) {
      const needed = card.type === 'check' || card.type === 'predict';
      text(card.question, `${where}.question`, LIMITS.question, false);
      text(card.hint, `${where}.hint`, LIMITS.hint, false);
      const parts = Array.isArray(card.reveal) ? card.reveal : card.reveal === undefined ? [] : [card.reveal];
      parts.forEach((part, k) => text(part, `${where}.reveal${parts.length > 1 ? `[${k}]` : ''}`, LIMITS.reveal));
      if (card.difficulty !== undefined && !['easy', 'medium', 'hard'].includes(card.difficulty)) add(`${where}.difficulty`, 'must be easy, medium, or hard');
      if (card.source !== undefined) {
        if (!isObject(card.source) || !isText(card.source.field) || !Number.isInteger(card.source.index) || card.source.index < 0) add(`${where}.source`, 'must be { field, index }');
      }
      if (card.then !== undefined) {
        if (!isObject(card.then) || !isObject(card.then.set)) add(`${where}.then`, 'must be { set, animate }');
        else {
          unknown(card.then, ['set', 'animate'], `${where}.then`);
          if (!card.figure || !card.figure.widget) add(`${where}.then`, 'needs a widget figure');
          if (def && isObject(def.params)) Object.keys(card.then.set).forEach(k => { if (!def.params[k]) add(`${where}.then`, `"${def.id}" has no parameter "${k}"`); });
        }
      }
      if (card.answer === undefined) { if (needed) add(`${where}.answer`, 'is required'); return; }
      const a = card.answer;
      const spot = `${where}.answer`;
      if (!isObject(a)) { add(spot, 'must be an object'); return; }
      if (!Object.prototype.hasOwnProperty.call(KINDS, a.kind)) { add(spot, `unknown answer kind "${a.kind}"`); return; }
      unknown(a, ['kind'].concat(KINDS[a.kind]), spot);
      if (!parts.length) add(`${where}.reveal`, 'is required when a card has an answer');

      if (a.kind === 'choice' || a.kind === 'multi') {
        const options = texts(a.options, `${spot}.options`, 0, a.kind === 'choice' ? 2 : 3, 8);
        const right = options.filter(o => isObject(o) && o.correct === true).length;
        if (a.kind === 'choice' && right !== 1) add(`${spot}.options`, `needs exactly 1 correct option, has ${right}`);
        if (a.kind === 'multi' && (right < 1 || right === options.length)) add(`${spot}.options`, 'needs at least 1 correct and 1 incorrect option');
        const seen = new Set();
        options.forEach((o, k) => {
          const own = `${spot}.options[${k}]`;
          if (!isObject(o)) { add(own, 'must be { text, correct, feedback }'); return; }
          unknown(o, ['text', 'correct', 'feedback', 'say'], own);
          script(o.say, `${own}.say`, LIMITS.sayWhy);
          text(o.text, `${own}.text`, LIMITS.option);
          if (seen.has(o.text)) add(own, 'repeats another option');
          seen.add(o.text);
          if (o.correct !== true && !isText(o.feedback)) add(own, 'a wrong option needs feedback that names the slip');
          else text(o.feedback, `${own}.feedback`, LIMITS.feedback, false);
        });
      }
      if (a.kind === 'number') {
        const accept = texts(a.accept, `${spot}.accept`, 0, 1, 8);
        const values = accept.map(parseNumber);
        accept.forEach((v, k) => { if (values[k] === null) add(`${spot}.accept[${k}]`, `${JSON.stringify(v)} is not a number`); });
        if (a.tolerance !== undefined && !(Number.isFinite(a.tolerance) && a.tolerance >= 0)) add(`${spot}.tolerance`, 'must be 0 or more');
        text(a.unit, `${spot}.unit`, 6, false);
        if (a.feedback !== undefined) {
          if (!isObject(a.feedback)) add(`${spot}.feedback`, 'must map an answer to a message');
          else Object.keys(a.feedback).forEach(k => {
            const v = parseNumber(k);
            if (v === null) add(`${spot}.feedback`, `key "${k}" is not a number`);
            else if (values.some(x => x !== null && closeTo(x, v, a.tolerance))) add(`${spot}.feedback`, `key "${k}" is an accepted answer`);
            text(a.feedback[k], `${spot}.feedback["${k}"]`, LIMITS.feedback);
          });
        }
        if (typeof a.verify === 'function') verified(a, values.filter(v => v !== null), spot, a.tolerance);
        else if (a.verify !== undefined) add(`${spot}.verify`, 'must be a function');
        else if (!compiled) add(`${spot}.verify`, 'numeric answers need verify: () => an independent computation from the givens');
      }
      if (a.kind === 'manipulate') {
        text(a.prompt, `${spot}.prompt`, LIMITS.prompt);
        if (card.title && card.question) add(spot, 'a figure task says what to do in answer.prompt; a question beside it cannot be answered');
        if (!card.figure || !card.figure.widget) add(spot, 'manipulate needs a widget figure on the card');
        else if (card.figure.locked === true) add(spot, 'the figure is locked, so the goal cannot be reached');
        goal(a.goal, `${spot}.goal`, def);
        if (a.solution !== undefined) {
          if (!isObject(a.solution) || !Object.keys(a.solution).length) add(`${spot}.solution`, 'must be an object of parameter values');
          else if (def && def.params) Object.keys(a.solution).forEach(k => { if (!(k in def.params)) add(`${spot}.solution`, `unknown parameter "${k}" of ${card.figure.widget}`); });
        }
      }
      if (a.kind === 'order') {
        const items = texts(a.items, `${spot}.items`, 0, 3, 7);
        if (new Set(items).size !== items.length) add(`${spot}.items`, 'repeats an item');
        items.forEach((item, k) => text(item, `${spot}.items[${k}]`, LIMITS.option + 13));
        if (a.feedback !== undefined) Object.keys(a.feedback).forEach(k => {
          if (!(Number(k) >= 0 && Number(k) < items.length)) add(`${spot}.feedback`, `index ${k} is out of range`);
          text(a.feedback[k], `${spot}.feedback[${k}]`, LIMITS.feedback);
        });
      }
      if (a.kind === 'slots') {
        const solution = texts(a.solution, `${spot}.solution`, 0, 1, 6);
        const tiles = texts(a.tiles, `${spot}.tiles`, 0, 2, 10);
        text(a.template, `${spot}.template`, LIMITS.body);
        tiles.forEach((t, k) => text(t, `${spot}.tiles[${k}]`, 8));
        solution.forEach((_, k) => {
          const uses = String(a.template).split(`{${k}}`).length - 1;
          if (uses !== 1) add(`${spot}.template`, uses ? `{${k}} appears ${uses} times; write a literal exponent as ^${k} or ^{ ${k} }` : `slot {${k}} is missing`);
        });
        [solution].concat(Array.isArray(a.also) ? a.also : []).forEach((fill, f) => {
          const own = f ? `${spot}.also[${f - 1}]` : `${spot}.solution`;
          if (!Array.isArray(fill) || fill.length !== solution.length) { add(own, `needs ${solution.length} entries`); return; }
          const pool = tiles.slice();
          fill.forEach(t => { const k = pool.indexOf(t); if (k < 0) add(own, `"${t}" is not among the remaining tiles`); else pool.splice(k, 1); });
        });
        if (a.feedback !== undefined) Object.keys(a.feedback).forEach(k => {
          const [slot, ...tile] = k.split(':');
          if (!(Number(slot) >= 0 && Number(slot) < solution.length) || !tiles.includes(tile.join(':'))) add(`${spot}.feedback`, `key "${k}" must be "slot:tile"`);
          text(a.feedback[k], `${spot}.feedback["${k}"]`, LIMITS.feedback);
        });
      }
      if (a.kind === 'estimate') {
        if (![a.min, a.max, a.value].every(Number.isFinite) || a.min >= a.max) { add(spot, 'needs numbers min < max and value'); return; }
        if (a.value < a.min || a.value > a.max) add(`${spot}.value`, `${a.value} is outside ${a.min} to ${a.max}`);
        if (!(a.tolerance > 0) || a.tolerance * 2 >= a.max - a.min) add(`${spot}.tolerance`, 'must be above 0 and below half the range');
        text(a.unit, `${spot}.unit`, 6, false);
        /* The learner sees value as the truth, so it must match verify to the precision it is written in. */
        const decimals = (String(a.value).split('.')[1] || '').length;
        if (typeof a.verify === 'function') verified(a, [a.value], spot, Math.min(a.tolerance || 0, 0.5 * Math.pow(10, -decimals)));
        else if (a.verify !== undefined) add(`${spot}.verify`, 'must be a function');
      }
    }
    return errors;
  }

  /* ============================================================
     Compiler: curriculum record to card lesson
     ============================================================ */

  /* Formulas and figures become single tokens while markup is parsed, so "<" inside TeX is never read as a tag. */
  function vault() {
    const kept = [];
    const keep = value => `\uE000${kept.push(value) - 1}\uE001`;
    return {
      hide: html => String(html || '')
        .replace(/<svg[\s\S]*?<\/svg>/gi, keep)
        .replace(MATH, m => (BLOCK_TAG.test(m) ? m : keep(cleanTex(m)))),
      show(html) {
        let out = html;
        while (/\uE000\d+\uE001/.test(out)) out = out.replace(/\uE000(\d+)\uE001/g, (_, i) => kept[Number(i)]);
        return out;
      }
    };
  }

  /* Curriculum formulas predate the spacing rule. */
  const cleanTex = m => m.replace(/&lt;|</g, '\\lt ').replace(/&gt;|>/g, '\\gt ').replace(/\\lt  /g, '\\lt ').replace(/\\gt  /g, '\\gt ');
  const cleanText = html => { const v = vault(); return v.show(v.hide(html)); };

  function parseHtml(hidden) {
    const top = { tag: null, attrs: '', children: [] };
    const stack = [top];
    const pattern = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^<>"'])*)>|[^<]+|</g;
    let m = pattern.exec(hidden);
    while (m) {
      const parent = stack[stack.length - 1];
      if (m[2]) {
        const tag = m[2].toLowerCase();
        if (m[1]) {
          const at = stack.map(n => n.tag).lastIndexOf(tag);
          if (at > 0) stack.length = at;
        } else {
          const node = { tag, attrs: m[3].replace(/\/$/, ''), children: [] };
          parent.children.push(node);
          if (!VOID.test(tag) && !/\/$/.test(m[3])) stack.push(node);
        }
      } else if (!m[0].startsWith('<!--')) parent.children.push({ text: m[0] === '<' ? '&lt;' : m[0] });
      m = pattern.exec(hidden);
    }
    return top;
  }

  const attrsOf = node => node.attrs.replace(/\s(?:on\w+|style)\s*=\s*(?:"[^"]*"|'[^']*')/gi, '').trimEnd();
  const inner = node => node.children.map(outer).join('');
  function outer(node) {
    if (node.text !== undefined) return node.text;
    const attrs = attrsOf(node);
    return VOID.test(node.tag) ? `<${node.tag}${attrs}>` : `<${node.tag}${attrs}>${inner(node)}</${node.tag}>`;
  }
  const hasClass = (node, name) => ((node.attrs || '').match(/\bclass\s*=\s*["']([^"']*)/) || ['', ''])[1].split(/\s+/).includes(name);
  const find = (node, test) => {
    for (const child of node.children || []) {
      if (child.tag && test(child)) return child;
      const deep = find(child, test);
      if (deep) return deep;
    }
    return null;
  };

  /* Sentences of a hidden string, split only where every inline tag is closed. */
  function sentences(hidden) {
    const out = [];
    let start = 0;
    const pattern = /([.?!])(?:<\/\w+>)*\s+(?=[A-Z\uE000<"'(])/g;
    let m = pattern.exec(hidden);
    while (m) {
      const piece = hidden.slice(start, m.index + m[0].length);
      const open = (piece.match(/<[a-zA-Z][^<>]*>/g) || []).filter(t => !/^<br/i.test(t)).length;
      const close = (piece.match(/<\/[a-zA-Z]+>/g) || []).length;
      if (open === close && !/(?:\b(?:e\.g|i\.e|vs|cf|eq|fig|approx|etc|no|st|dr)|\b[A-Z])\.\s*$/i.test(piece)) { out.push(piece.trim()); start = m.index + m[0].length; }
      m = pattern.exec(hidden);
    }
    if (hidden.slice(start).trim()) out.push(hidden.slice(start).trim());
    return out;
  }

  /* The leading sentences that fit within a word limit. */
  function clip(html, limit) {
    if (html === undefined || html === null) return html;
    const v = vault();
    const hidden = v.hide(html);
    if (wordCount(v.show(hidden)) <= limit) return v.show(hidden).trim();
    const tree = parseHtml(hidden);
    const flat = tree.children.some(n => n.tag && /^(?:p|div|ul|ol|table|h\d)$/.test(n.tag))
      ? tree.children.filter(n => n.tag).flatMap(n => (/^(?:ul|ol)$/.test(n.tag) ? n.children.filter(c => c.tag === 'li') : [n])).map(inner).join(' ')
      : hidden;
    let out = '';
    for (const s of sentences(flat)) {
      const next = out ? `${out} ${s}` : s;
      if (wordCount(v.show(next)) > limit) break;
      out = next;
    }
    if (!out) {
      /* One long sentence: keep whole clauses only. */
      const clauses = sentences(flat)[0].split(/(?<=[,;:])\s+/);
      for (const c of clauses) {
        const next = out ? `${out} ${c}` : c;
        if (wordCount(v.show(next)) > limit) break;
        out = next;
      }
      out = out.replace(/[,;:]$/, '.');
    }
    const shown = v.show(out).trim();
    return textProblems(shown).length ? '' : shown;
  }

  const htmlOf = value => (typeof value === 'string' ? value : isObject(value) ? value.html || value.content || '' : '');

  /* Concept markup as a flat list of blocks: { section, html, words, solid, figure, more }. */
  function toBlocks(html, v) {
    const blocks = [];
    let pendingFigure = null;
    const add = (section, hidden, solid) => {
      const block = { section, html: hidden.trim(), words: wordCount(v.show(hidden)), solid };
      if (!block.words) return;
      if (pendingFigure) { block.figure = pendingFigure; pendingFigure = null; }
      const last = blocks[blocks.length - 1];
      /* A lead-in such as "Three tests apply:" stays with the list it introduces. */
      if (last && last.section === section && solid && /:\s*(?:<\/\w+>\s*)*$/.test(last.html) && !last.solid) {
        last.html += block.html;
        last.words += block.words;
        last.solid = true;
        last.figure = last.figure || block.figure;
      } else blocks.push(block);
    };
    const walk = (node, section) => {
      let current = section;
      let loose = '';
      const flush = () => { if (loose.trim()) add(current, `<p>${loose.trim()}</p>`, false); loose = ''; };
      node.children.forEach(child => {
        if (child.text !== undefined || /^(?:strong|em|b|i|a|span|code|br|sub|sup)$/.test(child.tag)) { loose += outer(child); return; }
        flush();
        if (/^h[1-6]$/.test(child.tag)) { current = inner(child).trim(); return; }
        if (child.tag === 'details' || hasClass(child, 'why-box')) {
          const head = find(child, n => n.tag === 'summary' || hasClass(n, 'why-box-header'));
          const body = find(child, n => hasClass(n, 'why-box-body')) || { children: child.children.filter(n => n !== head) };
          const last = blocks[blocks.length - 1];
          if (last && !last.more) last.more = { title: head ? inner(head).trim() : 'Why?', body: inner(body).trim() };
          return;
        }
        if (hasClass(child, 'math-diagram') || child.tag === 'figure') {
          const caption = find(child, n => n.tag === 'figcaption');
          pendingFigure = { html: child.children.filter(n => n !== caption).map(outer).join('').trim(), caption: caption ? inner(caption).trim() : undefined };
          return;
        }
        if (hasClass(child, 'math-diagram-label')) { if (pendingFigure) pendingFigure.caption = inner(child).trim(); return; }
        if (child.tag === 'p') { add(current, outer(child), false); return; }
        if (/^(?:ul|ol|table)$/.test(child.tag) || hasClass(child, 'math-block')) { add(current, outer(child), true); return; }
        walk(child, current);
      });
      flush();
    };
    walk(parseHtml(v.hide(html)), '');
    if (pendingFigure && blocks.length) blocks[blocks.length - 1].figure = pendingFigure;
    return blocks;
  }

  /* Chunks of at most about 80 words that never cut a list, table, figure, or sentence. */
  function toChunks(html, v, limit) {
    const pieces = [];
    toBlocks(html, v).forEach(block => {
      if (block.words <= limit || block.solid) { pieces.push(block); return; }
      const body = block.html.replace(/^<p[^<>]*>|<\/p>$/g, '');
      const parts = Math.ceil(block.words / (limit - 8));
      const target = block.words / parts;
      let text = '';
      let first = true;
      const push = () => {
        if (!text) return;
        pieces.push({ section: block.section, html: `<p>${text}</p>`, words: wordCount(v.show(text)), figure: first ? block.figure : undefined });
        first = false;
        text = '';
      };
      sentences(body).forEach(s => {
        const next = text ? `${text} ${s}` : s;
        if (text && (wordCount(v.show(next)) > limit || wordCount(v.show(text)) >= target)) { push(); text = s; } else text = next;
      });
      push();
      if (block.more) pieces[pieces.length - 1].more = block.more;
    });
    const chunks = [];
    pieces.forEach(piece => {
      const last = chunks[chunks.length - 1];
      if (last && last.section === piece.section && last.words + piece.words <= limit && !(last.figure && piece.figure) && !(last.more && piece.more)) {
        last.html += piece.html;
        last.words += piece.words;
        last.figure = last.figure || piece.figure;
        last.more = last.more || piece.more;
      } else chunks.push(Object.assign({}, piece));
    });
    return chunks.filter(c => c.words <= limit * 1.6);
  }

  const STOP = new Set('about above after again also because been before being between both does each even every find from give given gives have here into just like more most must only other over same shows some such than that their them then there these they this those through under using value what when where which while with without would your number equal equals following question answer choice option correct statement strategy exactly'.split(' '));
  function stems(html) {
    const text = plainText(html).toLowerCase().replace(/\\[a-z]+/g, ' ');
    return new Set((text.match(/[a-z]{4,}/g) || []).filter(w => !STOP.has(w)).map(w => w.replace(/(?:ies|es|s|ing|ed)$/, '').slice(0, 9)));
  }
  function affinity(a, b) {
    let shared = 0;
    b.forEach(w => { if (a.has(w)) shared++; });
    return shared / Math.sqrt(Math.max(4, b.size));
  }

  const FALLBACK_TITLES = ['The main idea', 'Look closer', 'One step further', 'Put it to work', 'The full picture', 'Keep this in view'];
  const RANK = { easy: 0, medium: 1, hard: 2 };
  const tidy = html => String(html || '').replace(/^\s*<p>([\s\S]*)<\/p>\s*$/, (all, body) => (/<\/?p\b/.test(body) ? all : body)).trim();
  const stripPrefix = title => String(title || '').replace(/^\s*(?:puzzle|hook|start here|challenge|question|think|example(?:\s*\d+)?|scenario)\s*:\s*/i, '').trim();
  const heading = (title, fallback) => {
    const text = cleanText(stripPrefix(tidy(title)));
    return text && wordCount(text) <= LIMITS.title && !textProblems(text).length ? text : fallback;
  };
  const asMath = symbol => {
    const text = String(symbol || '').trim();
    if (!text) return undefined;
    return text.includes('$') ? cleanText(text) : /[\\^_=<>|]/.test(text) ? cleanTex(`$${text}$`) : text;
  };

  /* A question card from one practice item, or null when the item does not fit a card. */
  function questionFrom(field, item, index, topic) {
    if (!isObject(item)) return null;
    const usable = (html, limit) => { const t = cleanText(tidy(html)); return isText(t) && wordCount(t) <= limit && !textProblems(t).length ? t : null; };
    const base = { type: 'check', difficulty: RANK[item.difficulty] === undefined ? 'medium' : item.difficulty, source: { field, index } };
    const steps = Array.isArray(item.solution) ? item.solution : isObject(item.solution) && Array.isArray(item.solution.steps) ? item.solution.steps : [];
    const explain = item.correctExplanation || item.explanation || (typeof item.solution === 'string' ? item.solution : '') || steps.join(' ');
    const reveal = clip(tidy(explain), LIMITS.reveal);
    const hint = clip(tidy(item.hint), LIMITS.hint);
    if (!reveal) return null;
    base.reveal = reveal;
    if (hint) base.hint = hint;

    const choice = (question, options, correct, wrong, body) => {
      const q = usable(question, LIMITS.question);
      if (!q || !Array.isArray(options) || !options[correct]) return null;
      const list = options.map((o, i) => {
        const text = usable(String(o), LIMITS.option);
        if (!text) return null;
        if (i === correct) return { text, correct: true };
        const said = clip(tidy((wrong || {})[i]), LIMITS.feedback);
        const helped = said || (hint ? `That option does not fit. ${hint}` : `That option does not fit. Start from this: ${clip(tidy(steps[0] || explain), 30)}`);
        return { text, feedback: clip(helped, LIMITS.feedback) || 'That option does not satisfy the stated condition. Test it against each given.' };
      });
      if (list.some(o => !o) || new Set(list.map(o => o.text)).size !== list.length) return null;
      const written = options.every((_, i) => i === correct || (wrong || {})[i]);
      return Object.assign(base, body ? { body } : {}, { question: q, answer: { kind: 'choice', options: list } }, { written });
    };

    if (field === 'exercises') return choice(item.question, item.options, item.correctIndex, item.wrongExplanations);
    if (field === 'strategySelect') {
      const body = usable(item.scenario, LIMITS.body);
      return body ? choice('Which method fits best?', item.options, item.correctIndex, item.wrongExplanations, body) : null;
    }
    if (field === 'quantComparison') {
      const body = usable(`${item.setup ? `<p>${tidy(item.setup)}</p>` : ''}<p>Quantity A: ${tidy(item.quantityA)}</p><p>Quantity B: ${tidy(item.quantityB)}</p>`, LIMITS.body);
      const card = body && choice('How do the two quantities compare?', ['Quantity A is greater.', 'Quantity B is greater.', 'The two quantities are equal.', 'The information given does not decide it.'], item.correctIndex, item.wrongExplanations, body);
      if (card) card.answer.keepOrder = true;
      return card;
    }
    if (field === 'multiSelect') {
      const q = usable(item.question, LIMITS.question);
      const right = item.correctIndices || [];
      const options = (item.options || []).map((o, i) => {
        const text = usable(String(o), LIMITS.option);
        return text && (right.includes(i) ? { text, correct: true } : { text, feedback: hint ? `One choice does not hold. ${hint}` : 'One choice does not satisfy the stated condition. Test each one separately.' });
      });
      if (!q || options.length < 3 || options.some(o => !o) || !right.length || right.length === options.length) return null;
      return Object.assign(base, { question: q, answer: { kind: 'multi', options }, written: false });
    }
    if (field === 'freeResponse') {
      const q = usable(item.question, LIMITS.question);
      const answer = numberAnswer(item);
      return q && answer ? Object.assign(base, { question: q, answer, written: true }) : null;
    }
    if (field === 'fadedExamples') {
      /* Show the finished lines and leave the last numeric blank that has at least one line above it. */
      const lines = [];
      let pick = null;
      (item.steps || []).forEach(step => {
        const answer = step.given === undefined ? numberAnswer(step) : null;
        if (answer && lines.length && (!pick || wordCount(lines.join(' ')) < 45)) pick = { answer, step, lines: lines.slice() };
        lines.push(tidy(step.given === undefined ? step.explanation || '' : step.given));
      });
      if (!pick) return null;
      const body = usable(`<p>${tidy(item.problem)}</p><ol>${pick.lines.filter(Boolean).map(l => `<li>${l}</li>`).join('')}</ol>`, LIMITS.body * 1.75);
      const q = usable(pick.step.prompt, LIMITS.question);
      const why = clip(tidy(pick.step.explanation || item.completionMessage), LIMITS.reveal);
      if (!body || !q || !why) return null;
      const help = clip(tidy(pick.step.wrongHint), LIMITS.hint);
      return { type: 'check', title: 'Finish the solution', body, question: q, answer: pick.answer, reveal: why, ...(help ? { hint: help } : {}), difficulty: base.difficulty, source: { field, index }, written: true };
    }
    if (field === 'stepBuilder') {
      const items = (item.steps || []).map(s => usable(isObject(s) ? s.content : s, LIMITS.option + 13));
      const q = usable(item.question, LIMITS.question);
      if (!q || items.length < 3 || items.length > 7 || items.some(s => !s) || new Set(items).size !== items.length) return null;
      return Object.assign(base, { title: 'Put the steps in order', question: q, answer: { kind: 'order', items }, written: true });
    }
    if (field === 'fillBlanks') {
      /* Tiles come from the other blanks of the same topic, so every distractor belongs to the subject. */
      const said = blank => (blank && Array.isArray(blank.accept) ? String(blank.accept[0]) : null);
      const solution = (item.blanks || []).map(said);
      const template = cleanText(String(item.expression || '')).replace(/\{\{(\d+)\}\}/g, '{$1}');
      if (!solution.length || solution.length > 3 || solution.some(s => !s || s.length > 18 || !/^[\p{L}\p{N} .+/^-]+$/u.test(s))) return null;
      if (solution.some((_, k) => template.split(`{${k}}`).length !== 2) || !usable(template, LIMITS.question)) return null;
      const numeric = parseNumber(solution[0]) !== null;
      const pool = [...new Set((topic.fillBlanks || []).flatMap(f => (f.blanks || []).map(said)))]
        .filter(s => s && !solution.includes(s) && s.length <= 18 && (parseNumber(s) !== null) === numeric && /^[\p{L}\p{N} .+/^-]+$/u.test(s));
      const accepted = new Set((item.blanks || []).flatMap(b => b.accept.map(String)));
      const others = pool.filter(s => !accepted.has(s)).slice(0, 3);
      if (others.length < 2) return null;
      const tiles = solution.concat(others);
      const body = usable(item.context, LIMITS.body);
      return Object.assign(base, { title: 'Complete the statement' }, body && !/^recall/i.test(body) ? { body } : {}, {
        answer: { kind: 'slots', template, tiles: displayOrder(tiles.length, template).map(i => tiles[i]), solution }, written: true
      });
    }
    return null;
  }

  function numberAnswer(item) {
    const raw = [].concat(item.accept === undefined ? [] : item.accept);
    const values = raw.map(a => (a instanceof RegExp || (typeof a === 'string' && !/^[-+\d.,/\s()e]+$/i.test(a)) ? null : parseNumber(a)));
    const accept = [...new Set(values.filter(v => v !== null))];
    if (!accept.length || item.type === 'expression') return null;
    /* A decimal written without a tolerance is a rounded value: accept its rounding interval. */
    const decimals = raw.map((a, i) => (values[i] !== null && !Number.isInteger(values[i]) ? (String(a).split('.')[1] || '').length : 0));
    const digits = Math.max(...decimals);
    const tolerance = Number.isFinite(item.tolerance) ? item.tolerance : digits ? 0.5 * Math.pow(10, -digits) : 0;
    const answer = { kind: 'number', accept, tolerance };
    if (typeof item.verify === 'function') answer.verify = item.verify;
    return answer;
  }

  const SECONDS = { discover: 45, predict: 40, idea: 35, check: 45, define: 35, counterexample: 40, limits: 40, derive: 70, recap: 25 };
  const secondsFor = card => (SECONDS[card.type] || 40) + (card.answer && /^(?:order|slots|number)$/.test(card.answer.kind) ? 20 : 0);

  function guideFor(topic, mod) {
    const guides = root.MATH_SELF_STUDY_GUIDES || {};
    return topic.selfStudyGuide || guides[`${mod.id}:${topic.id}`] || guides[topic.id] || null;
  }
  function walkthroughFor(topic, mod) {
    const all = root.MATH_UNIVERSITY_WALKTHROUGHS || {};
    return topic.universityWalkthrough || all[`${mod.id}:${topic.id}`] || all[topic.id] || null;
  }

  /* Any curriculum record becomes 9 to 16 valid cards. options.widgets may offer widget definitions; one whose
     tags name this topic is used as the figure of the first idea. */
  function compile(topic, mod, options = {}) {
    const v = vault();
    const cards = [];
    const used = new Set();
    const signature = card => plainText(`${card.body || ''} ${card.question || ''}`).toLowerCase().replace(/[^a-z0-9]+/g, '');
    const guide = guideFor(topic, mod);
    const guideCard = pattern => ((guide && guide.cards) || []).find(c => pattern.test(c.title));

    /* Practice pool */
    const pool = [];
    const givens = card => ((plainText(`${card.body || ''} ${card.question || ''}`).match(/\d+(?:\.\d+)?/g) || []).sort().join(' '));
    ['exercises', 'freeResponse', 'multiSelect', 'quantComparison', 'fillBlanks', 'strategySelect', 'stepBuilder', 'fadedExamples'].forEach(field => {
      (Array.isArray(topic[field]) ? topic[field] : []).slice(0, 40).forEach((item, index) => {
        const card = questionFrom(field, item, index, topic);
        if (!card) return;
        const written = card.written;
        delete card.written;
        pool.push({ card, field, written, stems: stems(`${card.body || ''} ${card.question || card.answer.template || ''} ${card.reveal}`) });
      });
    });
    const kinds = {};
    const take = (test, near, wanted) => {
      let best = null;
      pool.forEach((entry, i) => {
        if (used.has(entry) || used.has(signature(entry.card)) || !test(entry)) return;
        /* The same two numbers again would repeat a problem in other words. */
        const numbers = givens(entry.card);
        if (numbers.includes(' ') && used.has(numbers)) return;
        const score = affinity(near, entry.stems) + (entry.written ? 0.6 : 0) - 0.45 * Math.abs(RANK[entry.card.difficulty] - wanted)
          - 0.35 * (kinds[entry.card.answer.kind] || 0) - i * 1e-4;
        if (!best || score > best.score) best = { entry, score };
      });
      if (!best) return null;
      used.add(best.entry);
      used.add(signature(best.entry.card));
      used.add(givens(best.entry.card));
      const kind = best.entry.card.answer.kind;
      kinds[kind] = (kinds[kind] || 0) + 1;
      return best.entry.card;
    };
    const everyday = e => !['fadedExamples', 'stepBuilder'].includes(e.field);

    /* Opening: the hook, then a guess about it */
    const hookBlocks = toChunks(htmlOf(topic.hook), v, LIMITS.body);
    const hook = hookBlocks[0];
    const near = stems(`${hook ? v.show(hook.html) : ''} ${topic.title}`);
    const scene = stems(hook ? `${v.show(hook.section || '')} ${v.show(hook.html)}` : '');
    /* A question belongs to the hook when they share two terms, or one that makes up half of the question. */
    const shared = e => { const q = stems(e.card.question); let n = 0; q.forEach(w => { if (scene.has(w)) n++; }); return n > 1 || (n === 1 && q.size <= 2) ? n : 0; };
    const guess = pool.filter(e => e.card.answer.kind === 'choice' && !e.card.body);
    const best = Math.max(0, ...guess.map(shared));
    const alone = hook && !best ? hookCard(hook, v) : null;
    const opener = alone ? null : best ? take(e => guess.includes(e) && shared(e) === best, near, 0)
      : take(e => e.card.answer.kind === 'choice', near, 0) || take(() => true, near, 0);
    if (alone) cards.push(alone);
    if (opener) {
      const card = Object.assign({}, opener, { type: 'predict', title: heading(hook && v.show(hook.section), 'Start with a guess') });
      if (hook && !opener.body) card.body = v.show(hook.html);
      cards.push(card);
    }

    /* Ideas: one chunk from every section first, then depth, in the authored order */
    let chunks = toChunks(htmlOf(topic.concept), v, LIMITS.body);
    const walk = walkthroughFor(topic, mod);
    const spare = [htmlOf(topic.abstraction), walk && walk.sections && walk.sections[0] && walk.sections[0].content, htmlOf(topic.whyExists), htmlOf(topic.definition)];
    while (chunks.length < 3 && spare.length) {
      const seen = chunks.map(c => plainText(v.show(c.html)));
      chunks = chunks.concat(toChunks(spare.shift(), v, LIMITS.body).filter(c => c.words >= 12 && !seen.includes(plainText(v.show(c.html)))));
    }
    const strategyOnly = pool.length < 6;
    const room = (topic.counterexamples || []).length ? 5 : 6;
    const sections = [...new Set(chunks.map(c => c.section))];
    const chosen = new Set();
    if (sections.length > 1) sections.forEach(s => { if (chosen.size < room) chosen.add(chunks.find(c => c.section === s)); });
    chunks.forEach(c => { if (chosen.size < Math.min(room, strategyOnly ? 4 : room)) chosen.add(c); });
    const definitions = (Array.isArray(topic.formalDefinitions) ? topic.formalDefinitions : []).filter(d => isObject(d) && isText(d.term) && clip(tidy(d.definition), LIMITS.statement));
    const titles = new Set();
    const ideas = chunks.filter(c => chosen.has(c)).map((chunk, i) => {
      let html = chunk.html;
      let title = heading(v.show(chunk.section || ''), '');
      if (titles.has(title)) title = '';
      if (!title) {
        /* A short first sentence reads as a title. */
        const lead = sentences(html.replace(/^<p[^<>]*>/, ''))[0] || '';
        const short = v.show(lead).replace(/<\/p>[\s\S]*$/, '').trim();
        if (/^<p[^<>]*>/.test(html) && /[.?!]$/.test(short) && wordCount(short) >= 3 && wordCount(short) <= 9 && !/[<$]/.test(short) && chunk.words - wordCount(short) > 14) {
          title = short.replace(/\.$/, '');
          html = html.replace(lead, '').replace(/^(<p[^<>]*>)\s+/, '$1').replace(/^<p[^<>]*>\s*<\/p>/, '');
        }
      }
      if (!title) {
        /* A bold phrase near the start names the idea. */
        const bold = v.show(html).slice(0, 260).match(/<strong>([^<]{4,60}?)[.:?]?<\/strong>/);
        const name = bold ? heading(bold[1], '') : '';
        if (name && wordCount(name) <= 7 && !titles.has(name) && !/^(?:by|if|then|step|example|note)\b/i.test(name)) title = name[0].toUpperCase() + name.slice(1);
      }
      if (!title || titles.has(title)) {
        const body = plainText(v.show(html)).toLowerCase();
        const named = definitions.map(d => heading(d.term, '')).find(t => t && !titles.has(t) && body.includes(plainText(t).toLowerCase()));
        title = named || FALLBACK_TITLES.find(t => !titles.has(t)) || FALLBACK_TITLES[i % FALLBACK_TITLES.length];
      }
      titles.add(title);
      const card = { type: 'idea', title, body: v.show(html).trim() };
      if (chunk.more) {
        const body = clip(v.show(chunk.more.body), LIMITS.more);
        const label = heading(v.show(chunk.more.title), 'Why does this hold?');
        if (body && !textProblems(body).length) card.more = { title: label, body };
      }
      if (chunk.figure) {
        card.figure = { html: v.show(chunk.figure.html) };
        const caption = chunk.figure.caption && clip(v.show(chunk.figure.caption), LIMITS.caption);
        if (caption) card.figure.caption = caption;
      }
      return card;
    }).filter(card => !textProblems(card.body).length);
    const offered = widgetFor(topic, mod, options.widgets);
    if (offered && ideas.length) {
      const bare = ideas.find(c => !c.figure);
      if (bare) bare.figure = { widget: offered };
    }

    /* Formal statement, after the informal account */
    const about = stems(`${topic.title} ${topic.description} ${hook ? v.show(hook.html) : ''}`);
    const definition = definitions.slice().sort((a, b) => affinity(about, stems(`${b.term} ${b.definition}`)) - affinity(about, stems(`${a.term} ${a.definition}`)))[0];
    const defineCard = d => {
      const card = { type: 'define', title: heading(d.term, 'Formal statement'), term: heading(d.term, topic.title), statement: clip(tidy(d.definition), LIMITS.statement) };
      const symbol = asMath(d.symbol);
      if (symbol && !textProblems(symbol).length && wordCount(symbol) <= LIMITS.title) card.symbol = symbol;
      return card;
    };
    const teaching = ideas.slice();
    if (definition) teaching.splice(Math.min(teaching.length, Math.max(2, Math.ceil(teaching.length / 2))), 0, defineCard(definition));

    /* A question after every two teaching cards */
    let checks = 0;
    const checkFor = group => take(everyday, stems(group.map(c => `${c.title} ${c.body || c.statement}`).join(' ')), Math.min(2, checks * 0.7));
    /* After a hook without a question, the first question comes one card sooner. */
    for (let i = 0, size = alone ? 1 : 2; i < teaching.length; i += size, size = 2) {
      const group = teaching.slice(i, i + size);
      cards.push(...group);
      const check = checkFor(group);
      if (check) { cards.push(check); checks++; }
    }

    /* Worked example, then the same kind of work with one line missing */
    const example = (topic.examples || []).map(ex => deriveFrom(ex)).find(Boolean);
    if (example) cards.push(example);
    const nearExample = stems(`${topic.title} ${example ? example.body : ''}`);
    const faded = take(e => e.field === 'fadedExamples', nearExample, 1);
    if (faded) cards.push(faded);

    const claim = (topic.counterexamples || []).map(counterexampleFrom).find(Boolean);
    const limits = limitsFrom(topic, guideCard);
    const recap = recapFrom(topic, definition ? [definition].concat(definitions.filter(d => d !== definition)) : definitions, guideCard, limits, chunks, chosen, v);
    const tail = [claim, limits, recap].filter(Boolean);
    const order = cards.length + tail.length < LIMITS.cards[1] ? take(e => e.field === 'stepBuilder', nearExample, 1) : null;
    if (order) cards.push(order);
    if (claim) cards.push(claim);
    if (limits) cards.push(limits);
    /* Short topics fill up with practice, then with a second definition or example. */
    const last = [recap].filter(Boolean);
    const extra = () => take(everyday, stems(topic.title), 2) || take(() => true, stems(topic.title), 2);
    if (cards.length + last.length < LIMITS.cards[1] && !strategyOnly) { const check = extra(); if (check) cards.push(check); }
    while (cards.length + last.length < 9) {
      const check = extra();
      if (!check) break;
      cards.push(check);
    }
    if (cards.length + last.length < 9) {
      const more = definitions.filter(d => d !== definition).map(defineCard).concat((topic.examples || []).slice(1).map(ex => deriveFrom(ex)).filter(Boolean));
      while (more.length && cards.length + last.length < 9) cards.splice(cards.length - 1, 0, more.shift());
    }
    cards.push(...last);

    const task = guideCard(/^core task/i);
    const objective = [topic.description, task && task.content].map(t => (t ? clip(tidy(t), LIMITS.objective) : '')).find(t => VERBS.test(plainText(t)));
    const spec = { objective: objective || `Explain and apply the main ideas of ${cleanText(topic.title)}.`, minutes: 1, cards, compiled: true };
    spec.minutes = Math.max(3, Math.round(cards.reduce((sum, c) => sum + secondsFor(c), 0) / 60));
    const rest = sections.filter(s => s && !chunks.some(c => c.section === s && chosen.has(c))).map(s => heading(v.show(s), '')).filter(Boolean);
    if (rest.length) spec.also = rest;
    return spec;
  }

  /* A hook that no practice question fits. It stops at its own question and keeps any answer folded. */
  function hookCard(hook, v) {
    const title = heading(v.show(hook.section || ''), 'Start here');
    const card = { type: 'discover', title, body: v.show(hook.html).trim() };
    const single = hook.html.match(/^<p[^<>]*>((?:(?!<\/?p\b)[\s\S])*)<\/p>$/);
    if (single) {
      const all = sentences(single[1]).map(x => x.trim());
      const asks = x => /\?["')\]]*$/.test(x);
      let cut = all.findIndex(asks);
      while (cut >= 0 && cut < all.length - 1 && asks(all[cut + 1])) cut++;
      const asked = cut >= 0;
      if (!asked && all.length > 2) cut = all.length - 2;
      const rest = cut >= 0 ? all.slice(cut + 1).join(' ') : '';
      const answer = rest ? v.show(rest) : '';
      if (answer && wordCount(answer) > 3 && !textProblems(answer).length && !textProblems(v.show(all.slice(0, cut + 1).join(' '))).length) {
        card.body = `<p>${v.show(all.slice(0, cut + 1).join(' '))}</p>`;
        card.more = { title: asked ? 'See the answer' : 'What does this show?', body: `<p>${answer}</p>` };
      }
    }
    return textProblems(card.body).length ? null : card;
  }

  function widgetFor(topic, mod, widgets) {
    const list = Array.isArray(widgets) ? widgets : widgets && typeof widgets.list === 'function' ? widgets.list() : [];
    const names = [`${mod.id}::${topic.id}`, `${mod.id}/${topic.id}`, `topic:${topic.id}`];
    const match = list.find(w => w && Array.isArray(w.tags) && w.tags.some(t => names.includes(t)));
    return match ? match.id : null;
  }

  function deriveFrom(example) {
    const steps = (example.steps || []).map(s => {
      const step = { text: clip(tidy(s.content), LIMITS.step) };
      const why = clip(tidy(s.why), LIMITS.why);
      const ask = clip(tidy(s.predict), LIMITS.prompt * 2);
      const label = /^step\s*\d+\.?$/i.test(String(s.title || '').trim()) ? '' : heading(s.title, '');
      if (label) step.label = label;
      if (why) step.why = why;
      if (ask) step.ask = ask;
      return step;
    });
    const body = clip(tidy(example.problem), LIMITS.body);
    if (steps.length < 2 || steps.length > 8 || !body || steps.some(s => !s.text || textProblems(s.text).length)) return null;
    return { type: 'derive', title: heading(example.title, 'Work it through'), body, steps };
  }

  function counterexampleFrom(item) {
    if (!isObject(item)) return null;
    const claim = clip(tidy(item.claim), LIMITS.claim);
    const body = clip(tidy(item.breaks), LIMITS.body);
    const drops = clip(tidy(item.lesson), LIMITS.drops);
    return claim && body && drops ? { type: 'counterexample', title: 'A claim that breaks', claim, body, drops } : null;
  }

  const VERBS = /^(?:Analyze|Apply|Approximate|Assign|Build|Calculate|Change|Check|Choose|Classify|Combine|Compare|Compute|Connect|Construct|Convert|Count|Decide|Decompose|Define|Derive|Describe|Determine|Diagonalize|Differentiate|Distinguish|Eliminate|Estimate|Evaluate|Evolve|Explain|Extract|Factor|Find|Follow|Identify|Interpret|Isolate|Linearize|Maximize|Measure|Minimize|Model|Normalize|Quantify|Recognize|Relate|Separate|Solve|Split|Test|Track|Transform|Translate|Turn|Understand|Use|Verify|Write)\b/;
  const TEST_NAMES = [[/fail/i, 'When it fails'], [/contrast|limiting/i, 'A contrasting case'], [/error/i, 'A common slip']];
  function limitsFrom(topic, guideCard) {
    let tests = (topic.verificationHabits || []).filter(isObject).map(h => ({ name: heading(h.check, 'Check'), result: clip(tidy(h.detail), LIMITS.test) })).filter(t => t.result).slice(0, 4);
    const habits = tests.length > 0;
    let routine = false;
    if (!habits) {
      tests = TEST_NAMES.map(([pattern, name]) => {
        const card = guideCard(pattern);
        return card && { name, result: clip(tidy(card.content), LIMITS.test) };
      }).filter(t => t && t.result);
    }
    if (tests.length < 2) {
      const ordinal = ['First', 'Then', 'Last'];
      const steps = listItems(htmlOf(topic.stuckGuide)).slice(0, 3).map((text, i) => {
        const named = text.match(/^\s*<strong>([^<]+?)[.:]?<\/strong>\s*([\s\S]+)$/);
        const label = named && wordCount(named[2]) > 2 ? heading(named[1], '') : '';
        return { name: label || ordinal[i], result: clip(label ? named[2] : text, LIMITS.test) };
      }).filter(t => t.result);
      if (steps.length) { tests = steps.concat(tests).slice(0, 4); routine = !tests.some(t => /fails/.test(t.name)); }
    }
    return tests.length ? { type: 'limits', title: habits ? 'Test the answer before you trust it' : routine ? 'A routine that catches slips' : 'Where it holds and where it breaks', tests } : null;
  }

  function listItems(html) {
    const v = vault();
    const out = [];
    const walk = node => (node.children || []).forEach(child => { if (child.tag === 'li') out.push(v.show(inner(child)).trim()); else walk(child); });
    walk(parseHtml(v.hide(html)));
    return out;
  }

  function firstSentence(html, limit) {
    const v = vault();
    const item = listItems(html)[0];
    const source = item || html;
    const tree = parseHtml(v.hide(source));
    const block = tree.children.find(n => n.tag === 'p') || tree;
    const all = sentences(inner(block));
    let lead = all[0] || '';
    /* "Right triangle?" alone says nothing; keep the sentence that answers it. */
    if (all[1] && (wordCount(v.show(lead)) < 5 || /\?(?:<\/\w+>)*$/.test(lead))) lead += ` ${all[1]}`;
    const first = v.show(lead).trim();
    return first && wordCount(first) <= limit && !textProblems(first).length && !/<(?:p|div|ul|ol|table)\b/i.test(first) ? first : '';
  }

  function recapFrom(topic, definitions, guideCard, limits, chunks, chosen, v) {
    const points = [];
    const bare = text => plainText(text).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    /* A point that repeats part of another adds nothing; the fuller wording stays. */
    const add = text => {
      if (!text || wordCount(text) > LIMITS.point) return;
      const mine = bare(text);
      const twin = points.findIndex(q => bare(q).includes(mine) || mine.includes(bare(q)));
      if (twin < 0) points.push(text); else if (mine.length > bare(points[twin]).length) points[twin] = text;
    };
    definitions.slice(0, 2).forEach(d => {
      const symbol = asMath(d.symbol);
      const relates = symbol && /[=<>]|\\(?:lt|gt|le|ge|leq|geq|ne|neq|approx|sim|cong|implies|iff|to|propto|equiv|perp|in|Rightarrow|rightarrow)\b/.test(symbol);
      const line = relates && !textProblems(symbol).length ? `<strong>${cleanText(d.term)}:</strong> ${symbol}` : firstSentence(tidy(d.definition), LIMITS.point - 4) && `<strong>${cleanText(d.term)}:</strong> ${firstSentence(tidy(d.definition), LIMITS.point - 4)}`;
      if (line && !textProblems(line).length) add(line);
    });
    const method = guideCard(/^method/i);
    add(firstSentence(method ? method.content : '', LIMITS.point));
    add(firstSentence(htmlOf(topic.stuckGuide), LIMITS.point));
    if (limits) add(firstSentence(limits.tests[0].result, LIMITS.point));
    if (points.length < 2) chunks.filter(c => chosen.has(c)).forEach(c => add(firstSentence(v.show(c.html), LIMITS.point)));
    if (points.length < 2) add(clip(topic.description, LIMITS.point));
    if (points.length < 2) add(`Return to ${cleanText(topic.title)} tomorrow and solve one problem from memory.`);
    return { type: 'recap', title: 'What to keep', points: points.slice(0, 5) };
  }

  /* ============================================================
     Registry and loading
     ============================================================ */
  function register(moduleId, topicId, spec) {
    if (!isText(moduleId) || !isText(topicId) || !isObject(spec) || !Array.isArray(spec.cards)) {
      throw new Error(`LessonLibrary.register: expected (moduleId, topicId, spec), got ${moduleId}, ${topicId}`);
    }
    specs.set(keyOf(moduleId, topicId), spec);
    return spec;
  }

  /* Modules that have a file js/lessons/<id>.js. Only these are requested, so a compiled lesson costs no failed
     request. tools/check_lessons.cjs compares this list with the folder. Keep it sorted, one id per line. */
  const authored = [
    'algebra-advanced',
    'beginning-algebra',
    'calculus-1',
    'calculus-2',
    'calculus-3',
    'calculus1',
    'calculus2',
    'calculus3',
    'foundations',
    'geometry',
    'intermediate-algebra',
    'landau-advanced-fields',
    'landau-advanced-kinetics',
    'landau-advanced-quantum',
    'landau-analytical-mechanics',
    'landau-continuum-kinetics',
    'landau-fields-relativity',
    'landau-gravity',
    'landau-math',
    'landau-math-methods',
    'landau-mechanics',
    'landau-quantum-methods',
    'landau-quantum-statistical',
    'linear-algebra',
    'mathematical-meaning',
    'precalculus',
    'probability-statistics',
    'python',
    'quant-ml-risk',
    'quant-stochastic',
    'statistics-2',
    'trigonometry'
  ];

  const get = (moduleId, topicId) => specs.get(keyOf(moduleId, topicId)) || null;

  function lessonUrl(moduleId) {
    const own = doc && doc.querySelector ? doc.querySelector('script[src*="lesson_library.js"]') : null;
    const src = own ? own.getAttribute('src') : 'js/lesson_library.js';
    return src.replace(/lesson_library\.js.*$/, `lessons/${moduleId}.js`);
  }

  /* Loads js/lessons/<module>.js once. Resolves true when the file ran and false when it is absent. */
  function load(moduleId) {
    if (!isText(moduleId) || !/^[a-z0-9-]+$/i.test(moduleId)) return Promise.resolve(false);
    if (loads.has(moduleId)) return loads.get(moduleId);
    if (!authored.includes(moduleId)) return Promise.resolve(false);
    if ([...specs.keys()].some(k => k.startsWith(`${moduleId}::`)) || !doc || !doc.head) return Promise.resolve(!!doc);
    const pending = new Promise(resolve => {
      const script = doc.createElement('script');
      script.async = true;
      script.src = lessonUrl(moduleId);
      script.onload = () => resolve(true);
      script.onerror = () => { script.remove(); loads.delete(moduleId); resolve(false); };
      doc.head.appendChild(script);
    });
    loads.set(moduleId, pending);
    return pending;
  }

  /* The authored spec when one exists and is playable, otherwise the compiled lesson. */
  function resolve(topic, mod, options) {
    const spec = get(mod.id, topic.id);
    if (spec && spec.cards.length) return spec;
    return compile(topic, mod, options);
  }

  const api = {
    register, load, authored, get, resolve, validate, compile, TYPES: Object.keys(TYPES), KINDS: Object.keys(KINDS), LIMITS,
    keys: () => [...specs.keys()], parseNumber, closeTo, displayOrder, newVisit, random, wordCount, plainText, textProblems, secondsFor, hash
  };
  root.LessonLibrary = api;
})(typeof window !== 'undefined' ? window : globalThis);
