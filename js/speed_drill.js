/* ============================================================
   DRILL: a run of short questions on one kind of skill
   The questions are generated. A run has a fixed number of questions
   and no clock; a timer is there for learners who turn it on.
   A right answer moves on by itself. A miss waits, with the reason
   and a link to the lesson. Hint, Show the answer, and Skip are
   available during the run.
   ============================================================ */
const SpeedDrill = (() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const ui = () => ProblemEngine.ui;
  const whole = (low, high) => low + Math.floor(Math.random() * (high - low + 1));
  const pickFrom = list => list[Math.floor(Math.random() * list.length)];
  const byLevel = (difficulty, easy, medium, hard) => (difficulty === 'easy' ? easy : difficulty === 'medium' ? medium : hard);

  /* ---------- Writing terms the way people do: x, not 1x; - 5, not + -5 ---------- */
  const tidyNumber = n => Number(n.toFixed(4));
  const plus = n => (n === 0 ? '' : n > 0 ? ` + ${n}` : ` - ${-n}`);
  const power = n => (n === 0 ? '' : n === 1 ? 'x' : `x^{${n}}`);
  const term = (c, n) => (n === 0 ? `${c}` : `${c === 1 ? '' : c === -1 ? '-' : c}${power(n)}`);
  const plainTerm = (c, n) => term(c, n).replace(/[{}]/g, '');
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);

  /* The same algebra in another order or notation counts. */
  function matches(input, forms) {
    const typed = String(input).replace(/\s+/g, '').toLowerCase();
    return forms.some(form => typed === form.replace(/\s+/g, '').toLowerCase()
      || (typeof ExpressionCheck !== 'undefined' && ExpressionCheck.same(String(input), form)));
  }
  const written = forms => ({ answer: forms[0], accept: forms, checkFn: input => matches(input, forms) });

  function lessonLinks(gen) {
    if (!gen || !gen.topic) return '';
    const [moduleId, topicId] = gen.topic.split('/');
    const helper = typeof window !== 'undefined' && window.ProblemHelp;
    if (!helper || typeof helper.lessonLinks !== 'function' || !moduleId || !topicId) return '';
    return helper.lessonLinks(moduleId, topicId, gen.card ? { card: gen.card, section: 'lesson-method' } : { section: 'lesson-method' });
  }

  /* Reference angles and the signs of (cos, sin) in each quadrant. */
  const HALF = ['\\frac{1}{2}', 0.5, '1/2'];
  const ROOT2 = ['\\frac{\\sqrt{2}}{2}', Math.SQRT2 / 2, 'sqrt(2)/2'];
  const ROOT3 = ['\\frac{\\sqrt{3}}{2}', Math.sqrt(3) / 2, 'sqrt(3)/2'];
  const ONE = ['1', 1, '1'];
  const ZERO = ['0', 0, '0'];
  const ANGLES = [
    ['0', ONE, ZERO], ['\\frac{\\pi}{6}', ROOT3, HALF], ['\\frac{\\pi}{4}', ROOT2, ROOT2],
    ['\\frac{\\pi}{3}', HALF, ROOT3], ['\\frac{\\pi}{2}', ZERO, ONE], ['\\pi', ONE, ZERO, -1, 1]
  ];
  const TURNED = [
    ['\\frac{2\\pi}{3}', HALF, ROOT3, -1, 1], ['\\frac{3\\pi}{4}', ROOT2, ROOT2, -1, 1], ['\\frac{5\\pi}{6}', ROOT3, HALF, -1, 1],
    ['\\frac{7\\pi}{6}', ROOT3, HALF, -1, -1], ['\\frac{5\\pi}{4}', ROOT2, ROOT2, -1, -1], ['\\frac{4\\pi}{3}', HALF, ROOT3, -1, -1],
    ['\\frac{3\\pi}{2}', ZERO, ONE, 1, -1], ['\\frac{5\\pi}{3}', HALF, ROOT3, 1, -1], ['\\frac{7\\pi}{4}', ROOT2, ROOT2, 1, -1],
    ['\\frac{11\\pi}{6}', ROOT3, HALF, 1, -1]
  ];

  /* ============================================================
     QUESTIONS
     generate(difficulty) returns
       question  what to ask, with math in $...$
       answer    the accepted value, or checkFn for written forms
       display   the answer as the learner reads it
       why       one line that shows how to get there
     strategy is the method hint shown on request, help is a typing hint,
     keys picks the phone keyboard, topic is the lesson, and card targets
     a helpful card inside that lesson.
     ============================================================ */
  const GENERATORS = {
    addition: {
      name: 'Addition', keys: 'numeric', topic: 'foundations/basic-arithmetic', card: 'order',
      strategy: 'Split the second number by place value (hundreds, tens, ones) and add one place at a time.',
      generate(difficulty) {
        const max = byLevel(difficulty, 20, 100, 1000);
        const a = whole(1, max);
        const b = whole(1, max);
        const tens = b - b % 10;
        const why = tens && b % 10 ? `Add in parts: $${a} + ${tens} = ${a + tens}$, then $${a + tens} + ${b % 10} = ${a + b}$.` : `$${a} + ${b} = ${a + b}$.`;
        return { question: `$${a} + ${b}$`, answer: a + b, display: `$${a + b}$`, why };
      }
    },
    subtraction: {
      name: 'Subtraction', keys: 'numeric', topic: 'foundations/basic-arithmetic', card: 'order',
      strategy: 'Subtract by place value step by step (hundreds, tens, ones), or count up from the smaller number. Check by adding your result back to the smaller number.',
      generate(difficulty) {
        const a = whole(2, byLevel(difficulty, 20, 100, 1000));
        const b = whole(1, a);
        return { question: `$${a} - ${b}$`, answer: a - b, display: `$${a - b}$`, why: `Check by adding back: $${b} + ${a - b} = ${a}$.` };
      }
    },
    multiplication: {
      name: 'Multiplication', keys: 'numeric', topic: 'foundations/basic-arithmetic', card: 'order',
      strategy: 'Split the larger factor into tens and ones, multiply each part by the other factor, and add the two products.',
      generate(difficulty) {
        const max = byLevel(difficulty, 12, 25, 50);
        const a = whole(2, max);
        const b = whole(2, max);
        const tens = b - b % 10;
        const why = tens && b % 10 ? `Split ${b}: $${a} \\times ${tens} = ${a * tens}$ and $${a} \\times ${b % 10} = ${a * (b % 10)}$. Together they make ${a * b}.` : `${a} groups of ${b} make ${a * b}.`;
        return { question: `$${a} \\times ${b}$`, answer: a * b, display: `$${a * b}$`, why };
      }
    },
    division: {
      name: 'Division', keys: 'numeric', topic: 'foundations/basic-arithmetic', card: 'division',
      strategy: 'Rewrite $a \\div b$ as asking what number times $b$ equals $a$. Check your answer by multiplying back by $b$.',
      generate(difficulty) {
        const max = byLevel(difficulty, 12, 20, 30);
        const b = whole(2, max);
        const answer = whole(1, max);
        return { question: `$${b * answer} \\div ${b}$`, answer, display: `$${answer}$`, why: `Check by multiplying: $${b} \\times ${answer} = ${b * answer}$.` };
      }
    },
    percents: {
      name: 'Percents', keys: 'decimal', topic: 'foundations/ratios-percents-rates', card: 'multiplier',
      strategy: 'Convert $p\\%$ to the decimal $p/100$, then multiply by the whole. When $p$ is a multiple of $5$, build from $10\\%$ and $5\\%$.',
      generate(difficulty) {
        const p = pickFrom(byLevel(difficulty, [10, 25, 50, 100], [5, 10, 15, 20, 25, 40, 50, 75], [4, 8, 12.5, 15, 30, 35, 60, 85]));
        const n = pickFrom(byLevel(difficulty, [10, 20, 40, 50, 100, 200], [20, 40, 60, 80, 120, 150, 200, 300], [16, 48, 64, 96, 240, 320, 480, 640]));
        const answer = tidyNumber(p * n / 100);
        return { question: `$${p}\\%$ of $${n}$`, answer, display: `$${answer}$`, why: `$${p}\\%$ is $${tidyNumber(p / 100)}$, and $${tidyNumber(p / 100)} \\times ${n} = ${answer}$.` };
      }
    },
    fractionDecimal: {
      name: 'Fractions as decimals', keys: 'decimal', ask: 'Write this as a decimal', topic: 'foundations/ratios-percents-rates', card: 'part-whole',
      strategy: 'Divide the numerator by the denominator. When possible, scale the denominator to $10$, $100$, or $1000$ to read the decimal directly.',
      generate(difficulty) {
        const [top, bottom] = pickFrom(byLevel(difficulty,
          [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [1, 10]],
          [[1, 8], [3, 8], [5, 8], [7, 8], [3, 5], [4, 5], [1, 20]],
          [[1, 16], [5, 16], [3, 20], [7, 20], [9, 40], [11, 8]]));
        const answer = top / bottom;
        return {
          question: `$\\dfrac{${top}}{${bottom}}$`, answer, display: `$${answer}$`,
          why: `Divide the top by the bottom: $${top} \\div ${bottom} = ${answer}$.`,
          // The question already holds the fraction, so the answer has to be the decimal.
          checkFn: input => !String(input).includes('/') && ProblemEngine.checkAnswer(input, answer)
        };
      }
    },
    linearSolve: {
      name: 'Linear equations', ask: 'Solve for x', topic: 'beginning-algebra/linear-equations-one-var', card: 'same-both',
      strategy: 'Collect $x$ terms on one side and constant terms on the other. Undo addition or subtraction before dividing by the coefficient of $x$.',
      generate(difficulty) {
        const x = whole(-10, 10);
        const c = pickFrom([-1, 1]) * whole(1, 9);
        const result = { answer: x, display: `$x = ${x}$` };
        if (difficulty === 'easy') {
          const a = whole(2, 10);
          return { ...result, question: `$${a}x = ${a * x}$`, why: `Divide both sides by ${a}: $x = ${x}$.` };
        }
        const undo = c > 0 ? `Subtract ${c} from both sides` : `Add ${-c} to both sides`;
        if (difficulty === 'medium') {
          const a = whole(2, 10);
          return { ...result, question: `$${a}x${plus(c)} = ${a * x + c}$`, why: `${undo}: $${a}x = ${a * x}$. Then divide by ${a}.` };
        }
        const d = whole(1, 6);
        const a = d + whole(2, 6);
        const e = (a - d) * x + c;
        return { ...result, question: `$${a}x${plus(c)} = ${term(d, 1)}${plus(e)}$`, why: `Subtract $${term(d, 1)}$ from both sides: $${a - d}x${plus(c)} = ${e}$. ${undo}, then divide by ${a - d}.` };
      }
    },
    exponents: {
      name: 'Powers', keys: 'numeric', topic: 'intermediate-algebra/polynomials-exponents', card: 'count-factors',
      strategy: 'Use the base as a factor as many times as the exponent states. Group factors into equal halves when the exponent is even.',
      generate(difficulty) {
        const [base, n] = pickFrom(byLevel(difficulty,
          [[2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [7, 2], [8, 2], [9, 2], [10, 2], [2, 3], [3, 3], [10, 3]],
          [[2, 4], [2, 5], [3, 3], [3, 4], [4, 3], [5, 3], [11, 2], [12, 2], [10, 4]],
          [[2, 6], [2, 7], [2, 8], [3, 5], [4, 4], [5, 4], [6, 3], [7, 3], [13, 2], [15, 2]]));
        const answer = base ** n;
        return { question: `$${base}^{${n}}$`, answer, display: `$${answer}$`, why: `$${Array(n).fill(base).join(' \\times ')} = ${answer}$.` };
      }
    },
    factoring: {
      name: 'Factoring', ask: 'Factor', help: 'Type it like (x + 2)(x - 3).', topic: 'intermediate-algebra/factoring', card: 'complete-order',
      strategy: 'Find two integers whose product equals the constant term and whose sum equals the coefficient of $x$. Write $(x + p)(x + q)$ and check by expanding.',
      generate(difficulty) {
        const some = high => (difficulty === 'easy' ? 1 : pickFrom([-1, 1])) * whole(1, high);
        const p = some(byLevel(difficulty, 5, 6, 9));
        const q = some(byLevel(difficulty, 5, 6, 9));
        const factor = n => `(x${plus(n)})`;
        const middle = p + q ? `${p + q > 0 ? ' + ' : ' - '}${term(Math.abs(p + q), 1)}` : '';
        const forms = [`${factor(p)}${factor(q)}`, `${factor(q)}${factor(p)}`];
        if (p === q) forms.push(`${factor(p)}^2`);
        return { question: `$x^2${middle}${plus(p * q)}$`, ...written(forms), display: `$${forms[0]}$`, why: `$${p}$ and $${q}$ multiply to $${p * q}$ and add to $${p + q}$.` };
      }
    },
    derivatives: {
      name: 'Derivatives', ask: 'Differentiate', help: 'Type a power like x^2.', topic: 'calculus-1/derivatives', card: 'square-rule',
      strategy: 'Apply the power rule to each term: $\\frac{d}{dx}[a x^n] = a n x^{n-1}$. Differentiate sums term by term.',
      generate(difficulty) {
        const n = whole(difficulty === 'hard' ? 3 : 2, byLevel(difficulty, 5, 9, 7));
        const a = whole(1, byLevel(difficulty, 5, 9, 6));
        const rule = `Multiply by the power, then lower the power by one: $${a} \\times ${n} = ${a * n}$ and $${n} - 1 = ${n - 1}$.`;
        if (difficulty !== 'hard') return { question: `$\\frac{d}{dx}\\left[${term(a, n)}\\right]$`, ...written([plainTerm(a * n, n - 1)]), display: `$${term(a * n, n - 1)}$`, why: rule };
        const m = whole(1, n - 1);
        const b = whole(2, 9);
        const [first, second] = [[a * n, n - 1], [b * m, m - 1]];
        return {
          question: `$\\frac{d}{dx}\\left[${term(a, n)} + ${term(b, m)}\\right]$`,
          ...written([`${plainTerm(...first)}+${plainTerm(...second)}`, `${plainTerm(...second)}+${plainTerm(...first)}`]),
          display: `$${term(...first)} + ${term(...second)}$`,
          why: `Take each term by itself: $${term(a, n)}$ gives $${term(...first)}$, and $${term(b, m)}$ gives $${term(...second)}$.`
        };
      }
    },
    integrals: {
      name: 'Integrals', ask: 'Integrate', help: 'Type it like x^2 + C.', topic: 'calculus-2/integration-fundamentals', card: 'why',
      strategy: 'Apply the reverse power rule to each term: raise the exponent by $1$ and divide by the new exponent. Add $+ C$ for the constant of integration.',
      generate(difficulty) {
        const up = whole(2, byLevel(difficulty, 5, 7, 6));
        const a = difficulty === 'medium' ? whole(1, 6) : up * whole(1, 3);
        const shared = gcd(a, up);
        const [top, bottom] = [a / shared, up / shared];
        const body = bottom === 1 ? term(top, up) : `\\frac{${top}}{${bottom}}${power(up)}`;
        const bodies = bottom === 1 ? [plainTerm(top, up)] : [`${top}/${bottom}x^${up}`, `${a}/${up}x^${up}`];
        const why = `Raise the power by one, then divide by the new power: $${term(a, up - 1)}$ gives $${body}$. The constant $C$ covers every antiderivative.`;
        if (difficulty !== 'hard') return { question: `$\\int ${term(a, up - 1)}\\,dx$`, ...written(bodies.map(form => `${form}+C`)), display: `$${body} + C$`, why };
        const b = whole(2, 9);
        return { question: `$\\int \\left(${term(a, up - 1)} + ${b}\\right)dx$`, ...written(bodies.map(form => `${form}+${b}x+C`)), display: `$${body} + ${b}x + C$`, why: `Take each term by itself: $${term(a, up - 1)}$ gives $${body}$, and $${b}$ gives $${b}x$. Add the constant $C$.` };
      }
    },
    unitCircle: {
      name: 'Unit circle', help: 'Type a root like sqrt(3)/2. Three decimal places also count.', topic: 'trigonometry/unit-circle', card: 'coordinates',
      strategy: 'Locate the angle on the unit circle, match it to its first-quadrant reference angle, and apply the sign for its quadrant. Cosine is the $x$-coordinate; sine is the $y$-coordinate.',
      generate(difficulty) {
        const [angle, across, up, signAcross = 1, signUp = 1] = pickFrom(difficulty === 'hard' ? TURNED : ANGLES);
        const askSin = Math.random() > 0.5;
        const signed = ([tex, value, typed], sign) => (value && sign < 0 ? [`-${tex}`, -value, `-${typed}`] : [tex, value, typed]);
        const [x, y] = [signed(across, signAcross), signed(up, signUp)];
        const [tex, value, typed] = askSin ? y : x;
        // Exact rational values stay exact. Irrational values allow three-decimal approximations.
        const tolerance = Number.isInteger(value * 2) ? 0 : 0.0005;
        const accept = [value, typed, tex];
        return {
          question: `$\\${askSin ? 'sin' : 'cos'}\\left(${angle}\\right)$`, answer: tex, accept, tolerance, display: `$${tex}$`,
          why: `The point at this angle is $\\left(${x[0]}, ${y[0]}\\right)$. ${askSin ? 'Sine is the second coordinate.' : 'Cosine is the first coordinate.'}`,
          checkFn: input => ProblemEngine.checkAnswer(input, accept, undefined, tolerance)
        };
      }
    },
    logarithms: {
      name: 'Logarithms', topic: 'algebra-advanced/exponents-logarithms', card: 'log',
      strategy: 'Rewrite $\\log_b(y)$ as the question: what exponent on $b$ yields $y$? Use negative exponents for reciprocals.',
      generate(difficulty) {
        const base = pickFrom([2, 3, 5, 10]);
        const n = whole(1, byLevel(difficulty, 3, base > 3 ? 4 : 5, 3));
        const down = difficulty === 'hard' && Math.random() < 0.6;
        const answer = down ? -n : n;
        const value = down ? `\\frac{1}{${base ** n}}` : `${base ** n}`;
        return { question: `$\\log_{${base}}\\left(${value}\\right)$`, answer, display: `$${answer}$`, why: `Ask which power of ${base} gives $${value}$: $${base}^{${answer}} = ${value}$.` };
      }
    }
  };

  const DRILL_CATEGORIES = {
    arithmetic: { name: 'Arithmetic', desc: 'Add, subtract, multiply, divide', glyph: '&times;', hue: 'cobalt', generators: ['addition', 'subtraction', 'multiplication', 'division'] },
    algebra: { name: 'Algebra', desc: 'Equations, powers, factoring', glyph: '<i>x</i>', hue: 'iris', generators: ['linearSolve', 'exponents', 'factoring'] },
    calculus: { name: 'Calculus', desc: 'Derivatives and integrals', glyph: '&int;', hue: 'persimmon', generators: ['derivatives', 'integrals'] },
    trig: { name: 'Trigonometry', desc: 'Sine and cosine on the unit circle', glyph: '<i>&theta;</i>', hue: 'teal', generators: ['unitCircle'] },
    percents: { name: 'Percents and decimals', desc: 'Percents, fractions, mental arithmetic', glyph: '%', hue: 'rose', generators: ['percents', 'fractionDecimal', 'multiplication', 'division', 'linearSolve', 'exponents'] },
    mixed: { name: 'Mixed', desc: 'A little of everything', glyph: '&hellip;', hue: 'cobalt', generators: ['addition', 'multiplication', 'linearSolve', 'exponents', 'derivatives', 'unitCircle', 'logarithms'] }
  };

  /* ============================================================
     CHOOSING A DRILL
     ============================================================ */
  const chosen = { category: 'arithmetic', difficulty: 'easy', count: 10, time: 0 };
  const LEVELS = [['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']];
  const LENGTHS = [[10, '10'], [20, '20'], [30, '30']];
  const TIMES = [[0, 'Off'], [60, '1 min'], [120, '2 min'], [300, '5 min']];

  const segment = (id, name, choices, value, call) => `
    <div class="dr-field" id="${id}"><span class="dr-name" id="${id}-name">${name}</span>
      <div class="dr-segment" role="group" aria-labelledby="${id}-name">${choices.map(([key, label]) => `<button type="button" aria-pressed="${key === value}" onclick="SpeedDrill.${call}(${typeof key === 'string' ? `'${key}'` : key}, this)">${label}</button>`).join('')}</div></div>`;

  function sampleQuestion() {
    const generator = GENERATORS[DRILL_CATEGORIES[chosen.category].generators[0]];
    return `${generator.ask ? `${generator.ask}: ` : ''}${generator.generate(chosen.difficulty).question}`;
  }

  function renderDrillSelector() {
    stopClock();
    drill = null;
    return `
      <div class="pr pr-drill" data-view="setup">
        <header class="pr-head"><h2 class="pr-title" tabindex="-1">Drill</h2>
          <p class="pr-intro">Short questions on one kind of skill. Work at your own pace; a miss shows you why before you go on.</p></header>
        <div class="dr-setup">
          <div class="dr-topics" role="group" aria-label="Skill">${Object.entries(DRILL_CATEGORIES).map(([key, { name, desc, glyph, hue }]) => `
            <button type="button" class="dr-topic" data-hue="${hue}" aria-pressed="${key === chosen.category}" onclick="SpeedDrill.selectCategory('${key}', this)">
              <span class="dr-glyph" aria-hidden="true">${glyph}</span><span class="dr-topic-name">${name}</span><span class="dr-topic-desc">${desc}</span></button>`).join('')}
          </div>
          <div class="dr-fields">
            ${segment('dr-level', 'Level', LEVELS, chosen.difficulty, 'selectDifficulty')}
            ${segment('dr-length', 'Questions', LENGTHS, chosen.count, 'selectCount')}
            ${segment('dr-timer', 'Timer', TIMES, chosen.time, 'selectTime')}
          </div>
          <div class="dr-start"><p class="dr-sample">For example: <span id="dr-sample">${sampleQuestion()}</span></p>
            <button type="button" class="btn btn-primary btn-lg" onclick="SpeedDrill.startDrill()">Start</button></div>
        </div>
      </div>`;
  }

  function choose(key, value, button) {
    chosen[key] = value;
    if (button && button.parentElement) button.parentElement.querySelectorAll('button').forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    if (key === 'time' && byId('dr-length')) byId('dr-length').classList.toggle('is-off', value > 0);
    if (key === 'category' || key === 'difficulty') ui().fill('dr-sample', sampleQuestion());
  }
  const selectCategory = (category, button) => choose('category', category, button);
  const selectDifficulty = (difficulty, button) => choose('difficulty', difficulty, button);
  const selectCount = (count, button) => choose('count', count, button);
  const selectTime = (time, button) => choose('time', time, button);

  /* ============================================================
     THE RUN
     ============================================================ */
  let drill = null;
  let clock = null;
  let onward = null;

  function stopClock() {
    clearInterval(clock);
    clearTimeout(onward);
  }

  /* again holds the questions to repeat, when the learner asks to repeat the misses. */
  function startDrill(again) {
    const category = DRILL_CATEGORIES[chosen.category];
    if (!category) return;
    stopClock();
    const repeats = Array.isArray(again) && again.length ? again.slice() : null;
    drill = {
      hue: category.hue, difficulty: chosen.difficulty, generators: category.generators, repeats,
      total: repeats ? repeats.length : chosen.time ? 0 : chosen.count,
      seconds: repeats ? 0 : chosen.time,
      correct: 0, attempted: 0, outcomes: [], missed: [], problem: null, active: true, startTime: Date.now()
    };
    renderRun();
    nextProblem();
    if (drill.seconds) clock = setInterval(tick, 1000);
  }

  function renderRun() {
    byId('content-inner').innerHTML = `
      <div class="pr pr-drill" id="drill-run" data-mode="one" data-view="run" data-hue="${drill.hue}">
        <div class="pr-lead">
          ${drill.total ? '<div class="lr-track" id="drill-track" role="progressbar" aria-label="Progress" aria-valuemin="0"><div class="lr-track-fill"></div></div>' : `<p class="dr-clock" id="drill-timer">${ui().ICONS.clock}<span id="drill-timer-value">${clockText(drill.seconds)}</span></p>`}
          <span class="pr-count" id="drill-score"></span>
        </div>
        <div class="pr-cards"><div class="dr-card" id="drill-card">
          <p class="dr-kind" id="drill-kind"></p>
          <h2 class="dr-question" id="drill-question"></h2>
          <div class="dr-answer"><label for="drill-input">Your answer</label>
            <div class="dr-box"><input type="text" class="dr-input" id="drill-input" ${ui().inputTraits} aria-describedby="drill-help" onkeydown="SpeedDrill.key(event)" oninput="SpeedDrill.typed()" /><span class="dr-tick" aria-hidden="true">${ui().ICONS.check}</span></div>
            <p class="dr-help" id="drill-help"></p></div>
          <div class="dr-hint" id="drill-hint" hidden></div>
        </div></div>
        <div class="pr-foot lr-foot" id="drill-foot">
          <div class="lr-sheet" id="drill-feedback" hidden></div>
          <div class="lr-deck"><div class="lr-bar">
            <button type="button" class="btn btn-ghost dr-stop" onclick="SpeedDrill.endDrill()">Stop<span class="lr-wide"> here</span></button>
            <div class="lr-side">
              <button type="button" class="btn" id="drill-skip" onclick="SpeedDrill.skip()">Skip</button>
              <button type="button" class="btn btn-ghost" id="drill-hint-btn" aria-expanded="false" aria-controls="drill-hint" onclick="SpeedDrill.showHint()">${ui().ICONS.hint}<span>Hint</span></button>
              <button type="button" class="btn" id="drill-show-btn" onclick="SpeedDrill.showAnswer()"><span><span class="lr-wide">Show </span>Answer</span></button>
            </div>
            <button type="button" class="btn btn-primary btn-lg lr-go" id="drill-go" onclick="SpeedDrill.go(event)" disabled>Check</button>
          </div></div>
        </div>
      </div>`;
  }

  function newProblem() {
    if (drill.repeats) return { ...drill.repeats[drill.attempted], answered: false, asked: false };
    let problem;
    // Two equal questions in a row read as a mistake.
    for (let i = 0; i < 6; i++) {
      const skill = pickFrom(drill.generators);
      problem = { ...GENERATORS[skill].generate(drill.difficulty), skill };
      if (!drill.problem || problem.question !== drill.problem.question) break;
    }
    return problem;
  }

  const finished = () => (drill.total ? drill.attempted >= drill.total : drill.timeUp);

  function resetHint() {
    const box = byId('drill-hint');
    if (box) { box.hidden = true; box.innerHTML = ''; }
    const btn = byId('drill-hint-btn');
    if (btn && btn.setAttribute) btn.setAttribute('aria-expanded', 'false');
  }

  function nextProblem() {
    if (!drill || !drill.active) return;
    clearTimeout(onward);
    // The learner has opened another page, so this run is over.
    if (!byId('drill-input')) { stopClock(); drill = null; return; }
    if (finished()) { endDrill(); return; }
    const first = !drill.problem;
    drill.problem = newProblem();
    const { name, ask, help, keys } = GENERATORS[drill.problem.skill];
    ui().fill('drill-question', drill.problem.question);
    ui().fill('drill-kind', ask || name);
    ui().fill('drill-help', help || '');
    resetHint();
    closeTray();
    const input = byId('drill-input');
    input.value = '';
    input.readOnly = false;
    input.classList.remove('correct', 'incorrect', 'given');
    input.setAttribute('inputmode', keys || 'text');
    if (!first || !window.matchMedia || window.matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
    showProgress();
    if (first) return;
    if (window.MotionKit) window.MotionKit.animate(byId('drill-card'), { x: [28, 0], opacity: [0, 1] }, { spring: 'glide' });
    say(`${ask || name}. ${drill.problem.question}`);
  }

  function showProgress() {
    const answered = !!drill.problem.answered;
    const count = byId('drill-score');
    if (count) count.textContent = drill.total ? `${Math.min(drill.attempted + (answered ? 0 : 1), drill.total)} of ${drill.total}` : `${drill.attempted} answered`;
    const bar = byId('drill-track');
    if (bar) {
      bar.style.setProperty('--fill', `${100 * drill.attempted / drill.total}%`);
      bar.setAttribute('aria-valuemax', String(drill.total));
      bar.setAttribute('aria-valuenow', String(drill.attempted));
    }
    const go = byId('drill-go');
    if (go) {
      go.textContent = !answered ? 'Check' : finished() ? 'See results' : 'Continue';
      go.disabled = !answered && !byId('drill-input').value.trim();
    }
    ['drill-skip', 'drill-hint-btn', 'drill-show-btn'].forEach(id => {
      const el = byId(id);
      if (el) el.hidden = answered;
    });
  }

  function closeTray() {
    const tray = byId('drill-feedback');
    if (tray) { tray.hidden = true; tray.innerHTML = ''; }
    const foot = byId('drill-foot');
    if (foot) delete foot.dataset.tone;
  }

  const say = text => { if (window.PracticeStage) window.PracticeStage.announce(ui().speech(text)); };

  function showHint() {
    if (!drill || !drill.active || !drill.problem || drill.problem.answered) return;
    const box = byId('drill-hint');
    if (!box) return;
    const gen = GENERATORS[drill.problem.skill];
    const strategy = (gen && gen.strategy) || '';
    if (!strategy) return;
    const opening = !!box.hidden;
    if (opening) {
      ui().fill(box, `<p><strong>Strategy:</strong> ${strategy}</p>${lessonLinks(gen)}`);
      box.hidden = false;
      if (window.MotionKit) window.MotionKit.animate(box, { y: [8, 0], opacity: [0, 1] }, { spring: 'glide' });
      say(strategy);
    } else {
      box.hidden = true;
    }
    const btn = byId('drill-hint-btn');
    if (btn && btn.setAttribute) btn.setAttribute('aria-expanded', String(opening));
  }

  /* Shows the answer without recording a wrong answer, resetting the streak, or awarding XP. */
  function showAnswer() {
    if (!drill || !drill.active || !drill.problem || drill.problem.answered) return;
    clearTimeout(onward);
    const problem = drill.problem;
    problem.answered = true;
    problem.asked = true;
    drill.attempted++;
    drill.outcomes.push('shown');
    drill.missed.push({ ...problem, asked: true });
    const input = byId('drill-input');
    if (input) {
      input.readOnly = true;
      input.classList.remove('incorrect', 'correct');
      input.classList.add('given');
    }
    const gen = GENERATORS[problem.skill];
    const answer = problem.display || String(problem.answer);
    const text = `<h3>The answer</h3><p>The answer is ${answer}.</p>${problem.why ? `<p>${problem.why}</p>` : ''}${lessonLinks(gen)}`;
    const tray = byId('drill-feedback');
    if (tray) {
      ui().fill(tray, `<div class="lr-sheet-in"><span class="lr-mark" aria-hidden="true">${ui().ICONS.book}</span><div class="lr-say">${text}</div></div>`);
      tray.hidden = false;
      const foot = byId('drill-foot');
      if (foot) foot.dataset.tone = 'plain';
      if (window.MotionKit) window.MotionKit.animate(tray, { y: [tray.offsetHeight + 24, 0] }, { spring: 'settle' });
    }
    say(`The answer is ${answer}. ${problem.why || ''}`);
    showProgress();
    const go = byId('drill-go');
    if (go && go.focus) go.focus({ preventScroll: true });
  }

  /* Moves past the current question without scoring, streak loss, or error sound. */
  function skip() {
    if (!drill || !drill.active || !drill.problem || drill.problem.answered) return;
    clearTimeout(onward);
    if (drill.repeats) {
      const remaining = drill.repeats.length - drill.attempted;
      if (remaining > 1) {
        const [item] = drill.repeats.splice(drill.attempted, 1);
        drill.repeats.push(item);
      } else {
        endDrill();
        return;
      }
    }
    nextProblem();
  }

  function submitDrillAnswer() {
    if (!drill || !drill.active || !drill.problem || drill.problem.answered) return;
    const input = byId('drill-input');
    const typed = input.value.trim();
    if (!typed) return;
    const problem = drill.problem;
    problem.answered = true;
    drill.attempted++;
    const correct = problem.checkFn ? problem.checkFn(typed) : ProblemEngine.checkAnswer(typed, problem.answer, problem.type, problem.tolerance);
    input.readOnly = true;
    input.classList.add(correct ? 'correct' : 'incorrect');
    drill.outcomes.push(correct ? 'first' : 'missed');

    if (correct) {
      drill.correct++;
      GameState.recordCorrectAnswer(drill.difficulty, 'drill', null);
      say('Correct.');
      if (window.MotionKit) window.MotionKit.burst(input, { hue: 'jade', count: 8 });
      onward = setTimeout(nextProblem, 900);
    } else {
      GameState.recordWrongAnswer();
      drill.missed.push({ ...problem, typed });
      showReason(problem, typed);
    }
    showProgress();
  }

  function showReason(problem, typed) {
    const slip = ui().slip(typed, problem.accept || problem.answer, problem.type, problem.tolerance);
    const answer = problem.display || String(problem.answer);
    const gen = GENERATORS[problem.skill];
    const text = `<h3>Not yet</h3><p>${slip ? `${slip} ` : ''}The answer is ${answer}.</p>${problem.why ? `<p>${problem.why}</p>` : ''}${lessonLinks(gen)}`;
    const tray = byId('drill-feedback');
    ui().fill(tray, `<div class="lr-sheet-in"><span class="lr-mark" aria-hidden="true">${ui().ICONS.retry}</span><div class="lr-say">${text}</div></div>`);
    tray.hidden = false;
    const foot = byId('drill-foot');
    if (foot) foot.dataset.tone = 'retry';
    if (window.MotionKit) window.MotionKit.animate(tray, { y: [tray.offsetHeight + 24, 0] }, { spring: 'settle' });
    say(text.replace('</h3>', '. </h3>'));
  }

  /* One key and one button: check the answer, then go on. */
  let wentAt = 0;
  function go(event) {
    if (!drill || !drill.active || !drill.problem) return;
    /* The second half of a double click on Check would skip the reason that the first half opened. */
    if (event && event.detail > 1 && event.timeStamp - wentAt < 500) return;
    wentAt = event ? event.timeStamp : 0;
    if (drill.problem.answered) nextProblem();
    else submitDrillAnswer();
  }
  function key(event) {
    if (event.key !== 'Enter' || event.repeat) return;
    event.preventDefault();
    go();
  }
  const typed = () => { if (drill && drill.problem) showProgress(); };

  /* ---------- The optional timer ---------- */
  const clockText = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

  function tick() {
    // The learner has opened another page, so this run is over.
    if (!drill || !drill.active || !byId('drill-run')) { stopClock(); drill = null; return; }
    const left = Math.max(0, drill.seconds - Math.floor((Date.now() - drill.startTime) / 1000));
    byId('drill-timer-value').textContent = left ? clockText(left) : 'Time is up. Finish this one.';
    if (left) return;
    clearInterval(clock);
    drill.timeUp = true;
    say('Time is up. This is the last question.');
    showProgress();
  }

  /* ============================================================
     THE SUMMARY
     ============================================================ */
  function endDrill() {
    if (!drill || !drill.active) return;
    drill.active = false;
    stopClock();
    if (!drill.attempted) { MathEngine.showDrillSelector(); return; }
    const { correct, attempted, missed, outcomes, hue, seconds } = drill;
    const elapsed = Math.max(1, Math.round((Date.now() - drill.startTime) / 1000));
    GameState.recordDrillComplete(correct, attempted, elapsed);

    const skills = [...new Set(missed.map(problem => problem.skill))].map(skill => GENERATORS[skill]);
    const esc = text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const rows = missed.map(problem => `<li><a href="#/learn/${GENERATORS[problem.skill].topic}"><span class="pr-again-text">${problem.question}</span><span class="pr-again-why">Answer: ${problem.display || problem.answer}. ${problem.asked ? 'Answer opened.' : `You typed ${esc(problem.typed)}.`}</span>${ui().ICONS.next}</a></li>`);
    const names = skills.map(skill => skill.name.toLowerCase());
    const listed = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
    const stats = [['Correct', `${correct} of ${attempted}`]];
    if (seconds) stats.push(['Pace', `${Math.max(1, Math.round(60 * attempted / elapsed))} a minute`]);
    const action = (label, call, lead) => `<button type="button" class="btn btn-lg${lead ? ' btn-primary' : ''}" onclick="SpeedDrill.${call}">${label}</button>`;

    const page = byId('content-inner');
    page.innerHTML = `<div class="pr pr-drill" data-view="done" data-hue="${hue}"><section class="pr-done lr-done" id="drill-done"></section></div>`;
    ui().fill('drill-done', window.PracticeStage.summary({
      title: 'Drill finished', outcomes: outcomes.slice(-12), hue, stats, rows,
      note: missed.length ? `${names.length > 3 ? 'The questions to look at again are below.' : `Look again at ${listed}.`} Repeat the misses now, then try the same drill tomorrow to see what stayed with you.` : 'You answered every question correctly. A harder level or another skill will give you more to work on.',
      exits: missed.length ? action('Repeat the misses', 'repeatMisses()', true) + action('Choose another drill', 'chooseAgain()') : action('Choose another drill', 'chooseAgain()', true)
    }));
    window.PracticeStage.present(byId('drill-done'), { pose: missed.length ? 'idle' : 'celebrate', cheer: !missed.length });
    if (window.scrollTo) window.scrollTo(0, 0);
  }

  const repeatMisses = () => { if (drill && drill.missed.length) startDrill(drill.missed); };
  const chooseAgain = () => MathEngine.showDrillSelector();

  return {
    renderDrillSelector, selectCategory, selectDifficulty, selectCount, selectTime,
    startDrill, submitDrillAnswer, endDrill, go, key, typed, showHint, showAnswer, skip,
    repeatMisses, chooseAgain,
    GENERATORS, DRILL_CATEGORIES
  };
})();
if (typeof window !== 'undefined') window.SpeedDrill = SpeedDrill;
