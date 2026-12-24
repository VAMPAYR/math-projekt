/* LessonNarration: reads a lesson card aloud.
   A lesson may come with recorded clips (js/narration_voices.js lists them, tools/narration.cjs prepares them).
   Without a clip, a voice of this device reads the same words. Setup notes: docs/tutor.md */
(function (root) {
  'use strict';

  const KEY = 'math_projekt_narration';
  const RATES = [0.75, 1, 1.25, 1.5];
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
    return [{ html: step.say || [step.label && ended(step.label), step.tex && `$${step.tex}$.`, step.text, step.why].filter(Boolean).join(' '), at }];
  }
  const breakParts = card => (card.sayWhy && !card.answer ? [{ html: card.sayWhy, at: '.lr-break' }] : [{ html: card.body, at: '.lr-break' }, { html: card.answer ? '' : card.drops, at: '.lr-drops' }]);

  /* A title such as "Water through a pipe" is a label for the eye. It is read only where the text needs it. */
  const TITLED = ['define', 'derive', 'limits', 'recap'];
  const asks = text => /\?\s*$/.test(library().plainText(text));
  /* Options are read when they are a few plain words. Formulas are easier to compare by eye. */
  const readable = options => options.every(option => !/[$<]/.test(option.text)) && options.reduce((sum, option) => sum + option.text.split(/\s+/).length, 0) <= 24;

  /** What is read when a card opens. `steps` counts the steps in view, and `order` is the order of the options.
      A card with a script (`say`) is read from the script. Otherwise its text is read: first the situation, then the question. */
  function cardParts(card, { steps = 1, open = false, order } = {}) {
    const parts = [];
    const add = (html, at) => { if (html) parts.push({ html, at }); };
    const shown = () => (card.type === 'derive' ? card.steps.slice(0, steps).forEach((step, i) => parts.push(...stepParts(step, i))) : undefined);
    if (card.say) {
      add(card.say, '');
      shown();
      if (card.type === 'counterexample' && card.claim && open && !card.answer) parts.push(...breakParts(card));
      return parts;
    }
    const text = card.type === 'counterexample' ? card.claim || card.body : card.body;
    const late = !!card.title && !card.question && asks(card.title) && !!text && !(card.answer && card.answer.kind === 'manipulate');
    if (card.title && !late && (TITLED.includes(card.type) || !text)) add(card.title, '.lr-title');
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
      shown();
      list(card.points).forEach((html, i) => add(html, `.lr-points li:nth-child(${i + 1})`));
    }
    if (late) add(card.title, '.lr-title');
    if (card.answer) {
      add(card.question, card.title ? '.lr-question' : '.lr-title');
      if (card.answer.kind === 'manipulate' && !text && !card.question) add(card.answer.prompt, '.lr-goal');
      const options = list(card.answer.options);
      /* The letters stay silent, because the order changes from visit to visit and a recorded line has to fit every order. */
      if (options.length && readable(options)) (order || options.map((_, i) => i)).forEach((i, k) => { if (options[i]) parts.push({ html: ended(options[i].text), at: `.lr-opt:nth-child(${k + 1})`, seen: true }); });
    }
    return parts.filter(part => part.html);
  }

  /* TeX stays in dollar signs here; TutorVoice turns it into words. The end of a line or a paragraph ends the sentence, unless a formula on its own line completes it. */
  const source = html => ended(library().plainText(String(root.PyText ? root.PyText.speak(html || '') : html || '').replace(/<\/(?:li|p|h\d|tr|div)>|<br\s*\/?>/gi, match => `\uE000${match}`))
    .replace(/([.!?:;,]?)\s*\uE000[\s\uE000]*(\$\$)?/g, (_, mark, formula = '') => `${mark || (formula ? '' : '.')} ${formula}`).replace(/\s+/g, ' ').trim());
  const words = html => (library().plainText(html) ? kit().toSpeech(source(html)) : '');
  /* A clip is found by its words. After an edit the words differ, so an outdated clip is never played. */
  const clipName = text => library().hash(text).toString(36);

  /** Every line of one lesson that can be recorded in advance: [{ clip, text }]. */
  function lessonLines(moduleId, topicId, spec) {
    const lines = new Map();
    const add = parts => parts.forEach(part => { const text = words(part.html); if (text) lines.set(clipName(text), text); });
    spec.cards.forEach(card => {
      add(cardParts(card, { steps: Infinity, open: true }));
      if (card.claim) add(cardParts(card, {}));
      add(revealParts(card));
      const told = card.film && root.LessonFilms && root.LessonFilms[card.film];
      if (told) add(told.beats.map(beat => ({ html: beat.say })));
    });
    return [...lines].map(([clip, text]) => ({ clip, text }));
  }

  /** The texts that the feedback sheet can read for a card, apart from those that quote the learner's own answer. */
  function revealParts(card) {
    const split = root.LessonRunner.core.splitReveal;
    const reveals = list(card.reveal);
    /* After a right answer, and after any guess, the script of the explanation is read in place of the option's own line. */
    const heard = option => !card.sayWhy || (card.type !== 'predict' && (card.answer.kind === 'multi' || !option.correct));
    const feedback = list(card.answer && card.answer.options).filter(heard).map(option => option.say || option.feedback);
    const why = card.sayWhy ? [card.answer && card.sayWhy] : [reveals.length && split(card).message, ...reveals];
    return [card.hint, ...feedback, ...why].filter(Boolean).map(html => ({ html }));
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
    settings = { voice: typeof saved.voice === 'string' ? saved.voice.slice(0, 300) : '', rate: RATES.includes(saved.rate) ? saved.rate : 1, help: saved.help === true };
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

  /** Falls back to the recorded voice, then to the device, when the stored choice does not exist here. A browser without speech takes the first AI voice. */
  function chosen(lesson) {
    const [, kind = '', id = ''] = read().voice.match(/^(recorded|device|service):([\s\S]*)$/) || [];
    if (kind === 'service' && services().some(service => service.id === id)) return { kind, id };
    if (kind === 'device' && device()) return { kind, id };
    const clips = recorded(lesson);
    const voice = clips.find(item => kind === 'recorded' && item.id === id) || clips[0];
    if (voice) return { kind: 'recorded', id: voice.id, voice };
    if (!device() && services().length) return { kind: 'service', id: services()[0].id };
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
      audio.play().catch(error => { if (error && error.name === 'NotAllowedError') settle(reject, new Error('Press the button again. The browser allows sound only after a click on the page.')); });
    });
  }

  /* The clips that a recording of a lesson holds. Feedback that depends on the learner's own answer has none. */
  const kept = new Map();
  function planned(lesson, clip) {
    const [moduleId, topicId] = lesson.split('::');
    const spec = library().get(moduleId, topicId);
    if (!spec) return true;
    if (!kept.has(lesson)) kept.set(lesson, new Set(lessonLines(moduleId, topicId, spec).map(line => line.clip)));
    return kept.get(lesson).has(clip);
  }

  /* TutorVoice owns the loudspeaker, so a spoken tutor reply and the narration never overlap.
     The device reads a line whose recording is missing. Options and feedback without a recording stay on the screen, because a second voice in between sounds odd.
     A learner who asks for help aloud (`need`: 'must') always hears it. */
  const clips = (voice, lesson, need) => ({
    available: () => true,
    async speak({ text, rate, lang, signal }) {
      if (need !== 'must' && !SHARED.includes(text) && !planned(lesson, clipName(text))) return;
      const url = `${voice.path}/${SHARED.includes(text) ? 'shared' : lesson.replace('::', '/')}/${clipName(text)}.${voice.type || 'mp3'}`;
      if (await playClip(url, rate, signal) || signal.aborted || need === 'may') return;
      if (device()) await device().speak({ text, rate, lang, signal });
    }
  });

  function speak(text, lesson, need) {
    const pick = chosen(lesson);
    const options = { rate: read().rate, lang: language() };
    if (pick.kind === 'service') return root.Tutor.speakAs(pick.id, text, options);
    if (pick.kind === 'recorded') return kit().speak(text, { ...options, adapter: clips(pick.voice, lesson, need) });
    return kit().speak(text, { ...options, adapter: 'browser', voice: pick.id });
  }

  /* ============================================================
     THE LISTEN BAR
     ============================================================ */
  let on = false; /* Stays on from card to card until the learner turns it off. */
  let turn = 0;
  let place = null; /* { stage, lesson, bar, button, last } for the open lesson */
  let film = null; /* { pause, again } of the film that plays. It speaks with the same voice, so only one of the two plays at a time. */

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

  /* Silence for the card and for a film. */
  function hush() {
    if (film) film.pause();
    stop();
  }

  /** Reads the parts one after another. A newer call replaces an older one. */
  async function play(parts) {
    if (place) place.last = parts;
    if (!on || !place) return;
    hush();
    const mine = turn;
    say('');
    for (const part of parts) {
      const text = part.html && words(part.html) && source(part.html);
      if (!text) continue;
      const el = part.el || (part.at && place.stage && place.stage.querySelector(part.at));
      mark(el);
      if (el && el.scrollIntoView && parts.length > 1 && part !== parts[0]) el.scrollIntoView({ block: 'nearest' });
      let finished = false;
      try { finished = await speak(text, place.lesson, part.seen ? 'may' : ''); } catch (error) { if (mine === turn) { mark(null); say(error.message); } return; }
      if (mine !== turn) return;
      if (!finished) break;
    }
    mark(null);
  }

  /** A film takes the voice before it plays, and gives it back with lend(null). The card then falls silent. */
  function lend(player) {
    film = null;
    if (player) stop();
    film = player;
  }

  /** Reads one line of that film. Resolves to false when something else took the voice, such as a reply of the tutor. */
  async function line(html) {
    if (kit().isSpeaking()) return false;
    const mine = ++turn;
    const finished = await speak(source(html), place ? place.lesson : '');
    return mine === turn && finished !== false;
  }

  /* ============================================================
     HELP AFTER A WRONG ANSWER
     The card can stay silent while the help is spoken, the way a teacher steps in after a mistake.
     ============================================================ */
  const SPEAKER = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16.5 9a4.5 4.5 0 0 1 0 6"/><path d="M19 6.5a8 8 0 0 1 0 11"/></svg>';
  let help = null; /* { button } while help is spoken */

  function endHelp() {
    if (!help) return;
    const { button } = help;
    help = null;
    stop();
    button.classList.remove('is-on');
    button.lastElementChild.textContent = 'Hear this';
  }

  async function giveHelp(button, parts, lesson) {
    endHelp();
    hush();
    const mine = help = { button };
    button.classList.add('is-on');
    button.lastElementChild.textContent = 'Stop';
    for (const part of parts) {
      const text = part.html && words(part.html) && source(part.html);
      if (!text) continue;
      const finished = await speak(text, lesson, 'must').catch(() => false);
      if (help !== mine) return;
      if (finished === false) break;
    }
    endHelp();
  }

  /** Puts "Hear this" under the feedback to a wrong answer. With "After every mistake" the voice starts by itself.
      While Listen is on, the whole lesson is read, so the offer is not needed. */
  function offerHelp(host, parts, lesson = '') {
    if (!host || (on && place) || !available(lesson) || !parts.some(part => words(part.html))) return;
    const box = doc.createElement('div');
    box.className = 'lr-help';
    box.innerHTML = `<button type="button" class="lr-hear">${SPEAKER}<span>Hear this</span></button>
      <label class="lr-hear-all"><input type="checkbox"${read().help ? ' checked' : ''}><span>After every mistake</span></label>`;
    host.append(box);
    const button = box.querySelector('button');
    button.addEventListener('click', () => (help && help.button === button ? endHelp() : giveHelp(button, parts, lesson)));
    box.querySelector('input').addEventListener('change', event => {
      set('help', event.target.checked);
      if (event.target.checked && !help) giveHelp(button, parts, lesson);
    });
    /* The sound for a wrong answer ends first. */
    if (read().help) root.setTimeout(() => { if (button.isConnected && !help) giveHelp(button, parts, lesson); }, 450);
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
      if (target.value === 'setup') { hush(); fill(); root.Tutor.openVoiceSettings(); return; }
      set('voice', target.value);
    } else if (target.matches('[data-rate]')) set('rate', Number(target.value));
    else return;
    if (film) film.again(); else play(place.last || []);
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
  function detach() { hush(); place = null; }
  function toggle() {
    if (!place) return;
    hush();
    on = !on;
    draw();
    if (on) play(place.whole());
  }
  /** Reads what the lesson has just shown. Does nothing while the narration is off. */
  function show(stage, parts) {
    if (!place) return;
    place.stage = stage;
    if (on) play(parts); else place.last = parts;
  }

  if (root.addEventListener) {
    root.addEventListener('pagehide', hush);
    root.addEventListener('hashchange', endHelp);
  }

  root.LessonNarration = { SHARED, cardParts, stepParts, breakParts, lessonLines, words, clipName, available, chosen, attach, detach, toggle, show, stop, lend, line, offerHelp, endHelp, rate: () => read().rate, isOn: () => on };
})(typeof window !== 'undefined' ? window : globalThis);
