/* Phone app and offline copy.
   sw.js answers from a cache when there is no connection. This file fills that cache, and it draws the
   "Use as an app" sheet: how to install the site on this device, and a button that saves every lesson. */
(function (root) {
  'use strict';

  const CACHE = 'math-projekt-v1';
  const KEY = 'math_projekt_offline';
  const DAY = 24 * 60 * 60 * 1000;
  const doc = root.document;
  const nav = root.navigator || {};

  let prompt = null; /* Chrome and Edge hand over their install dialog, to be opened by a button. */
  let host = null;
  let job = null; /* { done, total } while files are being saved */

  const supported = () => !!(nav.serviceWorker && root.caches && root.isSecureContext);
  const installed = () => !!(nav.standalone || (root.matchMedia && root.matchMedia('(display-mode: standalone)').matches));
  /* An iPad calls itself a Mac, but a Mac has no touch screen. */
  const apple = () => /iPhone|iPad|iPod/.test(nav.userAgent || '') || (/Mac/.test(nav.platform || '') && nav.maxTouchPoints > 1);

  const record = () => { try { return JSON.parse(root.localStorage.getItem(KEY)) || {}; } catch (error) { return {}; } };
  const remember = value => { try { root.localStorage.setItem(KEY, JSON.stringify(value)); } catch (error) { /* private window */ } };
  const absolute = (file, from) => new URL(file, from || doc.baseURI).href;

  /* ---------- What to save ---------- */
  function fonts() {
    return [...doc.styleSheets].flatMap(sheet => {
      let rules = [];
      try { rules = [...sheet.cssRules]; } catch (error) { /* a sheet of a browser extension */ }
      return rules.map(rule => rule.style && /@font-face/i.test(rule.cssText) && rule.style.getPropertyValue('src').match(/url\(["']?([^"')]+\.woff2)/))
        .filter(Boolean).map(match => absolute(match[1], sheet.href));
    });
  }
  /* Everything that the page itself loads. */
  function core() {
    const own = [...doc.querySelectorAll('script[src], link[rel="stylesheet"], link[rel="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]')].map(el => el.src || el.href);
    return [...new Set([absolute('./').replace(/[?#].*$/, ''), ...own, ...fonts()])].filter(url => url.startsWith(root.location.origin));
  }
  /* Files that load on first use: one lesson file for each course, and the 3D library. */
  const extra = () => [...((root.LessonLibrary && root.LessonLibrary.authored) || []).map(id => absolute(`js/lessons/${id}.js`)), absolute('vendor/three.min.js')];

  /* Resolves to the number of files that could not be saved. */
  async function save(urls, options) {
    const cache = await root.caches.open(CACHE);
    const queue = [...urls];
    let failed = 0;
    job = { done: 0, total: urls.length };
    await Promise.all([1, 2, 3, 4].map(async () => {
      while (queue.length) {
        const url = queue.shift();
        try {
          const response = await root.fetch(url, options);
          if (!response.ok) throw new Error(String(response.status));
          await cache.put(url, response);
        } catch (error) { failed += 1; }
        job.done += 1;
        progress();
      }
    }));
    job = null;
    return failed;
  }

  async function saveAll() {
    if (job) return;
    /* 'no-cache' asks the server whether a file has changed, so a second run costs little data. */
    const work = save([...core(), ...extra()], { cache: 'no-cache' });
    draw();
    const failed = await work.catch(() => { job = null; return Infinity; });
    if (!failed) {
      remember({ all: true, at: Date.now() });
      if (nav.storage && nav.storage.persist) nav.storage.persist().catch(() => {});
    }
    draw(failed ? 'Some files could not be saved. Check the connection and the free space, then try again.' : '');
  }

  async function start() {
    if (!supported()) return;
    await nav.serviceWorker.register('sw.js');
    const last = record();
    const saver = nav.connection && nav.connection.saveData;
    if (last.all) {
      /* A full copy is checked once a day, so that lessons and program stay on the same version. */
      if (nav.onLine !== false && !saver && Date.now() - last.at > DAY) await saveAll();
    } else if (!last.at) {
      /* The page has just loaded these files, so they come from the browser's own cache. */
      if (!await save(core())) remember({ all: false, at: Date.now() });
      draw();
    }
  }

  /* ---------- The sheet ---------- */
  function installHtml() {
    if (installed()) return '<p>You are using the installed app.</p>';
    if (apple()) {
      return `<ol class="app-steps"><li>Open this page in Safari.</li><li>Tap the Share button.</li><li>Choose <strong>Add to Home Screen</strong>.</li></ol>
        <p>The app keeps its own progress. To take your progress along, export it here and import it in the app.</p>
        <p>Safari can delete the saved data of a site that you do not visit for a week. The app is the safer place for your progress.</p>
        <button type="button" class="btn" data-app="progress">Export progress</button>`;
    }
    if (prompt) return '<button type="button" class="btn btn-primary" data-app="install">Install the app</button>';
    return '<p>Open the menu of your browser and choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.</p>';
  }

  function offlineHtml(note) {
    if (!supported()) return '<p>This works only at a secure address, one that begins with https.</p>';
    if (job) return `<p id="app-saving">Saving the lessons. Keep this page open.</p><progress aria-labelledby="app-saving" max="${job.total}" value="${job.done}"></progress>`;
    const all = record().all;
    return `<p>${all ? 'Every lesson is saved on this device.' : 'Lessons that you have opened are saved. You can save all of them, which takes about 15 MB.'}</p>
      ${note ? `<p role="alert">${note}</p>` : ''}
      <button type="button" class="btn${all || prompt ? '' : ' btn-primary'}" data-app="save">${all ? 'Check for changes' : 'Save all lessons'}</button>
      <p class="app-note">The tutor, the films, and the recorded voice always need a connection.</p>`;
  }

  function draw(note) {
    if (!host || !host.isConnected) { host = null; return; }
    const held = host.contains(doc.activeElement);
    host.innerHTML = `<section><h3>Install</h3>${installHtml()}</section><section aria-live="polite"><h3>Learn without a connection</h3>${offlineHtml(note)}</section>`;
    if (held) (host.querySelector('[data-app="save"]') || host.closest('[role="dialog"]') || host).focus({ preventScroll: true });
  }
  function progress() {
    const bar = host && host.querySelector('progress');
    if (bar && job) bar.value = job.done;
  }

  function mount(element) {
    host = element;
    host.addEventListener('click', event => {
      const button = event.target.closest('[data-app]');
      if (!button) return;
      if (button.dataset.app === 'save') saveAll();
      if (button.dataset.app === 'progress') root.MathEngine.showProgressTools();
      if (button.dataset.app === 'install' && prompt) {
        const dialog = prompt;
        prompt = null; /* A browser lets each dialog open once. */
        dialog.prompt();
        Promise.resolve(dialog.userChoice).catch(() => {}).then(() => draw());
      }
    });
    draw();
  }

  root.Offline = { CACHE, mount, core, extra, saveAll, supported, installed };

  if (!doc || !root.addEventListener) return;
  root.addEventListener('beforeinstallprompt', event => { event.preventDefault(); prompt = event; draw(); });
  root.addEventListener('appinstalled', () => { prompt = null; draw(); });
  /* The first view goes first. */
  root.addEventListener('load', () => root.setTimeout(() => start().catch(() => { /* the site works without a copy */ }), 2500));
})(typeof window !== 'undefined' ? window : globalThis);
