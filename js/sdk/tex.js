/* Stacked fractions. Authors may write a/b in a formula; learners meet the standard form with a fraction bar.
   A slash is stacked only when both parts are certain. It stays a slash
   - in exponents, indices, text, and inside other fractions, where a stacked form is too small to read,
   - where the reading is open, as in 1/2x. tools/check_content.cjs reports those, so that the author decides,
   - where the author writes {/}, for example in a quotient of groups. */
(function (root) {
  'use strict';

  const ONE = 'text textbf textit textrm mathrm mathbf mathbb mathcal mathit mathsf mathfrak boldsymbol bm vec hat bar dot ddot tilde overline underline widehat widetilde operatorname'.split(' ');
  const LETTERS = ('alpha beta gamma delta epsilon varepsilon zeta eta theta vartheta iota kappa lambda mu nu xi pi rho varrho sigma tau upsilon phi varphi chi psi omega '
    + 'Gamma Delta Theta Lambda Xi Pi Sigma Upsilon Phi Psi Omega hbar ell infty partial nabla circ').split(' ');
  const CALLS = 'sin cos tan sec csc cot arcsin arccos arctan sinh cosh tanh ln log exp det max min gcd arg'.split(' ');
  const PAIRS = { langle: 'rangle', lvert: 'rvert', lVert: 'rVert', lfloor: 'rfloor', lceil: 'rceil', '{': '}' };
  const VECTOR = /\\(?:mathbf|vec|boldsymbol|bm|nabla|hat)(?![A-Za-z])/;
  const SETS = /\\(?:mathbb|mathfrak)/;
  const start = (text, pattern) => { const hit = text.match(pattern); return hit ? hit[0] : ''; };

  /* The end of one command, letter, or group that begins at i. */
  function argument(s, i) {
    while (s[i] === ' ') i++;
    if (s[i] === '{') {
      let depth = 0;
      for (let k = i; k < s.length; k++) {
        if (s[k] === '\\') k++;
        else if (s[k] === '{') depth++;
        else if (s[k] === '}' && --depth === 0) return k + 1;
      }
      return -1;
    }
    if (s[i] === '\\') {
      const name = start(s.slice(i), /^\\(?:[A-Za-z]+|[\s\S])/);
      if (!name) return -1;
      const word = name.slice(1);
      let end = i + name.length;
      for (let n = /^[dt]?(?:frac|binom)$/.test(word) ? 2 : ONE.includes(word) || word === 'sqrt' ? 1 : 0; n > 0 && end > 0; n--) end = argument(s, end);
      return end;
    }
    return i < s.length ? i + 1 : -1;
  }

  /* Reads one level into nodes. Kinds: atom, paren, call (sin, ln), slash, space, and open for everything that ends a product.
     Returns null when the text cannot be read; the formula then stays as it is. */
  function read(s, from, until) {
    const nodes = [];
    let i = from;
    const push = (kind, src, extra) => {
      let tail = '';
      for (;;) {
        const rest = s.slice(i);
        const marks = start(rest, /^['!°]+/);
        if (marks) { tail += marks; i += marks.length; continue; }
        const lead = start(rest, /^\s*[\^_]/);
        if (!lead) break;
        const end = argument(s, i + lead.length);
        if (end < 0) return false;
        tail += s.slice(i, end).trimStart();
        i = end;
      }
      nodes.push({ kind, src: src + tail, tail, ...extra });
      return true;
    };
    while (i < s.length) {
      const rest = s.slice(i);
      const ch = rest[0];
      if (until && until.test(rest)) return { nodes, end: i };
      const space = start(rest, /^\s+/);
      if (space) { nodes.push({ kind: 'space', src: space }); i += space.length; continue; }
      const number = start(rest, /^\d+(?:\{,\}\d{3})*(?:\.\d+)?/);
      if (number) { i += number.length; if (!push('atom', number, { number: true })) return null; continue; }
      if (ch === '/') { nodes.push({ kind: 'slash', src: '/' }); i++; continue; }
      if (/[A-Za-z]/.test(ch)) { i++; if (!push('atom', ch, { letter: ch })) return null; continue; }
      if (ch === '{') {
        const end = argument(s, i);
        if (end < 0) return null;
        const src = s.slice(i, end);
        i = end;
        if (!push('atom', src, { group: true })) return null;
        continue;
      }
      if (ch === '(' || ch === '[') {
        const inner = read(s, i + 1, /^[)\]]/);
        if (!inner) return null;
        i = inner.end + 1;
        if (!push('paren', '', { open: ch, close: s[inner.end], inner: inner.nodes })) return null;
        continue;
      }
      if (ch === ')' || ch === ']') return null;
      if (ch === '|' && !/^\|\s*(?:[_|=<>,]|$)/.test(rest)) {
        /* |x| when a second bar closes it, and one bar otherwise, as in P(A|B) */
        const inner = read(s, i + 1, /^\|/);
        if (inner) { i = inner.end + 1; if (!push('paren', '', { open: '|', close: '|', inner: inner.nodes })) return null; continue; }
      }
      if (/^\\\|\s*[^\s_^=<>,]/.test(rest)) {
        const inner = read(s, i + 2, /^\\\|/);
        if (inner) { i = inner.end + 2; if (!push('paren', '', { open: '\\|', close: '\\|', inner: inner.nodes })) return null; continue; }
      }
      if (ch !== '\\') { i++; if (!push('open', ch)) return null; continue; }

      const name = start(rest, /^\\(?:[A-Za-z]+|[\s\S])/);
      if (!name) return null;
      const word = name.slice(1);
      if (word === 'right') return null;
      if (word === 'left') {
        const mark = rest.match(/^\\left\s*(\\[A-Za-z]+|\\[\s\S]|[\s\S])/);
        const inner = mark && read(s, i + mark[0].length, /^\\right(?![A-Za-z])/);
        const close = inner && s.slice(inner.end).match(/^\\right\s*(\\[A-Za-z]+|\\[\s\S]|[\s\S])/);
        if (!close) return null;
        i = inner.end + close[0].length;
        if (!push('paren', '', { open: mark[1], close: close[1], inner: inner.nodes, tall: true })) return null;
        continue;
      }
      const big = rest.match(/^\\(?:[bB]ig{1,2}l\s*([([|]|\\\{)|[bB]ig{1,2}\s*([([]|\\\{))/);
      if (big) {
        const inner = read(s, i + big[0].length, /^\\[bB]ig{1,2}r?\s*(?:[)\]|]|\\\})/);
        const close = inner && s.slice(inner.end).match(/^\\[bB]ig{1,2}r?\s*([)\]|]|\\\})/);
        if (!close) return null;
        i = inner.end + close[0].length;
        if (!push('paren', '', { open: big[1] || big[2], close: close[1], inner: inner.nodes, was: [big[0], close[0]] })) return null;
        continue;
      }
      if (PAIRS[word]) {
        const close = `\\${PAIRS[word]}`;
        const inner = read(s, i + name.length, word === '{' ? /^\\\}/ : new RegExp(`^\\${close}(?![A-Za-z])`));
        if (inner) {
          i = inner.end + close.length;
          if (!push('paren', '', { open: name, close, inner: inner.nodes })) return null;
          continue;
        }
      }
      if (word === 'begin' || word === 'end') {
        const src = start(rest, /^\\begin\{(?:array|alignedat)\}\{[^}]*\}|^\\(?:begin|end)\{[^}]*\}/);
        if (!src) return null;
        nodes.push({ kind: 'open', src });
        i += src.length;
        continue;
      }
      if (word === 'sqrt') {
        const order = rest.match(/^\\sqrt\s*(\[[^\]]*\])?/);
        const end = argument(s, i + order[0].length);
        if (end < 0) return null;
        const body = s.slice(i + order[0].length, end).trim();
        i = end;
        if (!push('atom', '', { root: order[1] || '', body })) return null;
        continue;
      }
      if (/^[dt]?(?:frac|binom)$/.test(word) || ONE.includes(word)) {
        const end = argument(s, i);
        if (end < 0) return null;
        const src = s.slice(i, end);
        i = end;
        if (!push('atom', src, { word })) return null;
        continue;
      }
      i += name.length;
      if (LETTERS.includes(word)) { if (!push('atom', name, { word })) return null; continue; }
      if (CALLS.includes(word)) { if (!push('call', name)) return null; continue; }
      /* An unknown command keeps its own groups, so none of them can end up in a numerator. */
      let src = name;
      while (/[A-Za-z]/.test(word) && s[i] === '{') {
        const end = argument(s, i);
        if (end < 0) return null;
        src += s.slice(i, end);
        i = end;
      }
      if (!push('open', src)) return null;
    }
    return until ? null : { nodes, end: i };
  }

  const isPart = node => !!node && (node.kind === 'atom' || node.kind === 'paren' || node.kind === 'call');
  const isSpace = node => !!node && node.kind === 'space';
  const isSmallD = node => !!node && (node.letter === 'd' || node.word === 'partial');

  /* f(x), P(A), and \Gamma(n + 1) are calls. n(n + 1) is a product. */
  const isCall = (name, input) => /^[fghFGHPEV]$/.test(name.letter || '') || /^(?:Gamma|chi|mathrm|operatorname)$/.test(name.word || '') || (!name.number && !name.group && name.body === undefined && !input.inner.some(node => node.kind === 'open' && /^[-+]$/.test(node.src)));

  /* The text as the author wrote it. */
  function raw(node) {
    if (node.kind === 'paren' && node.was) return `${node.was[0]}${node.inner.map(raw).join('')}${node.was[1]}${node.tail}`;
    if (node.kind === 'paren') return `${node.tall ? '\\left' : ''}${node.open}${node.inner.map(raw).join('')}${node.tall ? '\\right' : ''}${node.close}${node.tail}`;
    if (node.body !== undefined) return `\\sqrt${node.root}${/^[A-Za-z0-9]/.test(node.body) && !node.root ? ' ' : ''}${node.body}${node.tail}`;
    return node.src;
  }

  /* The fractions of one level. `unsure` collects the slashes with an open reading. */
  function fractions(nodes, unsure) {
    const found = [];
    const text = (a, b) => nodes.slice(Math.max(0, a), b).map(raw).join('').trim();
    nodes.forEach((node, at) => {
      if (node.kind !== 'slash') return;
      /* Left of the slash: the whole product, back to the last operator. */
      const last = isSpace(nodes[at - 1]) ? at - 2 : at - 1;
      let first = last + 1;
      while (isPart(nodes[first - 1]) || (isSpace(nodes[first - 1]) && isPart(nodes[first - 2]) && first <= last)) first--;
      if (first > last) return;
      /* A dot or cross product of vectors stays in one piece. */
      let dot = isSpace(nodes[first - 1]) ? first - 2 : first - 1;
      if (nodes[dot] && /^\\(?:cdot|times)$/.test(nodes[dot].src) && VECTOR.test(text(first, last + 1))) {
        dot = isSpace(nodes[dot - 1]) ? dot - 2 : dot - 1;
        if (isPart(nodes[dot])) { first = dot; while (isPart(nodes[first - 1]) || (isSpace(nodes[first - 1]) && isPart(nodes[first - 2]))) first--; }
      }
      /* Right of the slash: one factor. */
      const right = isSpace(nodes[at + 1]) ? at + 2 : at + 1;
      const head = nodes[right];
      if (!isPart(head) || SETS.test(text(first, last + 1)) || SETS.test(raw(head))) return;
      let end = right + 1;
      const doubt = why => { unsure.push({ why, src: text(first, end + 2) }); };
      if (nodes[first - 1] && nodes[first - 1].kind === 'slash') { doubt('two slashes in a row'); return; }

      const top = nodes.slice(first, last + 1);
      const ownD = top.some(isSmallD);
      const symbol = isSpace(nodes[end]) && head.word && !head.tail ? end + 1 : end;
      const rate = isSmallD(head) && ((isPart(nodes[symbol]) && nodes[symbol].kind === 'atom' && !nodes[symbol].number) || (ownD && !!nodes[symbol] && nodes[symbol].kind === 'paren'));
      let from = first;
      if (rate) {
        /* dy/dx, and d/dx in front of a formula */
        end = symbol + 1;
        for (let k = last; k >= first; k--) if (isSmallD(nodes[k])) { from = k; break; }
      } else if (head.kind === 'call') {
        if (isSpace(nodes[end]) && isPart(nodes[end + 1])) end++;
        if (nodes[end] && nodes[end].kind === 'paren') end++;
        else while (nodes[end] && (nodes[end].kind === 'atom' || (isSpace(nodes[end]) && nodes[end + 1] && nodes[end + 1].kind === 'atom'))) end++;
        /* tan = sin/cos, without an input */
        if (end === right + 1 && !(top.length === 1 && top[0].kind === 'call')) return;
      } else if (head.kind === 'atom') {
        /* A product without spaces stands below the bar as a whole: k/2m, h/\Delta x, 1/f(x). */
        for (;;) {
          const before = nodes[end - 1];
          const gap = isSpace(nodes[end]) && before.word && (!before.tail || before.word === 'nabla') ? 1 : 0;
          const more = nodes[end + gap];
          if (!isPart(more) || more.kind === 'call') break;
          if (more.kind === 'paren' && !isCall(before, more)) break;
          if (head.number && top.every(part => part.number || isSpace(part))) break;
          end += gap + 1;
        }
        const times = isSpace(nodes[end]) ? end + 1 : end;
        const other = isSpace(nodes[times + 1]) ? times + 2 : times + 1;
        if (nodes[times] && /^\\(?:cdot|times)$/.test(nodes[times].src) && isPart(nodes[other]) && VECTOR.test(text(right, end)) && VECTOR.test(raw(nodes[other])) && VECTOR.test(text(first, last + 1))) end = other + 1;
      }

      const next = isSpace(nodes[end]) ? nodes[end + 1] : nodes[end];
      if (next && next.kind === 'slash') { doubt('two slashes in a row'); return; }
      if (!(rate && isSmallD(nodes[from]))) {
        if (isPart(nodes[end]) || (isPart(next) && !(head.number && end === right + 1))) { doubt('the end of the denominator'); return; }
        /* \ln x/x is clear. \ln 4/3 and \sin x/2 are not. */
        const input = top.findIndex((part, k) => part.kind === 'call' && !(top[k + 1] && top[k + 1].kind === 'paren'));
        if (input >= 0 && !(top.length === 1 && head.kind === 'call') && (input === top.length - 1 || (head.number && end === right + 1))) { doubt(`the input of ${top[input].src}`); return; }
      }
      found.push({ from, last, right, end });
    });
    return found;
  }

  function write(nodes, unsure) {
    const at = new Map(fractions(nodes, unsure).map(f => [f.from, f]));
    const side = (a, b) => {
      const part = nodes.slice(a, b);
      const [only] = part;
      if (part.length > 1) return part.map(raw).join('').trim();
      if (only.kind === 'paren' && /^(?:\(\)|\[\])$/.test(only.open + only.close) && !only.tail && !only.inner.some(node => node.src === ',')) return only.inner.map(raw).join('').trim();
      return only.group && !only.tail ? only.src.slice(1, -1) : raw(only);
    };
    let out = '';
    for (let i = 0; i < nodes.length; i++) {
      const f = at.get(i);
      if (f) { out += `\\frac{${side(f.from, f.last + 1)}}{${side(f.right, f.end)}}`; i = f.end - 1; } else out += inside(nodes[i], unsure, isPart(nodes[i - 1]));
    }
    return out;
  }
  /* Brackets grow around a stacked fraction, and a root may hold one. */
  function inside(node, unsure, follows) {
    if (node.kind === 'paren') {
      const content = write(node.inner, unsure);
      if (content === node.inner.map(raw).join('')) return raw(node);
      return `${follows && !node.tall ? '\\mathopen{}' : ''}\\left${node.open}${content}\\right${node.close}${node.tail}`;
    }
    if (node.body !== undefined && node.body[0] === '{') {
      const inner = read(node.body.slice(1, -1), 0, null);
      if (inner) return `\\sqrt${node.root}{${write(inner.nodes, unsure)}}${node.tail}`;
    }
    return raw(node);
  }

  const memory = new Map();
  /* The same formula with stacked fractions. Anything that cannot be read stays as it is. */
  function stack(source) {
    if (typeof source !== 'string' || !source.includes('/')) return source;
    if (memory.has(source)) return memory.get(source);
    const all = read(source, 0, null);
    const result = all ? write(all.nodes, []) : source;
    if (memory.size > 4000) memory.clear();
    memory.set(source, result);
    return result;
  }
  /* The slashes that stay because their reading is open: [{ why, src }]. */
  function openSlashes(source) {
    const unsure = [];
    const all = source.includes('/') ? read(source, 0, null) : null;
    if (all) write(all.nodes, unsure);
    return unsure;
  }

  root.MathTex = { stack, openSlashes };
})(typeof window !== 'undefined' ? window : globalThis);
