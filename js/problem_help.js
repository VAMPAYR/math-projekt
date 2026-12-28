/* ============================================================
   PROBLEM HELP: the work up to the last step
   A learner who misses twice sees how the solution goes, without its result. Every problem already has an explanation, so
   wayIn() cuts that text just before it states the answer. It works on the drawn numbers, and needs no second text for each
   problem. An empty string means that nothing can be shown without the answer.
   ============================================================ */
(function (root) {
  'use strict';

  const MATH = /(\$\$[\s\S]*?\$\$|\$[^$]*\$)/;
  const NUMBER = /-?\\d?frac\{-?[\d.]+\}\{[\d.]+\}|-?\d[\d,]*(?:\.\d+)?(?:\/\d+(?:\.\d+)?)?/g;
  const SIGN = String.raw`(?:=|\\approx|\\Rightarrow|\\implies|\\to(?![a-z])|\\g?eq?(?![a-z])|\\geq?(?![a-z])|\\leq?(?![a-z]))`;
  const AFTER_SIGN = new RegExp(`${SIGN}\\s*$`);
  /* What may follow a finished result: the end, punctuation, a unit, or the next sign. */
  const FINISHED = /^\s*(?:$|[,.;:)=<>\]]|\\(?:[,;: %$]|q?quad|text|mathrm|operatorname|approx|Rightarrow|implies|to(?![a-z])|geq?(?![a-z])|leq?(?![a-z])|pm|circ)|\^\{?\\circ)/;
  /* The words before a number that is a result: "the shift is 2", "this gives 5", "A needs 20 days". */
  const TOLD = /(?:=|:|\b(?:is|are|equals?|gives?|gets?|makes?|leaves?|needs?|has|have|about|exactly|only|becomes?|tends? to))\s*(?:<[^>]*>)?\s*$/i;
  const OPERATION = /[\w})]\s*(?:[-+*/]|\\cdot|\\times|\\div|\\bmod)\s*[\w\\({]|\\(?:[dt]?frac|sqrt|int|sum|prod|lim|log|ln|sin|cos|tan|[dt]?binom|det)|\^|\d\(/;

  const common = (a, b) => (b ? common(b, a % b) : Math.abs(a));

  /* The value of a written number, or null for a fraction that can still be reduced: 26/2 is work, and 13 is the result. */
  function valueOf(text) {
    const tex = text.match(/^(-?)\\d?frac\{(-?[\d.]+)\}\{([\d.]+)\}$/);
    const [p, q = 1] = tex ? [(tex[1] ? -1 : 1) * tex[2], Number(tex[3])] : text.replace(/,(?=\d{3})/g, '').replace(/,.*$/, '').split('/').map(Number);
    return q !== 1 && Number.isInteger(p) && Number.isInteger(q) && common(p, q) !== 1 ? null : p / q;
  }

  function numberIn(answer) {
    if (typeof answer === 'number') return answer;
    const text = String(answer).trim().replace(/^\$|\$$/g, '');
    if (!/^-?(?:\d[\d,]*(?:\.\d+)?(?:\/\d+)?|\.\d+)$/.test(text)) return null;
    const [p, q = 1] = text.replace(/,/g, '').split('/').map(Number);
    return p / q;
  }

  /* One spelling for "-\frac{1}{4}\cos(4x) + C" and "-(1/4)cos(4x)+C". */
  const flat = text => String(text).replace(/<\/?[a-z][^>]*>/gi, '').replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1/$2').replace(/\\(?:left|right|langle|rangle|cdot|[,;: !])/g, '')
    .replace(/[\s${}()<>[\]*\\]/g, '').toLowerCase();

  /* Ends the text at its last complete thought, and shows with three dots that it goes on. */
  function cut(text) {
    const parts = text.replace(/<[^>]*>\s*$/, '').split(MATH);
    let tail = parts.pop();
    const stop = tail.search(/[.!?;:,](?=[^.!?;:,]*$)/);
    if (stop >= 0) tail = tail.slice(0, stop + 1);
    else if (parts.length) tail = '';
    let out = (parts.join('') + tail).trim();
    if (/[.!?]$/.test(out)) return out;
    const open = out.replace(new RegExp(MATH, 'g'), math => '_'.repeat(math.length));
    if (open.lastIndexOf('(') > open.lastIndexOf(')')) out = out.slice(0, open.lastIndexOf('('));
    out = out.replace(/[\s,;:=]+$/, '').replace(/(?:[\s,;:]+(?:and|so|then|or|with|at|by|to|of|which|that|is|are|equals?|gives?|gets?|makes?|the|it))+$/i, '');
    /* A last sentence that is only a name, such as "$A$", says nothing. */
    const last = out.split(/[.!?]\s+/).pop();
    if (out.length > last.length && !/[=<>^+]|\\(?!text)/.test(last) && last.replace(/\$[^$]*\$/g, '').trim().split(/\s+/).filter(Boolean).length < 2) return out.slice(0, out.length - last.length).trim();
    return out ? `${out} …` : '';
  }

  /* In "Each has $\frac{26}{2} = 13$ cm", the text ends after the work. In "gives $x = 5$", it ends before the name of the unknown. */
  function beforeSign(before, mark, left) {
    const work = left.replace(AFTER_SIGN, '').trim();
    const own = work.split(new RegExp(`${SIGN}|[,;]\\s|\\\\q?quad`)).pop();
    if (OPERATION.test(own)) return `${before}${mark}${work}${mark} …`;
    const rest = work.slice(0, work.length - own.length).replace(new RegExp(`(?:${SIGN}|[,;]|\\\\q?quad|\\s)+$`), '');
    const whole = ['()', '{}', '[]'].every(([a, b]) => rest.split(a).length === rest.split(b).length);
    return whole && (OPERATION.test(rest) || /=/.test(rest)) ? `${before}${mark}${rest}${mark} …` : cut(before);
  }

  function beforeNumber(text, near) {
    let loose = null;
    let before = '';
    for (const part of text.split(MATH)) {
      const mark = part.startsWith('$$') ? '$$' : part.startsWith('$') ? '$' : '';
      const body = mark ? part.slice(mark.length, -mark.length) : part;
      for (const found of body.matchAll(NUMBER)) {
        const left = body.slice(0, found.index);
        const right = body.slice(found.index + found[0].replace(/,$/, '').length);
        const value = valueOf(found[0]);
        if (value === null || !near(value) || /(?:^|[^\\a-zA-Z])[a-zA-Z]+$|[\d.{^_]$/.test(left)) continue;
        if (!mark) { if (TOLD.test(left) && !/^\w/.test(right)) return cut(before + left); continue; }
        const signed = AFTER_SIGN.test(left);
        if (FINISHED.test(right)) {
          if (signed) return beforeSign(before, mark, left);
          if (!left.trim() && !/[=<>]/.test(right) && TOLD.test(before)) return cut(before);
        }
        if (signed || !left.trim()) loose = signed ? beforeSign(before, mark, left) : cut(before);
      }
      before += part;
    }
    return loose === null ? text : loose;
  }

  function beforeWords(text, answers) {
    const wanted = answers.map(flat).filter(Boolean);
    let before = '';
    for (const part of text.split(MATH)) {
      const mark = part.startsWith('$$') ? '$$' : part.startsWith('$') ? '$' : '';
      if (mark) {
        const body = part.slice(mark.length, -mark.length);
        if (wanted.includes(flat(body))) return cut(before);
        const pieces = body.split(new RegExp(`(${SIGN})`));
        for (let i = 2; i < pieces.length; i += 2) if (wanted.includes(flat(pieces[i]))) return beforeSign(before, mark, pieces.slice(0, i).join(''));
      } else {
        const at = answers.filter(answer => /^[a-z][a-z' -]{2,}$/i.test(answer)).map(answer => part.search(new RegExp(`\\b${answer}\\b`, 'i'))).filter(i => i >= 0);
        if (at.length) return cut(before + part.slice(0, Math.min(...at)));
      }
      before += part;
    }
    /* The answer has another form here, so the last sentence may hold it. */
    const kept = [];
    const list = text.replace(new RegExp(MATH, 'g'), math => `\u0001${kept.push(math) - 1}\u0002`).split(/(?<=[.!?])\s+(?=[A-Z\u0001<])/);
    return list.slice(0, -1).join(' ').replace(/\u0001(\d+)\u0002/g, (_, i) => kept[i]);
  }

  /** The explanation of a problem or a part ({ explanation, accept, tolerance }) up to the point where it states the answer. */
  function wayIn(prob) {
    const text = String((prob && prob.explanation) || '').trim();
    const answers = [].concat((prob && prob.accept) ?? []).filter(answer => typeof answer === 'number' || typeof answer === 'string');
    if (!text || !answers.length) return '';
    const wanted = answers.map(numberIn).filter(n => n !== null && Number.isFinite(n));
    const near = n => wanted.some(w => Math.abs(n - w) <= Math.max(prob.tolerance || 0, 1e-9 * Math.max(1, Math.abs(w))));
    const way = wanted.length ? beforeNumber(text, near) : beforeWords(text, answers);
    /* A text that was not cut may still name the number, as in "$2^{10}$ is enough". */
    if (wanted.length && way === text && [...text.matchAll(NUMBER)].flatMap(found => found[0].split(',')).some(piece => piece && near(valueOf(piece)))) return '';
    return /\$/.test(way) ? way : way.length > 14 ? way : '';
  }

  const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ESCAPES[ch]);
  const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  const METHOD_TITLE = /method|strategy|plan|approach/i;

  function htmlOf(value) {
    if (typeof value === 'string') return value;
    if (value && typeof value === 'object' && typeof value.html === 'string') return value.html;
    if (value && typeof value === 'object' && typeof value.content === 'string') return value.content;
    return '';
  }

  function plainText(value) {
    const raw = htmlOf(value);
    if (!raw) return '';
    return raw
      .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
      .replace(/<\/(?:p|li|div|h[1-6]|tr|ol|ul)\s*>|<br\s*\/?>/gi, ' ')
      .replace(/<\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s+[^<>]*)?\/?>/g, '')
      .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, name) => {
        if (name[0] === '#') {
          const code = name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : Number(name.slice(1));
          return code > 0 && code < 0x110000 ? String.fromCodePoint(code) : ' ';
        }
        return ENTITIES[name.toLowerCase()] || match;
      })
      .replace(/\s+/g, ' ')
      .trim();
  }

  function firstRule(value) {
    const raw = htmlOf(value);
    if (!raw) return '';
    const item = raw.match(/<li\b[^>]*>([\s\S]*?)<\/li>/i);
    if (item) {
      const text = plainText(item[1]);
      if (text) return text;
    }
    const para = raw.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i);
    if (para) {
      const text = plainText(para[1]);
      if (text) return text;
    }
    return plainText(raw.replace(/<h[1-6]\b[^>]*>[\s\S]*?<\/h[1-6]>/gi, ' '));
  }

  function findTopic(moduleId, topicId) {
    if (!moduleId || !topicId) return null;
    const modules = root.MATH_MODULES;
    if (!Array.isArray(modules)) return null;
    const mod = modules.find(entry => entry && entry.id === moduleId);
    if (!mod || !Array.isArray(mod.topics)) return null;
    const topic = mod.topics.find(entry => entry && entry.id === topicId);
    return topic ? { mod, topic } : null;
  }

  /** Plain strategy text for a problem or topic. Falls back from problem fields to the topic guide and stuck guide. */
  function strategyFor(moduleId, topicId, prob) {
    if (prob && typeof prob === 'object') {
      const own = plainText(prob.strategy) || plainText(prob.strategyHint);
      if (own) return own;
    }
    const found = findTopic(moduleId, topicId);
    if (!found) return '';
    const { topic } = found;
    const topicLine = plainText(topic.strategy);
    if (topicLine) return topicLine;
    const guides = root.MATH_SELF_STUDY_GUIDES || {};
    const guide = topic.selfStudyGuide || guides[`${moduleId}:${topicId}`] || guides[topicId];
    if (guide && Array.isArray(guide.cards)) {
      const card = guide.cards.find(entry => entry && METHOD_TITLE.test(String(entry.title || '')));
      const method = card ? plainText(card.content) : '';
      if (method) return method;
    }
    return firstRule(topic.stuckGuide);
  }

  /** Hash link to a lesson, optionally targeting a card id or card type (idea, define, derive, limits). */
  function lessonHref(moduleId, topicId, target) {
    if (!moduleId || !topicId) return '';
    const base = `#/learn/${encodeURIComponent(String(moduleId))}/${encodeURIComponent(String(topicId))}`;
    const card = typeof target === 'string' ? target.trim() : '';
    return card ? `${base}/${encodeURIComponent(card)}` : base;
  }

  /** Hash link to a section of a topic's reference page. Defaults to lesson-method. */
  function referenceHref(moduleId, topicId, section) {
    if (!moduleId || !topicId) return '';
    const anchor = typeof section === 'string' && section.trim() ? section.trim() : 'lesson-method';
    return `#/reference/${encodeURIComponent(String(moduleId))}/${encodeURIComponent(String(topicId))}/${encodeURIComponent(anchor)}`;
  }

  /** Two links for a known topic: open its lesson and read its method section. Empty string when the topic is unknown. */
  function lessonLinks(moduleId, topicId, opts) {
    if (!findTopic(moduleId, topicId)) return '';
    const options = opts && typeof opts === 'object' ? opts : {};
    const lesson = lessonHref(moduleId, topicId, options.card || options.target);
    const ref = referenceHref(moduleId, topicId, options.section);
    const lessonLabel = typeof options.lessonLabel === 'string' && options.lessonLabel.trim() ? options.lessonLabel.trim() : 'Open the lesson';
    const refLabel = typeof options.referenceLabel === 'string' && options.referenceLabel.trim()
      ? options.referenceLabel.trim()
      : (typeof options.methodLabel === 'string' && options.methodLabel.trim() ? options.methodLabel.trim() : 'Read the method');
    return `<p class="help-links"><a class="link help-link" href="${esc(lesson)}">${esc(lessonLabel)}</a> <a class="link help-link" href="${esc(ref)}">${esc(refLabel)}</a></p>`;
  }

  root.ProblemHelp = { wayIn, strategyFor, lessonHref, referenceHref, lessonLinks };
})(typeof window !== 'undefined' ? window : globalThis);
