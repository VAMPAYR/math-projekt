/* LessonNarration: reads a lesson card aloud.
   A lesson may come with recorded clips (js/narration_voices.js lists them, tools/narration.cjs prepares them).
   Without a clip, a voice of this device reads the same words. Setup notes: docs/tutor.md */
(function (root) {
  'use strict';

  const KEY = 'math_projekt_narration';
  const RATES = [0.75, 1, 1.25, 1.5];
  const LETTERS = 'ABCDEFGH';
  const doc = root.document;
  const library = () => root.LessonLibrary;
  const kit = () => root.TutorVoice;

  /* ============================================================
     WHAT IS READ
     Each part is { html, at }: the authored text, and a selector for the place where the card shows it.
     ============================================================ */
  const list = value => (Array.isArray(value) ? value : value ? [value] : []);
  const ended = text => (/[.!?:;]$/.test(text) ? text : `${text}.`);

  function stepParts(step, i) {
    const at = `.lr-step:nth-child(${i + 1})`;
    return [{ html: [step.label && ended(step.label), step.tex && `$${step.tex}$.`, step.text, step.why].filter(Boolean).join(' '), at }];
  }
  const breakParts = card => [{ html: card.body, at: '.lr-break' }, { html: card.answer ? '' : card.drops, at: '.lr-drops' }];

  /** The parts that a card shows when it opens. `steps` counts the steps in view, and `order` is the order of the options. */
  function cardParts(card, { steps = 1, open = false, order } = {}) {
    const parts = [];
    const add = (html, at) => { if (html) parts.push({ html, at }); };
    add(card.title || card.question, '.lr-title');
    if (card.type === 'define') {
      add(card.statement, '.lr-statement');
      list(card.hypotheses).forEach((html, i) => add(i ? html : `Holds when: ${html}`, `.lr-hyp li:nth-child(${i + 1})`));
      add(card.body, '.lr-body');
    } else if (card.type === 'counterexample' && card.claim) {
      add(card.claim, '.lr-claim');
      if (open) parts.push(...breakParts(card));
      else add('Does it always hold?', '.lr-ask');
    } else {
      add(card.body, '.lr-body');
      if (card.type === 'counterexample' && !card.answer) add(card.drops, '.lr-drops');
      list(card.tests).forEach((test, i) => add(`${ended(test.name)} ${test.result}`, `.lr-test:nth-child(${i + 1})`));
      if (card.type === 'derive') card.steps.slice(0, steps).forEach((step, i) => parts.push(...stepParts(step, i)));
      list(card.points).forEach((html, i) => add(html, `.lr-points li:nth-child(${i + 1})`));
    }
    if (card.answer) {
      if (card.title) add(card.question, '.lr-question');
      if (card.answer.kind === 'manipulate') add(card.answer.prompt, '.lr-goal');
      const options = list(card.answer.options);
      (order || options.map((_, i) => i)).forEach((i, k) => { if (options[i]) add(`${LETTERS[k]}: ${options[i].text}`, `.lr-opt:nth-child(${k + 1})`); });
    }
    return parts.filter(part => part.html);
  }

  /* TeX stays in dollar signs here; TutorVoice turns it into words. */
  const source = html => ended(library().plainText(String(root.PyText ? root.PyText.speak(html || '') : html || '').replace(/<\/(?:li|p|h\d|tr|div)>/gi, match => `\uE000${match}`))
    .replace(/([.!?:;,]?)\s*\uE000/g, (_, mark) => `${mark || '.'} `).replace(/\s+/g, ' ').trim());
  const words = html => (library().plainText(html) ? kit().toSpeech(source(html)) : '');
  /* A clip is found by its words. After an edit the words differ, so an outdated clip is never played. */
  const clipName = text => library().hash(text).toString(36);

  /** Every line of one lesson that can be recorded in advance: [{ clip, text }]. */
  function lessonLines(moduleId, topicId, spec) {
    const lines = new Map();
    const add = parts => parts.forEach(part => { const text = words(part.html); if (text) lines.set(clipName(text), text); });
    root.LessonRunner.core.keyed(spec.cards).forEach(({ card, key }) => {
      const order = card.answer && card.answer.options ? root.LessonRunner.core.optionOrder(card, `${moduleId}::${topicId}::${key}`) : null;
      add(cardParts(card, { order, steps: Infinity, open: true }));
      if (card.claim) add(cardParts(card, {}));
      add(revealParts(card));
    });
    return [...lines].map(([clip, text]) => ({ clip, text }));
  }

  /** The texts that the feedback sheet can show for a card, apart from those that quote the learner's own answer. */
  function revealParts(card) {
    const split = root.LessonRunner.core.splitReveal;
    const reveals = list(card.reveal);
    const feedback = list(card.answer && card.answer.options).map(option => option.feedback);
    return [card.hint, ...feedback, reveals.length && split(card).message, ...reveals].filter(Boolean).map(html => ({ html }));
  }

  /* ============================================================
     VOICES
     A choice is stored as 'recorded:<id>', 'device:<voice>', or 'service:<adapter>'.
     ============================================================ */
  let settings = null;
  function read() {
    if (settings) return settings;
    let saved = {};
    try { saved = JSON.parse(root.localStorage.getItem(KEY)) || {}; } catch (error) { /* a private window, or a damaged record */ }
    settings = { voice: typeof saved.voice === 'string' ? saved.voice.slice(0, 300) : '', rate: RATES.includes(saved.rate) ? saved.rate : 1 };
    return settings;
  }
  function set(name, value) {
    read()[name] = value;
    try { root.localStorage.setItem(KEY, JSON.stringify(settings)); } catch (error) { /* the choice lasts until the page closes */ }
  }

  const device = () => { const engine = kit() && kit().tts.get('browser'); return engine && engine.available() ? engine : null; };
  const recorded = lesson => list(root.NarrationVoices).filter(voice => voice.lessons.includes(lesson));
  const services = () => (root.Tutor && root.Tutor.speakers ? root.Tutor.speakers() : []);
  /* The lessons are in English, whatever the language of the browser. */
  const language = () => { const own = (root.navigator && root.navigator.language) || ''; return /^en/i.test(own) ? own : 'en-US'; };
  const available = lesson => !!kit() && !!(device() || recorded(lesson).length || services().length);

  /** Falls back to the recorded voice, then to the device, when the stored choice does not exist here. */
  function chosen(lesson) {
    const [, kind = '', id = ''] = read().voice.match(/^(recorded|device|service):([\s\S]*)$/) || [];
    if (kind === 'service' && services().some(service => service.id === id)) return { kind, id };
    if (kind === 'device' && device()) return { kind, id };
    const clips = recorded(lesson);
    const voice = clips.find(item => kind === 'recorded' && item.id === id) || clips[0];
    if (voice) return { kind: 'recorded', id: voice.id, voice };
    return { kind: 'device', id: kind === 'device' ? id : '' };
  }

  /* The headings of the feedback sheet are the same in every lesson. */
  const SHARED = ['Correct.', 'Not yet.', 'Here is why.', 'Your guess holds.', 'Different from your guess.', 'Compare the two.'];

  function playClip(url, rate, signal) {
    return new Promise((resolve, reject) => {
      const audio = new root.Audio(url);
      const settle = (done, value) => { audio.pause(); signal.removeEventListener('abort', stop); done(value); };
      const stop = () => settle(resolve, true);
      signal.addEventListener('abort', stop, { once: true });
      audio.playbackRate = rate;
      audio.onended = () => settle(resolve, true);
      audio.onerror = () => settle(resolve, false);
      audio.play().catch(error => { if (error && error.name === 'NotAllowedError') settle(reject, new Error('Press Listen again. The browser allows sound only after a click on the page.')); });
    });
  }

  /* TutorVoice owns the loudspeaker, so a spoken tutor reply and the narration never overlap. */
  const clips = (voice, lesson) => ({
    available: () => true,
    async speak({ text, rate, lang, signal }) {
      const url = `${voice.path}/${SHARED.includes(text) ? 'shared' : lesson.replace('::', '/')}/${clipName(text)}.${voice.type || 'mp3'}`;
      if (await playClip(url, rate, signal) || signal.aborted) return;
      if (device()) await device().speak({ text, rate, lang, signal });
    }
  });

  function speak(text, lesson) {
    const pick = chosen(lesson);
    const options = { rate: read().rate, lang: language() };
    if (pick.kind === 'service') return root.Tutor.speakAs(pick.id, text, options);
    if (pick.kind === 'recorded') return kit().speak(text, { ...options, adapter: clips(pick.voice, lesson) });
    return kit().speak(text, { ...options, adapter: 'browser', voice: pick.id });
  }

  /* ============================================================
     THE LISTEN BAR
     ============================================================ */
  let on = false; /* Stays on from card to card until the learner turns it off. */
  let turn = 0;
  let place = null; /* { stage, lesson, bar, button, last } for the open lesson */

  const mark = el => {
    if (place && place.marked) place.marked.classList.remove('is-read');
    if (place) place.marked = el || null;
    if (el) el.classList.add('is-read');
  };

  function stop() {
    turn += 1;
    if (place) mark(null);
    if (kit()) kit().stopSpeaking();
  }

  /** Reads the parts one after another. A newer call replaces an older one. */
  async function play(parts) {
    if (place) place.last = parts;
    if (!on || !place) return;
    stop();
    const mine = turn;
    say('');
    for (const part of parts) {
      const text = part.html && words(part.html) && source(part.html);
      if (!text) continue;
      const el = part.el || (part.at && place.stage && place.stage.querySelector(part.at));
      mark(el);
      if (el && el.scrollIntoView && parts.length > 1 && part !== parts[0]) el.scrollIntoView({ block: 'nearest' });
      let finished = false;
      try { finished = await speak(text, place.lesson); } catch (error) { if (mine === turn) { mark(null); say(error.message); } return; }
      if (mine !== turn) return;
      if (!finished) break;
    }
    mark(null);
  }

  const say = message => { const note = place && place.bar.querySelector('.lr-voice-note'); if (note) { note.textContent = message || ''; note.hidden = !message; } };

  async function voices() {
    const lesson = place.lesson;
    const own = device() ? await device().voices({}, language()).catch(() => []) : [];
    return [
      { label: 'Recorded for this course', items: recorded(lesson).map(voice => ({ id: `recorded:${voice.id}`, label: voice.label })) },
      { label: 'Voices of this device', items: device() ? [{ id: 'device:', label: 'Standard voice' }, ...own.map(voice => ({ id: `device:${voice.id}`, label: voice.label }))] : [] },
      { label: 'Your AI voices', items: services().map(service => ({ id: `service:${service.id}`, label: service.label })) }
    ].filter(group => group.items.length);
  }

  async function fill() {
    const { bar, lesson } = place;
    const groups = await voices();
    if (!place || place.bar !== bar) return;
    const select = bar.querySelector('[data-voice]');
    select.replaceChildren(...groups.map(group => {
      const el = doc.createElement('optgroup');
      el.label = group.label;
      el.append(...group.items.map(item => new root.Option(item.label, item.id)));
      return el;
    }));
    if (root.Tutor && root.Tutor.openVoiceSettings) select.append(new root.Option('Set up another AI voice', 'setup'));
    const pick = chosen(lesson);
    select.value = `${pick.kind}:${pick.id}`;
    if (select.selectedIndex < 0) select.selectedIndex = 0;
  }

  function change(event) {
    const { target } = event;
    if (target.matches('[data-voice]')) {
      if (target.value === 'setup') { stop(); fill(); root.Tutor.openVoiceSettings(); return; }
      set('voice', target.value);
    } else if (target.matches('[data-rate]')) set('rate', Number(target.value));
    else return;
    play(place.last || []);
  }

  function draw() {
    const { bar, button } = place;
    button.setAttribute('aria-pressed', String(on));
    bar.hidden = !on;
    if (!on) { bar.replaceChildren(); return; }
    bar.innerHTML = `
      <button type="button" class="lr-icon" data-voice-again aria-label="Read this card again" title="Read again"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.6h4.6"/></svg></button>
      <label class="lr-voice-pick"><span>Voice</span><select data-voice></select></label>
      <label class="lr-voice-rate"><span>Speed</span><select data-rate>${RATES.map(rate => `<option value="${rate}"${rate === read().rate ? ' selected' : ''}>${rate}×</option>`).join('')}</select></label>
      <p class="lr-voice-note" role="status" hidden></p>`;
    fill();
  }

  /** Called once for each opened lesson. `button` toggles the narration, and `bar` holds its settings. */
  function attach({ lesson, button, bar, whole }) {
    place = { lesson, button, bar, whole, stage: null, last: null, marked: null };
    bar.addEventListener('change', change);
    bar.addEventListener('click', event => { if (event.target.closest('[data-voice-again]')) play(place.whole()); });
    draw();
  }
  function detach() { stop(); place = null; }
  function toggle() {
    if (!place) return;
    on = !on;
    if (!on) stop();
    draw();
    if (on) play(place.whole());
  }
  /** Reads what the lesson has just shown. Does nothing while the narration is off. */
  function show(stage, parts) {
    if (!place) return;
    place.stage = stage;
    if (on) play(parts); else place.last = parts;
  }

  if (root.addEventListener) root.addEventListener('pagehide', stop);

  root.LessonNarration = { SHARED, cardParts, stepParts, breakParts, lessonLines, words, clipName, available, chosen, attach, detach, toggle, show, stop, isOn: () => on };
})(typeof window !== 'undefined' ? window : globalThis);
