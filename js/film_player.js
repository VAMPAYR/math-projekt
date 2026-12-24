/* LessonFilm: a short silent film on a lesson card, told in spoken sentences.
   js/film_list.js holds the sentences and their times; tools/films.cjs writes it. How films are made: docs/films.md
   A beat is one sentence plus its motion. The picture waits at the end of a beat until the voice is done,
   so the film fits every voice and speed that the learner picks in the Listen bar. */
(function (root) {
  'use strict';

  const KEY = 'math_projekt_film_voice';
  const EDGE = 0.04; /* Seconds, a little more than one frame. The picture stops before the next beat begins. */
  const PATIENCE = 20000; /* Milliseconds without any answer, after which the film stops waiting for its file or for the voice. */
  const doc = root.document;
  const icon = paths => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
  const ICONS = {
    play: icon('<path fill="currentColor" d="M8 5.5v13l10.5-6.5z"/>'),
    pause: icon('<path stroke-width="4" d="M8.5 7v10M15.5 7v10"/>'),
    again: icon('<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.6h4.6"/>'),
    back: icon('<path fill="currentColor" d="M17.5 6.5v11L10 12z"/><path d="M6.5 6.5v11"/>'),
    next: icon('<path fill="currentColor" d="M6.5 6.5v11L14 12z"/><path d="M17.5 6.5v11"/>'),
    voice: icon('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>'),
    mute: icon('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>')
  };
  const FAULT = 'The film did not load. Open "Read instead" for its text.';
  const MUTE = 'The voice does not answer. The film goes on without it.';
  let count = 0;

  /** The entry of a film, or null when the list has no such film. */
  function get(id) {
    const film = root.LessonFilms && Object.prototype.hasOwnProperty.call(root.LessonFilms, id) ? root.LessonFilms[id] : null;
    return film && Array.isArray(film.beats) && film.beats.length ? film : null;
  }
  const theme = () => (doc.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
  const voice = () => root.LessonNarration;
  const speaks = lesson => !!(voice() && voice().available(lesson));
  const calm = () => !!(root.MotionKit ? root.MotionKit.reduced() : root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const escape = text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  /* "Calculus: the area grows." The lesson has already named the subject. */
  const about = title => { const text = String(title || 'A short film').replace(/^[^:.]{1,30}:\s+/, ''); return text.charAt(0).toUpperCase() + text.slice(1); };

  let sound = null;
  const wanted = () => {
    if (sound === null) { try { sound = root.localStorage.getItem(KEY) !== 'off'; } catch (error) { sound = true; } }
    return sound;
  };
  const want = value => { sound = value; try { root.localStorage.setItem(KEY, value ? 'on' : 'off'); } catch (error) { /* lasts until the page closes */ } };

  /** Puts a film into `host`. `tex` renders authored text. Returns { destroy }, or null when the film is unknown. */
  function mount(host, id, { lesson = '', tex = text => text } = {}) {
    const film = get(id);
    if (!film || !host) return null;
    const { beats, seconds } = film;
    const last = beats.length - 1;
    const end = i => (i < last ? beats[i + 1].at : seconds);
    /* The listed times are rounded, so the exact one can still show the picture before. */
    const start = i => beats[i].at && beats[i].at + 0.01;
    const whole = Math.round(seconds);
    const textId = `film-text-${++count}`;
    const button = (what, name) => `<button type="button" class="lr-icon" data-film="${what}" aria-label="${name}" title="${name}">${ICONS[what]}</button>`;
    const read = extra => `<button type="button" class="btn ${extra}" data-film="read" aria-expanded="false" aria-controls="${textId}">Read instead</button>`;

    host.classList.add('film');
    host.setAttribute('aria-label', `Film: ${about(film.title)}`);
    host.innerHTML = `
      <div class="film-screen"><video playsinline muted disablepictureinpicture preload="none" width="960" height="720" tabindex="-1" aria-hidden="true"></video>
        <p class="film-wait" aria-hidden="true">Loading</p>
        <div class="film-start"><button type="button" class="btn btn-hue" data-film="play">${ICONS.play}<span>Watch<span class="visually-hidden"> the film,</span> ${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}</span></button>${read('film-choice')}</div></div>
      <div class="film-track" aria-hidden="true">${beats.map((beat, i) => `<i style="flex-grow:${Math.max(0.5, end(i) - beat.at).toFixed(2)}"><b></b></i>`).join('')}</div>
      <div class="film-lines"><p class="film-line">${escape(about(film.title))}</p>${beats.map(beat => `<p class="film-line">${tex(beat.say)}</p>`).join('')}</div>
      <div class="film-bar">${button('back', 'Previous sentence')}${button('play', 'Play the film')}${button('next', 'Next sentence')}${button('voice', 'Voice')}${read('btn-ghost film-read')}</div>
      <p class="film-note" role="status"></p>
      <ol class="film-text" id="${textId}" hidden>${beats.map(beat => `<li>${tex(beat.say)}</li>`).join('')}</ol>`;
    const video = host.querySelector('video');
    const [back, main, next, speaker] = ['back', 'play', 'next', 'voice'].map(what => host.querySelector(`.film-bar [data-film="${what}"]`));
    const text = host.querySelector('.film-text');
    const lines = [...host.querySelectorAll('.film-line')];
    const bars = [...host.querySelectorAll('.film-track b')];

    let state = 'new'; /* new, playing, paused, ended */
    let at = 0; /* the current sentence */
    let speaking = false; /* the voice reads it */
    let heard = false; /* the voice has read it to its end */
    let silent = false; /* the voice failed, and the film goes on without it until the next press */
    let word = 0; /* a newer sentence ends the older one */
    let goal = null; /* the moment to show once the file is known */
    let frame = 0;
    let awaited = ''; /* what the film waits for, and since when */
    let since = 0;

    const aloud = () => wanted() && !silent && speaks(lesson);
    const note = message => { host.querySelector('.film-note').textContent = message; };

    /* ---------- The picture ---------- */
    const file = kind => `films/${id}-${theme()}.${kind}`;
    const now = () => (goal === null ? video.currentTime : goal);
    const land = () => { if (goal !== null) { const time = goal; goal = null; video.currentTime = time; } };
    function seek(time) {
      if (Math.abs(now() - time) < 0.02) return;
      goal = time;
      if (video.readyState) land();
    }
    /* The film is requested with the first press and not before. A new theme has its own file, shown at the same moment. */
    function load() {
      if (video.getAttribute('src') === file('mp4')) return;
      const time = now();
      video.preload = 'auto';
      video.src = file('mp4');
      seek(time);
    }
    const tempo = () => { video.defaultPlaybackRate = video.playbackRate = speaks(lesson) ? voice().rate() : 1; };
    const roll = () => video.play().catch(error => { if (state === 'playing' && error.name !== 'AbortError') failed(); });
    function failed() {
      pause();
      awaited = ''; /* The next press has its own patience. */
      video.removeAttribute('src'); /* The next press asks for the file again. */
      video.poster = file('jpg');
      note(FAULT);
    }

    /* ---------- The voice ---------- */
    function say() {
      const mine = ++word;
      heard = false;
      speaking = aloud();
      if (!speaking) return;
      voice().line(beats[at].say).then(finished => {
        if (mine !== word) return;
        speaking = false;
        heard = finished;
        if (!finished) pause(); /* Something else took the voice. */
      }, error => {
        if (mine !== word) return;
        speaking = false;
        silent = true;
        note(error.message);
      });
    }
    function quiet() {
      word += 1;
      if (speaking) { speaking = false; voice().stop(); }
    }

    /* ---------- Playing ---------- */
    /** True when the film has waited too long. Every new piece of the file, and every new sentence, starts the count again. */
    function tired(what) {
      const time = root.performance.now();
      if (what !== awaited) { awaited = what; since = time; }
      return !!what && time - since > PATIENCE;
    }
    const arrived = () => (video.buffered.length ? video.buffered.end(video.buffered.length - 1) : 0);
    function follow() {
      frame = root.requestAnimationFrame(follow);
      const starved = video.readyState < 3 && !video.paused && !video.ended;
      host.toggleAttribute('data-wait', starved);
      paint();
      const due = goal === null && (now() >= end(at) - EDGE || video.ended);
      const late = tired(starved ? `file ${arrived()}` : due && speaking ? `voice ${word}` : '');
      if (!due) { if (late) failed(); return; }
      if (speaking) {
        video.pause();
        if (!late) return;
        quiet();
        silent = true;
        note(MUTE);
      }
      if (at === last) { finish('ended'); return; }
      at += 1;
      say();
      if (video.paused && !video.ended) roll();
      draw();
    }
    function finish(how) {
      state = how;
      root.cancelAnimationFrame(frame);
      host.removeAttribute('data-wait');
      video.pause();
      if (voice()) voice().lend(null);
      paint();
      draw();
    }
    function pause() {
      if (state !== 'playing') return;
      quiet();
      finish(now() ? 'paused' : 'new');
    }
    /* The voice starts within the press itself, because a phone allows no sound after a pause for loading. */
    function play() {
      silent = false;
      note('');
      if (voice()) voice().lend({ pause, again });
      if (state !== 'paused') { at = 0; heard = false; seek(0); }
      else if (aloud() && !heard) seek(start(at)); /* A sentence that was cut off is read again, with its picture. */
      load();
      tempo();
      state = 'playing';
      roll();
      if (!heard) say();
      root.cancelAnimationFrame(frame);
      frame = root.requestAnimationFrame(follow);
      draw();
    }
    /* The voice or the speed has changed. The sentence starts again with it, unless it has been read. */
    function again() {
      silent = false;
      note('');
      tempo();
      if (heard || !aloud()) return;
      quiet();
      seek(start(at));
      roll();
      say();
    }
    function step(by) {
      const was = state === 'playing';
      /* Back returns to the start of the sentence first, like a music player. */
      const to = by < 0 && now() - beats[at].at > 1.5 ? at : Math.min(last, Math.max(0, at + by));
      pause();
      at = to;
      heard = false;
      load();
      seek(start(at));
      state = 'paused';
      if (was) play(); else { paint(); draw(); }
    }

    /* ---------- What the learner sees ---------- */
    function paint() {
      const time = state === 'ended' ? seconds : now();
      bars.forEach((bar, i) => { bar.style.transform = `scaleX(${Math.min(1, Math.max(0, (time - beats[i].at) / (end(i) - beats[i].at)))})`; });
    }
    function face(el, name, label) {
      if (el.dataset.icon !== name) { el.dataset.icon = name; el.innerHTML = ICONS[name]; }
      el.title = label;
    }
    function draw() {
      host.dataset.state = state;
      const label = { playing: 'Pause the film', ended: 'Play the film again' }[state] || 'Play the film';
      face(main, { playing: 'pause', ended: 'again' }[state] || 'play', label);
      main.setAttribute('aria-label', label);
      face(speaker, wanted() ? 'voice' : 'mute', wanted() ? 'Turn the voice off' : 'Turn the voice on');
      speaker.setAttribute('aria-pressed', String(wanted()));
      speaker.hidden = !speaks(lesson);
      back.setAttribute('aria-disabled', String(state === 'new'));
      next.setAttribute('aria-disabled', String(state === 'new' || at === last));
      lines.forEach((line, i) => line.classList.toggle('is-now', i === (state === 'new' ? 0 : at + 1)));
    }

    const glide = () => (calm() ? 'auto' : 'smooth');
    /* On a low screen the start button can be in view while the other buttons are not. They may cost the edge of the picture, and no more. */
    function uncover() {
      const view = host.closest('.lr-scroll');
      if (!view) return;
      const { top, bottom } = view.getBoundingClientRect();
      const above = host.getBoundingClientRect().top - top;
      const below = main.getBoundingClientRect().bottom - bottom;
      if (below > 12) view.scrollBy({ top: below < above + 24 ? below : above, behavior: glide() });
    }

    /* ---------- What the learner does ---------- */
    function toggleVoice() {
      want(!wanted());
      if (state === 'playing') { if (wanted()) again(); else quiet(); }
      draw();
    }
    function toggleText() {
      const open = text.hidden;
      text.hidden = !open;
      host.querySelectorAll('[data-film="read"]').forEach(el => el.setAttribute('aria-expanded', String(open)));
      if (!open) return;
      pause();
      text.scrollIntoView({ block: 'nearest', behavior: glide() });
    }
    function click(event) {
      const pressed = event.target.closest('button');
      /* The picture is a button too. The second half of a double click on Watch lands there and would stop the film. */
      const what = pressed ? pressed.dataset.film : event.target.closest('.film-screen') && event.detail < 2 ? 'play' : '';
      if (!what || (pressed && pressed.getAttribute('aria-disabled') === 'true')) return;
      if (what === 'play') {
        if (state === 'playing') pause(); else { play(); uncover(); }
        main.focus({ preventScroll: true });
      } else if (what === 'voice') toggleVoice();
      else if (what === 'read') toggleText();
      else step(what === 'back' ? -1 : 1);
    }
    /* With the focus in a started film, the arrow keys move by sentences. After the end, the right one turns the card again. */
    function press(event) {
      const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!by || state === 'new' || (by > 0 && state === 'ended') || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      if (by < 0 || at < last) step(by);
    }
    function recolor() {
      if (video.hasAttribute('poster')) video.poster = file('jpg');
      if (!video.hasAttribute('src')) return;
      load();
      if (state === 'playing') roll();
    }
    const away = () => { if (doc.hidden) pause(); };

    host.addEventListener('click', click);
    host.addEventListener('keydown', press);
    video.addEventListener('loadedmetadata', land);
    /* The poster shows another moment, so it must not flash up when the theme changes. */
    ['playing', 'seeked'].forEach(name => video.addEventListener(name, () => video.removeAttribute('poster')));
    video.addEventListener('error', () => { if (video.hasAttribute('src')) failed(); });
    doc.addEventListener('visibilitychange', away);
    const watch = new root.MutationObserver(recolor);
    watch.observe(doc.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    video.poster = file('jpg');
    draw();

    return {
      destroy() {
        pause();
        watch.disconnect();
        doc.removeEventListener('visibilitychange', away);
        /* The card fades out with its last picture. Then the file goes. */
        root.setTimeout(() => { video.removeAttribute('src'); video.load(); }, 500);
      }
    };
  }

  root.LessonFilm = { mount, get };
})(typeof window !== 'undefined' ? window : globalThis);
