/* TutorVoice: speech in, speech out, and reading mathematics aloud.
   Every part is optional. Adapters state plainly where audio and text go.
   Contract and setup notes: docs/tutor.md */
(() => {
  'use strict';

  const win = typeof window !== 'undefined' ? window : {};

  /* ============================================================
     MATHEMATICS TO SPEECH
     A small TeX reader builds a tree, then speaks it the way a teacher would.
     ============================================================ */

  const GREEK = 'alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi omicron pi rho sigma tau upsilon phi chi psi omega'.split(' ');
  const LETTERS = {
    varepsilon: 'epsilon', vartheta: 'theta', varphi: 'phi', varrho: 'rho', varsigma: 'sigma', varpi: 'pi',
    hbar: 'h bar', ell: 'l', infty: 'infinity', nabla: 'del', partial: 'partial', emptyset: 'the empty set', varnothing: 'the empty set',
    aleph: 'aleph', imath: 'i', jmath: 'j', Re: 'the real part of', Im: 'the imaginary part of', angle: 'angle', triangle: 'triangle',
    degree: 'degrees', prime: 'prime', uparrow: 'up', downarrow: 'down', square: 'square', dagger: 'dagger', top: 'top', bot: 'bottom', checkmark: 'check'
  };
  GREEK.forEach(name => {
    LETTERS[name] = name;
    const upper = name[0].toUpperCase() + name.slice(1);
    LETTERS[upper] = upper === 'Delta' ? 'delta' : `capital ${name}`;
  });

  const FUNCTIONS = {
    sin: 'sine', cos: 'cosine', tan: 'tangent', sec: 'secant', csc: 'cosecant', cot: 'cotangent',
    arcsin: 'inverse sine', arccos: 'inverse cosine', arctan: 'inverse tangent',
    sinh: 'hyperbolic sine', cosh: 'hyperbolic cosine', tanh: 'hyperbolic tangent', coth: 'hyperbolic cotangent',
    ln: 'the natural log', log: 'the log', lg: 'the log', exp: 'the exponential', det: 'the determinant', dim: 'the dimension', ker: 'the kernel',
    gcd: 'the greatest common divisor', lcm: 'the least common multiple', arg: 'the argument', deg: 'the degree', Pr: 'the probability',
    Var: 'the variance', Cov: 'the covariance', tr: 'the trace', Tr: 'the trace', rank: 'the rank', sgn: 'the sign', sign: 'the sign'
  };
  /* Names whose lower limit reads as "over" or "as". */
  const LIMIT_FUNCTIONS = { max: 'the maximum', min: 'the minimum', sup: 'the supremum', inf: 'the infimum', lim: 'the limit', limsup: 'the upper limit', liminf: 'the lower limit', argmax: 'the input that maximizes', argmin: 'the input that minimizes' };
  const BIG = {
    int: 'the integral', iint: 'the double integral', iiint: 'the triple integral', oint: 'the closed integral', oiint: 'the closed surface integral',
    sum: 'the sum', prod: 'the product', bigcup: 'the union', bigcap: 'the intersection', bigoplus: 'the direct sum', bigotimes: 'the tensor product'
  };
  const RELATIONS = {
    '=': 'equals', '<': 'is less than', '>': 'is greater than', lt: 'is less than', gt: 'is greater than',
    le: 'is less than or equal to', leq: 'is less than or equal to', leqslant: 'is less than or equal to',
    ge: 'is greater than or equal to', geq: 'is greater than or equal to', geqslant: 'is greater than or equal to',
    ne: 'is not equal to', neq: 'is not equal to', ll: 'is much less than', gg: 'is much greater than',
    approx: 'is approximately', simeq: 'is approximately', equiv: 'is equivalent to', cong: 'is congruent to', propto: 'is proportional to',
    in: 'is in', notin: 'is not in', ni: 'contains', subset: 'is a subset of', subseteq: 'is a subset of', subsetneq: 'is a proper subset of', supset: 'contains', supseteq: 'contains',
    perp: 'is perpendicular to', parallel: 'is parallel to', mapsto: 'maps to', gets: 'gets', leftarrow: 'comes from',
    implies: 'implies', Rightarrow: 'implies', Longrightarrow: 'implies', impliedby: 'follows from', Leftarrow: 'follows from',
    iff: 'if and only if', Leftrightarrow: 'if and only if', Longleftrightarrow: 'if and only if', leftrightarrow: 'corresponds to',
    coloneqq: 'is defined as', models: 'models', vdash: 'proves', therefore: 'therefore', because: 'because',
    gtrsim: 'is greater than or about', lesssim: 'is less than or about', succ: 'comes after', prec: 'comes before', nRightarrow: 'does not imply'
  };
  const OPERATORS = {
    '+': 'plus', '-': 'minus', '−': 'minus', '*': 'times', '/': 'over', pm: 'plus or minus', mp: 'minus or plus', cdot: 'times', times: 'times', div: 'divided by',
    ast: 'star', star: 'star', circ: 'composed with', bullet: 'dot', cup: 'union', cap: 'intersect', setminus: 'minus', backslash: 'minus',
    land: 'and', wedge: 'and', lor: 'or', vee: 'or', oplus: 'plus', otimes: 'tensor', odot: 'dot', mod: 'mod', bmod: 'mod'
  };
  const PREFIXES = { forall: 'for all', exists: 'there exists', nexists: 'there does not exist', neg: 'not', lnot: 'not' };
  const DOTS = new Set(['ldots', 'cdots', 'dots', 'vdots', 'ddots', 'dotsc', 'dotsb']);
  const ACCENTS = { vec: ['vector ', ''], overrightarrow: ['vector ', ''], hat: ['', ' hat'], widehat: ['', ' hat'], bar: ['', ' bar'], overline: ['', ' bar'], tilde: ['', ' tilde'], widetilde: ['', ' tilde'], dot: ['', ' dot'], ddot: ['', ' double dot'], underline: ['', ''], overleftrightarrow: ['line ', ''] };
  const FONTS = new Set(['mathbf', 'boldsymbol', 'bm', 'mathit', 'mathcal', 'mathscr', 'mathfrak', 'mathsf', 'mathtt', 'displaystyle', 'boxed', 'textstyle', 'ensuremath']);
  const TEXTS = new Set(['text', 'textbf', 'textit', 'textrm', 'textnormal', 'mathrm', 'operatorname', 'mbox', 'texttt', 'emph']);
  const SKIP = new Set(['left', 'right', 'big', 'Big', 'bigg', 'Bigg', 'bigl', 'bigr', 'Bigl', 'Bigr', 'biggl', 'biggr', 'limits', 'nolimits', 'displaystyle', 'textstyle', 'scriptstyle', 'nonumber', 'middle', 'hline', 'cr',
    'rm', 'bf', 'it', 'cal', 'blacksquare', 'qed', 'rangle', 'rvert', 'rVert', 'rfloor', 'rceil', 'rbrace']);
  const SKIP_WITH_ARGUMENT = new Set(['hspace', 'vspace', 'phantom', 'hphantom', 'vphantom', 'tag', 'label', 'color', 'mathstrut']);
  const NUMBER_SETS = { R: 'the real numbers', N: 'the natural numbers', Z: 'the integers', Q: 'the rational numbers', C: 'the complex numbers' };
  const FUNCTION_NAMES = new Set(['f', 'g', 'h', 'F', 'G', 'H', 'P', 'L', 'phi', 'psi', 'capital phi', 'capital psi', 'phi hat', 'psi hat']);
  const DENOMINATORS = { 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['quarter', 'quarters'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 7: ['seventh', 'sevenths'], 8: ['eighth', 'eighths'], 9: ['ninth', 'ninths'], 10: ['tenth', 'tenths'] };
  const ORDINALS = { 2: 'second', 3: 'third', 4: 'fourth', 5: 'fifth' };
  const COUNTS = { 1: 'one' };

  function tokenize(tex) {
    const source = String(tex || '')
      .replace(/(\d)\{,\}(?=\d)/g, '$1')
      .replace(/(\d),(?=\d{3}(?!\d))/g, '$1')
      .replace(/(^|[^\\])%.*$/gm, '$1');
    const pattern = /\\begin\s*\{([a-zA-Z*]+)\}(?:\{[^{}]*\})?|\\end\s*\{([a-zA-Z*]+)\}|\\([a-zA-Z]+)\*?|\\\\(?:\[[^\]]*\])?|\\([^a-zA-Z])|(\d+(?:\.\d+)?|\.\d+)|(\s+)|([\s\S])/gu;
    const tokens = [];
    for (const match of source.matchAll(pattern)) {
      if (match[1]) tokens.push({ t: 'begin', v: match[1] });
      else if (match[2]) tokens.push({ t: 'end', v: match[2] });
      else if (match[3]) tokens.push({ t: 'cmd', v: match[3] });
      else if (match[4]) {
        if (match[4] === '{') tokens.push({ t: 'cmd', v: 'lbrace' });
        else if (match[4] === '}') tokens.push({ t: 'cmd', v: 'rbrace' });
        else if (match[4] === '|') tokens.push({ t: 'cmd', v: 'Vert' });
        else if (match[4] === '%') tokens.push({ t: 'word', v: 'percent' });
        else if (match[4] === '$') tokens.push({ t: 'cmd', v: 'dollar' });
        else if (match[4] === '&' || match[4] === '#' || match[4] === '_') tokens.push({ t: 'word', v: { '&': 'and', '#': 'number', _: ' ' }[match[4]] });
      } else if (match[5]) tokens.push({ t: 'num', v: match[5] });
      else if (match[6]) continue;
      else if (match[7]) tokens.push(/[a-zA-Z\u0370-\u03ff]/.test(match[7]) ? { t: 'let', v: match[7] } : { t: 'sym', v: match[7] });
      else tokens.push({ t: 'row' });
    }
    return tokens;
  }

  /* Braced text such as \text{ if } keeps its spaces, so it is read before tokenizing. */
  function extractText(tex) {
    const texts = [];
    const source = String(tex || '').replace(/\\([a-zA-Z]+)\s*\{([^{}]*)\}/g, (match, name, body) => {
      if (!TEXTS.has(name) || /[\\^_]/.test(body)) return match;
      texts.push({ name, body });
      return `\\TXT{${texts.length - 1}}`;
    });
    return { source, texts };
  }

  class Reader {
    constructor(tex) {
      const { source, texts } = extractText(tex);
      this.texts = texts;
      this.tokens = tokenize(source);
      this.i = 0;
    }
    peek(offset = 0) { return this.tokens[this.i + offset]; }
    is(type, value, offset = 0) { const token = this.peek(offset); return Boolean(token) && token.t === type && (value === undefined || token.v === value); }

    sequence(stop) {
      const nodes = [];
      while (this.i < this.tokens.length) {
        if (stop && stop(this.peek())) break;
        const before = this.i;
        const node = this.atom(nodes);
        if (this.i === before) this.i += 1;
        if (node) nodes.push(this.scripts(node));
      }
      return nodes;
    }

    argument() {
      if (this.is('sym', '{')) {
        this.i += 1;
        const nodes = this.sequence(token => token.t === 'sym' && token.v === '}');
        this.i += 1;
        return nodes;
      }
      const token = this.peek();
      if (!token) return [];
      if (token.t === 'num' && token.v.length > 1) {
        /* x^10 means x to the 1, then 0. TeX takes one digit. */
        this.tokens.splice(this.i, 1, { t: 'num', v: token.v[0] }, { t: 'num', v: token.v.slice(1) });
      }
      const before = this.i;
      const node = this.atom([]);
      if (this.i === before) this.i += 1;
      return node ? [node] : [];
    }

    scripts(node) {
      for (;;) {
        if (this.is('sym', '^') && !node.sup) { this.i += 1; node.sup = this.argument(); }
        else if (this.is('sym', '_') && !node.sub) { this.i += 1; node.sub = this.argument(); }
        else if (this.is('sym', "'") || this.is('sym', '’')) { this.i += 1; node.primes = (node.primes || 0) + 1; }
        else if (this.is('sym', '!')) { this.i += 1; node.factorial = true; }
        else if (this.is('cmd', 'limits') || this.is('cmd', 'nolimits')) this.i += 1;
        else return node;
      }
    }

    /* Reads up to a matching closing token at the same depth. Returns null when there is none. */
    fence(open, closers) {
      const start = this.i;
      let depth = 0;
      for (let j = start; j < this.tokens.length; j++) {
        const token = this.tokens[j];
        const name = token.t === 'sym' || token.t === 'cmd' ? token.v : '';
        if (name === '{') depth += 1;
        else if (name === '}') { depth -= 1; if (depth < 0) return null; }
        else if (depth === 0 && closers.includes(name)) {
          const saved = this.tokens;
          this.tokens = saved.slice(start, j).filter(item => !(item.t === 'cmd' && SKIP.has(item.v)));
          this.i = 0;
          const nodes = this.sequence();
          this.tokens = saved;
          this.i = j + 1;
          return { nodes, closer: name };
        } else if (depth === 0 && open && name === open) {
          /* Skip a nested pair of the same kind. */
          let level = 1;
          while (++j < this.tokens.length && level) {
            const inner = this.tokens[j].v;
            if (inner === open) level += 1;
            else if (closers.includes(inner)) level -= 1;
          }
          j -= 1;
        }
      }
      return null;
    }

    atom(previous) {
      const token = this.peek();
      this.i += 1;
      if (token.t === 'num') return { k: 'num', v: token.v };
      if (token.t === 'word') return { k: 'word', v: token.v };
      if (token.t === 'row') return { k: 'pause' };
      if (token.t === 'let') return { k: 'id', v: greekLetter(token.v) };
      if (token.t === 'begin') return this.environment(token.v);
      if (token.t === 'end') return null;
      if (token.t === 'sym') return this.symbol(token.v, previous);
      return this.command(token.v, previous);
    }

    symbol(v, previous) {
      if (v === '{') { this.i -= 1; const nodes = this.argument(); return nodes.length === 1 && !nodes[0].sup && !nodes[0].sub ? nodes[0] : { k: 'group', nodes }; }
      if (v === '(' || v === '[') {
        const inner = this.fence(v, [')', ']']);
        if (!inner) return null;
        return { k: 'paren', open: v, close: inner.closer, nodes: inner.nodes };
      }
      if (v === '|') return this.bars('|', previous);
      if (v === ',') return { k: 'comma' };
      if (v === ';') return { k: 'pause' };
      if (v === ':') return { k: 'colon' };
      if (v === '.') return { k: 'pause' };
      if (v === '&' || v === '~' || v === ')' || v === ']' || v === '}') return null;
      if (v === '^' || v === '_' || v === "'" || v === '!') { this.i -= 1; return { k: 'empty' }; }
      if (v === '°') return { k: 'word', v: 'degrees' };
      if (v === '∞') return { k: 'id', v: 'infinity' };
      if (RELATIONS[v]) return { k: 'rel', v: RELATIONS[v], raw: v };
      if (OPERATORS[v]) return { k: 'op', v: OPERATORS[v], raw: v === '−' ? '-' : v };
      return { k: 'word', v };
    }

    /* | opens an absolute value or a ket when an operand is expected; otherwise it means "given" or "such that". */
    bars(mark, previous) {
      const last = previous[previous.length - 1];
      const expectsOperand = !last || ['op', 'rel', 'comma', 'colon', 'prefix', 'fn', 'big', 'pause', 'num'].includes(last.k);
      if (!expectsOperand) {
        const pair = this.i;
        const inner = this.fence('', mark === '|' ? ['|', 'rangle'] : [mark]);
        const quiet = inner && !inner.nodes.some(node => node.k === 'rel') && inner.closer === '|' && last.k !== 'id';
        if (quiet) return { k: 'abs', nodes: inner.nodes };
        if (inner && inner.closer === 'rangle') return { k: 'ket', nodes: inner.nodes };
        this.i = pair;
        return { k: 'mid' };
      }
      const inner = this.fence('', mark === '|' ? ['|', 'rangle', 'vert'] : [mark, 'rVert']);
      if (!inner) return { k: 'mid' };
      if (inner.closer === 'rangle') return { k: 'ket', nodes: inner.nodes };
      return { k: mark === '|' ? 'abs' : 'norm', nodes: inner.nodes };
    }

    command(name, previous) {
      if (name === 'TXT') { const index = Number((this.argument()[0] || {}).v); return this.textNode(this.texts[index]); }
      if (name === 'frac' || name === 'dfrac' || name === 'tfrac' || name === 'cfrac') return { k: 'frac', num: this.argument(), den: this.argument() };
      if (name === 'binom' || name === 'dbinom' || name === 'tbinom') return { k: 'binom', num: this.argument(), den: this.argument() };
      if (name === 'sqrt') {
        let index = null;
        if (this.is('sym', '[')) { this.i += 1; const inner = this.fence('[', [']']); index = inner && inner.nodes; }
        return { k: 'sqrt', index, nodes: this.argument() };
      }
      if (name === 'mathbb') {
        const nodes = this.argument();
        const letter = nodes.length === 1 && nodes[0].k === 'id' ? nodes[0].v : '';
        return letter === 'E' ? { k: 'id', v: 'E' } : NUMBER_SETS[letter] ? { k: 'set', letter } : { k: 'group', nodes };
      }
      if (ACCENTS[name]) return { k: 'accent', name, nodes: this.argument() };
      if (TEXTS.has(name)) { const nodes = this.argument(); return nodes.length === 1 ? nodes[0] : { k: 'group', nodes }; }
      if (FONTS.has(name)) {
        const nodes = this.argument();
        if (nodes.length === 1) return name === 'mathbf' || name === 'boldsymbol' || name === 'bm' ? { ...nodes[0], bold: true } : nodes[0];
        return { k: 'group', nodes };
      }
      if (name === 'underbrace' || name === 'overbrace') return { k: 'group', nodes: this.argument() };
      if (name === 'overset' || name === 'underset' || name === 'stackrel') { this.argument(); return { k: 'group', nodes: this.argument() }; }
      if (name === 'pmod') return { k: 'group', nodes: [{ k: 'op', v: 'mod' }, ...this.argument()] };
      if (name === 'not') { const next = this.atom(previous); return next && next.k === 'rel' ? { ...next, v: next.v === 'equals' ? 'is not equal to' : /^is /.test(next.v) ? next.v.replace(/^is /, 'is not ') : `does not satisfy: ${next.v}` } : next; }
      if (name === 'dollar') { const next = this.is('num') ? this.atom([]) : null; return next ? { k: 'word', v: `${next.v} dollars` } : { k: 'word', v: 'dollars' }; }
      if (name === 'lbrace') { const inner = this.fence('lbrace', ['rbrace']); return inner ? { k: 'braces', nodes: inner.nodes } : null; }
      if (name === 'langle') { const inner = this.fence('langle', ['rangle', '|']); return inner ? this.angle(inner) : null; }
      if (name === 'vert' || name === 'lvert') return this.bars('|', previous);
      if (name === 'Vert' || name === 'lVert') return this.bars('Vert', previous);
      if (name === 'mid') return { k: 'mid' };
      if (name === 'lfloor') { const inner = this.fence('', ['rfloor']); return inner ? { k: 'wrap', before: 'the floor of', nodes: inner.nodes } : null; }
      if (name === 'lceil') { const inner = this.fence('', ['rceil']); return inner ? { k: 'wrap', before: 'the ceiling of', nodes: inner.nodes } : null; }
      if (name === 'to' || name === 'rightarrow' || name === 'longrightarrow') return { k: 'rel', v: 'goes to', raw: 'to' };
      if (name === 'sim') return { k: 'rel', v: 'is similar to', raw: 'sim' };
      if (BIG[name]) return { k: 'big', name, v: BIG[name] };
      if (LIMIT_FUNCTIONS[name]) return { k: 'big', name, v: LIMIT_FUNCTIONS[name] };
      if (FUNCTIONS[name]) return { k: 'fn', name, v: FUNCTIONS[name] };
      if (RELATIONS[name]) return { k: 'rel', v: RELATIONS[name], raw: name };
      if (name === 'circ' && previous.length === 0) return { k: 'word', v: 'degrees' };
      if (OPERATORS[name]) return { k: 'op', v: OPERATORS[name], raw: name };
      if (PREFIXES[name]) return { k: 'prefix', v: PREFIXES[name] };
      if (DOTS.has(name)) return { k: 'word', v: 'and so on' };
      if (name === 'quad' || name === 'qquad') return { k: 'pause' };
      if (SKIP_WITH_ARGUMENT.has(name)) { if (this.is('sym', '{')) this.argument(); return null; }
      if (SKIP.has(name)) { if (this.is('sym', '.')) this.i += 1; return null; }
      if (LETTERS[name]) return { k: 'id', v: LETTERS[name], partial: name === 'partial' };
      return { k: 'word', v: name };
    }

    textNode(item) {
      const body = item ? item.body.trim() : '';
      if (item && (item.name === 'mathrm' || item.name === 'operatorname')) {
        if (FUNCTIONS[body]) return { k: 'fn', name: body, v: FUNCTIONS[body] };
        if (LIMIT_FUNCTIONS[body]) return { k: 'big', name: body, v: LIMIT_FUNCTIONS[body] };
        if (/^[a-zA-Z]$/.test(body)) return { k: 'id', v: body };
      }
      return { k: 'word', v: body.replace(/\s*\/\s*/g, ' per '), text: true };
    }

    angle(inner) {
      if (inner.closer === '|') {
        const bra = speak(inner.nodes);
        const rest = this.fence('', ['rangle']);
        if (!rest) return { k: 'word', v: `bra ${bra}` };
        const cut = rest.nodes.findIndex(node => node.k === 'mid');
        if (cut < 0) return { k: 'word', v: `bra ${bra}, ket ${speak(rest.nodes)}` };
        return { k: 'word', v: `bra ${bra}, ${speak(rest.nodes.slice(0, cut))}, ket ${speak(rest.nodes.slice(cut + 1))}` };
      }
      const parts = splitAt(inner.nodes, 'comma');
      return { k: 'word', v: parts.length === 2 ? `the inner product of ${speak(parts[0])} and ${speak(parts[1])}` : `the average of ${speak(inner.nodes)}` };
    }

    environment(name) {
      const rows = [[]];
      while (this.i < this.tokens.length) {
        const cell = this.sequence(token => token.t === 'end' || token.t === 'row' || (token.t === 'sym' && token.v === '&'));
        rows[rows.length - 1].push(cell);
        const token = this.peek();
        this.i += 1;
        if (!token || token.t === 'end') break;
        if (token.t === 'row') rows.push([]);
      }
      const filled = rows.filter(row => row.some(cell => cell.length));
      return { k: 'table', name: name.replace('*', ''), rows: filled };
    }
  }

  function greekLetter(char) {
    const index = 'αβγδεζηθικλμνξοπρστυφχψω'.indexOf(char);
    if (index >= 0) return GREEK[index];
    if (char === 'Δ') return 'delta';
    const upper = 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ'.indexOf(char);
    return upper >= 0 ? `capital ${GREEK[upper]}` : char;
  }

  function splitAt(nodes, kind) {
    const parts = [[]];
    nodes.forEach(node => { if (node.k === kind) parts.push([]); else parts[parts.length - 1].push(node); });
    return parts;
  }

  const bare = node => !node.sup && !node.sub && !node.primes && !node.factorial;
  /* Short enough to follow by ear without spoken brackets. */
  function simple(nodes) {
    if (nodes.length === 1) return ['num', 'id', 'word', 'accent', 'set', 'abs'].includes(nodes[0].k) && (bare(nodes[0]) || (!nodes[0].factorial && isShortScript(nodes[0])));
    if (nodes.length === 2 && nodes[0].k === 'op' && nodes[0].raw === '-') return simple([nodes[1]]);
    return nodes.length <= 3 && nodes.every(node => ['num', 'id'].includes(node.k) && bare(node));
  }
  const isShortScript = node => (!node.sup || (node.sup.length === 1 && bare(node.sup[0]))) && (!node.sub || (node.sub.length === 1 && bare(node.sub[0])));
  const only = nodes => (nodes && nodes.length === 1 ? nodes[0] : null);
  const digits = nodes => { const node = only(nodes); return node && node.k === 'num' && bare(node) && /^\d+$/.test(node.v) ? Number(node.v) : null; };

  /* d or partial at the start of a fraction part: returns the order and what follows. */
  function differential(nodes) {
    const head = nodes[0];
    if (!head || head.k !== 'id' || !(head.v === 'd' || head.partial) || head.sub || head.primes) return null;
    const order = head.sup ? digits(head.sup) : 1;
    return order ? { order, partial: Boolean(head.partial), rest: nodes.slice(1) } : null;
  }

  function derivative(num, den) {
    const top = differential(num);
    const bottom = differential(den);
    if (!top || !bottom || top.partial !== bottom.partial || !bottom.rest.length) return null;
    const variables = [];
    for (let i = 0; i < den.length; i++) {
      const node = den[i];
      if (node.k === 'id' && (node.v === 'd' || node.partial) && den[i + 1]) {
        const { sup, ...variable } = den[i + 1];
        variables.push(speak([variable]));
        i += 1;
      } else return null;
    }
    const order = top.order > 1 ? `${ORDINALS[top.order] || `${top.order}th`} ` : '';
    const kind = `the ${order}${top.partial ? 'partial ' : ''}derivative`;
    const respect = `with respect to ${variables.join(' and ')}`;
    if (!top.rest.length) return { text: `${kind} ${respect}`, open: true };
    return { text: `${kind} of ${quantity(top.rest)} ${respect}`, open: false };
  }

  function quantity(nodes) {
    const inner = nodes.length === 1 && nodes[0].k === 'paren' && bare(nodes[0]) ? nodes[0].nodes : nodes;
    return simple(inner) ? speak(inner) : `the quantity ${speak(inner)},`;
  }

  function power(node, base) {
    const sup = node.sup;
    const single = only(sup);
    if (single && bare(single)) {
      if (single.k === 'num' && single.v === '2') return `${base} squared`;
      if (single.k === 'num' && single.v === '3') return `${base} cubed`;
      if (single.k === 'word' && single.v === 'degrees') return `${base} degrees`;
      if (single.k === 'op' && single.raw === 'circ') return `${base} degrees`;
      if (single.k === 'op' && (single.raw === 'ast' || single.raw === '*' || single.raw === 'star')) return `${base} star`;
      if (single.k === 'id' && single.v === 'c' && isSet(node)) return `${base} complement`;
      if (single.k === 'id' && ['dagger', 'prime'].includes(single.v)) return `${base} ${single.v}`;
      if (single.k === 'id' && (single.v === 'top' || (single.v === 'T' && (node.bold || /^[A-Z]$/.test(node.v || ''))))) return `${base} transpose`;
      if (single.k === 'word' && /^(th|st|nd|rd)$/.test(single.v)) return `${base} ${single.v}`;
      if (single.k === 'op' && single.raw === '+') return `${base} plus`;
      if (single.k === 'op' && single.raw === '-') return `${base} minus`;
      if (single.k === 'paren') return `${base}, derivative of order ${speak(single.nodes)}`;
    }
    if (sup.length === 2 && sup[0].k === 'op' && sup[0].raw === '-' && digits([sup[1]]) === 1 && isInvertible(node)) return `${base} inverse`;
    return simple(sup) || (single && single.k === 'frac') ? `${base} to the power ${speak(sup)}` : `${base} to the power ${speak(sup)}, end power,`;
  }
  const isSet = node => (node.k === 'id' && /^[A-Z]$/.test(node.v)) || (node.k === 'paren' && node.nodes.some(item => /^(union|intersect)$/.test(item.v)));
  const isInvertible = node => node.k === 'id' && (FUNCTION_NAMES.has(node.v) || /^[A-Z]$/.test(node.v));

  function subscript(node, base) {
    if (!node.sub || !node.sub.length) return base;
    const single = only(node.sub);
    if (single && single.k === 'word' && single.text) return `${base} ${single.v}`;
    const inner = speak(node.sub);
    return simple(node.sub) || node.sub.every(item => ['id', 'num', 'comma'].includes(item.k)) ? `${base} sub ${inner}` : `${base} sub ${inner}, end sub,`;
  }

  function limits(node) {
    const low = node.sub || [];
    const high = node.sup || [];
    if (node.name === 'lim' || node.name === 'limsup' || node.name === 'liminf') {
      const arrow = low.findIndex(item => item.raw === 'to');
      if (arrow < 0) return low.length ? `${node.v} over ${speak(low)}` : node.v;
      const target = low.slice(arrow + 1);
      const last = target[target.length - 1];
      const side = last && last.sup && only(last.sup) && { '+': ' from above', '-': ' from below' }[only(last.sup).raw];
      const goal = side ? [...target.slice(0, -1), { ...last, sup: undefined }] : target;
      return `${node.v} as ${speak(low.slice(0, arrow))} approaches ${speak(goal)}${side || ''}`;
    }
    if (low.length && high.length) return `${node.v} from ${speak(low)} to ${speak(high)}`;
    if (low.length) return `${node.v} over ${speak(low)}`;
    return node.v;
  }

  function fraction(node) {
    const calculus = derivative(node.num, node.den);
    if (calculus) return calculus;
    const top = digits(node.num);
    const bottom = digits(node.den);
    if (top !== null && DENOMINATORS[bottom] && top > 0 && top < 20) return { text: `${COUNTS[top] || top} ${DENOMINATORS[bottom][top === 1 ? 0 : 1]}`, numeric: true };
    if (simple(node.num) && simple(node.den)) return { text: `${speak(node.num)} over ${speak(node.den)}` };
    return { text: `the fraction ${speak(node.num)}, over ${speak(node.den)}, end fraction,` };
  }

  function table(node) {
    const row = cells => cells.map(speak).filter(Boolean).join(', ');
    if (/matrix$|^array$/.test(node.name)) {
      const columns = Math.max(...node.rows.map(cells => cells.length), 0);
      const name = node.name === 'vmatrix' ? 'the determinant of a' : 'a';
      if (columns === 1) return `the column vector ${node.rows.map(row).join(', ')},`;
      return `${name} ${node.rows.length} by ${columns} matrix. ${node.rows.map((cells, i) => `Row ${i + 1}: ${row(cells)}.`).join(' ')} End matrix,`;
    }
    if (node.name === 'cases') return `these cases: ${node.rows.map(row).join('; ')}.`;
    return node.rows.map(cells => cells.map(speak).filter(Boolean).join(' ')).join('. ');
  }

  function parenthesis(node, previous) {
    const parts = splitAt(node.nodes, 'comma');
    if (parts.length === 2 && node.open !== (node.close === ')' ? '(' : '[')) return `the interval from ${speak(parts[0])} to ${speak(parts[1])}`;
    if (parts.length === 2 && node.open === '[') return `the closed interval from ${speak(parts[0])} to ${speak(parts[1])}`;
    if (parts.length > 1) return `the ${parts.length === 2 ? 'pair' : parts.length === 3 ? 'triple' : 'list'} ${parts.map(speak).join(', ')},`;
    /* (2x)^2 and (-3)^2 need the word "quantity", or the power would seem to belong to the last symbol only. */
    const short = node.sup ? node.nodes.length === 1 && simple(node.nodes) && node.nodes[0].k !== 'frac' : simple(node.nodes);
    const body = short ? speak(node.nodes) : `the quantity ${speak(node.nodes)},`;
    return previous && isOperand(previous) ? `times ${body}` : body;
  }
  const isOperand = node => !node.operator && ['num', 'id', 'paren', 'frac', 'sqrt', 'abs', 'norm', 'accent', 'group', 'set', 'binom'].includes(node.k);

  /* f(x) reads "f of x", while x(x + 1) is a product. */
  function isApplication(node, next) {
    if (!next || next.k !== 'paren') return false;
    if (node.k === 'fn') return true;
    if (node.k === 'accent') return true;
    if (node.k !== 'id') return false;
    if (node.primes || FUNCTION_NAMES.has(node.v) || node.v === 'E') return true;
    const inner = only(next.nodes);
    if (!inner || !bare(inner) || next.open !== '(') return false;
    if (inner.k === 'num') return /^[a-zA-Z]$/.test(node.v) && !/^[a-e]$/.test(node.v) && !node.sup;
    return inner.k === 'id' && /^(t|x|s|r|n|theta|omega)$/.test(inner.v) && inner.v !== node.v && !/^[a-eikmn]$/.test(node.v);
  }

  function speakAtom(node, previous) {
    let base;
    let trailing = '';
    switch (node.k) {
      case 'num': case 'word': base = node.v; break;
      case 'id': base = node.v; break;
      case 'empty': base = ''; break;
      case 'set': base = node.sup && !(only(node.sup) && only(node.sup).k === 'op') ? null : NUMBER_SETS[node.letter]; if (base === null) return `${node.letter} ${speak(node.sup)}`; if (node.sup) return `${base.replace('the ', only(node.sup).raw === '+' ? 'the positive ' : 'the ')}`; break;
      case 'accent': { const [before, after] = ACCENTS[node.name]; base = `${before}${speak(node.nodes)}${after}`; break; }
      case 'group': base = simple(node.nodes) || (!node.sup && !node.sub) ? speak(node.nodes) : `the quantity ${speak(node.nodes)},`; break;
      case 'paren': base = parenthesis(node, previous); break;
      case 'braces': return braces(node);
      case 'abs': base = simple(node.nodes) ? `the absolute value of ${speak(node.nodes)}` : `the absolute value of ${speak(node.nodes)}, end absolute value,`; break;
      case 'norm': base = `the norm of ${speak(node.nodes)}`; if (!simple(node.nodes)) base += ','; break;
      case 'ket': base = `ket ${speak(node.nodes)}`; break;
      case 'wrap': base = `${node.before} ${speak(node.nodes)}`; if (!simple(node.nodes)) base += ','; break;
      case 'table': base = table(node); break;
      case 'binom': base = `${speak(node.num)} choose ${speak(node.den)}`; break;
      case 'frac': {
        const result = fraction(node);
        base = result.numeric && previous && previous.k === 'num' && bare(previous) ? `and ${result.text}` : result.text;
        if (result.open) { trailing = ' of'; node.operator = true; }
        else if (!result.numeric && /^the /.test(base) && previous && isOperand(previous)) base = `times ${base}`;
        break;
      }
      case 'sqrt': {
        const index = node.index ? digits(node.index) : 2;
        const kind = index === 2 ? 'square' : index === 3 ? 'cube' : `${ORDINALS[index] || `${speak(node.index)} th`}`;
        base = `${previous && isOperand(previous) && !(node.sup || node.sub) ? 'times ' : ''}the ${kind} root of ${speak(node.nodes)}${simple(node.nodes) ? '' : ', end root,'}`;
        break;
      }
      default: base = node.v || '';
    }
    if (node.primes) base += node.primes === 1 ? ' prime' : node.primes === 2 ? ' double prime' : ' triple prime';
    if (node.factorial && !node.sup) base += ' factorial';
    base = subscript(node, base);
    if (node.sup) base = power(node, base.replace(/,$/, ','));
    if (node.factorial && node.sup) base += ' factorial';
    return base + trailing;
  }

  function braces(node) {
    const mid = node.nodes.findIndex(item => item.k === 'mid' || item.k === 'colon');
    if (mid > 0) return `the set of ${speak(node.nodes.slice(0, mid)).replace(' is in ', ' in ')} such that ${speak(node.nodes.slice(mid + 1))},`;
    return node.nodes.length ? `the set ${speak(node.nodes)},` : 'the empty set';
  }

  function functionName(node) {
    const inverse = node.sup && node.sup.length === 2 && node.sup[0].raw === '-' && digits([node.sup[1]]) === 1;
    let name = inverse ? `inverse ${node.v}` : node.v;
    if (node.sub && node.sub.length) name += /^(log|lg)$/.test(node.name) ? ` base ${speak(node.sub)}` : ` over ${speak(node.sub)}`;
    if (node.sup && !inverse) name = power({ ...node, sub: undefined }, name);
    return name;
  }

  function speak(nodes) {
    const words = [];
    let compared = false;
    let quantified = false;
    const integral = nodes.some(node => node.k === 'big' && /int$/.test(node.name));
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      const previous = nodes[i - 1];
      const next = nodes[i + 1];
      if (node.k === 'comma' || node.k === 'pause') { words.push(','); compared = false; quantified = false; continue; }
      if (node.k === 'colon') { words.push(nodes.slice(i).some(item => item.raw === 'to') ? 'from' : ','); continue; }
      if (node.k === 'mid') { words.push(nodes.slice(0, i).some(item => item.k === 'rel' && item.raw === 'in') ? 'such that' : 'given'); continue; }
      if (node.k === 'op') {
        const leading = !previous || ['op', 'rel', 'comma', 'colon', 'pause', 'fn', 'big', 'mid', 'prefix'].includes(previous.k);
        if (node.raw === '-' && leading) words.push('negative');
        else if (node.raw === '+' && leading) words.push('positive');
        else if (node.raw === 'cdot' && previous && previous.v === 'del') words.push('dot');
        else if ((node.raw === 'cdot' || node.raw === 'times') && isVector(previous) && (isVector(next) || (next && next.v === 'd' && isVector(nodes[i + 2])))) words.push(node.raw === 'cdot' ? 'dot' : 'cross');
        else words.push(node.v);
        continue;
      }
      if (node.k === 'rel') {
        if (node.raw === 'to' && nodes.slice(0, i).some(item => item.k === 'colon')) words.push('to');
        else if (node.raw === 'sim' && next && (next.k === 'id' || next.k === 'fn' || next.k === 'word') && nodes[i + 2] && nodes[i + 2].k === 'paren') {
          words.push('is distributed as', speakAtom(next, node), 'of', argumentsOf(nodes[i + 2]));
          i += 2;
        } else if (quantified && /^is /.test(node.v)) words.push(node.v.slice(3));
        else if (compared && /^is /.test(node.v)) words.push(`, which ${node.v}`);
        else words.push(node.v);
        compared = /^is /.test(node.v);
        quantified = false;
        continue;
      }
      if (node.k === 'prefix') { words.push(node.v); quantified = /^(for|there)/.test(node.v); continue; }
      if (node.k === 'big') {
        words.push(limits(node), next ? 'of' : '');
        if (next && next.k === 'paren' && LIMIT_FUNCTIONS[node.name]) { words.push(argumentsOf(next)); i += 1; }
        continue;
      }
      if (integral && node.k === 'id' && node.v === 'd' && previous && previous.k !== 'big' && previous.k !== 'op' && next && next.k === 'id') words.push(',');
      if (node.k === 'fn') {
        words.push(functionName(node), next && !['op', 'rel', 'comma', 'pause'].includes(next.k) ? 'of' : '');
        if (next && next.k === 'paren') { words.push(argumentsOf(next)); i += 1; }
        continue;
      }
      if (isApplication(node, next)) {
        if (node.k === 'id' && node.v === 'E' && next.open === '[') words.push('the expected value of', argumentsOf(next));
        else if (node.k === 'id' && node.v === 'P' && namesEvent(next.nodes)) words.push('the probability of', argumentsOf(next));
        else words.push(speakAtom(node, previous), 'of', argumentsOf(next));
        i += 1;
        continue;
      }
      words.push(speakAtom(node, previous));
    }
    return words.filter(Boolean).join(' ')
      .replace(/\s+/g, ' ')
      .replace(/\s+([,.;])/g, '$1')
      .replace(/,(?:\s*,)+/g, ',')
      .replace(/,([.;])/g, '$1')
      .replace(/^[,;\s]+|[,;\s]+$/g, '');
  }
  /* P(A) and P(X > 2) are probabilities, while P(x) is usually a polynomial. */
  const namesEvent = nodes => nodes.some(node => node.k === 'mid' || node.k === 'rel' || node.k === 'word' || (node.k === 'id' && /^[A-Z]$/.test(node.v)));
  const isVector = node => Boolean(node) && (node.bold || node.k === 'accent' && /vec|arrow|hat/.test(node.name) || node.k === 'id' && node.v === 'del');

  function argumentsOf(node) {
    const parts = splitAt(node.nodes, 'comma').map(speak);
    let text = parts.length === 2 ? parts.join(' and ') : parts.join(', ');
    /* f(x + 1) must not sound like f(x) + 1. */
    if (parts.length === 1 && node.nodes.some((item, i) => i > 0 && item.k === 'op' && /^(\+|-|pm|mp)$/.test(item.raw))) text = `the quantity ${text}`;
    if (!simple(node.nodes) && parts.length !== 2) text += ',';
    return node.sup ? power({ ...node, sub: undefined }, text) : text;
  }

  /** One TeX expression to words, for example \frac{1}{2}mv^2 to "one half m v squared". */
  function texToSpeech(tex) {
    try {
      return speak(new Reader(tex).sequence());
    } catch (error) {
      /* Reading must never break the conversation. Fall back to the letters and numbers. */
      return String(tex || '').replace(/\\[a-zA-Z]+|[{}$\\^_&]/g, ' ').replace(/\s+/g, ' ').trim();
    }
  }

  /** A whole reply to text that a speech engine can read. */
  function toSpeech(markdown) {
    const source = String(markdown || '').replace(/```[\s\S]*?(```|$)/g, '\nThere is a block of code on the screen.\n');
    const split = win.TutorContext && win.TutorContext.splitMath;
    const segments = split ? split(source) : [{ type: 'text', value: source }];
    return segments.map(segment => {
      if (segment.type === 'math') return ` ${texToSpeech(segment.value)}${segment.display ? '.' : ''} `;
      if (segment.type === 'code') return ` ${segment.value} `;
      return segment.value
        .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/^[ \t]{0,3}#{1,6}[ \t]+(.*)$/gm, '$1.')
        .replace(/^[ \t]*(?:[-*+]|\d+[.)])[ \t]+/gm, '')
        .replace(/[*_]{1,3}(?=\S)|(\S)[*_]{1,3}/g, '$1')
        .replace(/\n{2,}/g, '.\n');
    }).join('')
      .replace(/([^.!?:;,\s])[ \t]*\n/g, '$1.\n')
      .replace(/\s+/g, ' ')
      .replace(/\s+([.,;:!?])/g, '$1')
      .replace(/([.!?:;,])(?:\s*[.,])+/g, '$1')
      /* The same sign means 'by' in the size of a table. */
      .replace(/\b([a-z]|\d+) times ([a-z]|\d+)(?= (?:matrix|matrices|table|grid|board|identity|block|system)\b)/g, '$1 by $2')
      .trim();
  }

  /** Splits speech into short pieces. Some engines stop in the middle of a long one. */
  function speechChunks(text, max = 220) {
    const out = [];
    for (const sentence of String(text || '').match(/[^.!?]+[.!?]*\s*/g) || []) {
      let rest = sentence.trim();
      while (rest.length > max) {
        const cut = Math.max(rest.lastIndexOf(', ', max), rest.lastIndexOf(' ', max));
        const at = cut > 40 ? cut + 1 : max;
        out.push(rest.slice(0, at).trim());
        rest = rest.slice(at).trim();
      }
      if (!rest) continue;
      const last = out[out.length - 1];
      if (last && last.length + rest.length < max * 0.6) out[out.length - 1] = `${last} ${rest}`;
      else out.push(rest);
    }
    return out;
  }

  /* ============================================================
     SHARED HELPERS
     ============================================================ */

  const providers = () => win.TutorProviders;
  const fail = (code, message) => { const kit = providers(); return kit ? new kit.TutorError(code, message) : Object.assign(new Error(message), { code }); };
  const language = () => (typeof navigator !== 'undefined' && navigator.language) || 'en-US';

  function micError(error) {
    const name = error && (error.name || error.error);
    if (name === 'NotAllowedError' || name === 'not-allowed' || name === 'service-not-allowed') return fail('mic', 'The browser blocked the microphone. Allow it in the address bar, then hold the button again.');
    if (name === 'NotFoundError' || name === 'audio-capture') return fail('mic', 'No microphone was found.');
    if (name === 'network') return fail('offline', 'Speech recognition needs a connection in this browser. Typing still works.');
    if (name === 'language-not-supported') return fail('mic', 'This browser has no speech recognition ready for your language. Check the voice settings. Typing still works.');
    return error && error.code ? error : fail('mic', 'The microphone stopped unexpectedly. Try again.');
  }

  const registry = () => {
    const items = new Map();
    return {
      register(adapter) {
        if (!adapter || !adapter.id) throw new Error('A voice adapter needs an id.');
        items.set(adapter.id, { label: adapter.id, fields: [], available: () => true, ...adapter });
        return items.get(adapter.id);
      },
      get: id => items.get(id) || null,
      list: () => [...items.values()].filter(adapter => adapter.available())
    };
  };
  const stt = registry();
  const tts = registry();
  const realtime = registry();

  const field = (key, label, type, value, help = '', placeholder = '') => ({ key, label, type, default: value, help, placeholder });
  const bearer = config => { const key = providers().checkKey(config.key, 'the speech service'); return key ? { Authorization: `Bearer ${key}` } : {}; };
  const withField = (adapter, config, key) => String((config && config[key]) || (adapter.fields.find(item => item.key === key) || {}).default || '').trim();

  /* ============================================================
     SPEECH TO TEXT
     start({ lang, config, onPartial, onFinal, onError, onState }) returns { stop(), abort() }.
     stop() ends the recording and leads to exactly one onFinal or onError. abort() ends it silently.
     ============================================================ */

  const Recognition = () => win.SpeechRecognition || win.webkitSpeechRecognition || null;
  /* The on-device query runs only when the learner asks for it: some browser builds crash the page on this call. */

  /** 'available', 'downloadable', 'downloading', or 'unavailable'. */
  async function onDeviceStatus(lang = language()) {
    const Api = Recognition();
    if (!Api || typeof Api.available !== 'function') return 'unavailable';
    try { return await Api.available({ langs: [lang], processLocally: true }); } catch (error) { return 'unavailable'; }
  }

  /** Downloads the language pack if needed. Resolves to true when speech can stay on the device. */
  async function installOnDevice(lang = language()) {
    const status = await onDeviceStatus(lang);
    if (status === 'available') return true;
    if (status === 'unavailable' || typeof Recognition().install !== 'function') return false;
    try { return (await Recognition().install({ langs: [lang], processLocally: true })) !== false && (await onDeviceStatus(lang)) === 'available'; } catch (error) { return false; }
  }

  const staysLocal = config => Boolean(config) && config.onDevice === 'yes';

  stt.register({
    id: 'browser',
    label: 'Browser speech recognition',
    available: () => Boolean(Recognition()),
    fields: [{ key: 'onDevice', label: 'Where speech is recognized', type: 'select', default: '', options: [['', 'The browser decides'], ['yes', 'Only on this device']], help: '' }],
    privacy: config => (staysLocal(config)
      ? 'Your speech is recognized on this device.'
      : 'Your browser may send the recording to the company that makes it, or to its speech service, to turn it into text.'),
    destination: config => (staysLocal(config) ? 'this device' : "your browser's speech service"),
    start({ lang = language(), config, onPartial, onFinal, onError, onState }) {
      const recognition = new (Recognition())();
      let settled = '';
      let latest = '';
      let closed = false;
      const finish = (report, value) => { if (closed) return; closed = true; if (onState) onState('idle'); if (report) report(value); };
      recognition.lang = lang;
      recognition.interimResults = true;
      recognition.continuous = true;
      if (staysLocal(config)) recognition.processLocally = true;
      recognition.onstart = () => onState && onState('listening');
      recognition.onresult = event => {
        let interim = '';
        settled = '';
        for (const result of event.results) { if (result.isFinal) settled += result[0].transcript; else interim += result[0].transcript; }
        latest = `${settled}${interim}`.trim();
        if (onPartial) onPartial(latest);
      };
      recognition.onerror = event => { if (event.error !== 'no-speech' && event.error !== 'aborted') finish(onError, micError(event)); };
      recognition.onend = () => finish(onFinal, latest);
      try { recognition.start(); } catch (error) { finish(onError, micError(error)); }
      return {
        stop() { try { recognition.stop(); } catch (error) { finish(onFinal, latest); } },
        abort() { finish(null); try { recognition.abort(); } catch (error) { /* already ended */ } }
      };
    }
  });

  /** Records while the button is held, then hands one audio file to transcribe(). */
  function recorder(transcribe) {
    return ({ config = {}, onFinal, onError, onState }) => {
      const control = new AbortController();
      let stream = null;
      let media = null;
      let wantStop = false;
      let closed = false;
      const release = () => { if (stream) stream.getTracks().forEach(track => track.stop()); stream = null; };
      const finish = (report, value) => { if (closed) return; closed = true; release(); if (onState) onState('idle'); if (report) report(value); };
      (async () => {
        if (!navigator.mediaDevices || typeof MediaRecorder === 'undefined') throw fail('mic', 'This browser cannot record audio.');
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (closed || wantStop) { finish(wantStop && !closed ? onFinal : null, ''); release(); return; }
        const type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find(item => MediaRecorder.isTypeSupported(item)) || '';
        const chunks = [];
        media = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
        media.ondataavailable = event => { if (event.data && event.data.size) chunks.push(event.data); };
        media.onerror = () => finish(onError, micError({}));
        media.onstop = async () => {
          release();
          if (closed) return;
          if (onState) onState('transcribing');
          try {
            const blob = new Blob(chunks, { type: media.mimeType || type || 'audio/webm' });
            finish(onFinal, blob.size ? String(await transcribe(blob, config, control.signal) || '').trim() : '');
          } catch (error) { finish(onError, error); }
        };
        media.start();
        if (onState) onState('listening');
      })().catch(error => finish(onError, micError(error)));
      return {
        stop() { wantStop = true; if (media && media.state !== 'inactive') media.stop(); },
        abort() { closed = true; control.abort(); if (media && media.state !== 'inactive') media.stop(); release(); if (onState) onState('idle'); }
      };
    };
  }
  const canRecord = () => typeof MediaRecorder !== 'undefined' && typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices);
  const extension = blob => (/mp4/.test(blob.type) ? 'm4a' : /ogg/.test(blob.type) ? 'ogg' : 'webm');

  function registerTranscriber({ id, label, slot, fields, endpoint, fill, headers = bearer, host }) {
    const adapter = {
      id, label, slot, fields, available: canRecord,
      privacy: config => `Each recording goes to ${host(config)} when you release the button.`,
      destination: host,
      start: recorder(async (blob, config, signal) => {
        const form = new FormData();
        form.append('file', blob, `speech.${extension(blob)}`);
        fill(form, config);
        const data = await providers().request(adapter, endpoint(config), { body: form, headers: headers(config), config, signal });
        return data.text;
      })
    };
    return stt.register(adapter);
  }
  const hostName = url => String(url || '').replace(/^https?:\/\//, '').replace(/[/?#].*$/, '') || 'the server you set';

  registerTranscriber({
    id: 'openai-stt', label: 'OpenAI transcription', slot: 'openai',
    fields: [field('key', 'API key', 'password', '', 'Shared with the OpenAI tutor provider.'), field('model', 'Model', 'text', 'gpt-transcribe')],
    endpoint: () => 'https://api.openai.com/v1/audio/transcriptions',
    host: () => 'api.openai.com',
    fill(form, config) {
      form.append('model', withField(stt.get('openai-stt'), config, 'model'));
      form.append('prompt', 'A learner asks a question about mathematics or physics.');
    }
  });
  registerTranscriber({
    id: 'elevenlabs-stt', label: 'ElevenLabs transcription', slot: 'elevenlabs',
    fields: [field('key', 'API key', 'password', '', 'Shared with ElevenLabs speech.'), field('model', 'Model', 'text', 'scribe_v2')],
    endpoint: () => 'https://api.elevenlabs.io/v1/speech-to-text',
    host: () => 'api.elevenlabs.io',
    headers: config => ({ 'xi-api-key': providers().checkKey(config.key, 'ElevenLabs') }),
    fill(form, config) { form.append('model_id', withField(stt.get('elevenlabs-stt'), config, 'model')); }
  });
  registerTranscriber({
    id: 'custom-stt', label: 'Your own transcription server', slot: 'voice-custom',
    fields: [field('baseUrl', 'Server address', 'url', 'http://localhost:8000/v1', 'Needs an OpenAI-style /audio/transcriptions route.'), field('model', 'Model', 'text', '', 'The name your server expects.', 'whisper'), field('key', 'API key', 'password', '', 'Only if your server asks for one.')],
    endpoint: config => `${providers().checkUrl(withField(stt.get('custom-stt'), config, 'baseUrl'), 'your transcription server')}/audio/transcriptions`,
    host: config => hostName(withField(stt.get('custom-stt'), config, 'baseUrl')),
    fill(form, config) { const model = withField(stt.get('custom-stt'), config, 'model'); if (model) form.append('model', model); }
  });

  /* ============================================================
     TEXT TO SPEECH
     speak({ text, voice, rate, lang, config, signal }) resolves when playback ends or the signal aborts.
     ============================================================ */

  function browserVoices(lang = language()) {
    if (!win.speechSynthesis) return [];
    const base = lang.slice(0, 2).toLowerCase();
    return win.speechSynthesis.getVoices()
      .filter(voice => voice.lang.toLowerCase().startsWith(base))
      .map(voice => ({ id: voice.voiceURI, label: `${voice.name}${voice.localService ? '' : ' (online voice)'}`, local: voice.localService, native: voice }))
      .sort((a, b) => Number(b.local) - Number(a.local));
  }

  tts.register({
    id: 'browser',
    label: 'Browser voice',
    available: () => Boolean(win.speechSynthesis && win.SpeechSynthesisUtterance),
    voices: async (config, lang) => browserVoices(lang).map(({ native, ...voice }) => voice),
    privacy: () => 'Voices marked "online voice" send the text to the company behind the browser. The others work on this device.',
    destination: () => 'this device',
    async speak({ text, voice, rate = 1, lang = language(), signal }) {
      const synth = win.speechSynthesis;
      const voices = browserVoices(lang);
      const chosen = voices.find(item => item.id === voice) || voices.find(item => item.local) || null;
      synth.cancel();
      const stop = () => synth.cancel();
      if (signal) signal.addEventListener('abort', stop, { once: true });
      try {
        for (const chunk of speechChunks(text)) {
          if (signal && signal.aborted) return;
          await new Promise((resolve, reject) => {
            const utterance = new win.SpeechSynthesisUtterance(chunk);
            utterance.lang = lang;
            utterance.rate = rate;
            if (chosen) utterance.voice = chosen.native;
            utterance.onend = resolve;
            utterance.onerror = event => (/interrupted|canceled/.test(event.error) ? resolve() : reject(fail('voice', event.error === 'not-allowed' ? 'The browser allows speech only after you click on the page.' : 'The browser could not speak this reply.')));
            synth.speak(utterance);
          });
        }
      } finally { if (signal) signal.removeEventListener('abort', stop); }
    }
  });

  function playBlob(blob, rate, signal) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      const done = (settle, value) => { audio.pause(); URL.revokeObjectURL(url); if (signal) signal.removeEventListener('abort', stop); settle(value); };
      const stop = () => done(resolve);
      if (signal) { if (signal.aborted) { stop(); return; } signal.addEventListener('abort', stop, { once: true }); }
      audio.playbackRate = rate || 1;
      audio.onended = () => done(resolve);
      audio.onerror = () => done(reject, fail('voice', 'The speech audio could not be played.'));
      audio.play().catch(() => done(reject, fail('voice', 'The browser allows sound only after you click on the page.')));
    });
  }

  function registerSpeaker({ id, label, slot, fields, host, build, voices }) {
    const adapter = {
      id, label, slot, fields, voices,
      available: () => typeof Audio !== 'undefined',
      privacy: config => `The text of each spoken reply goes to ${host(config)}.`,
      destination: host,
      async speak({ text, voice, rate, config = {}, signal }) {
        for (const chunk of speechChunks(text, 1800)) {
          if (signal && signal.aborted) return;
          const { url, headers, body } = build(chunk, { ...config, voice: voice || withField(adapter, config, 'voice') });
          const blob = await providers().request(adapter, url, { headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify(body), config, signal, as: 'blob' });
          await playBlob(blob, rate, signal);
        }
      }
    };
    return tts.register(adapter);
  }

  registerSpeaker({
    id: 'openai-tts', label: 'OpenAI speech', slot: 'openai',
    fields: [field('key', 'API key', 'password', '', 'Shared with the OpenAI tutor provider.'), field('model', 'Model', 'text', 'gpt-4o-mini-tts'), field('voice', 'Voice name', 'text', 'marin')],
    host: () => 'api.openai.com',
    build: (input, config) => ({
      url: 'https://api.openai.com/v1/audio/speech', headers: bearer(config),
      body: { model: withField(tts.get('openai-tts'), config, 'model'), voice: config.voice, input, response_format: 'mp3', instructions: 'Read calmly and clearly. Leave a short pause at each comma inside mathematics.' }
    })
  });
  registerSpeaker({
    id: 'elevenlabs-tts', label: 'ElevenLabs speech', slot: 'elevenlabs',
    fields: [field('key', 'API key', 'password', '', 'Shared with ElevenLabs transcription.'), field('model', 'Model', 'text', 'eleven_multilingual_v2'), field('voice', 'Voice ID', 'text', '', 'Copy the ID from your ElevenLabs voice list.')],
    host: () => 'api.elevenlabs.io',
    build(text, config) {
      if (!config.voice) throw fail('voice', 'Add an ElevenLabs voice ID in the voice settings.');
      return {
        url: `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(config.voice)}?output_format=mp3_44100_128`,
        headers: { 'xi-api-key': providers().checkKey(config.key, 'ElevenLabs') },
        body: { text, model_id: withField(tts.get('elevenlabs-tts'), config, 'model') }
      };
    }
  });
  registerSpeaker({
    id: 'custom-tts', label: 'Your own speech server', slot: 'voice-custom',
    fields: [field('baseUrl', 'Server address', 'url', 'http://localhost:8000/v1', 'Needs an OpenAI-style /audio/speech route.'), field('model', 'Model', 'text', '', 'The name your server expects.', 'tts'), field('voice', 'Voice name', 'text', ''), field('key', 'API key', 'password', '', 'Only if your server asks for one.')],
    host: config => hostName(withField(tts.get('custom-tts'), config, 'baseUrl')),
    build(input, config) {
      const adapter = tts.get('custom-tts');
      const model = withField(adapter, config, 'model');
      return {
        url: `${providers().checkUrl(withField(adapter, config, 'baseUrl'), 'your speech server')}/audio/speech`, headers: bearer(config),
        body: { ...(model ? { model } : {}), ...(config.voice ? { voice: config.voice } : {}), input, response_format: 'mp3' }
      };
    }
  });

  /* ============================================================
     REALTIME (EXPERIMENTAL, OFF BY DEFAULT)
     connect({ config, instructions, onTranscript, onAudio, onState }) resolves to { send(text), interrupt(), stop() }.
     ============================================================ */

  /** Maps one realtime server event to the callbacks. Separate from the connection so that it can be tested. */
  function handleRealtimeEvent(event, { onTranscript, onAudio, onState, secrets = [] }) {
    switch (event && event.type) {
      case 'conversation.item.input_audio_transcription.completed': if (onTranscript) onTranscript({ role: 'user', text: event.transcript || '', final: true }); break;
      case 'response.output_audio_transcript.delta':
      case 'response.output_text.delta': if (onTranscript) onTranscript({ role: 'assistant', text: event.delta || '', final: false }); break;
      case 'response.output_audio_transcript.done': if (onTranscript) onTranscript({ role: 'assistant', text: event.transcript || '', final: true }); break;
      case 'response.output_text.done': if (onTranscript) onTranscript({ role: 'assistant', text: event.text || '', final: true }); break;
      case 'output_audio_buffer.started': if (onAudio) onAudio({ speaking: true }); if (onState) onState('speaking'); break;
      case 'output_audio_buffer.stopped':
      case 'output_audio_buffer.cleared': if (onAudio) onAudio({ speaking: false }); if (onState) onState('listening'); break;
      case 'input_audio_buffer.speech_started': if (onState) onState('listening'); break;
      case 'response.created': if (onState) onState('thinking'); break;
      case 'error': if (onState) onState('error', providers().redact((event.error && event.error.message) || 'The live session reported an error.', secrets)); break;
      default:
    }
  }

  realtime.register({
    id: 'openai-webrtc',
    label: 'OpenAI-compatible live voice (experimental)',
    slot: 'openai',
    experimental: true,
    available: () => typeof RTCPeerConnection !== 'undefined' && canRecord(),
    fields: [
      field('key', 'API key', 'password', '', 'Used once to create a short-lived session token. Shared with the OpenAI tutor provider.'),
      field('model', 'Model', 'text', 'gpt-realtime-2.1'),
      field('voice', 'Voice name', 'text', 'marin'),
      field('baseUrl', 'Server address', 'url', 'https://api.openai.com/v1', 'Any server with the same /realtime/client_secrets and /realtime/calls routes.')
    ],
    privacy: config => `While a live session runs, your microphone streams to ${hostName(withField(realtime.get('openai-webrtc'), config, 'baseUrl'))}.`,
    destination: config => hostName(withField(realtime.get('openai-webrtc'), config, 'baseUrl')),
    async connect({ config = {}, instructions = '', onTranscript, onAudio, onState }) {
      const adapter = realtime.get('openai-webrtc');
      const kit = providers();
      const base = kit.checkUrl(withField(adapter, config, 'baseUrl'), adapter.label);
      const state = (name, detail) => onState && onState(name, detail);
      const player = typeof Audio !== 'undefined' ? new Audio() : null;
      let peer = null;
      let microphone = null;
      let ended = false;
      const stop = () => {
        if (ended) return;
        ended = true;
        if (microphone) microphone.getTracks().forEach(track => track.stop());
        if (peer) peer.close();
        if (player) { player.pause(); player.srcObject = null; }
        state('idle');
      };
      state('connecting');
      try {
        const session = {
          type: 'realtime', model: withField(adapter, config, 'model'), instructions,
          audio: { input: { transcription: { model: 'gpt-transcribe' } }, output: { voice: withField(adapter, config, 'voice') } }
        };
        const secret = await kit.request(adapter, `${base}/realtime/client_secrets`, { headers: { ...bearer(config), 'Content-Type': 'application/json' }, body: JSON.stringify({ session }), config });
        if (!secret || !secret.value) throw fail('format', 'The server did not return a session token.');
        microphone = await navigator.mediaDevices.getUserMedia({ audio: true }).catch(error => { throw micError(error); });
        peer = new RTCPeerConnection();
        peer.ontrack = event => { if (player) { player.srcObject = event.streams[0]; player.play().catch(() => state('error', 'The browser blocked the sound. Click on the page, then start again.')); } if (onAudio) onAudio({ stream: event.streams[0], speaking: false }); };
        peer.onconnectionstatechange = () => { if (['failed', 'disconnected', 'closed'].includes(peer.connectionState)) stop(); };
        microphone.getTracks().forEach(track => peer.addTrack(track, microphone));
        const channel = peer.createDataChannel('oai-events');
        channel.onopen = () => state('listening');
        channel.onmessage = message => {
          let event = null;
          try { event = JSON.parse(message.data); } catch (error) { return; }
          handleRealtimeEvent(event, { onTranscript, onAudio, onState, secrets: [config.key, secret.value] });
        };
        const post = event => { if (channel.readyState === 'open') channel.send(JSON.stringify(event)); };
        await peer.setLocalDescription(await peer.createOffer());
        const answer = await kit.request(adapter, `${base}/realtime/calls`, { headers: { Authorization: `Bearer ${secret.value}`, 'Content-Type': 'application/sdp' }, body: peer.localDescription.sdp, config, as: 'text' });
        await peer.setRemoteDescription({ type: 'answer', sdp: answer });
        return {
          send(text) {
            post({ type: 'conversation.item.create', item: { type: 'message', role: 'user', content: [{ type: 'input_text', text }] } });
            post({ type: 'response.create' });
          },
          interrupt() { post({ type: 'response.cancel' }); post({ type: 'output_audio_buffer.clear' }); },
          stop
        };
      } catch (error) {
        stop();
        throw kit.toTutorError(error, config);
      }
    }
  });

  /* ============================================================
     PLAYBACK CONTROL
     ============================================================ */

  let playing = null;

  /** Reads one reply aloud. A new call or stopSpeaking() interrupts the current one. `adapter` is an id, or an adapter object. */
  async function speakReply(markdown, { adapter = 'browser', onState, ...options } = {}) {
    stopSpeaking();
    const engine = typeof adapter === 'string' ? tts.get(adapter) : adapter;
    const text = toSpeech(markdown);
    if (!engine || !engine.available() || !text) return false;
    const control = new AbortController();
    playing = control;
    if (onState) onState('speaking');
    try {
      await engine.speak({ ...options, text, signal: control.signal });
      return !control.signal.aborted;
    } catch (error) {
      if (control.signal.aborted) return false;
      throw error;
    } finally {
      if (playing === control) playing = null;
      if (onState) onState('idle');
    }
  }
  function stopSpeaking() { if (playing) { playing.abort(); playing = null; } }

  const TutorVoice = {
    texToSpeech, toSpeech, speechChunks,
    stt, tts, realtime,
    registerSTT: stt.register, registerTTS: tts.register, registerRealtime: realtime.register,
    onDeviceStatus, installOnDevice, handleRealtimeEvent,
    speak: speakReply, stopSpeaking, isSpeaking: () => Boolean(playing)
  };
  if (typeof window !== 'undefined') window.TutorVoice = TutorVoice;
})();
