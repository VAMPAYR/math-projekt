/* TutorVoice: speech in, speech out, and reading mathematics aloud.
   Every part is optional. Adapters state plainly where audio and text go.
   Contract and setup notes: docs/tutor.md */
(() => {
  'use strict';

  const win = typeof window !== 'undefined' ? window : {};

  /* ============================================================
     MATHEMATICS TO SPEECH
     A small TeX reader builds a tree. The speaker says it the way a teacher does who points at the formula on the board.
     Three rules shape the words:
     1. A comma closes what "of", "over", "to the", or "sub" has opened. "The square root of x plus 1" is one root,
        and "the square root of x, plus 1" is a sum.
     2. The sentence around a formula decides its grammar: "if x is less than 2", "with x less than 2", "let x be less than 2".
     3. A name that the sentence has just given is not said twice: "the point 2, 3", "the classes 1, 2 and 3, 4".
     ============================================================ */

  const wordSet = list => new Set(list.split(' '));

  const GREEK = 'alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi omicron pi rho sigma tau upsilon phi chi psi omega'.split(' ');
  const LETTERS = {
    varepsilon: 'epsilon', vartheta: 'theta', varphi: 'phi', varrho: 'rho', varsigma: 'sigma', varpi: 'pi',
    hbar: 'h bar', ell: 'l', infty: 'infinity', nabla: 'del', partial: 'partial', emptyset: 'the empty set', varnothing: 'the empty set',
    aleph: 'aleph', imath: 'i', jmath: 'j', angle: 'angle', triangle: 'triangle',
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
    Var: 'the variance', Cov: 'the covariance', Corr: 'the correlation', tr: 'the trace', Tr: 'the trace', rank: 'the rank', nullity: 'the nullity',
    sgn: 'the sign', sign: 'the sign', Re: 'the real part', Im: 'the imaginary part', Res: 'the residue', diag: 'the diagonal matrix',
    SE: 'the standard error', VaR: 'the value at risk', ES: 'the expected shortfall', Kn: 'the Knudsen number'
  };
  /* "Sine x" needs no "of" before a single letter or number. */
  const SHORT_FUNCTIONS = wordSet('sin cos tan sec csc cot');
  /* The same sign without an argument is a number that has a name of its own. */
  const LONE_FUNCTIONS = { Re: 'the Reynolds number' };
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
    approx: 'is approximately', simeq: 'is approximately', equiv: 'is equivalent to', cong: 'is congruent to', propto: 'is proportional to', sim: 'behaves like',
    in: 'is in', notin: 'is not in', ni: 'contains', subset: 'is a subset of', subseteq: 'is a subset of', subsetneq: 'is a proper subset of', supset: 'contains', supseteq: 'contains',
    perp: 'is perpendicular to', parallel: 'is parallel to', mapsto: 'maps to', gets: 'becomes', leftarrow: 'becomes', to: 'goes to', rightarrow: 'goes to', longrightarrow: 'goes to',
    leftrightarrow: 'corresponds to', coloneqq: 'is defined as', models: 'models', vdash: 'proves',
    gtrsim: 'is greater than or about', lesssim: 'is less than or about', succ: 'comes after', prec: 'comes before'
  };
  /* These stand between whole statements. */
  const CONNECTIVES = {
    implies: 'implies', Rightarrow: 'implies', Longrightarrow: 'implies', impliedby: 'follows from', Leftarrow: 'follows from', nRightarrow: 'does not imply',
    iff: 'if and only if', Leftrightarrow: 'if and only if', Longleftrightarrow: 'if and only if', therefore: 'therefore', because: 'because'
  };
  /* Signs of order: the direction, and whether the end belongs to the range. */
  const ORDER = {
    '<': [1, false], lt: [1, false], le: [1, true], leq: [1, true], leqslant: [1, true],
    '>': [-1, false], gt: [-1, false], ge: [-1, true], geq: [-1, true], geqslant: [-1, true]
  };
  const OPERATORS = {
    '+': 'plus', '-': 'minus', '−': 'minus', '*': 'times', '/': 'over', pm: 'plus or minus', mp: 'minus or plus', cdot: 'times', times: 'times', div: 'divided by',
    ast: 'star', star: 'star', circ: 'composed with', bullet: 'dot', cup: 'union', cap: 'intersect', setminus: 'without', backslash: 'without',
    land: 'and', wedge: 'and', lor: 'or', vee: 'or', oplus: 'plus', otimes: 'tensor', odot: 'dot', mod: 'mod', bmod: 'mod'
  };
  const SIGNS = wordSet('+ - pm mp');
  const FACTOR_SIGNS = wordSet('* cdot times div otimes odot bullet ast star');
  const PREFIXES = { forall: 'for all', exists: 'there exists', nexists: 'there is no', neg: 'not', lnot: 'not' };
  const DOTS = new Set(['ldots', 'cdots', 'dots', 'vdots', 'ddots', 'dotsc', 'dotsb']);
  const ACCENTS = { vec: ['vector ', ''], overrightarrow: ['vector ', ''], hat: ['', ' hat'], widehat: ['', ' hat'], bar: ['', ' bar'], overline: ['', ' bar'], tilde: ['', ' tilde'], widetilde: ['', ' tilde'], dot: ['', ' dot'], ddot: ['', ' double dot'], underline: ['', ''], overleftrightarrow: ['line ', ''] };
  const BOLD = new Set(['mathbf', 'boldsymbol', 'bm']);
  const SCRIPT = new Set(['mathcal', 'mathscr', 'mathfrak']);
  const FONTS = new Set([...BOLD, ...SCRIPT, 'mathit', 'mathsf', 'mathtt', 'displaystyle', 'boxed', 'textstyle', 'ensuremath', 'mathord', 'mathop', 'mathbin', 'mathrel']);
  const TEXTS = new Set(['text', 'textbf', 'textit', 'textrm', 'textnormal', 'mathrm', 'operatorname', 'mbox', 'texttt', 'emph']);
  const TEXT_COMMAND = new RegExp(`\\\\(${[...TEXTS].join('|')})\\s*\\{((?:[^{}]|\\{[^{}]*\\})*)\\}`, 'g');
  const SKIP = new Set(['left', 'right', 'big', 'Big', 'bigg', 'Bigg', 'bigl', 'bigr', 'Bigl', 'Bigr', 'biggl', 'biggr', 'limits', 'nolimits', 'displaystyle', 'textstyle', 'scriptstyle', 'nonumber', 'middle', 'hline', 'cr',
    'rm', 'bf', 'it', 'cal', 'blacksquare', 'qed', 'rangle', 'rvert', 'rVert', 'rfloor', 'rceil', 'rbrace']);
  const SKIP_WITH_ARGUMENT = new Set(['hspace', 'vspace', 'phantom', 'hphantom', 'vphantom', 'tag', 'label', 'color', 'mathstrut']);
  const OPENERS = wordSet('( [ { lbrace langle lfloor lceil');
  const CLOSERS = wordSet(') ] } rbrace rangle rfloor rceil');
  const NUMBER_SETS = { R: 'the real numbers', N: 'the natural numbers', Z: 'the integers', Q: 'the rational numbers', C: 'the complex numbers' };

  const COUNTS = 'zero one two three four five six seven eight nine ten eleven twelve'.split(' ');
  const ORDINALS = 'zero first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth'.split(' ');
  const SHARES = { 2: ['half', 'halves'], 4: ['quarter', 'quarters'] };

  /* Short names below or inside a formula. Other upright names are read as they stand, and capitals as letters. */
  const LABELS = {
    eff: 'effective', esc: 'escape', rel: 'relative', enc: 'enclosed', eq: 'equilibrium', tot: 'total', avg: 'average', ext: 'external', crit: 'critical',
    init: 'initial', opp: 'opposite', adj: 'adjacent', hyp: 'hypotenuse', obs: 'observed', ref: 'reference', kin: 'kinetic', pot: 'potential'
  };

  /* Units, and the prefixes that may stand in front of them. */
  const UNITS = {
    m: 'meter', s: 'second', g: 'gram', N: 'newton', J: 'joule', W: 'watt', V: 'volt', C: 'coulomb', F: 'farad', T: 'tesla', K: 'kelvin', A: 'ampere', L: 'liter',
    Pa: 'pascal', Hz: 'hertz', eV: 'electron volt', S: 'siemens', H: 'henry', Wb: 'weber', 'Ω': 'ohm', mol: 'mole', rad: 'radian', sr: 'steradian',
    h: 'hour', min: 'minute', kWh: 'kilowatt hour', AU: 'astronomical unit', USD: 'dollar', '°C': 'degree Celsius', '°F': 'degree Fahrenheit'
  };
  const SCALES = { f: 'femto', n: 'nano', 'µ': 'micro', 'μ': 'micro', m: 'milli', c: 'centi', k: 'kilo', M: 'mega', G: 'giga' };
  Object.keys(SCALES).forEach(scale => ['m', 's', 'g', 'N', 'J', 'W', 'V', 'C', 'T', 'A', 'L', 'Pa', 'Hz', 'eV', 'Ω'].forEach(unit => {
    if (!UNITS[scale + unit]) UNITS[scale + unit] = `${SCALES[scale]}${unit === 'eV' ? ' ' : ''}${UNITS[unit]}`;
  }));
  const UNIT_NAME = Object.keys(UNITS).sort((a, b) => b.length - a.length).join('|');

  /* The words in front of a formula decide its grammar. */
  const CLAIM_AFTER = wordSet('if when whenever where while because since so that then once unless until as suppose assume provided says say means mean shows show proves prove know here now also but and or yet both whether which although though else why away');
  const LET_AFTER = wordSet('let make makes made');
  /* A formula in front of one of these verbs is the subject of the sentence: "x greater than 2 gives ..." */
  const VERBS = wordSet('is are was were has have had does do can cannot could must may might will would gives give means holds becomes leaves needs allows makes doubles shows exists tells vanishes forces changes stays returns supplies fixes freezes grows describes falls goes turns adds sets works keeps says sends lies marks picks selects implies requires follows fails starts ends sits comes gets takes tends');
  /* These words open a phrase that a comma ends. What comes next is a claim: "For small x, e to the x is about 1 plus x." */
  const PHRASE = /(?:^|[.!?:;]\s+)(?:For|With|At|Near|On|In|Under|From|By|After|Before|Given|Beyond|Inside|Outside|Above|Below|Along|Between|Over|Without)\b[^,.:;!?]*,\s*$/;
  const WITH_AFTER = wordSet('with set put take keep keeps choose pick holding');
  const ARTICLES = wordSet('a an the this each every its one another any no');
  const NO_NOUN = wordSet('of in at on to from and or when with for apart away per as than above below each long high wide deep tall along around after before ahead behind north south east west more less');
  /* Nouns that already name a pair of numbers, a set, or a range. */
  const NAMES_TUPLE = /^(?:labeled|point|pair|triple|vector|arrow|line|step|map|vertex|vertice|center|foci|focus|state|column|row|residual|solution|answer|start|address|direction|field|corner|coordinate|difference|direction|the|a|an|this|each|every)s?$/;
  const NAMES_SET = /^(?:set|class|classe|bracket)s?$/;
  const NAMES_RANGE = /^(?:interval|segment|range)s?$/;
  const PLACES = { along: 'direction' };
  'at through from near between above below reaches hits leaves passes'.split(' ').forEach(word => { PLACES[word] = 'point'; });
  /* The nouns that stand for numbers in brackets, and other words that show what a line is about. */
  const TUPLE_NOUN = /\b(point|vector|arrow|pair|triple|interval|direction|corner|vertex|center)s?\b/gi;
  const SAME_NOUN = { corner: 'point', vertex: 'point', center: 'point' };
  const ABOUT_VECTORS = /\b(?:vectors?|span|basis|independent|eigen\w*)\b/i;
  const ABOUT_POINTS = /\b(?:points?|slope|circle|midpoint|graph|parabola|far apart|corners?)\b/i;
  const INSIDE = wordSet('on in inside over');

  /* ---------- Reading TeX ---------- */

  function tokenize(tex) {
    const source = String(tex || '')
      .replace(/(\d)\{,\}(?=\d)/g, '$1')
      .replace(/(\d)(?:,|\\,)(?=\d{3}(?!\d))/g, '$1')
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

  /* Upright text such as \text{ if } keeps its spaces, so it is read before the tokens. */
  function extractText(tex) {
    const texts = [];
    const keep = item => `\\TXT{${texts.push(item) - 1}}`;
    const source = String(tex || '')
      .replace(/\{\\rm\s+([^{}]*)\}/g, '{\\mathrm{$1}}')
      .replace(/(\d+)\{:\}(\d+)/g, (match, hour, minute) => keep({ name: 'text', body: `${hour}:${minute}` }))
      .replace(TEXT_COMMAND, (match, name, body) => {
        const units = name === 'text' && !/^\s/.test(body) && /^\w$/.test(body) ? [parseUnits(body)] : body.split('=').map(parseUnits);
        if (units.every(Boolean)) return units.map(unit => keep({ unit })).join('=');
        return /[\\^_]/.test(body) ? match : keep({ name, body });
      });
    return { source, texts };
  }

  class Reader {
    constructor(tokens, texts) { this.tokens = tokens; this.texts = texts; this.i = 0; }
    static read(tex) { const { source, texts } = extractText(tex); return new Reader(tokenize(source), texts).sequence(); }
    peek(offset = 0) { return this.tokens[this.i + offset]; }
    is(type, value, offset = 0) { const token = this.peek(offset); return Boolean(token) && token.t === type && (value === undefined || token.v === value); }

    sequence(stop) {
      const nodes = [];
      while (this.i < this.tokens.length) {
        if (stop && stop(this.peek())) break;
        const before = this.i;
        const node = this.atom(nodes);
        if (this.i === before) this.i += 1;
        if (node && node.k === 'lines') nodes.push(...node.nodes);
        else if (node) nodes.push(this.scripts(node));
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
        else return node.k === 'unit' && node.sup ? raiseUnit(node) : node;
      }
    }

    /* The tokens up to a closing token at the same depth, or null when there is none. */
    until(closers) {
      let depth = 0;
      let state = false;
      for (let j = this.i; j < this.tokens.length; j++) {
        const token = this.tokens[j];
        const name = token.t === 'sym' || token.t === 'cmd' ? token.v : '';
        if (depth === 0 && closers.includes(name)) {
          const tokens = this.tokens.slice(this.i, j);
          this.i = j + 1;
          return { tokens, closer: name };
        }
        /* The end of a state |n> closes no bracket. */
        if (depth === 0 && (name === '|' || name === 'vert')) state = true;
        if (OPENERS.has(name)) depth += 1;
        else if (depth === 0 && name === 'rangle' && state) state = false;
        else if (CLOSERS.has(name) && (depth -= 1) < 0) return null;
      }
      return null;
    }
    inner(tokens) { return new Reader(tokens, this.texts).sequence(); }
    fence(...closers) { const found = this.until(closers); return found && { nodes: this.inner(found.tokens), closer: found.closer }; }

    atom(previous) {
      const token = this.peek();
      this.i += 1;
      if (token.t === 'num') return { k: 'num', v: token.v };
      if (token.t === 'word') return { k: 'word', v: token.v };
      if (token.t === 'row') return { k: 'row' };
      if (token.t === 'let') return { k: 'id', ...greekLetter(token.v) };
      if (token.t === 'begin') return this.environment(token.v);
      if (token.t === 'end') return null;
      if (token.t === 'sym') return this.symbol(token.v, previous);
      return this.command(token.v, previous);
    }

    symbol(v, previous) {
      if (v === '{') { this.i -= 1; const nodes = this.argument(); return nodes.length === 1 && bare(nodes[0]) ? nodes[0] : { k: 'group', nodes }; }
      if (v === '(' || v === '[') {
        const inner = this.fence(')', ']');
        return inner && { k: 'paren', open: v, close: inner.closer, nodes: inner.nodes };
      }
      if (v === '|') return this.bars('|', previous);
      if (v === ',') return { k: 'comma' };
      if (v === ';') return { k: 'pause' };
      if (v === ':') return { k: 'colon' };
      if (v === '.') return { k: 'stop' };
      if (v === '&' || v === '~' || v === ')' || v === ']' || v === '}') return null;
      if (v === '^' || v === '_' || v === "'" || v === '!') { this.i -= 1; return { k: 'empty' }; }
      if (v === '°') return { k: 'word', v: 'degrees' };
      if (v === '∞') return { k: 'id', v: 'infinity' };
      if (RELATIONS[v]) return { k: 'rel', v: RELATIONS[v], raw: v };
      if (OPERATORS[v]) return { k: 'op', v: OPERATORS[v], raw: v === '−' ? '-' : v };
      return { k: 'word', v };
    }

    /* A pair of bars is an absolute value. A single bar opens a state, asks for a value at a place, or means "given". */
    bars(mark, previous) {
      if (this.is('sym', '_') || (this.is('sym', '^') && previous.length)) return { k: 'at' };
      const inner = this.fence(...(mark === '|' ? ['|', 'rangle', 'vert', 'rvert'] : [mark, 'rVert']));
      if (!inner) return { k: 'mid' };
      if (inner.closer === 'rangle') return { k: 'ket', nodes: inner.nodes };
      return { k: mark === '|' ? 'abs' : 'norm', nodes: inner.nodes };
    }

    /* <x> is an average, <1, 2> a vector, and <a|b> a product of two states. */
    angle() {
      const start = this.i;
      const bra = this.until(['|', 'vert']);
      const next = this.peek();
      const alone = !next || (next.t === 'sym' && (OPERATORS[next.v] || RELATIONS[next.v] || CLOSERS.has(next.v) || next.v === ','));
      if (bra && bra.tokens.length && (alone || !this.until(['rangle']))) return { k: 'bra', nodes: this.inner(bra.tokens) };
      this.i = start;
      const whole = this.until(['rangle']);
      if (!whole) return null;
      if (bra && bra.tokens.length) {
        const parts = [[]];
        whole.tokens.forEach(token => { if (token.v === '|' || token.v === 'vert') parts.push([]); else parts[parts.length - 1].push(token); });
        return { k: 'braket', parts: parts.map(tokens => this.inner(tokens)) };
      }
      const nodes = this.inner(whole.tokens);
      const parts = splitAt(nodes, 'comma');
      return parts.length > 1 ? { k: 'vector', parts } : { k: 'mean', nodes };
    }

    command(name, previous) {
      if (name === 'TXT') { const index = Number((this.argument()[0] || {}).v); return this.textNode(this.texts[index]); }
      if (name === 'frac' || name === 'dfrac' || name === 'tfrac' || name === 'cfrac') return { k: 'frac', num: this.argument(), den: this.argument() };
      if (name === 'binom' || name === 'dbinom' || name === 'tbinom') return { k: 'binom', num: this.argument(), den: this.argument() };
      if (name === 'sqrt') {
        let index = null;
        if (this.is('sym', '[')) { this.i += 1; const inner = this.fence(']'); index = inner && inner.nodes; }
        return { k: 'sqrt', index, nodes: this.argument() };
      }
      if (name === 'mathbb') {
        const nodes = this.argument();
        const letter = nodes.length === 1 && nodes[0].k === 'id' ? nodes[0].v : '';
        return letter === 'E' ? { k: 'id', v: 'E' } : NUMBER_SETS[letter] ? { k: 'set', letter } : { k: 'group', nodes };
      }
      if (ACCENTS[name]) return { k: 'accent', name, nodes: this.argument() };
      if (TEXTS.has(name)) { const nodes = this.argument(); return nodes.length === 1 && bare(nodes[0]) ? nodes[0] : { k: 'group', nodes, upright: true }; }
      if (FONTS.has(name)) {
        const nodes = this.argument();
        if (nodes.length !== 1) return { k: 'group', nodes };
        return BOLD.has(name) ? { ...nodes[0], bold: true } : SCRIPT.has(name) ? { ...nodes[0], script: true } : nodes[0];
      }
      if (name === 'underbrace' || name === 'overbrace') { const nodes = this.argument(); if (this.is('sym', '_') || this.is('sym', '^')) { this.i += 1; this.argument(); } return { k: 'group', nodes }; }
      if (name === 'overset' || name === 'underset' || name === 'stackrel') { this.argument(); return { k: 'group', nodes: this.argument() }; }
      if (name === 'pmod') return { k: 'group', nodes: [{ k: 'op', v: 'mod', raw: 'mod' }, ...this.argument()] };
      if (name === 'not') { const next = this.i < this.tokens.length ? this.atom(previous) : null; return next && next.k === 'rel' ? { ...next, raw: 'not', v: next.v === 'equals' ? 'is not equal to' : /^is /.test(next.v) ? next.v.replace(/^is /, 'is not ') : `does not satisfy: ${next.v}` } : next; }
      if (name === 'dollar') { const next = this.is('num') ? this.atom([]) : null; return { k: 'word', v: next ? `${next.v} dollars` : 'dollars' }; }
      if (name === 'lbrace') { const inner = this.fence('rbrace'); return inner && { k: 'braces', nodes: inner.nodes }; }
      if (name === 'langle') return this.angle();
      if (name === 'vert' || name === 'lvert') return this.bars('|', previous);
      if (name === 'Vert' || name === 'lVert') return this.bars('Vert', previous);
      if (name === 'mid') return { k: 'mid' };
      if (name === 'lfloor') { const inner = this.fence('rfloor'); return inner && { k: 'wrap', before: 'the floor of', nodes: inner.nodes }; }
      if (name === 'lceil') { const inner = this.fence('rceil'); return inner && { k: 'wrap', before: 'the ceiling of', nodes: inner.nodes }; }
      if (BIG[name]) return { k: 'big', name, v: BIG[name] };
      if (LIMIT_FUNCTIONS[name]) return { k: 'big', name, v: LIMIT_FUNCTIONS[name] };
      if (FUNCTIONS[name]) return { k: 'fn', name, v: FUNCTIONS[name] };
      if (RELATIONS[name]) return { k: 'rel', v: RELATIONS[name], raw: name };
      if (CONNECTIVES[name]) return { k: 'link', v: CONNECTIVES[name] };
      if (name === 'circ' && previous.length === 0) return { k: 'word', v: 'degrees' };
      if (OPERATORS[name]) return { k: 'op', v: OPERATORS[name], raw: name };
      if (PREFIXES[name]) return { k: 'prefix', v: PREFIXES[name], raw: name };
      if (DOTS.has(name)) return { k: 'dots' };
      if (name === 'quad' || name === 'qquad') return { k: 'pause' };
      if (SKIP_WITH_ARGUMENT.has(name)) { if (this.is('sym', '{')) this.argument(); return null; }
      if (SKIP.has(name)) { if (this.is('sym', '.')) this.i += 1; return null; }
      if (LETTERS[name]) return { k: 'id', v: LETTERS[name], partial: name === 'partial', upper: name === 'Delta' };
      return { k: 'word', v: name };
    }

    textNode(item) {
      if (!item) return null;
      if (item.unit) return { k: 'unit', unit: item.unit };
      const body = item.body.trim();
      if (item.name === 'mathrm' || item.name === 'operatorname' || FUNCTIONS[body]) {
        if (FUNCTIONS[body]) return { k: 'fn', name: body, v: FUNCTIONS[body] };
        if (LIMIT_FUNCTIONS[body] && item.name !== 'mathrm') return { k: 'big', name: body, v: LIMIT_FUNCTIONS[body] };
        if (/^[a-zA-Z]$/.test(body)) return { k: 'id', v: body };
      }
      return { k: 'word', v: LABELS[body] || (/^[A-Z]{2,}$/.test(body) ? [...body].join(' ') : body.replace(/\s*\/\s*/g, ' per ')), text: true };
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
      if (/matrix$|^array$|^cases$/.test(name)) return { k: 'table', name, rows: filled };
      /* The lines of a derivation run on: "x equals a, which is b". */
      const nodes = filled.flatMap((row, i) => { const line = row.flat().filter(node => node.k !== 'pause'); return i && !['rel', 'op'].includes(line[0] && line[0].k) ? [{ k: 'row' }, ...line] : line; });
      return { k: 'lines', nodes };
    }
  }

  function greekLetter(char) {
    const index = 'αβγδεζηθικλμνξοπρστυφχψω'.indexOf(char);
    if (index >= 0) return { v: GREEK[index] };
    if (char === 'Δ') return { v: 'delta', upper: true };
    const upper = 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ'.indexOf(char);
    return { v: upper >= 0 ? `capital ${GREEK[upper]}` : char };
  }

  /* ---------- Units ---------- */

  const UNIT_POWER = '(?:\\^\\{?(-?\\d+)\\}?|([²³⁴]))?';
  const RAISED = { '²': 2, '³': 3, '⁴': 4 };

  const UNIT = new RegExp(`^\\s*(·|/)?\\s*(\\()?\\s*(${UNIT_NAME})(?![a-zA-Z])${UNIT_POWER}\\s*(\\))?`);

  /* "kg\,m^2/s" to [{ name, power }], or null when the text is no unit. */
  function parseUnits(source) {
    const text = source.replace(/\\mu\s*/g, 'µ').replace(/\\cdot/g, '·').replace(/\\[,;: ]|~/g, ' ').replace(/\)\s*\(/g, ')·(').trim();
    if (!text) return null;
    /* Pa/(kg m^-3) is one unit over another, and s^-1 · F/m is one unit times another. */
    const over = text.match(/^([^/]+)\/\s*\(?([^/()]*\^\{?-[^/()]*)\)?$/);
    if (over) return joinUnits('over', [over[1], over[2]]);
    const factors = text.split(/·(?![^(]*\))/);
    if (factors.filter(factor => /\/|\^\{?-/.test(factor)).length > 1) return joinUnits('times', factors.map(factor => factor.replace(/^\s*\(([^()]*)\)\s*$/, '$1')));
    const list = [];
    let rest = text;
    let below = false;
    let grouped = false;
    while (rest) {
      const match = rest.match(UNIT) || (list.length === 0 && rest.match(/^1(?=\/)/));
      if (!match) return null;
      rest = rest.slice(match[0].length);
      if (match[0] === '1') continue;
      if (match[1] === '/') below = true;
      else if (!grouped) below = false;
      if (match[2]) grouped = true;
      list.push({ name: UNITS[match[3]], power: (below ? -1 : 1) * (Number(match[4]) || RAISED[match[5]] || 1) });
      if (match[6]) grouped = false;
    }
    return list;
  }

  /* Whole units hold the word that stands between them. */
  function joinUnits(word, sources) {
    const units = sources.map(parseUnits);
    return units.every(Boolean) ? units.flatMap((unit, i) => (i ? [{ word }, ...unit] : unit)) : null;
  }
  /* \text{m}^2 is one unit. */
  function raiseUnit(node) {
    const power = digits(node.sup) || -digits(node.sup.slice(1));
    const last = node.unit[node.unit.length - 1];
    return power ? { k: 'unit', unit: [...node.unit.slice(0, -1), { ...last, power: last.power * power }] } : node;
  }

  const plural = name => (/hertz|siemens|kelvin$/.test(name) ? name : name.replace(/^degree/, 'degrees').replace(/henry$/, 'henrie').replace(/([^s])$/, (end) => (/^degrees/.test(name) || /Celsius|Fahrenheit$/.test(name) ? end : `${end}s`)));
  function raised(name, power, first, many) {
    const word = many ? plural(name) : name;
    if (power === 1) return word;
    if (first && /meter$/.test(name) && power <= 3) return `${power === 2 ? 'square' : 'cubic'} ${word}`;
    return `${word} ${power === 2 ? 'squared' : power === 3 ? 'cubed' : `to the ${ORDINALS[power]}`}`;
  }
  /* `count` is 'one', 'many', or '' for a unit without a number: "1 meter per second", "in inverse seconds". */
  function unitWords(list, count) {
    const cut = list.findIndex(item => item.word);
    if (cut >= 0) return `${unitWords(list.slice(0, cut), '')} ${list[cut].word} ${unitWords(list.slice(cut + 1), '')}`;
    const top = list.filter(item => item.power > 0);
    const below = list.filter(item => item.power < 0);
    if (!top.length && !count && below.length === 1) return `inverse ${raised(below[0].name, -below[0].power, true, true)}`;
    return [
      ...top.map((item, i) => raised(item.name, item.power, top.length === 1, i === top.length - 1 && count !== 'one')),
      ...below.map(item => `per ${raised(item.name, -item.power, true, false)}`)
    ].join(' ');
  }

  /* ---------- Looking at the tree ---------- */

  function splitAt(nodes, ...kinds) {
    const parts = [[]];
    nodes.forEach(node => { if (kinds.includes(node.k)) parts.push([]); else parts[parts.length - 1].push(node); });
    return parts;
  }
  const bare = node => !node.sup && !node.sub && !node.primes && !node.factorial;
  const only = nodes => (nodes && nodes.length === 1 ? nodes[0] : null);
  const digits = nodes => { const node = only(nodes); return node && node.k === 'num' && bare(node) && /^\d+$/.test(node.v) ? Number(node.v) : null; };
  const isSign = (node, signs) => Boolean(node) && node.k === 'op' && signs.has(node.raw);
  const isMinusOne = nodes => Boolean(nodes) && nodes.length === 2 && isSign(nodes[0], SIGNS) && nodes[0].raw === '-' && digits([nodes[1]]) === 1;
  const isQuantifier = node => node.k === 'prefix' && !/^l?n(?:eg|ot)$/.test(node.raw);
  const isCapital = node => node.k === 'id' && /^[A-Z]$/.test(node.v);
  const isEuler = node => node.k === 'id' && node.v === 'e' && Boolean(node.sup);
  /* Between two relations, the signs for "and", "or", and "to" join statements: "x is in A and x is in B". */
  function connect(nodes) {
    const joins = node => (node.k === 'op' ? /^(?:land|wedge|lor|vee)$/ : node.k === 'rel' ? /^(?:to|rightarrow)$/ : /^$/).test(node.raw);
    const related = (i, step) => {
      for (let j = i + step; nodes[j] && !joins(nodes[j]) && !['comma', 'pause', 'row', 'link', 'stop', 'word'].includes(nodes[j].k); j += step) if (nodes[j].k === 'rel') return true;
      return false;
    };
    if (nodes.filter(node => node.k === 'rel' && joins(node)).length > 1) return nodes;
    return nodes.map((node, i) => (joins(node) && related(i, -1) && related(i, 1) ? { k: 'link', v: node.k === 'op' ? node.v : 'implies', logic: true } : node));
  }
  /* A letter with at most a short index, or a number. */
  const isSymbol = node => Boolean(node) && ['id', 'num', 'accent', 'set'].includes(node.k) && !node.sup && !node.primes && !node.factorial && (!node.sub || (node.sub.length === 1 && bare(node.sub[0])));
  const children = node => [node.nodes, node.num, node.den, node.sup, node.sub, node.index, ...(node.parts || []), ...(node.rows || []).flat()].filter(Boolean);
  const isVector = node => Boolean(node) && (Boolean(node.bold) || node.k === 'vector' || (node.k === 'accent' && (/vec|arrow|hat/.test(node.name) || isVector(only(node.nodes)))) || (node.k === 'id' && node.v === 'del'));

  /* Letters that occur in two styles in one line get their style as a name: "capital X equals x". The index tells T sub c from t. */
  const letterKey = node => `${node.v.replace('capital ', '').toLowerCase()} ${(node.sub || []).map(item => item.v).join(' ')}`;
  function twoStyles(nodes) {
    const seen = new Map();
    const visit = list => list.forEach(node => {
      if (node.k === 'id' && !/^[dei]$/i.test(node.v)) {
        const key = letterKey(node);
        const style = styleOf(node) || 'plain';
        seen.set(key, (seen.get(key) || new Set()).add(style));
      }
      children(node).forEach(visit);
    });
    visit(nodes);
    return new Set([...seen].filter(([, styles]) => styles.size > 1).map(([key]) => key));
  }
  const styleOf = node => (node.bold ? 'vector' : node.script ? 'script' : isCapital(node) || node.upper ? 'capital' : '');

  /* d or partial at the start of a fraction part: returns the order and what follows. */
  function differential(nodes) {
    const head = nodes[0];
    if (!head || head.k !== 'id' || !(head.v === 'd' || head.partial) || head.sub || head.primes) return null;
    const order = head.sup ? digits(head.sup) || (only(head.sup) && only(head.sup).k === 'id' && only(head.sup).v) : 1;
    return order ? { order, partial: Boolean(head.partial), rest: nodes.slice(1) } : null;
  }

  /* ---------- Function or factor ---------- */

  /* These letters take any argument, and the next ones also a plain sum such as x + h. Every other letter before a sum is a factor. */
  const ALWAYS_FUNCTION = new Set(['f', 'F', 'P', 'S', 'W', 'G', 'delta', 'capital gamma']);
  const OFTEN_FUNCTION = new Set(['g', 'h', 'p', 'A', 'H', 'L', 'V', 'phi', 'psi', 'capital phi', 'capital psi']);
  const NEVER_FUNCTION = new Set(['pi', 'infinity', 'partial', 'del', 'h bar']);
  const VARIABLES = wordSet('x y z t s u w k n r a b theta');

  /* f(x + h) is a value, and x(x + h) is a product. */
  function applies(node, next) {
    if (next && next.k === 'paren' && node.k === 'paren' && (node.primes || node.nodes.every(item => item.k === 'op' || (item.k === 'id' && ALWAYS_FUNCTION.has(item.v)) || item.v === 'g'))) return true;
    if (!next || next.k !== 'paren' || !['id', 'accent'].includes(node.k) || NEVER_FUNCTION.has(node.v) || isEuler(node)) return false;
    if (node.primes || (node.k === 'id' && ALWAYS_FUNCTION.has(node.v))) return true;
    if (node.k === 'id' && node.v === 'E' && next.open === '[') return true;
    const often = OFTEN_FUNCTION.has(node.v);
    const parts = splitAt(next.nodes, 'comma', 'pause');
    if (parts.length > 1) return next.open === '(' && (isCapital(node) || often || /^[uvwz]$/.test(node.v) || parts.some(part => part.some(item => item.k !== 'num' && item.k !== 'op')));
    if (next.open !== '(' || (node.sup && !often && !isMinusOne(node.sup))) return false;
    const signed = isSign(next.nodes[0], SIGNS);
    const inner = signed ? next.nodes.slice(1) : next.nodes;
    const single = only(inner);
    if (single && single.k === 'num') return !next.sup && (signed ? often || isCapital(node) : /^[a-zA-Z]$/.test(node.v) || /phi|psi|chi|eta/.test(node.v) || node.k === 'accent');
    if (single && !next.sup) return (!signed || often) && ['id', 'accent', 'frac', 'sqrt'].includes(single.k) && !(single.k !== 'id' && !often);
    if (inner.length > 1 && applies(inner[0], inner[1]) && inner.length === 2) return true;
    if (inner.length === 2 && inner[0].k === 'num' && inner[1].k === 'id') return isCapital(node) || often;
    if (node.k === 'id' && node.v === 'J' && node.sub) return true;
    return often && !next.sup && node.v !== 'h' && node.v !== 'p' && inner.every(item => (item.k === 'num' || isSign(item, SIGNS) || (item.k === 'id' && bare(item) && !item.bold)))
      && inner.some(item => item.k === 'id' && VARIABLES.has(item.v));
  }

  /* ---------- Speaking ---------- */

  const CLOSED = 0;
  const SHORT = 1;
  const OPEN = 2;
  /* A spoken part. `open` tells what it would swallow without a comma: nothing, a short term, or anything. */
  const part = (text, open = CLOSED, more = {}) => ({ text, open, ...more });
  const comma = (left, right) => (left.open === OPEN || (left.open === SHORT && right.bare && !right.index) ? ',' : '');
  const join = (left, word, right, more) => part(`${left.text}${comma(left, right)} ${word} ${right.text}`, right.open, more);
  const quantity = inner => part(`the quantity ${inner.text}`, OPEN, { group: true, vector: inner.vector });
  /* (s + 1)(s + 3) below a line. "Over the quantity s plus 1, times the quantity s plus 3" would leave the second factor above it. */
  const wide = inner => Boolean(inner.factors) && inner.factors.some(item => item.group && /^the quantity /.test(item.text));
  const product = inner => {
    const names = inner.factors.map(item => item.text.replace(/^the quantity /, ''));
    return part(`the product of ${names.slice(0, -1).join(', ')}${names.length > 2 || names.some(name => / and /.test(name)) ? ',' : ''} and ${names[names.length - 1]}`, OPEN, { group: true });
  };

  const tidy = text => text
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:])/g, '$1')
    .replace(/,(?:\s*,)+/g, ',')
    .replace(/,\s*([.;:])/g, '$1')
    .replace(/([.;:]),/g, '$1')
    .replace(/^[,;\s]+|[,;\s]+$/g, '');

  /* "is less than" in a claim, "less than" after "with", and "be less than" after "let". */
  function inflect(words, mood) {
    if (mood === 'claim') return words;
    if (words.startsWith('is ')) return mood === 'let' ? `be ${words.slice(3)}` : words.slice(3);
    if (words === 'equals') return { let: 'equal', with: 'equal to' }[mood] || words;
    if (words === 'goes to' && mood !== 'let') return 'going to';
    return mood === 'let' ? words.replace(/^(\w+?)(?:(o)es|s)\b/, '$1$2') : words;
  }

  /* "one half", "two thirds", and "over" for the rest. */
  function share(top, bottom) {
    if (!Number.isInteger(top) || !Number.isInteger(bottom) || top < 1 || top > 12 || bottom < 2 || bottom > 12 || (top > 1 && top % bottom === 0)) return '';
    const names = SHARES[bottom] || [ORDINALS[bottom], `${ORDINALS[bottom]}s`];
    return `${COUNTS[top]} ${names[top === 1 ? 0 : 1]}`;
  }

  class Speaker {
    /* env: mood, lead (the word in front), fresh (nothing said yet), twice (letters in two styles), and where a list stands. */
    constructor(nodes, env) { this.nodes = connect(nodes); this.env = env; this.i = 0; this.integrals = 0; }
    static say(nodes, env) { return new Speaker(nodes, env).all(); }
    say(nodes, env) { return Speaker.say(nodes, { twice: this.env.twice, sets: this.env.sets, mood: 'claim', ...env }); }
    peek(offset = 0) { return this.nodes[this.i + offset]; }
    take() { this.i += 1; return this.nodes[this.i - 1]; }
    is(kind, offset = 0) { const node = this.peek(offset); return Boolean(node) && node.k === kind; }

    /* Statements, and what stands between them. */
    all() {
      let mood = this.env.mood;
      let text = '';
      let last = part('');
      let count = 0;
      while (this.peek()) {
        const start = this.i;
        const node = this.peek();
        const between = this.between(node, last);
        if (between !== null) { text += ` ${between.text}`; mood = between.mood || mood; continue; }
        last = this.chain(mood, count === 0);
        count += 1;
        text += ` ${last.text}`;
        if (this.i === start) this.i += 1;
      }
      return { ...last, text: tidy(text), open: count > 1 ? OPEN : last.open, sum: last.sum || count > 1, bare: last.bare && count === 1 };
    }

    /* Words for a separator, or null when a statement starts here. */
    between(node, last) {
      const next = this.peek(1);
      const said = (text, mood) => { this.i += 1; return { text, mood }; };
      if (node.k === 'comma' || node.k === 'pause') {
        let end = this.i + 1;
        while (this.nodes[end] && ['comma', 'pause'].includes(this.nodes[end].k)) end += 1;
        const wide = this.nodes.slice(this.i, end).some(item => item.k === 'pause');
        this.i = end;
        return wide && last.equation && this.isCondition(end) ? { text: ', for', mood: 'noun' } : { text: ',' };
      }
      if (node.k === 'row') return said(';', 'claim');
      if (node.k === 'stop') return said('.', 'claim');
      if (node.k === 'link') return said(node.v === 'implies' && last.claim && !node.logic ? ', so' : node.v, 'claim');
      if (node.k === 'mid') return said(this.env.given || !last.bare ? 'given' : 'divides');
      if (node.k === 'colon') {
        const arrow = last.symbol && this.nodes.slice(this.i).some(item => item.k === 'rel' && item.raw === 'to');
        if (last.bare && next && !arrow && (next.k === 'num' || next.k === 'paren' || last.number)) return said('to');
        return said(arrow ? 'from' : ':');
      }
      if (node.k === 'dots') {
        const more = this.is('comma', 1) && this.peek(2);
        this.i += more ? 2 : 1;
        return { text: more ? 'all the way to' : 'and so on,' };
      }
      if (node.k === 'word' && node.text && /^(?:or|and|if|for|as|on|when|with|where|while|otherwise|but|so|then)$/.test(node.v)) return said(` ${node.v} `, /^(?:or|and)$/.test(node.v) ? '' : moodAfter(node.v));
      return isQuantifier(node) ? this.quantifier() : null;
    }

    /* Does the statement that starts at `from` only bound a letter? */
    isCondition(from) {
      const end = this.nodes.findIndex((node, i) => i >= from && ['comma', 'pause', 'row', 'link', 'stop', 'word'].includes(node.k));
      const signs = this.nodes.slice(from, end < 0 ? undefined : end).filter(node => node.k === 'rel').map(node => node.raw);
      return signs.length > 0 && signs.every(raw => ORDER[raw] || /^(?:ne|neq|in)$/.test(raw));
    }

    /* "for all x, ..." and "there exists x such that ..." */
    quantifier() {
      const node = this.take();
      const from = this.i;
      do this.i += 1; while (this.is('comma', -1) || (this.is('comma') && isSymbol(this.peek(1)) && isSymbol(this.peek(-1))));
      if (this.is('rel')) do { this.i += 1; this.factor(); } while (this.is('op'));
      const variable = this.say(this.nodes.slice(from, this.i), { mood: 'noun' });
      const next = this.peek();
      if (next && next.k === 'paren' && bare(next) && next.nodes.some(item => item.k !== 'num')) this.nodes = [...this.nodes.slice(0, this.i), ...connect(next.nodes), ...this.nodes.slice(this.i + 1)];
      const link = !next || ['comma', 'mid', 'colon'].includes(next.k) ? '' : /exists/.test(node.raw) && !isQuantifier(next) ? 'such that' : ',';
      return { text: `${node.v} ${variable.text} ${link}`, mood: 'claim' };
    }

    /* a = b < c. The first sign follows the grammar of the sentence, and each later one starts with "which". */
    chain(mood, first) {
      const sides = [];
      const signs = [];
      const read = () => {
        const from = this.i;
        const side = !this.peek() || this.is('rel') ? part('') : this.names() || this.sum(this.env.fresh);
        sides.push({ ...side, nodes: this.nodes.slice(from, this.i) });
      };
      read();
      while (this.is('rel')) { signs.push(this.take()); read(); }
      if (!signs.length) return sides[0];
      const [left, ...rest] = sides;
      if (!left.text && !rest[0].text) return part(signs[0].raw === 'to' ? 'the arrow' : inflect(signs[0].v, 'noun'));
      const text = this.arrows(sides, signs) || this.range(sides, signs, mood) || rest.reduce((said, side, k) => said + this.compare(sides, signs, k, mood), left.text);
      return part(text, OPEN, { claim: true, equation: signs.some(sign => sign.raw === '='), sum: true, trail: /, about \S+$/.test(text) && mood === 'noun' && first });
    }

    /* "a and b" in front of one shared sign: a, b > 0. */
    names() {
      let end = this.i;
      while (isSymbol(this.nodes[end]) && this.nodes[end].k === 'id' && this.nodes[end + 1] && this.nodes[end + 1].k === 'comma') end += 2;
      if (end === this.i || !isSymbol(this.nodes[end]) || !this.nodes[end + 1] || this.nodes[end + 1].k !== 'rel' || this.nodes[end + 1].raw === '=') return null;
      const list = this.nodes.slice(this.i, end + 1).filter(node => node.k !== 'comma').map(node => this.say([node]).text);
      this.i = end + 1;
      return part(`${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`, CLOSED, { many: true });
    }

    /* One sign and the side after it. */
    compare(sides, signs, k, mood) {
      const [left, right] = [sides[k], sides[k + 1]];
      const { raw } = signs[k];
      let words = signs[k].v;
      if (raw === '=' && mood === 'with' && isConstant(left.nodes)) mood = 'noun';
      /* "2 less than 5" would mean 3. */
      if (ORDER[raw] && mood === 'noun' && !namesIn(left.nodes).length && !left.value) mood = 'claim';
      const ending = raw === 'to' && comingFrom(right.nodes);
      if (ending) return `${k ? ', which' : ''} ${inflect(words, k ? 'claim' : mood)} ${this.say(ending.nodes).text}${ending.side}`;
      if (raw === 'approx' && /^(?:negative )?\d/.test(right.text)) words = 'is about';
      if (raw === 'sim' && [left, right].every(side => side.bare && !side.nodes.some(node => /^[fg]$/.test(node.v)))) words = 'is related to';
      if (raw === 'equiv' && right.number) words = 'is identically';
      if (raw === 'to' && [left, right].every(side => side.claim || side.nodes.every(node => node.k === 'prefix' || /^[PQ]$/.test(node.v)))) words = 'implies';
      if (raw === 'to' && (right.nodes.some(node => node.upright) || (left.number && k && signs[k - 1].raw === '='))) return ` gives ${right.text}`;
      if (left.many) words = words.replace(/^is /, 'are ');
      if (k === 0) {
        if (raw === 'approx' && mood !== 'claim' && mood !== 'let') words = isConstant(left.nodes) ? ', about' : 'is approximately';
        if (raw === 'to' && mood !== 'claim' && mood !== 'let' && left.open) return `, ${inflect(words, mood)} ${right.text}`;
        if (mood === 'with' && signs.length > 1 && words === 'equals') return ` equals ${right.text}`;
        return ` ${inflect(words, right.text ? mood : 'noun')} ${right.text}`;
      }
      if (left.dots) return ` ${inflect(words, 'noun')} ${right.text}`;
      if (raw === '=' && sides.slice(0, k + 1).every(side => isSymbol(only(side.nodes)))) return ` equals ${right.text}`;
      if (raw === '=' || raw === 'approx') return `, which ${raw === '=' ? 'is' : words} ${right.text}`;
      return `, ${mood === 'claim' ? 'which ' : ''}${inflect(words, mood === 'claim' ? 'claim' : 'noun')} ${right.text}`;
    }

    /* 1 -> 2 -> 3 is a path. */
    arrows(sides, signs) {
      return signs.length > 1 && signs.every(sign => sign.raw === 'to') ? sides.map(side => side.text).join(' to ') : '';
    }

    /* 0 < x < 4 is one statement about x. A chain of terms of one kind, such as a_n < a_{n+1} < 2, stays a chain. */
    range(sides, signs, mood) {
      if (signs.length !== 2) return '';
      const order = signs.map(sign => ORDER[sign.raw]);
      if (!order[0] || !order[1] || order[0][0] !== order[1][0]) return '';
      const [low, middle, high] = order[0][0] > 0 ? sides : [...sides].reverse();
      const [fromLow, toHigh] = order[0][0] > 0 ? [order[0][1], order[1][1]] : [order[1][1], order[0][1]];
      const letters = side => new Set(namesIn(side.nodes));
      const ends = [low, high].map(letters);
      if (middle.sum || middle.many || [...letters(middle)].some(name => ends.some(end => end.has(name) && !/^(?:pi|infinity)$/.test(name)))) return '';
      const random = middle.nodes.every(isCapital);
      if (mood === 'claim' && !random && !ends.some(end => !end.size || end.has('pi') || end.has('infinity'))) return '';
      const x = middle.text;
      const [a, b] = [low.text, high.text];
      if (!fromLow && !toHigh) return `${x} ${inflect('is between', mood === 'with' ? 'noun' : mood)} ${a} and ${b}`;
      if (!fromLow) return `${x} ${inflect('is greater than', mood === 'with' ? 'noun' : mood)} ${a} and at most ${b}`;
      const verb = { claim: random ? 'is ' : 'runs ', let: 'run ' }[mood] || '';
      return `${x} ${verb}${span(a, b, fromLow, toHigh)}`;
    }

    sum(fresh) {
      let left = this.term(fresh);
      while (isSign(this.peek(), SIGNS) || (this.is('op') && !FACTOR_SIGNS.has(this.peek().raw) && this.peek().raw !== '/')) {
        const sign = this.take();
        if (this.is('dots')) { this.i += 1; left = this.onward(left, isSign(this.peek(), SIGNS)); continue; }
        const right = isSign(this.peek(), SIGNS) ? this.term() : this.product();
        const before = left.not ? { ...left, open: OPEN } : left;
        left = join(before, sign.v, right, { sum: true, vector: left.vector && right.vector });
      }
      if (!left.text && this.is('dots')) { this.i += 1; return part('and so on,', CLOSED, { dots: true }); }
      return left;
    }
    /* 1 + 2 + ... + n, or an endless sum. */
    onward(left, more) {
      if (!more) return part(`${left.text}, and so on,`, CLOSED, { sum: true });
      this.i += 1;
      const right = this.product();
      return part(`${left.text}, all the way to ${right.text}`, OPEN, { sum: true });
    }

    term(fresh) {
      if (!isSign(this.peek(), SIGNS)) return this.product(fresh);
      let end = this.i;
      while (isSign(this.nodes[end], SIGNS)) end += 1;
      if (!this.nodes[end] || ['comma', 'pause', 'link', 'rel', 'row', 'stop'].includes(this.nodes[end].k)) return part(this.nodes.slice(this.i, this.i = end).map(sign => sign.v).join(', '));
      const sign = this.take();
      const right = this.product();
      const word = sign.raw === '-' ? (/^the /.test(right.text) ? 'minus' : 'negative') : sign.raw === '+' && (right.number || right.unitless) ? 'positive' : sign.v;
      return { ...right, text: `${word} ${right.text}`, negative: true };
    }

    product(fresh) {
      let left = this.factor(fresh);
      for (;;) {
        const node = this.peek();
        if (!node || (left.text && this.atDifferential())) return left;
        if (isSign(node, FACTOR_SIGNS)) {
          this.i += 1;
          left = this.is('dots') ? this.far(left) : this.multiply(left, node, this.factor());
        } else if (node.k === 'op' && node.raw === '/') { this.i += 1; left = this.divide(left, fresh); }
        else if (node.k === 'dots' && left.text && !this.is('comma', -1)) left = this.far(left);
        else if (node.k === 'at') left = this.at(left, this.take());
        else if (node.k === 'unit') { this.i += 1; left = part(`${left.text} ${unitWords(node.unit, left.number === '1' || left.share ? 'one' : 'many')}`, CLOSED, { measured: true }); }
        else if (['num', 'id', 'accent', 'set', 'group', 'paren', 'abs', 'norm', 'ket', 'bra', 'braket', 'mean', 'vector', 'wrap', 'table', 'binom', 'frac', 'sqrt', 'big', 'fn', 'word', 'braces', 'empty'].includes(node.k) && !(node.k === 'word' && node.text && /^(?:or|and|if|for|as|on|when|with|where|while|otherwise|but|so|then)$/.test(node.v))) left = this.touch(left, this.factor());
        else return left;
      }
    }

    /* a(a + 1)...(a + n) */
    far(left) {
      this.i += 1;
      if (isSign(this.peek(), FACTOR_SIGNS)) this.i += 1;
      const next = this.peek();
      if (!next || ['rel', 'op', 'comma', 'pause', 'link'].includes(next.k)) return part(`${left.text}, and so on,`, CLOSED);
      const right = this.factor();
      return part(`${left.text}, all the way to ${right.text}`, OPEN);
    }

    /* A written sign between two factors. */
    multiply(left, sign, right) {
      const vectors = left.vector && right.vector;
      const word = vectors && sign.raw === 'cdot' ? 'dot' : vectors && sign.raw === 'times' ? 'cross' : sign.raw === 'times' && this.env.by ? 'by' : sign.v;
      return join(left, word, right, { vector: vectors && word === 'cross', product: true, times: !vectors });
    }

    /* Two factors without a sign: "2 x", "3 times the root of 2", "e to the x, times y". */
    touch(left, right) {
      if (!left.text || !right.text) return left.text ? left : right;
      if (left.number && right.share) return part(`${left.text} and ${right.text}`, CLOSED, { number: left.text });
      if (right.differential) return part(`${left.text}${left.open ? ',' : ''} ${right.text}`);
      if (right.lower) return { ...left, text: `${left.text}, ${right.text}` };
      if (left.phrase) return { ...right, text: `${left.text} ${right.text}`, bare: false };
      /* An index of one letter ends by itself, as in "k sub B T". */
      const ended = Boolean(left.index) && left.index !== right.text && (Boolean(right.index) || !/ /.test(left.index));
      const word = !(left.short && right.short) && ((left.value && right.value && left.open) || left.group || right.group || left.power || left.quotient || left.open === OPEN || right.number || right.quotient || /^the /.test(right.text)
        || (right.share && !left.share) || (left.open === SHORT && right.bare && !ended));
      const more = { vector: right.vector && !left.vector, bare: left.bare && right.bare, open: right.open, value: right.value, short: right.short, index: right.index, product: true };
      if (!word) return { ...part(`${left.text}${/^(?:bra|ket)/.test(right.text) && /(?:^|, )(?:bra|ket) /.test(left.text) ? ',' : ''} ${right.text}`), ...more };
      const pause = left.open === OPEN || (left.open === SHORT && (right.bare || left.power || (left.value && right.value)) && !ended);
      return { ...part(`${left.text}${pause ? ',' : ''} times ${right.text}`), ...more, bare: false, factors: [...(left.factors || [left]), right] };
    }

    /* a/b. The letters behind the slash belong to the lower part: E/2m, E/k_BT, h/\Delta x. */
    divide(left, fresh) {
      const from = this.i;
      let right = this.factor();
      if (['num', 'id'].includes(this.nodes[from].k) && !right.value) while (this.is('id') && !applies(this.peek(), this.peek(1)) && !isEuler(this.peek()) && !this.isDifferential()) right = this.touch(right, this.factor());
      if (this.nodes[from].k === 'unit') return part(`${left.text} ${unitWords(this.nodes[from].unit.map(item => ({ ...item, power: -item.power })), 'many')}`);
      const named = left.number && right.number ? share(Number(left.number), Number(right.number)) : '';
      if (named) return part(named, CLOSED, { share: true });
      return this.over(left, right.group ? { ...right, text: right.text.replace(/^the quantity /, ''), sum: right.open === OPEN && /^the quantity /.test(right.text) } : right, fresh);
    }

    over(top, bottom, fresh) {
      const grouped = top.group && /^the quantity /.test(top.text);
      const plain = grouped ? top.text.slice('the quantity '.length) : top.text;
      if ((top.sum || grouped || top.quotient) && fresh && !/, (?:squared|cubed|to the )/.test(plain)) return part(`${plain}, all over ${(wide(bottom) ? product(bottom) : bottom).text}`, OPEN, { quotient: true });
      const above = top.sum && !grouped ? quantity(top) : top;
      const below = bottom.sum || bottom.quotient || bottom.times ? quantity(bottom) : wide(bottom) ? product(bottom) : bottom;
      return part(`${above.text}${comma(above, bottom)} over ${below.text}`, below.open === OPEN ? OPEN : SHORT, { quotient: true });
    }

    /* x squared, taken from 0 to 1. */
    at(left, node) {
      const low = this.say(node.sub || [], { mood: 'claim' });
      if (node.sup && node.sup.length) return part(`${left.text}, evaluated from ${low.text} to ${this.say(node.sup).text}`, OPEN);
      const fixed = left.partial && node.sub.every(item => item.k === 'id' || item.k === 'comma');
      return part(`${left.text}${fixed ? ' at fixed' : ', at'} ${low.text}`, OPEN);
    }

    /* Inside an integral, d and a variable end the integrand. */
    atDifferential() { return this.integrals > 0 && this.isDifferential(); }
    isDifferential() {
      const [node, next] = [this.peek(), this.peek(1)];
      return Boolean(node) && node.k === 'id' && node.v === 'd' && !node.sub && !node.primes && Boolean(next) && ['id', 'accent', 'abs', 'group'].includes(next.k);
    }

    factor(fresh) {
      const slash = this.slashDerivative();
      if (slash) return slash;
      if (this.isDifferential()) {
        const head = this.scripted(this.take(), part('d'));
        const variable = this.take();
        const right = this.scripted(variable, this.atom(variable));
        return part(`${head.text} ${right.text}`, CLOSED, { vector: isVector(variable), differential: true });
      }
      const node = this.take();
      if (!node) return part('');
      if (node.k === 'op') { const right = this.factor(); return { ...right, text: `${node.raw === '-' ? 'negative' : node.raw === '+' ? (right.number ? 'positive' : '') : node.v} ${right.text}`.trim() }; }
      if (isQuantifier(node)) { this.i -= 1; const scope = this.quantifier(); const rest = this.product(); return part(`${scope.text} ${rest.text}`, OPEN); }
      if (node.k === 'prefix' && this.is('prefix') && this.peek().raw === 'exists') { this.nodes = [...this.nodes.slice(0, this.i), { ...this.peek(), v: PREFIXES.nexists }, ...this.nodes.slice(this.i + 1)]; return this.factor(); }
      if (node.k === 'prefix' && this.is('paren') && this.peek().nodes.length > 2) return part(`the negation of ${this.say(this.take().nodes).text}`, OPEN);
      if (node.k === 'prefix') { const right = this.factor(); return part(`not ${right.text}`, right.open, { not: true }); }
      if (node.k === 'big') return this.big(node);
      if (node.k === 'fn') return this.call(node);
      const next = this.peek();
      if (node.v === 'del' && bare(node) && next && ['id', 'paren', 'group'].includes(next.k) && !next.bold) {
        const field = this.factor();
        return part(`the gradient of ${field.text.replace(/^the quantity /, '')}`, Math.max(field.open, SHORT), { vector: true });
      }
      if (node.partial && node.sub && next) return part(`${this.powered(part(`partial ${this.say(node.sub, { index: true }).text}`), node).text} of ${this.factor().text}`, SHORT);
      if (node.k === 'id' && node.v === 'd' && bare(node) && next && (next.k === 'fn' || (next.k === 'paren' && !hasSum(next.nodes)))) { const right = this.factor(); return part(`d of ${right.text}`, Math.max(right.open, SHORT), { value: true }); }
      if (applies(node, next)) return this.value(node, this.take());
      return this.scripted(node, this.atom(node, fresh));
    }

    /* ---------- Functions ---------- */

    /* "f of x", "the probability that X equals 3", "the expected value of X". */
    value(node, paren) {
      const inside = paren.nodes;
      const claim = inside.some(item => item.k === 'rel');
      let head = this.scripted(node, this.atom(node)).text;
      let word = 'of';
      const derivative = node.sup && only(node.sup) && only(node.sup).k === 'paren';
      if (derivative) { head = `${ordinalOf(this.say(only(node.sup).nodes).text)} of ${this.scripted({ ...node, sup: undefined }, this.atom(node)).text}`; word = 'at'; }
      const edge = comingFrom(inside);
      if (edge) return part(`${head} just${edge.side.replace(' from', '')} ${this.say(edge.nodes).text}`, SHORT, { value: true });
      if (node.k === 'paren' && node.primes) word = 'at';
      const random = inside.some(item => isCapital(item) || (item.k === 'word' && item.text) || claim || item.k === 'mid') || (paren.open === '(' && isSign(only(inside), SIGNS));
      if (node.v === 'E' && bare(node) && (paren.open === '[' || /^[X-Z]$/.test((inside[0] || {}).v))) head = 'the expected value';
      if (node.v === 'P' && node.k === 'id' && !node.primes && random) { head = node.sub ? head : 'the probability'; word = claim && !node.sub ? 'that' : 'of'; }
      const given = head.startsWith('the ') || inside.some(item => item.k === 'mid');
      const list = this.list(inside, { given, claim });
      return this.powered(part(`${head} ${word} ${list.text}`, list.open === OPEN || list.sum ? OPEN : SHORT, { value: true, vector: isVector(node) }), paren);
    }

    /* The arguments: "x", "x and y", "x, y, and z". */
    list(nodes, { given, claim } = {}) {
      const mid = given ? nodes.findIndex(item => item.k === 'mid') : -1;
      if (mid > 0) {
        const [event, known] = [nodes.slice(0, mid), nodes.slice(mid + 1)].map(side => this.list(side));
        return part(`${event.text}${claim ? ',' : ''} given ${known.claim ? 'that ' : ''}${known.text}`, OPEN);
      }
      if (isSign(only(nodes), SIGNS)) return part(only(nodes).raw === '+' ? 'positive' : 'negative', SHORT);
      const parts = splitAt(nodes, 'comma', 'pause').map(item => this.say(item, { given }));
      if (parts.length === 1) return parts[0];
      const last = parts[parts.length - 1];
      const many = parts.length > 2 || parts.some(item => item.sum || item.open === OPEN);
      return part(`${parts.slice(0, -1).map(item => item.text).join(', ')}${many ? ',' : ''} and ${last.text}`, last.open);
    }

    /* sin, ln, det, Var, and other names. Without brackets, the argument is the next factor and the letters that go with it. */
    call(node) {
      const inverse = isMinusOne(node.sup);
      let name = inverse ? `inverse ${node.v.replace(/^the /, '')}` : node.v;
      if (node.sub && node.sub.length) name += `${/^(?:log|lg)$/.test(node.name) ? ' base' : /^(?:VaR|ES)$/.test(node.name) ? ' at' : ' sub'} ${this.say(node.sub, { index: true }).text}`;
      if (node.sup && !inverse) name = this.power(part(name), node).text;
      const next = this.peek();
      if (!next || ['op', 'rel', 'comma', 'pause', 'link', 'row', 'stop', 'mid', 'colon', 'dots'].includes(next.k) || (next.k === 'word' && next.text)) return part(LONE_FUNCTIONS[node.name] || name, CLOSED, { value: true });
      const word = node.name === 'diag' ? 'with entries' : 'of';
      if (next.k === 'paren') {
        this.i += 1;
        const list = this.list(next.nodes);
        const short = SHORT_FUNCTIONS.has(node.name) && isAngle(next.nodes) && bare(next);
        return this.powered(part(`${name}${short ? '' : ` ${word}`} ${list.text}`, list.sum || list.open === OPEN ? OPEN : SHORT, { value: true, short }), next);
      }
      const from = this.i;
      this.i += 1;
      if (applies(next, this.peek())) this.i += 1;
      else if (['id', 'num'].includes(next.k)) while (this.peek() && ['id', 'num'].includes(this.peek().k) && !this.peek().bold && !isEuler(this.peek()) && !this.isDifferential() && !applies(this.peek(), this.peek(1))) this.i += 1;
      /* In cos k(x - ct) the bracket belongs to the angle. */
      if (SHORT_FUNCTIONS.has(node.name) && this.is('paren') && /^(?:k|omega|pi)$/.test(this.peek(-1).v) && hasSum(this.peek().nodes)) this.i += 1;
      if (this.i - from > 1 && this.is('op') && this.peek().raw === '/' && this.nodes.slice(from, this.i).some(item => /^(?:pi|omega)$/.test(item.v))) this.i += 2;
      const nodes = this.nodes.slice(from, this.i);
      const inner = this.say(nodes);
      const short = SHORT_FUNCTIONS.has(node.name) && isAngle(nodes);
      return part(`${name}${short ? '' : ` ${word}`} ${inner.text}`, inner.open === OPEN ? OPEN : SHORT, { value: true, short });
    }

    /* Integrals, sums, limits, maxima. */
    big(node) {
      const name = this.limits(node);
      if (!this.peek()) return part(name);
      if (/int$/.test(node.name)) {
        this.integrals += 1;
        const body = this.sum();
        this.integrals -= 1;
        const steps = [];
        while (this.isDifferential()) steps.push(this.factor().text);
        const text = steps.length && /^the quantity [^,]*$/.test(body.text) ? body.text.slice('the quantity '.length) : body.text;
        return part(`${name} of ${text}${text && steps.length ? ',' : ''} ${steps.join(' ')}`, steps.length ? SHORT : OPEN, { value: true });
      }
      const next = this.peek();
      if (!next || ['op', 'rel', 'comma', 'pause'].includes(next.k)) return part(name, CLOSED);
      if (next.k === 'paren' && LIMIT_FUNCTIONS[node.name] && !/^lim/.test(node.name)) { this.i += 1; const list = this.list(next.nodes); return this.powered(part(`${name} of ${list.text}`, OPEN), next); }
      const body = this.product();
      return part(`${name} of ${body.text}`, OPEN, { value: true });
    }

    limits(node) {
      const low = node.sub || [];
      const high = node.sup || [];
      const over = nodes => (nodes[0].partial && bare(nodes[0]) && nodes.length > 1 ? `the boundary of ${this.say(nodes.slice(1), { index: true }).text}` : this.say(nodes, { mood: 'noun', limit: true }).text);
      if (/^lim/.test(node.name)) {
        const arrow = low.findIndex(item => item.raw === 'to');
        if (arrow < 0) return low.length ? `${node.v} over ${over(low)}` : node.v;
        const target = low.slice(arrow + 1);
        const { nodes, side } = comingFrom(target) || { nodes: target, side: '' };
        const end = this.say(nodes, { limit: true }).text;
        return `${node.v} as ${this.say(low.slice(0, arrow), { limit: true }).text} ${/infinity$/.test(end) ? 'goes to' : 'approaches'} ${end}${side}`;
      }
      if (low.length && high.length) return `${node.v} from ${this.say(low, { limit: true }).text} to ${this.say(high, { limit: true }).text}`;
      return low.length ? `${node.v} over ${over(low)}` : node.v;
    }

    /* ---------- Calculus ---------- */

    derivative(top, bottom) {
      const above = differential(top);
      const below = differential(bottom);
      if (!above || !below || above.partial !== below.partial || !below.rest.length) return null;
      const variables = [];
      for (let i = 0; i < bottom.length; i += 2) {
        const [head, next] = [bottom[i], bottom[i + 1]];
        if (head.k !== 'id' || !(head.v === 'd' || head.partial) || !next) return null;
        variables.push(this.say([{ ...next, sup: undefined }]).text);
      }
      const order = above.order === 1 ? 'the ' : `${ordinalOf(String(above.order)).replace(/ derivative$/, '')} `;
      const kind = `${order}${above.partial ? 'partial ' : ''}derivative`;
      const respect = `with respect to ${variables.join(' and ')}`;
      if (!above.rest.length) return { text: `${kind} ${respect}`, operator: true };
      const field = this.say(above.rest);
      return { text: `${kind} of ${field.sum ? 'the quantity ' : ''}${field.text}${field.sum ? ',' : ''} ${respect}` };
    }
    /* d/dx in front of its operand. */
    derived(found, node) {
      if (!found.operator || !this.peek() || ['op', 'rel', 'comma', 'pause', 'at'].includes(this.peek().k)) return part(found.text, SHORT, { partial: /partial/.test(found.text), quotient: true });
      const operand = this.product();
      return part(`${found.text} of ${operand.text}`, Math.max(operand.open, SHORT), { value: true });
    }
    /* dy/dx, written on one line. */
    slashDerivative() {
      const head = this.peek();
      if (!head || head.k !== 'id' || !(head.v === 'd' || head.partial) || head.sub) return null;
      const slash = [1, 2, 3].find(offset => this.is('op', offset) && this.peek(offset).raw === '/');
      const below = slash && this.peek(slash + 1);
      if (!below || below.k !== 'id' || !(below.v === 'd' || below.partial) || !this.peek(slash + 2)) return null;
      let end = this.i + slash + 3;
      while (below.partial && this.nodes[end] && this.nodes[end].partial && this.nodes[end + 1]) end += 2;
      const found = this.derivative(this.nodes.slice(this.i, this.i + slash), this.nodes.slice(this.i + slash + 1, end));
      if (!found) return null;
      this.i = end;
      return this.derived(found);
    }

    /* ---------- Single things ---------- */

    atom(node, fresh) {
      switch (node.k) {
        case 'num': return part(node.v, CLOSED, { number: node.v, bare: true });
        case 'id': return part(this.letter(node), CLOSED, { bare: true, symbol: true, vector: isVector(node), unitless: node.v === 'infinity' });
        case 'word': return part(node.v, CLOSED, { bare: !node.text, phrase: node.text && / /.test(node.v) });
        case 'unit': return part(unitWords(node.unit, ''), CLOSED);
        case 'empty': return part('');
        case 'set': return part(NUMBER_SETS[node.letter], CLOSED, { symbol: true });
        case 'accent': { const [before, after] = this.accent(node); const inner = this.say(node.nodes); return inner.sum ? part(`the quantity ${inner.text},${after}`, OPEN) : part(`${before}${inner.text}${after}`, CLOSED, { bare: true, symbol: true, vector: isVector(node) }); }
        case 'group': return this.group(node);
        case 'paren': return this.paren(node);
        case 'braces': return this.braces(node);
        case 'abs': { const inner = this.say(node.nodes); return part(`${inner.vector ? 'the magnitude' : this.env.sets && node.nodes.every(item => isCapital(item) || item.k === 'op') ? 'the size' : 'the absolute value'} of ${inner.text}`, inner.sum ? OPEN : SHORT, { value: true }); }
        case 'norm': { const inner = this.say(node.nodes); return part(`the ${inner.vector ? 'length' : 'norm'} of ${inner.text}`, inner.sum ? OPEN : SHORT, { value: true }); }
        case 'wrap': { const inner = this.say(node.nodes); return part(`${node.before} ${inner.text}`, inner.sum ? OPEN : SHORT, { value: true }); }
        case 'mean': { const inner = this.say(node.nodes); return part(`${this.env.limit ? 'the pairs' : 'the average of'} ${inner.text}`, inner.sum ? OPEN : SHORT, { value: true }); }
        case 'ket': return part(`ket ${this.say(node.nodes).text}`);
        case 'bra': return part(`bra ${this.say(node.nodes).text}`);
        case 'braket': return part(`bra ${node.parts.map((nodes, i) => `${i && i === node.parts.length - 1 ? 'ket ' : ''}${this.say(nodes).text}`).join(', ')}`);
        case 'vector': return this.tuple(node.parts, 'vector');
        case 'table': return this.table(node);
        case 'binom': { const [top, bottom] = [node.num, node.den].map(nodes => this.say(nodes)); return part(`${top.sum ? `the quantity ${top.text},` : top.text} choose ${bottom.text}`, SHORT, { quotient: true }); }
        case 'frac': return this.fraction(node, fresh);
        case 'sqrt': {
          const inner = this.say(node.nodes);
          const index = node.index ? digits(node.index) : 2;
          const kind = index === 2 ? 'square' : index === 3 ? 'cube' : index ? ORDINALS[index] : `${this.say(node.index).text}th`;
          return part(`the ${kind} root of ${inner.text}`, inner.sum ? OPEN : SHORT, { value: true });
        }
        default: return part(node.v || '');
      }
    }

    letter(node) {
      const style = styleOf(node);
      if (node.bold && node.v === '0') return 'the zero vector';
      return style && !this.env.index && this.env.twice && this.env.twice.has(letterKey(node)) ? `${style} ${node.v}` : node.v;
    }
    /* A bar over several digits or capitals is a segment or a repeating decimal. */
    accent(node) { return ACCENTS[node.name]; }

    group(node) {
      const inner = this.say(node.nodes);
      if (node.upright) return part(node.nodes.map(item => `${item.v}${item.sub ? ` ${this.say(item.sub).text}` : ''}`).join(' '));
      return inner.sum && !bare(node) ? quantity(inner) : inner;
    }

    fraction(node, fresh) {
      const calculus = this.derivative(node.num, node.den);
      if (calculus) return this.derived(calculus);
      const named = share(digits(node.num), digits(node.den));
      if (named) return part(named, CLOSED, { share: true });
      return this.over(this.say(node.num), this.say(node.den), fresh && bare(node));
    }

    paren(node) {
      /* [1 2 | 5] is a row of a table. */
      if (node.open === '[' && node.nodes.some(item => item.k === 'mid')) return part(node.nodes.map(item => (item.k === 'mid' ? 'bar' : item.raw === '-' ? 'negative' : `${this.say([item]).text},`)).join(' ').replace(/,$/, ''));
      const parts = splitAt(node.nodes, 'comma', 'pause').filter(item => item.length);
      if (parts.length > 1) return this.brackets(node, parts);
      if (this.i > 1 && node.nodes.some(item => item.k === 'rel')) return part(`, for ${this.say(node.nodes, { mood: 'noun' }).text}`, OPEN);
      const inner = this.say(node.nodes);
      if (node.sub && node.sup && node.open === '[') return part(inner.text, inner.open, { limits: true });
      if (node.open === '[' && node.nodes.length === 1 && isSymbol(node.nodes[0])) return part(`bracket ${inner.text}`, SHORT);
      if (inner.sum || (!bare(node) && !(inner.bare && node.nodes.length === 1))) return quantity(inner);
      return { ...inner, group: true, bare: false };
    }

    /* (a, b) is a point or an open range, [a, b] a range, and [A, B] or [x, p] = ... a commutator. */
    brackets(node, parts) {
      const lead = (this.i === 1 && this.env.lead) || '';
      const [closed, open] = [node.open === '[' && node.close === ']', node.open === '(' && node.close === ')'];
      const beside = [this.nodes[this.i - 2], this.peek()].map(item => (item && (item.raw || (item.k === 'word' && item.v))) || '');
      if (parts.length !== 2) return this.tuple(parts, '', lead);
      if (closed && (beside[1] === '=' || parts.every(item => only(item) && isCapital(item[0])))) return part(`the commutator of ${parts.map(item => this.say(item).text).join(' and ')}`, SHORT);
      const named = this.env.noun === 'interval' && /^(?:is|of)$/.test(lead);
      const endless = parts.some(item => /infinity/.test((item[item.length - 1] || {}).v));
      if (open && !named && !endless && !NAMES_RANGE.test(lead) && !(INSIDE.has(lead) && !this.is('op')) && !INSIDE.has(beside[0]) && !beside.some(raw => /^c[ua]p$/.test(raw))) return this.tuple(parts, '', lead);
      const [low, high] = parts.map(item => this.say(item).text);
      const text = open || closed ? `from ${low} to ${high}` : span(low, high, node.open === '[', node.close === ']');
      return part(named || NAMES_RANGE.test(lead) ? (lead === 'of' ? text.replace(/^from /, '') : text) : `the ${open ? 'open ' : ''}interval ${text}`, OPEN, { trail: /, not including/.test(text) });
    }

    tuple(parts, noun, lead = this.i === 1 ? this.env.lead : '') {
      const text = parts.map(item => this.say(item).text).join(', ');
      const [before, next] = [this.nodes[this.i - 2], this.peek()];
      const compared = (before && before.k === 'rel' && isTuple(this.nodes[this.i - 3])) || (next && next.k === 'rel' && isTuple(this.peek(1)));
      const silent = NAMES_TUPLE.test(lead) || compared || this.env.limit || (lead === 'is' && this.env.named && !noun)
        || (this.i === 1 && this.is('rel') && this.env.fresh && !noun) || (this.env.alone && this.nodes.length === 1 && !lead && !noun);
      return part(`${silent ? '' : `the ${noun || this.tupleName(parts.length, lead)} `}${text}`, OPEN, { vector: true, group: true });
    }
    /* The left side of an equation, the word in front, or the noun that the line has used last tells what the numbers are. */
    tupleName(count, lead) {
      const sign = this.nodes.slice(0, this.i - 1).findIndex(node => node.k === 'rel');
      if (sign > 0 && (isVector(this.nodes[0]) || this.nodes.slice(0, sign).every(node => node.k === 'id'))) return sign === 1 && isCapital(this.nodes[0]) && !this.nodes[0].bold ? 'point' : 'vector';
      return PLACES[lead] || (!/^(?:interval|pair|triple)$/.test(this.env.noun) && this.env.noun) || ['pair', 'triple'][count - 2] || 'list';
    }

    /* A set, a rule for a set, or a Poisson bracket. */
    braces(node) {
      const mid = node.nodes.findIndex(item => item.k === 'mid' || item.k === 'colon');
      if (mid > 0) return part(`the set of ${this.say(node.nodes.slice(0, mid), { mood: 'noun' }).text} such that ${this.say(node.nodes.slice(mid + 1)).text}`, OPEN);
      if (!node.nodes.length) return part('the empty set');
      const parts = splitAt(node.nodes, 'comma');
      const lead = this.i === 1 && this.env.lead ? this.env.lead : '';
      const text = this.say(node.nodes).text;
      if (parts.length === 2 && parts.every(item => only(item) && isSymbol(item[0]) && isCapital(item[0]))) return part(`${/^brackets?$/.test(lead) ? '' : 'the bracket of '}${parts.map(item => this.say(item).text).join(' and ')}`, SHORT);
      if (parts.length === 1) return part(`the set containing only ${text}`, SHORT);
      return part(`${NAMES_SET.test(lead) ? '' : 'the set '}${text}`, OPEN);
    }

    table(node) {
      const row = cells => cells.map(cell => this.say(cell).text).filter(Boolean).join(', ');
      if (node.name === 'cases') {
        const lines = node.rows.map(cells => { const [value, rule] = [this.say(cells[0] || []).text, this.say(cells[1] || []).text]; return rule ? `${value}${/^(?:if|for|when|otherwise|where)\b/.test(rule) ? ' ' : ' if '}${rule}` : value; });
        return part(`${lines.slice(0, -1).join(', ')}${lines.length > 1 ? ', and ' : ''}${lines[lines.length - 1]}`, OPEN);
      }
      const columns = Math.max(...node.rows.map(cells => cells.length), 0);
      const rows = node.rows.map(row);
      const kind = node.name === 'vmatrix' ? 'determinant' : 'matrix';
      if (columns === 1) return part(`the column ${rows.join(', ')}`, OPEN, { vector: true });
      if (rows.length === 1) return part(`the row ${rows[0]}`, OPEN);
      return part(`the ${kind} with rows ${rows.slice(0, -1).join('; ')}; and ${rows[rows.length - 1]}`, OPEN, { group: true });
    }

    /* ---------- Marks above, below, and behind ---------- */

    scripted(node, base) {
      let out = base;
      if (out.limits) return part(`${out.text}, evaluated from ${this.say(node.sub).text} to ${this.say(node.sup).text}`, OPEN);
      if (node.primes && node.k === 'paren') out = part(`${ordinalOf(String(node.primes)).replace('first ', '')} of ${out.text.replace(/^the quantity /, '')}`, Math.max(out.open, SHORT), { value: true });
      const derivative = node.k === 'paren' ? '' : node.primes && node.primes < 4 ? ['prime', 'double prime', 'triple prime'][node.primes - 1] : node.primes ? `with ${node.primes} primes` : '';
      if (derivative) out = { ...out, text: `${out.text}${out.open ? ',' : ''} ${derivative}`, bare: false };
      if (node.sub && node.sub.length) out = this.indexed(out, node.sub);
      out = this.powered(out, node);
      if (node.factorial) out = part(`${out.text}${out.open ? ',' : ''} factorial`, CLOSED, { bare: out.bare });
      return out;
    }

    indexed(base, sub) {
      const single = only(sub);
      const pause = base.open === OPEN ? ',' : '';
      if (!base.text) return this.i > 1 && this.nodes[this.i - 2].sup ? part(`lower ${this.say(sub, { index: true }).text}`, SHORT, { lower: true }) : part(this.say(sub).text);
      if (single && (single.k === 'word' || (single.k === 'big' && !single.sub))) return { ...base, text: `${base.text}${pause} ${single.k === 'big' ? single.name : single.v}`, index: true };
      if (single && isSign(single, FACTOR_SIGNS)) return { ...base, text: `${base.text} star`, index: true };
      const pair = single && single.k === 'num' && /^[0-3][0-3]$/.test(single.v) && !/0$/.test(single.v.replace('00', '')) ? [...single.v].join(' ') : '';
      const low = pair ? part(pair) : single && single.k === 'op' ? part(single.v) : this.say(sub, { index: true, mood: 'noun' });
      const word = base.text === 'lower' ? '' : ' sub';
      return { ...base, text: `${base.text}${pause}${word} ${low.text}`, open: low.sum || (single && single.k === 'op') ? OPEN : single && single.k === 'num' ? CLOSED : SHORT, index: !low.sum && low.text, symbol: false };
    }

    powered(base, node) { return node.sup && node.sup.length ? this.power(base, node) : base; }
    power(base, node) {
      const { sup } = node;
      const single = only(sup);
      const mark = single && bare(single) ? single : {};
      const pause = base.open === OPEN || (base.open === SHORT && !base.index) ? ',' : '';
      const said = (words, open = CLOSED, more = {}) => part(`${base.text}${pause} ${words}`, open, { vector: base.vector, bare: open === CLOSED && base.bare, ...more });
      const n = digits(sup);
      if (n === 2) return said('squared');
      if (n === 3) return said('cubed');
      if (n === 0 && node.k === 'accent') return said('upper zero', SHORT, { index: true }); /* The time part of a velocity. */
      if (n !== null && ORDINALS[n]) return said(`to the ${ORDINALS[n]}`);
      if (mark.v === 'degrees' || mark.raw === 'circ') return said(base.number === '1' ? 'degree' : 'degrees');
      if (['ast', '*', 'star'].includes(mark.raw)) return said('star');
      if (mark.raw === '+' || mark.raw === '-') return said(mark.v);
      if (mark.v === 'c' && isSet(node)) return said('complement');
      if (mark.v === 'dagger' || mark.v === 'prime') return said(mark.v);
      if (mark.v === 'top' || (mark.v === 'T' && (node.bold || isCapital(node) || ['paren', 'table'].includes(node.k)))) return said('transpose', CLOSED, { group: false });
      if (mark.k === 'word' && /^(?:th|st|nd|rd)$/.test(mark.v)) return part(`${base.text}${mark.v}`);
      if (mark.k === 'paren') return said(`order ${this.say(mark.nodes).text}`, SHORT, { index: true });
      if (isMinusOne(sup) && isInvertible(node)) return said('inverse');
      const up = this.say(sup, { fresh: true });
      up.text = up.text.replace(/^minus the /, 'negative ');
      if (isIndex(node, sup)) return said(`${node.k === 'empty' ? '' : 'upper '}${up.text}`, SHORT, { index: true, power: /^[ijk]$/.test(up.text) });
      return said(`to the ${/^the | all over /.test(up.text) || up.claim ? 'power ' : ''}${up.text}`, up.sum || up.open === OPEN ? OPEN : SHORT, { power: true });
    }
  }

  /* 0 with a raised plus is "0 from above". */
  function comingFrom(nodes) {
    const last = nodes[nodes.length - 1];
    const side = last && last.sup && only(last.sup) && { '+': ' from above', '-': ' from below' }[only(last.sup).raw];
    return side ? { nodes: [...nodes.slice(0, -1), { ...last, sup: undefined }], side } : null;
  }
  const isConstant = nodes => namesIn(nodes).every(name => name === 'pi' || name === 'e');
  const span = (low, high, from, to) => (from || /infinity$/.test(low) ? `from ${low} ${to || /infinity$/.test(high) ? 'to' : 'up to, but not including,'} ${high}` : `from ${low} to ${high}, not including ${low}`);
  const ordinalOf = order => (ORDINALS[order] ? `the ${ORDINALS[order]} derivative` : /^\w$/.test(order) ? `the ${order}th derivative` : `the derivative of order ${order}`);
  const hasSum = nodes => nodes.some((node, i) => i > 0 && isSign(node, SIGNS));
  const isAngle = nodes => Boolean(only(nodes)) && (isSymbol(nodes[0]) || (nodes[0].k === 'num' && Boolean(nodes[0].sup)));
  const isTuple = node => Boolean(node) && (node.k === 'vector' || (node.k === 'paren' && node.nodes.some(item => item.k === 'comma')));
  const isSet = node => isCapital(node) || (node.k === 'paren' && node.nodes.some(item => /^(?:union|intersect)$/.test(item.v)));
  const isInvertible = node => isCapital(node) || (node.k === 'id' && (ALWAYS_FUNCTION.has(node.v) || OFTEN_FUNCTION.has(node.v)));
  const namesIn = nodes => nodes.flatMap(node => [...(node.k === 'id' ? [node.v] : []), ...children(node).flatMap(namesIn)]);
  /* A raised Greek letter on a tensor is an index: g^{\mu\nu}, R^\rho. */
  const isIndex = (node, sup) => !isEuler(node) && node.k !== 'num' && node.k !== 'paren' && sup.every(item => item.k === 'id' && bare(item))
    && (sup.every(item => /^(?:mu|nu|rho|sigma|kappa|lambda)$/.test(item.v)) || (Boolean(node.sub) && node.sub.length > 1 && node.sub.every(item => item.k === 'id')) || ((node.k === 'accent' || (node.v === 'capital gamma' && node.sub)) && sup.length === 1 && /^[ijk]$/.test(sup[0].v)) || (sup.length > 3 || (sup.length === 2 && sup[0].v === sup[1].v)));

  const moodAfter = word => (LET_AFTER.has(word) ? 'let' : WITH_AFTER.has(word) ? 'with' : CLAIM_AFTER.has(word) ? 'claim' : 'noun');

  /** One TeX expression to words, for example \frac{1}{2}mv^2 to "one half m v squared". */
  function texToSpeech(tex) {
    try {
      const nodes = Reader.read(tex);
      return Speaker.say(nodes, { mood: 'claim', fresh: true, twice: twoStyles(nodes) }).text;
    } catch (error) { return plainLetters(tex); }
  }
  /* Reading must never break the conversation. This falls back to the letters and numbers. */
  const plainLetters = tex => String(tex || '').replace(/\\[a-zA-Z]+|[{}$\\^_&]/g, ' ').replace(/\s+/g, ' ').trim();

  /* ---------- Prose around the formulas ---------- */

  const PROSE_SIGNS = { '%': ' percent', '÷': ' divided by ', '×': ' times ', '=': ' equals ', '≤': ' is at most ', '≥': ' is at least ', '≈': ' is about ', '≠': ' is not equal to ', '→': ' to ', '″': ' double prime', '°': ' degrees', '²': ' squared', '³': ' cubed', '–': '-', '∞': 'infinity' };
  const UNIT_TEXT = `(?:${UNIT_NAME})[²³⁴]?`;
  const UNITS_TEXT = new RegExp(`(^|\\s|\\d)(${UNIT_TEXT}(?:[·/](?:\\((?:${UNIT_TEXT}[·\\s]?)+\\)|${UNIT_TEXT}))*(?: (?:fm|s|m)(?=[\\s.,;:?!)]))?)(?![A-Za-z0-9'’/])`, 'g');

  const wordBefore = text => (text.match(/([A-Za-z]+)[\s"“(]*$/) || ['', ''])[1].toLowerCase();
  const wordAfter = text => (text.match(/^\s+([a-z]+)/) || ['', ''])[1];
  /* In "a 2 meter board" the unit describes a noun, and in "a length of 2 meters each" it does not. */
  const describes = (article, next) => (ARTICLES.has(article) || article === 'many') && Boolean(next) && !VERBS.has(next) && !NO_NOUN.has(next);

  /* "9.8 m/s²" to "9.8 meters per second squared". `number` is what the formula before the text ends with: a number, "share", or "". */
  function proseUnits(text, number, lead) {
    const measured = /^Units?\b/.test(text);
    return text.replace(UNITS_TEXT, (match, gap, sign, offset) => {
      const before = text.slice(0, offset + gap.length);
      const rest = text.slice(offset + match.length);
      const own = before.match(/(?:^|[\s(])([−-]?\d[\d.,]*)\s?$/);
      const single = /\bper $/i.test(before) || (/\b(?:each|every|an?|the|one|this) $/i.test(before) && sign.length > 1);
      const counted = own ? own[1] : single ? '1' : before === ' ' || (before === '' && !/^[A-Z]\b/.test(sign)) ? number : '';
      const alone = (measured ? /\b(?:in|is|gives|times) $/i : /\bin $/i).test(before) && (sign.length > 1 || /^[msNJKVWT]$/.test(sign)) && (measured || /^(?:\s*$|[.,;:?!)])/.test(rest));
      if (!counted && !alone && !/[/·²³]/.test(sign)) return match;
      const unit = parseUnits(sign.replace(/\(([^()]*)\)/, (all, inner) => `(${inner.replace(/\s/g, '·')})`));
      if (!unit) return match;
      const article = own ? wordBefore(before.slice(0, own.index)) : lead;
      const next = wordAfter(rest);
      const one = counted === '1' || (counted && (describes(article, next) || counted === 'share' || (/^an?$/.test(article) && next !== 'of')));
      const words = unitWords(unit, one ? 'one' : counted ? 'many' : '');
      const share = counted === 'share' && !own && !describes(article, next) ? `of ${/^(?:hour|[aeio])/.test(words) ? 'an' : 'a'} ` : '';
      return `${gap}${/\d$/.test(gap) ? ' ' : ''}${share}${words}`;
    });
  }

  const prose = text => text
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^[ \t]{0,3}#{1,6}[ \t]+(.*)$/gm, '$1.')
    .replace(/^[ \t]*(?:[-*+]|\d+[.)])[ \t]+/gm, '')
    .replace(/[*_]{1,3}(?=\S)|(\S)[*_]{1,3}/g, '$1')
    .replace(/\n{2,}/g, '.\n')
    .replace(/\[(-?[\d.]+), ?(-?[\d.]+)\]/g, 'the interval from $1 to $2')
    .replace(/−(?=\d)/g, 'negative ')
    .replace(/\b([Tt]ype) (I{1,3})\b/g, (_, noun, roman) => `${noun} ${roman.length}`)
    .replace(/[%÷×=≤≥≈≠→″°²³–∞]/g, sign => PROSE_SIGNS[sign])
    .replace(/[\u0370-\u03ff]/g, char => greekLetter(char).v);

  /* A line that leads up to a displayed formula ends with one of these words, whatever mark follows it. */
  const UNFINISHED = /\b(gives|means|write|then|into|is|are|so|to|solve|obeys|equals|by|that|with|and|as|from)\.\s*$/i;
  /* Puts two pieces together. Where two marks meet, the stronger one stays. */
  function append(text, piece) {
    const [end] = text.match(/[,;:.]\s*$/) || [''];
    const [start] = piece.match(/^\s*[,;:.]/) || [''];
    if (!end || !start) return text + piece;
    const strength = mark => ',;:.'.indexOf(mark.trim());
    return strength(start) > strength(end) ? text.slice(0, -end.length) + piece : text + piece.slice(start.length);
  }

  /* "for x > 0 and y > 0": what stands between two members of a list. */
  const LIST_WORDS = wordSet('and or nor');
  const LIST_GAP = new RegExp(`^(?:\\s*${UNITS_TEXT.source.slice('(^|\\s|\\d)'.length)})?[\\s,]*(?:(?:and|or|nor)\\b)?[\\s,]*$`, 'i');
  const related = nodes => Boolean(nodes) && nodes.some(node => node.k === 'rel');
  /* "One third" in front of a unit means "one third of a meter", and "2 and one third" stays a number. */
  const SHARE_END = new RegExp(`(\\S*) ?\\b(?:${COUNTS.join('|')}) (?:${[...SHARES[2], ...SHARES[4], ...ORDINALS.slice(3).flatMap(name => [name, `${name}s`])].join('|')})$`);
  const endsInShare = text => { const found = text.match(SHARE_END); return Boolean(found) && found[1] !== 'and'; };
  /* The word in front of a formula. "Lands on" names a place, "every point of" a range, and "a step of" a step. */
  const leadOf = before => (/\blands? on\s*$/.test(before) ? 'at' : /\bpoints? of\s*$/.test(before) ? 'in' : /\bstep of\s*$/.test(before) ? 'step' : wordBefore(before));
  /* 3 x 4 is a size when nothing else stands in the formula. */
  const isSize = ([first, ...rest]) => {
    const nodes = first && first.k === 'rel' ? rest : [first, ...rest];
    return nodes.length > 2 && nodes.every((node, i) => (i % 2 ? node.raw === 'times' : bare(node) && (['id', 'word', 'paren'].includes(node.k) || digits([node]) !== null)));
  };
  const ABOUT_SIZES = /\b(?:matrix|matrices|rows?|columns?|outputs|shape)\b/;
  /* The noun for the next numbers in brackets: the last one said, or the one that the line is about. */
  function tupleNoun(said, source) {
    const last = (said.match(TUPLE_NOUN) || []).pop();
    const name = last ? last.toLowerCase().replace(/s$/, '') : ABOUT_VECTORS.test(source) ? 'vector' : ABOUT_POINTS.test(source) ? 'point' : '';
    return SAME_NOUN[name] || name;
  }

  /** A whole reply to text that a speech engine can read. */
  function toSpeech(markdown) {
    const source = String(markdown || '').replace(/```[\s\S]*?(```|$)/g, '\nThere is a block of code on the screen.\n')
      /* In "5 \mu$s" the micro sign belongs to the unit in the text. */
      .replace(/\$\\mu\$(?=[a-zA-Z])/g, 'µ').replace(/(?:\\[ ,;]|\s)+\\mu\$(?=[a-zA-Z])/g, '$ µ')
      .replace(/\b([ckm]?m)\$\^\{?([23])\}?\$/g, (match, unit, power) => unit + { 2: '²', 3: '³' }[power]);
    const split = win.TutorContext && win.TutorContext.splitMath;
    const segments = split ? split(source) : [{ type: 'text', value: source }];
    const trees = segments.map(segment => { try { return segment.type === 'math' ? Reader.read(segment.value) : []; } catch (error) { return []; } });
    const twice = twoStyles(trees.flat());
    let out = '';
    let outline = '';
    let mood = '';
    let lead = '';
    segments.forEach((segment, i) => {
      const [before, after] = [segments[i - 1], segments[i + 1]].map(item => (item && item.type === 'text' ? item.value : ''));
      if (segment.type === 'code') { out += segment.value; return; }
      if (segment.type === 'math') {
        /* "The points (1, 2) and (3, 4)": the noun in front counts for both. */
        const shared = isTuple(only(trees[i])) && /^,? (?:and|or) $/.test(before) && NAMES_TUPLE.test(lead) && /[a-z]{3}s$/.test(lead);
        if (!shared) lead = leadOf(before);
        const opened = PHRASE.test(outline);
        const listed = mood && !opened && (LIST_GAP.test(before) ? related(trees[i - 2]) || !before.includes(',') : false);
        if (!listed) mood = !opened && lead && !LIST_WORDS.has(lead) ? moodAfter(lead) : VERBS.has((after.match(/^\s+([a-z]+)/) || [])[1]) ? 'noun' : 'claim';
        if (mood === 'let' && /^\s+be\b/.test(after)) mood = 'with';
        outline += '#';
        let said = part(plainLetters(segment.value));
        try {
          said = Speaker.say(trees[i], {
            mood, lead, fresh: true, twice,
            noun: tupleNoun(out, source),
            named: /\b(?:point|vector|center|corner|state|solution)\b[^.:;?!]*$/i.test(outline),
            alone: /^\s*(?:[.,;:!?]|$)/.test(after) && !/^,\s*$/.test(before),
            sets: /\\c[au]p\b|\belements\b/.test(source),
            by: isSize(trees[i]) && (ARTICLES.has(lead) || (ABOUT_SIZES.test(source) && !/, and $/.test(before)))
          });
        } catch (error) { /* the letters and numbers stay */ }
        let { text } = said;
        if (ARTICLES.has(lead) || lead === 'sign' || (lead === 'vector' && /^vector /.test(text))) text = text.replace(/^(?:the|vector) /, '');
        /* Beta(2, 5) names a distribution. */
        if (/[A-Za-z]$/.test(before)) text = text.replace(/^the (?:pair|point|vector) /, '');
        if (describes(lead, wordAfter(after))) text = text.replace(/\bdegrees$/, 'degree');
        if (said.trail && /^\s+[a-z]/.test(after)) text += ',';
        if (segment.display) text += '.';
        /* Two formulas side by side are two statements. */
        if (segments[i - 1] && segments[i - 1].type === 'math') out = out.replace(/[^.]$/, '$&,');
        out = append(/[\w:.,;!?)]$/.test(out) ? `${out} ` : out, text);
        return;
      }
      let text = segment.value;
      outline += text;
      const formula = segments[i - 1] && segments[i - 1].type === 'math' ? trees[i - 1] : null;
      if (formula) {
        const last = formula[formula.length - 1] || {};
        const number = (last.k === 'num' && bare(last) ? last.v : last.k === 'unit' ? '' : 'x');
        const alone = formula.length === 1 || (formula.length === 2 && isSign(formula[0], SIGNS));
        text = proseUnits(text, endsInShare(out) ? 'share' : number === '1' && !alone && !['rel', 'op'].includes((formula[formula.length - 2] || {}).k) ? 'x' : number, alone ? lead : '');
        text = text.replace(/^-?(?=(?:th|st|nd|rd)\b)/, '');
        if (/^[A-Z](?:[a-z]| [a-z])/.test(text) || (last.k === 'dots' && /^\s+[A-Z]/.test(text))) text = `. ${text.trim()}`;
        else if (/^[a-z]/.test(text) && !/^(?:th|st|nd|rd|s)\b/.test(text)) text = ` ${text}`;
        if (segments[i - 1].display) text = text.replace(/^[.,]?\s+(?=[a-z])/, ', ');
      } else text = proseUnits(text, '', '');
      const next = segments[i + 1];
      if (next && next.type === 'math' && next.display) text = text.replace(UNFINISHED, '$1 ');
      out = append(out, prose(text));
    });
    return out
      .replace(/([^.!?:;,\s])[ \t]*\n/g, '$1.\n')
      .replace(/([.!?])(?=[A-Z][a-z])/g, '$1 ')
      .replace(/\s+/g, ' ')
      .replace(/\s+([.,;:!?])/g, '$1')
      .replace(/([.!?:;,])(?:\s*[.,](?!\d))+/g, '$1')
      .replace(/(^|[.!?] )([a-z])(?=[a-z])/g, (match, stop, letter) => stop + letter.toUpperCase())
      /* The same sign means "by" in the size of a table. */
      .replace(/\b([a-z]|\d+) times ([a-z]|\d+)(?= (?:matrix|matrices|table|grid|board|identity|block|system)\b)/g, '$1 by $2')
      .trim();
  }

  /** Splits speech into short pieces. Some engines stop in the middle of a long one. */
  function speechChunks(text, max = 220) {
    const out = [];
    /* A point inside a number, as in 0.5, ends no sentence. */
    for (const sentence of String(text || '').match(/[\s\S]+?(?:[.!?]+(?=\s|$)\s*|$)/g) || []) {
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
