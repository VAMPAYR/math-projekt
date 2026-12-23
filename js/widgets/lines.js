/* Lines: inequalities on a number line, slope, and variation. The interface is described in docs/widget-sdk.md. */
(function (root) {
  'use strict';

  const W = root.MathWidgets;
  if (!W) return;
  const format = (v, digits) => root.MathFig.format(v, digits);
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const round = (v, step) => Number((Math.round(v / step) * step).toPrecision(12));
  const near = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;
  const range = (from, to) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

  /* ----- TeX helpers. Numbers use an ASCII minus, which KaTeX turns into a real one. ----- */
  const tn = v => { const t = String(Number(v.toFixed(2))); return t === '-0' ? '0' : t; };
  /* Two decimals when they are exact, otherwise a fraction with a small denominator. */
  function numTex(v) {
    if (near(v, Number(v.toFixed(2)), 1e-9)) return tn(v);
    for (let d = 3; d <= 12; d++) if (near(v * d, Math.round(v * d), 1e-7)) return String.raw`${v < 0 ? '-' : ''}\tfrac{${Math.abs(Math.round(v * d))}}{${d}}`;
    return tn(v);
  }
  /* Coefficients with their names: sumTex([[2, 'x'], [-3, '']]) gives 2x - 3. */
  function sumTex(terms) {
    const kept = terms.filter(t => !near(t[0], 0, 1e-9));
    if (!kept.length) return '0';
    return kept.map(([c, name], i) => {
      const size = Math.abs(c);
      const body = name && near(size, 1, 1e-9) ? name : `${numTex(size)}${name}`;
      return i ? ` ${c < 0 ? '-' : '+'} ${body}` : `${c < 0 ? '-' : ''}${body}`;
    }).join('');
  }
  const segment = (ctx, a, b, look) => ctx.el('path', Object.assign({ d: `M${a[0]} ${a[1]}L${b[0]} ${b[1]}` }, look));

  /* ---------- An inequality before and after one step on both sides ---------- */
  const EDGE = 10.5;
  const LOW_KINDS = ['pair', 'greater', 'between', 'outside'];
  const HIGH_KINDS = ['pair', 'less', 'between', 'outside'];
  const usesLow = s => LOW_KINDS.includes(s.kind);
  const usesHigh = s => HIGH_KINDS.includes(s.kind);
  const less = closed => (closed ? String.raw`\le` : '<');
  const more = closed => (closed ? String.raw`\ge` : '>');
  /* The multiplier stays between -2 and 2, so that the lower line can show the result. */
  const factorOf = s => (s.op === 'multiply' ? clamp(s.k, -2, 2) : 1);
  const stepOf = s => (s.op === 'multiply' ? x => x * factorOf(s) : x => x + s.k);
  const isLost = s => s.op === 'multiply' && near(factorOf(s), 0, 1e-9);
  const isReversed = s => s.op === 'multiply' && factorOf(s) < -1e-9;

  /* Both ends in rising order: value and whether the end belongs to the set. */
  function endsOf(s) {
    const a = { v: s.lo, on: !!s.loClosed };
    const b = { v: s.hi, on: !!s.hiClosed };
    return s.lo <= s.hi ? [a, b] : [b, a];
  }
  function piecesOf(s) {
    const [a, b] = endsOf(s);
    const piece = (lo, hi, loOn, hiOn) => ({ lo, hi, loOn, hiOn });
    if (s.kind === 'pair') return [piece(a.v, a.v, true, true), piece(b.v, b.v, true, true)];
    if (s.kind === 'greater') return [piece(s.lo, Infinity, !!s.loClosed, false)];
    if (s.kind === 'less') return [piece(-Infinity, s.hi, false, !!s.hiClosed)];
    if (s.kind === 'between') return near(a.v, b.v, 1e-9) && !(a.on && b.on) ? [] : [piece(a.v, b.v, a.on, b.on)];
    if (near(a.v, b.v, 1e-9) && (a.on || b.on)) return [piece(-Infinity, Infinity, false, false)];
    return [piece(-Infinity, a.v, false, a.on), piece(b.v, Infinity, b.on, false)];
  }
  const inPiece = (p, x) => (x > p.lo + 1e-9 || (p.loOn && near(x, p.lo, 1e-9))) && (x < p.hi - 1e-9 || (p.hiOn && near(x, p.hi, 1e-9)));
  /* The set of results after the step. A negative factor swaps the ends, and each end keeps its open or closed dot. */
  function imageOf(pieces, s) {
    if (isLost(s)) return pieces.length ? [{ lo: 0, hi: 0, loOn: true, hiOn: true }] : [];
    const f = stepOf(s);
    return pieces.map(p => (isReversed(s) ? { lo: f(p.hi), hi: f(p.lo), loOn: p.hiOn, hiOn: p.loOn } : { lo: f(p.lo), hi: f(p.hi), loOn: p.loOn, hiOn: p.hiOn }));
  }
  function statement(s, after) {
    const f = after ? stepOf(s) : x => x;
    const flip = after && isReversed(s);
    const [a, b] = endsOf(s);
    if (after && isLost(s)) return '0 = 0';
    if (s.kind === 'pair') {
      const [p, q] = [f(s.lo), f(s.hi)];
      return `${tn(p)} ${near(p, q, 1e-9) ? '=' : p < q ? '<' : '>'} ${tn(q)}`;
    }
    const name = !after ? 'x' : s.op === 'multiply' ? sumTex([[factorOf(s), 'x']]) : sumTex([[1, 'x'], [s.k, '']]);
    if (s.kind === 'greater') return `${name} ${flip ? less(s.loClosed) : more(s.loClosed)} ${tn(f(s.lo))}`;
    if (s.kind === 'less') return `${name} ${flip ? more(s.hiClosed) : less(s.hiClosed)} ${tn(f(s.hi))}`;
    const [p, q] = flip ? [b, a] : [a, b];
    if (s.kind === 'between') {
      if (near(a.v, b.v, 1e-9)) return a.on && b.on ? `${name} = ${tn(f(a.v))}` : String.raw`\text{no number}`;
      return `${tn(f(p.v))} ${less(p.on)} ${name} ${less(q.on)} ${tn(f(q.v))}`;
    }
    return String.raw`${name} ${less(p.on)} ${tn(f(p.v))} \;\text{or}\; ${name} ${more(q.on)} ${tn(f(q.v))}`;
  }
  /* Interval notation: a square bracket keeps the end, a round one leaves it out. */
  function intervalTex(pieces) {
    if (!pieces.length) return String.raw`\varnothing`;
    const left = p => (Number.isFinite(p.lo) ? `${p.loOn ? '[' : '('}${tn(p.lo)}` : String.raw`(-\infty`);
    const right = p => (Number.isFinite(p.hi) ? `${tn(p.hi)}${p.hiOn ? ']' : ')'}` : String.raw`\infty)`);
    return pieces.map(p => (near(p.lo, p.hi, 1e-9) ? String.raw`\{${tn(p.lo)}\}` : String.raw`${left(p)},\, ${right(p)}`)).join(String.raw` \cup `);
  }
  function wordsFor(pieces, name) {
    if (!pieces.length) return 'no number';
    const end = (v, on) => `${format(v)}, ${on ? 'included' : 'not included'}`;
    return pieces.map(p => {
      if (p.lo === p.hi) return `${name} equal to ${format(p.lo)}`;
      if (!Number.isFinite(p.lo) && !Number.isFinite(p.hi)) return 'every number';
      if (!Number.isFinite(p.hi)) return `${name} above ${end(p.lo, p.loOn)}`;
      if (!Number.isFinite(p.lo)) return `${name} below ${end(p.hi, p.hiOn)}`;
      return `${name} between ${end(p.lo, p.loOn)}, and ${end(p.hi, p.hiOn)}`;
    }).join(', or ');
  }

  W.register({
    id: 'lines.inequality',
    title: 'What a step does to an inequality',
    tags: ['algebra', 'inequalities', 'number-line'],
    params: {
      kind: { default: 'greater', options: ['pair', 'greater', 'less', 'between', 'outside'], label: 'Numbers shown' },
      lo: { default: 2, min: -9, max: 9, step: 0.5, label: 'Lower end' },
      hi: { default: 4, min: -9, max: 9, step: 0.5, label: 'Upper end' },
      loClosed: { default: false, label: 'Include the lower end' },
      hiClosed: { default: false, label: 'Include the upper end' },
      op: { default: 'multiply', options: ['multiply', 'add'], label: 'Step on both sides' },
      k: { default: 1, min: -5, max: 5, step: 0.5, label: 'Number used in the step' },
      image: { default: true, label: 'Show the line after the step' },
      test: { default: 0, min: -10, max: 10, step: 0.5, label: 'Test number' },
      showTest: { default: false, label: 'Show a test number (without the second line)' }
    },
    view: { x: [-EDGE, EDGE], y: [0, 10] }, height: 288, pad: 10,
    derive(s) {
      const pieces = piecesOf(s);
      return {
        pieces, images: imageOf(pieces, s), factor: factorOf(s), order: isLost(s) ? 'lost' : isReversed(s) ? 'reversed' : 'kept',
        fits: pieces.some(p => inPiece(p, s.test)), newLo: stepOf(s)(s.lo), newHi: stepOf(s)(s.hi)
      };
    },
    controls: [
      { type: 'segmented', key: 'kind', label: 'Numbers shown', hideLabel: true, options: [{ value: 'greater', label: 'Above' }, { value: 'less', label: 'Below' }, { value: 'between', label: 'Inside' }, { value: 'outside', label: 'Outside' }], show: s => s.kind !== 'pair', animate: null },
      { type: 'segmented', key: 'op', label: 'Step on both sides', hideLabel: true, options: [{ value: 'multiply', label: 'Multiply both sides' }, { value: 'add', label: 'Add to both sides' }], show: s => s.image, animate: null },
      { type: 'slider', id: 'factor', key: 'k', min: -2, max: 2, step: 0.5, label: 'Multiply by', show: s => s.image && s.op === 'multiply' },
      { type: 'slider', id: 'shift', key: 'k', min: -5, max: 5, step: 0.5, label: 'Add', show: s => s.image && s.op === 'add' },
      { type: 'toggle', key: 'loClosed', label: 'Include the lower end', show: s => usesLow(s) && s.kind !== 'pair' },
      { type: 'toggle', key: 'hiClosed', label: 'Include the upper end', show: s => usesHigh(s) && s.kind !== 'pair' }
    ],
    readout: [
      { label: 'Order', show: s => s.image, value: s => s.order },
      { label: 'Interval', hue: 'teal', show: s => s.kind !== 'pair', value: s => `$${intervalTex(s.pieces)}$` }
    ],
    describe(s) {
      const step = s.op === 'multiply' ? `multiplied by ${format(s.factor)}` : `after adding ${format(s.k)}`;
      const outcome = { lost: 'Every number lands on 0, so the order is lost.', reversed: 'The order is reversed.', kept: 'The order stays the same.' }[s.order];
      if (s.kind === 'pair') return `A number line with the points ${format(s.lo)} and ${format(s.hi)}.${s.image ? ` A second line shows both numbers ${step}: ${format(s.newLo)} and ${format(s.newHi)}. ${outcome}` : ''}`;
      const first = `A number line that shows ${wordsFor(s.pieces, 'x')}.`;
      if (s.image) return `${first} A second line shows the same numbers ${step}: ${wordsFor(s.images, 'results')}. ${outcome}`;
      return `${first}${s.showTest ? ` The test number ${format(s.test)} ${s.fits ? 'belongs' : 'does not belong'} to the set.` : ''}`;
    },
    goals: {
      reverse: { solution: { op: 'multiply', k: -1 }, prompt: 'Choose a step that reverses the order.', check: s => s.order === 'reversed' },
      lost: { solution: { op: 'multiply', k: 0 }, prompt: 'Choose a multiplier that destroys the comparison.', check: s => s.order === 'lost' },
      'ray': { solution: { kind: 'greater', lo: -4, loClosed: true }, prompt: String.raw`Show $x \ge -4$.`, check: s => s.kind === 'greater' && near(s.lo, -4) && s.loClosed },
      'two-to-five': { solution: { kind: 'between', lo: 2, hi: 5, loClosed: false, hiClosed: true }, prompt: String.raw`Show $2 < x \le 5$.`, check: s => s.kind === 'between' && near(s.lo, 2) && near(s.hi, 5) && !s.loClosed && s.hiClosed },
      'on-the-end': {
        solution: s => (usesHigh(s) && s.hiClosed ? { test: s.hi } : usesLow(s) ? { loClosed: true, test: s.lo } : { hiClosed: true, test: s.hi }),
        prompt: 'Place the test number on an end that belongs to the set.',
        check: s => (usesLow(s) && s.loClosed && near(s.test, s.lo)) || (usesHigh(s) && s.hiClosed && near(s.test, s.hi))
      }
    },
    build(fig) {
      const Y1 = s => (s.image ? 6.2 : 5.7);
      const Y2 = 2.55;
      const pair = s => s.kind === 'pair';
      const imageHue = s => (s.order === 'reversed' ? 'persimmon' : s.order === 'lost' ? 'iris' : 'teal');
      const edge = v => clamp(v, -EDGE, EDGE);
      const wide = text => text.length * 7.6;

      /* A line with ticks. The marked values are printed in ink, and the tick numbers near them give way. */
      const ruler = (ctx, y, above, marks) => {
        const [x0, yy] = ctx.px([-EDGE, y]);
        const x1 = ctx.px([EDGE, y])[0];
        const text = yy + (above ? -17 : 20);
        const out = [segment(ctx, [x0, yy], [x1, yy], { stroke: 'ink', width: 2 })];
        const every = ctx.unit > 27 ? 1 : ctx.unit > 13.5 ? 2 : 5;
        const spots = marks.filter(v => Math.abs(v) <= EDGE).map(v => ({ x: ctx.px([v, 0])[0], t: format(v) }));
        if (spots.length === 2) {
          spots.sort((p, q) => p.x - q.x);
          const lack = (wide(spots[0].t) + wide(spots[1].t)) / 2 + 5 - (spots[1].x - spots[0].x);
          if (lack > 0 && spots[0].t !== spots[1].t) { spots[0].x -= lack / 2; spots[1].x += lack / 2; } else if (lack > 0) spots.pop();
        }
        spots.forEach(p => { p.x = clamp(p.x, x0 + wide(p.t) / 2, x1 - wide(p.t) / 2); });
        range(-10, 10).forEach(v => {
          const x = ctx.px([v, 0])[0];
          out.push(segment(ctx, [x, yy - 4], [x, yy + 4], { stroke: 'ink', width: v ? 1.5 : 2.5 }));
          const t = format(v);
          if (v % every || spots.some(p => Math.abs(p.x - x) < (wide(p.t) + wide(t)) / 2 + 10)) return;
          out.push(ctx.el('text', { x, y: text + 4, 'text-anchor': 'middle', class: 'mf-num mf-num-sm', text: t, fill: 'muted' }));
        });
        spots.forEach(p => out.push(ctx.el('text', { x: p.x, y: text + 5, 'text-anchor': 'middle', class: 'mf-num', text: p.t, fill: 'ink' })));
        return out;
      };
      const finiteEnds = pieces => [].concat(...pieces.map(p => [p.lo, p.hi])).filter((v, i, all) => Number.isFinite(v) && all.indexOf(v) === i);
      fig.custom(ctx => ruler(ctx, Y1(ctx.state), ctx.state.image, finiteEnds(ctx.state.pieces)), { layer: 'grid' });
      fig.custom(ctx => ruler(ctx, Y2, false, finiteEnds(ctx.state.images)), { layer: 'grid', show: s => s.image });

      /* Threads carry whole numbers of the set from the upper line to the lower one. A mirror makes them cross. */
      const land = (s, v) => {
        const to = stepOf(s)(v);
        const t = Math.abs(to) > EDGE ? (edge(to) - v) / (to - v) : 1;
        return [lerp(v, to, t), lerp(Y1(s), Y2, t)];
      };
      fig.segment(s => [0, Y1(s)], [0, Y2], { stroke: 'muted', width: 1.75, dash: '2 6', layer: 'back', show: s => s.image && s.op === 'multiply' });
      fig.custom(ctx => {
        const { state: s } = ctx;
        const d = range(-10, 10).filter(v => s.pieces.some(p => inPiece(p, v))).map(v => {
          const [a, b] = [ctx.px([v, Y1(s)]), ctx.px(land(s, v))];
          return `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
        }).join('');
        return ctx.el('path', { d, hue: imageHue(s), stroke: 'hue', width: 1.5, opacity: 0.4 });
      }, { layer: 'back', show: s => s.image && !pair(s) });
      [['lo', usesLow, 'cobalt'], ['hi', usesHigh, 'marigold']].forEach(([key, used, own]) => {
        fig.segment(s => [s[key], Y1(s)], s => land(s, s[key]), { hue: s => (pair(s) ? own : imageHue(s)), width: 3.25, layer: 'fill', show: s => s.image && used(s) });
      });

      /* The set as a thick band. An endless side runs to the edge and ends in an arrow. */
      const band = (ctx, pieces, y, hue) => {
        const out = [];
        pieces.forEach(p => {
          if (p.lo > EDGE || p.hi < -EDGE) return;
          const [l, yy] = ctx.px([edge(p.lo), y]);
          const r = ctx.px([edge(p.hi), y])[0];
          const [tipL, tipR] = [p.lo < -EDGE, p.hi > EDGE];
          const [from, to] = [l + (tipL ? 12 : 0), r - (tipR ? 12 : 0)];
          if (to > from) out.push(segment(ctx, [from, yy], [to, yy], { hue, stroke: 'hue', width: 10, 'stroke-linecap': 'butt' }));
          if (tipL) out.push(ctx.el('path', { d: `M${l} ${yy}l14 -10v20Z`, hue, fill: 'solid', stroke: 'none' }));
          if (tipR) out.push(ctx.el('path', { d: `M${r} ${yy}l-14 -10v20Z`, hue, fill: 'solid', stroke: 'none' }));
          [[p.lo, p.loOn], [p.hi, p.hiOn]].forEach(([v, on]) => {
            if (Math.abs(v) > EDGE) return;
            const [cx, cy] = ctx.px([v, y]);
            out.push(ctx.el('circle', { cx, cy, r: 7.5, hue, fill: on ? 'solid' : 'paper', stroke: 'hue', width: 3.5 }));
          });
        });
        return out;
      };
      const sets = s => !pair(s);
      fig.custom(ctx => band(ctx, ctx.state.pieces, Y1(ctx.state), 'teal'), { show: sets, layer: 'front', key: true });
      fig.custom(ctx => band(ctx, ctx.state.images, Y2, imageHue(ctx.state)), { show: s => sets(s) && s.image, layer: 'front', key: true });
      [['lo', 'cobalt'], ['hi', 'marigold']].forEach(([key, hue]) => {
        fig.point(s => [s[key], Y1(s)], { r: 8, hue, show: pair });
        fig.point(s => land(s, s[key]), { r: 8, hue, key: true, show: s => pair(s) && s.image && Math.abs(stepOf(s)(s[key])) <= EDGE });
      });

      fig.label(() => [0, 9.45], s => statement(s, false), { prefer: 'c', pin: true, size: 'lg', hue: 'ink' });
      fig.label(s => [0, s.image || s.showTest ? 0.45 : 2.9], s => (s.image ? statement(s, true) : pair(s) ? '' : intervalTex(s.pieces)), { prefer: 'c', pin: true, size: 'lg', hue: s => (s.image && !pair(s) ? imageHue(s) : 'ink') });

      const reach = s => (s.image ? 5 : 9);
      const UP = 1.85;
      /* The stem of a knob stops short of a number printed between the knob and the line. */
      const stem = (ctx, x, from, to, numbered) => {
        const [px, y0] = ctx.px([x, from]);
        const y1 = ctx.px([x, to])[1];
        const gap = numbered ? 27 * Math.sign(y1 - y0) : 0;
        return Math.abs(y1 - y0) > Math.abs(gap) ? segment(ctx, [px, y0 + gap], [px, y1], { stroke: 'ink', width: 2 }) : null;
      };
      [['lo', usesLow, 'Lower end', 'cobalt'], ['hi', usesHigh, 'Upper end', 'marigold']].forEach(([key, used, name, own]) => {
        const hue = s => (pair(s) ? own : 'teal');
        fig.custom(ctx => stem(ctx, ctx.state[key], Y1(ctx.state), Y1(ctx.state) + UP, ctx.state.image), { hue, layer: 'back', show: used });
        fig.handle({
          at: s => [s[key], Y1(s) + UP], axis: 'x', step: 0.5, snap: 0.5, hue, name: s => name, show: used,
          to: (p, s) => {
            const [low, high] = key === 'lo' ? [-reach(s), usesHigh(s) ? s.hi - 0.5 : reach(s)] : [usesLow(s) ? s.lo + 0.5 : -reach(s), reach(s)];
            return { [key]: clamp(round(p[0], 0.5), Math.min(low, high), Math.max(low, high)) };
          },
          valueText: s => `${format(s[key])}${pair(s) ? '' : s[`${key}Closed`] ? ', included' : ', not included'}`
        });
      });

      const testing = s => s.showTest && !s.image;
      fig.custom(ctx => stem(ctx, ctx.state.test, Y1(ctx.state), Y1(ctx.state) - 2.4, true), { hue: 'ink', layer: 'back', show: testing });
      fig.point(s => [s.test, Y1(s)], { r: 4.5, hue: 'ink', fill: 'ink', stroke: 'paper', width: 2, show: testing, layer: 'top' });
      fig.handle({
        at: s => [s.test, Y1(s) - 2.4], axis: 'x', step: 0.5, snap: 0.5, hue: 'ink', name: 'Test number', show: testing,
        to: p => ({ test: clamp(round(p[0], 0.5), -10, 10) }), valueText: s => `${format(s.test)}, ${s.fits ? 'in the set' : 'not in the set'}`
      });
      fig.label(s => [s.test, Y1(s) - 2.4], s => `${format(s.test)} ${s.fits ? 'fits' : 'does not fit'}`, { text: true, r: 18, prefer: s => (s.test > 0 ? Math.PI : 0), hue: s => (s.fits ? 'teal' : 'persimmon'), priority: 4, show: testing });
    }
  });

  /* ---------- One line: intercept, rise over run, and the case without a slope ---------- */
  const TOP = 4.25;
  const SIDE = 5.7;
  /* The part of y = mx + b that stays inside the frame, as an x range. */
  function visibleSpan(m, b) {
    if (near(m, 0, 1e-9)) return [-SIDE, SIDE];
    const cuts = [(-TOP - b) / m, (TOP - b) / m].sort((p, q) => p - q);
    return [Math.max(-SIDE, cuts[0]), Math.min(SIDE, cuts[1])];
  }
  const slopeOf = s => (s.mode === 'form' ? s.m : near(s.qx, s.px, 1e-9) ? null : (s.qy - s.py) / (s.qx - s.px));
  function lineEquation(s) {
    if (s.shape === 'none') return String.raw`\text{one point fixes no line}`;
    return s.shape === 'vertical' ? `x = ${tn(s.px)}` : `y = ${sumTex([[s.slope, 'x'], [s.intercept, '']])}`;
  }
  function slopeText(s) {
    if (s.shape === 'none') return 'none';
    const ratio = String.raw`\dfrac{${tn(s.rise)}}{${tn(s.across)}}`;
    return s.shape === 'vertical' ? `$${ratio}$ has no value` : `$${ratio} = ${numTex(s.slope)}$`;
  }
  W.register({
    id: 'lines.slope-intercept',
    title: 'Rise over run along one line',
    tags: ['algebra', 'linear', 'slope', 'graphs'],
    params: {
      mode: { default: 'form', options: ['form', 'points'], label: 'Line given by' },
      m: { default: 1.5, min: -6, max: 6, label: 'Slope' },
      b: { default: -1, min: -4, max: 4, step: 0.5, label: 'Intercept' },
      drag: { default: 'line', options: ['line', 'triangle'], label: 'What the knobs move' },
      x0: { default: -1, min: -5.5, max: 5, step: 0.5, label: 'Start of the triangle' },
      run: { default: 2, min: 0.5, max: 8, step: 0.5, label: 'Run of the triangle' },
      px: { default: -2, min: -5, max: 5, step: 1, label: 'x of point A' }, py: { default: -1, min: -4, max: 4, step: 1, label: 'y of point A' },
      qx: { default: 2, min: -5, max: 5, step: 1, label: 'x of point B' }, qy: { default: 1, min: -4, max: 4, step: 1, label: 'y of point B' },
      names: { default: true, label: 'Name the run and the rise in the figure' },
      ghost: { default: false, label: 'Show a second, dashed line' },
      gm: { default: 0.5, min: -6, max: 6, label: 'Slope of the dashed line' },
      gb: { default: 1, min: -4, max: 4, step: 0.5, label: 'Intercept of the dashed line' }
    },
    view: { x: [-6, 6], y: [-4.5, 4.5] }, equal: true, maxHeight: 430,
    derive(s) {
      if (s.mode === 'points') {
        const across = s.qx - s.px;
        const rise = s.qy - s.py;
        const slope = slopeOf(s);
        const shape = slope === null ? (near(rise, 0, 1e-9) ? 'none' : 'vertical') : near(rise, 0, 1e-9) ? 'flat' : 'slant';
        return { left: s.px, base: s.py, across, rise, slope, shape, intercept: slope === null ? null : s.py - slope * s.px };
      }
      /* The triangle starts at the intercept while the line moves. It always stays inside the frame. */
      const [from, to] = visibleSpan(s.m, s.b);
      const left = s.drag === 'line' ? 0 : clamp(s.x0, from, Math.max(from, to - 0.5));
      const across = Math.max(0.05, Math.min(s.run, to - left));
      return { left, base: s.m * left + s.b, across, rise: s.m * across, slope: s.m, intercept: s.b, shape: near(s.m, 0, 1e-9) ? 'flat' : 'slant' };
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'Line given by', hideLabel: true, options: [{ value: 'form', label: 'Slope and intercept' }, { value: 'points', label: 'Two points' }], animate: null },
      { type: 'segmented', key: 'drag', label: 'What the knobs move', hideLabel: true, options: [{ value: 'line', label: 'Move the line' }, { value: 'triangle', label: 'Move the triangle' }], show: s => s.mode === 'form', animate: null }
    ],
    readout: [
      { label: 'Line', hue: 'cobalt', value: s => `$${lineEquation(s)}$` },
      { label: 'Rise over run', value: slopeText }
    ],
    describe(s) {
      if (s.shape === 'none') return `Two points at the same place, x ${format(s.px)}, y ${format(s.py)}. They fix no line.`;
      const where = s.mode === 'points' ? `Point A is at x ${format(s.px)}, y ${format(s.py)}, and point B at x ${format(s.qx)}, y ${format(s.qy)}.` : `It crosses the y-axis at ${format(s.b)}.`;
      if (s.shape === 'vertical') return `A vertical line at x = ${format(s.px)}. ${where} The run is 0, so the line has no slope.`;
      return `A straight line with slope ${format(s.slope)}. ${where} The triangle on it has run ${format(s.across)} and rise ${format(s.rise)}.${s.ghost ? ` A dashed line has slope ${format(s.gm)} and crosses the y-axis at ${format(s.gb)}.` : ''}`;
    },
    goals: {
      build: { solution: { mode: 'form', m: 2, b: -3 }, prompt: 'Build $y = 2x - 3$.', check: s => s.slope !== null && near(s.slope, 2, 1e-6) && near(s.intercept, -3, 1e-6) },
      'same-ratio': {
        solution: s => { const [from, to] = visibleSpan(s.m, s.b); return to - from >= 4.5 ? { mode: 'form', drag: 'triangle', x0: Math.ceil(from * 2) / 2, run: 4 } : { mode: 'form', drag: 'triangle', m: 0.5, b: 1, x0: -5, run: 4 }; },
        prompt: 'Make the run of the triangle $4$, and read the slope again.', check: s => s.mode === 'form' && s.drag === 'triangle' && near(s.across, 4, 1e-6)
      },
      vertical: { solution: s => ({ mode: 'points', qx: s.px, qy: s.qy === s.py ? (s.py > 0 ? s.py - 3 : s.py + 3) : s.qy }), prompt: 'Place the points so that the line has no slope.', check: s => s.shape === 'vertical' },
      'minus-two': { solution: s => (s.px < 5 && s.py >= -2 ? { mode: 'points', qx: s.px + 1, qy: s.py - 2 } : s.px > -5 && s.py <= 2 ? { mode: 'points', qx: s.px - 1, qy: s.py + 2 } : { mode: 'points', px: 0, py: 1, qx: 1, qy: -1 }), prompt: 'Place the points so that the slope is $-2$.', check: s => s.mode === 'points' && s.slope !== null && near(s.slope, -2, 1e-6) },
      flat: { solution: s => ({ mode: 'points', qx: s.qx !== s.px ? s.qx : s.px > 0 ? s.px - 3 : s.px + 3, qy: s.py }), prompt: 'Place two different points so that the slope is $0$.', check: s => s.mode === 'points' && s.shape === 'flat' }
    },
    build(fig) {
      const form = s => s.mode === 'form';
      const moving = what => s => form(s) && s.drag === what;
      const points = s => !form(s);
      const real = s => s.shape !== 'none';
      const slant = s => s.shape === 'slant';
      const A = s => [s.left, s.base];
      const corner = s => [s.left + s.across, s.base];
      const B = s => [s.left + s.across, s.base + s.rise];
      fig.grid({ step: 1 });
      fig.axes({ xLabel: 'x', yLabel: 'y' });
      fig.line(s => [0, s.gb], s => [1, s.gb + s.gm], { stroke: 'muted', width: 3, dash: '9 8', show: s => s.ghost });
      fig.polygon(s => [A(s), corner(s), B(s)], { hue: 'teal', fill: true, stroke: 'none', layer: 'fill', show: slant });
      fig.line(A, s => (s.mode === 'form' ? [s.left + 1, s.base + s.m] : B(s)), { hue: 'cobalt', width: 4.5, show: real, key: true });
      /* Labels sit outside the triangle: under or over the run, and beyond the rise. A run label drops below the
         numbers of the x-axis when it would stand beside them and read as one number. */
      const runGap = s => {
        const gap = Math.abs(s.across) < 2.6 ? 14 : 8;
        const down = s.base * fig.unit;
        return s.rise >= 0 && down > 0 && gap + 20 > down + 3 && gap < down + 18 ? down + 19 : gap;
      };
      fig.segment(A, corner, { hue: 'teal', width: 4, show: s => !near(s.across, 0, 1e-9), label: { tex: s => String.raw`\text{run }{${tn(s.across)}}`, prefer: s => (s.rise >= 0 ? 's' : 'n'), r: runGap, pin: true, priority: 4, show: s => s.names && Math.abs(s.across) > 0.4 } });
      fig.segment(corner, B, { hue: 'persimmon', width: 4, show: s => !near(s.rise, 0, 1e-9), label: { tex: s => String.raw`\text{rise }{${tn(s.rise)}}`, prefer: s => (s.across >= 0 ? 'e' : 'w'), r: 8, priority: 4, show: s => s.names && Math.abs(s.rise) > 0.2 } });
      fig.point(s => [0, s.b], { r: 6.5, hue: 'cobalt', show: moving('triangle') });

      const stay = v => clamp(v, -4, 4);
      const mark = s => `slope ${format(s.m)}`;
      fig.handle({ at: s => [0, s.b], axis: 'y', step: 0.5, snap: 0.5, hue: 'cobalt', name: 'Intercept', show: moving('line'), to: p => ({ b: stay(round(p[1], 0.5)) }), valueText: s => format(s.b) });
      fig.handle({ at: B, axis: 'y', step: 0.5, snap: 0.5, hue: 'persimmon', name: 'Rise of the triangle', show: moving('line'), to: (p, s) => ({ m: (stay(round(p[1], 0.5)) - s.b) / Math.max(0.5, Math.min(s.run, SIDE)) }), valueText: s => `rise ${format(s.rise)} over run ${format(s.across)}, ${mark(s)}` });
      const start = s => visibleSpan(s.m, s.b);
      fig.handle({
        at: A, axis: 'x', step: 0.5, snap: 0.5, hue: 'teal', name: 'Slide the triangle', show: moving('triangle'), valueText: s => `starts at x ${format(s.left)}, ${mark(s)}`,
        to: (p, s) => { const [from, to] = start(s); return { x0: clamp(round(p[0], 0.5), from, Math.max(from, to - s.across)) }; }
      });
      fig.handle({
        at: B, axis: 'x', step: 0.5, snap: 0.5, hue: 'persimmon', name: 'Stretch the triangle', show: moving('triangle'), valueText: s => `run ${format(s.across)}, rise ${format(s.rise)}, ${mark(s)}`,
        to: (p, s) => ({ x0: s.left, run: clamp(round(p[0] - s.left, 0.5), 0.5, Math.max(0.5, start(s)[1] - s.left)) })
      });
      /* Names sit on the side of the line that is free of the triangle. */
      const beside = s => (near(s.across, 0, 1e-9) ? 'w' : near(s.rise, 0, 1e-9) ? 'n' : `${s.rise > 0 ? 'n' : 's'}${s.across > 0 ? 'w' : 'e'}`);
      [['p', 'A', 'cobalt'], ['q', 'B', 'persimmon']].forEach(([k, name, hue]) => {
        const other = k === 'p' ? 'q' : 'p';
        fig.handle({
          at: s => [s[`${k}x`], s[`${k}y`]], step: 1, snap: 1, hue, name: `Point ${name}`, show: points,
          to: (p, s) => { const next = [clamp(Math.round(p[0]), -5, 5), stay(Math.round(p[1]))]; return next[0] === s[`${other}x`] && next[1] === s[`${other}y`] ? {} : { [`${k}x`]: next[0], [`${k}y`]: next[1] }; },
          valueText: s => `x ${format(s[`${k}x`])}, y ${format(s[`${k}y`])}`,
          label: { tex: name, size: 'lg', prefer: s => beside(s), priority: 3 }
        });
      });
    }
  });

  /* ---------- Equal areas under y = k/x, equal shapes under y = kx ---------- */
  const HIGH = 8;
  const FAR = 12;
  const inverse = s => s.mode === 'inverse';
  const widest = s => (inverse(s) ? FAR : Math.min(FAR, HIGH / s.ratio));
  const narrowest = s => (inverse(s) ? s.area / HIGH : 0.5);
  const heightAt = (s, x) => (inverse(s) ? s.area / x : s.ratio * x);
  W.register({
    id: 'lines.inverse-variation',
    title: 'Same product or same ratio',
    tags: ['algebra', 'variation', 'proportion', 'graphs'],
    params: {
      mode: { default: 'inverse', options: ['inverse', 'direct'], label: 'Variation' },
      area: { default: 12, min: 4, max: 24, step: 1, label: 'Fixed product' },
      ratio: { default: 1.5, min: 0.25, max: 3, step: 0.25, label: 'Fixed ratio' },
      x: { default: 3, min: 0.5, max: FAR, label: 'Width' },
      family: { default: true, label: 'Show other rectangles' }
    },
    view: { x: [0, 12.7], y: [0, 9.7] }, equal: true, maxHeight: 430,
    derive(s) {
      const w = clamp(s.x, narrowest(s), widest(s));
      const h = heightAt(s, w);
      return { w, h, product: w * h, quotient: h / w };
    },
    controls: [
      { type: 'segmented', key: 'mode', label: 'Variation', hideLabel: true, options: [{ value: 'inverse', label: 'Inverse' }, { value: 'direct', label: 'Direct' }], animate: null },
      { type: 'slider', key: 'area', label: 'Fixed product', show: inverse },
      { type: 'slider', key: 'ratio', label: 'Fixed ratio', show: s => !inverse(s) }
    ],
    readout: [
      { label: 'Graph', hue: 'cobalt', value: s => (inverse(s) ? String.raw`$y = \dfrac{${tn(s.area)}}{x}$` : `$y = ${sumTex([[s.ratio, 'x']])}$`) },
      { label: 'Width times height', value: s => String.raw`$${tn(s.w)} \cdot ${tn(s.h)} ${near(s.w * s.h, Number(tn(s.w)) * Number(tn(s.h)), 1e-6) ? '=' : String.raw`\approx`} ${tn(s.product)}$` },
      { label: 'Height over width', value: s => `$${near(s.quotient, Number(tn(s.quotient)), 1e-6) ? '' : String.raw`\approx `}${tn(s.quotient)}$` }
    ],
    describe: s => `${inverse(s) ? `The curve y = ${format(s.area)} divided by x` : `The line y = ${format(s.ratio)} times x`}, with a rectangle from the origin to a point on it. The rectangle is ${format(s.w)} wide and ${format(s.h)} high. ${inverse(s) ? `Its area is ${format(s.product)}, the same for every rectangle here.` : `Its height is always ${format(s.ratio)} times its width.`}`,
    goals: {
      'three-times': { solution: { mode: 'inverse', area: 12, x: 6 }, prompt: 'Make the rectangle three times as wide as it is high.', check: s => inverse(s) && near(s.w, 3 * s.h, 0.02) },
      square: { solution: { mode: 'inverse', area: 16, x: 4 }, prompt: 'Choose a product and a width that give a square.', check: s => inverse(s) && near(s.w, s.h, 0.02) },
      'height-six': { solution: s => ({ mode: 'direct', ratio: s.ratio >= 0.5 ? s.ratio : 1.5, x: 6 / (s.ratio >= 0.5 ? s.ratio : 1.5) }), prompt: 'Use direct variation and reach height $6$.', check: s => !inverse(s) && near(s.h, 6, 0.02) },
      'twice-as-high': { solution: { mode: 'direct', ratio: 2 }, prompt: 'Make every height twice the width.', check: s => !inverse(s) && near(s.ratio, 2, 1e-6) }
    },
    build(fig) {
      fig.grid({ step: 1 });
      fig.axes({ xLabel: 'x', yLabel: 'y' });
      const FAMILY = { inverse: [1.5, 2, 3, 4, 6, 8, 12], direct: [1, 2, 3, 4, 5, 6, 8, 10] };
      const others = s => (s.family ? FAMILY[s.mode].filter(w => w >= narrowest(s) - 1e-9 && w <= widest(s) + 1e-9 && Math.abs(w - s.w) > 0.2) : []);
      fig.custom(ctx => {
        const { state: s } = ctx;
        const [ox, oy] = ctx.px([0, 0]);
        const d = others(s).map(w => { const q = ctx.px([w, heightAt(s, w)]); return `M${ox} ${q[1].toFixed(1)}H${q[0].toFixed(1)}V${oy}`; }).join('');
        return ctx.el('path', { d, stroke: 'muted', width: 1.5, dash: '3 5', opacity: 0.6 });
      }, { layer: 'grid' });
      fig.rect([0, 0], s => s.w, s => s.h, { hue: 'teal', fill: true, stroke: 'ink', width: 2.25, round: 0, key: true });
      fig.curve((x, s) => (x < 0.05 ? NaN : heightAt(s, x)), { hue: 'cobalt', width: 4 });
      fig.dots(s => others(s).map(w => [w, heightAt(s, w)]), { r: 4.5, hue: 'cobalt', fill: 'paper', stroke: 'hue', width: 2.5 });
      fig.label(s => [s.w / 2, s.h / 2], s => (inverse(s) ? String.raw`\text{area } ${tn(s.product)}` : ''), { prefer: 'c', pin: true, halo: true, hue: 'teal', optional: true, priority: 0, show: s => s.w * fig.unit > 68 && s.h * fig.unit > 26 });
      fig.label(s => [s.w / 2, s.h], s => tn(s.w), { prefer: 'n', r: 7, size: 'lg', hue: 'ink', priority: 4 });
      fig.label(s => [s.w, s.h / 2], s => tn(s.h), { prefer: 'e', r: s => (s.h * fig.unit < 74 ? 18 : 8), size: 'lg', hue: 'ink', priority: 4 });
      fig.handle({
        at: s => [s.w, s.h], step: 0.5, hue: 'persimmon', name: 'Corner of the rectangle', valueText: s => `width ${format(s.w)}, height ${format(s.h)}`,
        to(p, s) {
          /* An arrow key changes one coordinate only. A drag follows the direction in which the curve is flatter. */
          const sideways = near(p[1], s.h, 1e-9);
          const upright = near(p[0], s.w, 1e-9);
          let x;
          if (sideways) x = round(p[0], 0.5);
          else if (upright || (inverse(s) ? p[1] > p[0] : s.ratio > 1)) x = inverse(s) ? s.area / Math.max(0.5, round(p[1], 0.5)) : round(p[1], 0.5) / s.ratio;
          else x = round(p[0], 0.5);
          return { x: clamp(x, narrowest(s), widest(s)) };
        }
      });
    }
  });

  root.LinesWidgets = { _math: { numTex, sumTex, piecesOf, imageOf, statement, intervalTex, inPiece, visibleSpan } };
})(typeof window !== 'undefined' ? window : globalThis);
