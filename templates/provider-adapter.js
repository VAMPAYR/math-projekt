/* Template: a tutor provider for a language model server on the learner's own computer.
   Contract: docs/tutor.md. CHANGE marks what a new adapter replaces. To use it, copy the file to js/tutor/ and add a
   script tag to index.html after js/tutor/providers.js. The settings form is built from `fields`.
   The server in this example answers POST /chat with one JSON object per line: {"text":"..."} and at the end
   {"done":true}. It answers GET /models with {"models":["name"]}. */
(function (root) {
  'use strict';

  const T = root.TutorProviders;
  if (!T) return;

  const DEFAULT_URL = 'http://localhost:9000';
  /* checkUrl accepts https, and plain http only for the learner's own computer or home network. */
  const base = config => T.checkUrl(adapter.endpoint(config), adapter.label);

  const adapter = {
    /* CHANGE: lowercase letters, digits, and hyphens. The learner's settings are saved under this id. */
    id: 'template-local',
    label: 'Example local server',
    /* device: runs in the page. local: the learner's computer. remote: a company's server.
       The settings tell the learner where messages go, so this value must be true. */
    kind: 'local',
    needsKey: false,
    about: 'A small example server on your own computer.',

    /* For a remote service that needs a key, set needsKey to true and add a field { key: 'key', type: 'password', ... }.
       The tutor keeps that value apart from the other settings. Never put a key in this file or in a URL. */
    fields: [
      { key: 'baseUrl', label: 'Address', type: 'url', placeholder: DEFAULT_URL, default: DEFAULT_URL, help: 'Where the server listens.' },
      { key: 'model', label: 'Model', type: 'model', placeholder: 'Model name', default: '', help: 'Load the list to see the installed models.' }
    ],

    endpoint: config => String((config && config.baseUrl) || DEFAULT_URL),

    /* Names for the model list in the settings. */
    async models(config = {}, options = {}) {
      const data = await T.request(adapter, `${base(config)}/models`, { ...options, method: 'GET', config });
      return (data.models || []).map(String).sort();
    },

    /* Send one conversation and report the reply as it arrives. `messages` is [{ role: 'user' | 'assistant', content }].
       T.request handles the stop button, time limits, and network errors, and removes keys from error text. */
    async stream({ system, messages, signal, config = {}, onDelta, timeouts }) {
      if (!config.model) throw new T.TutorError('model', 'Choose a model first.');
      let text = '';
      let finished = false;
      /* A network chunk can end in the middle of a line. The parser joins the pieces. */
      const parser = T.createNDJSONParser(event => {
        if (event.text) { text += event.text; if (onDelta) onDelta(event.text); }
        if (event.done) finished = true;
      });
      await T.request(adapter, `${base(config)}/chat`, {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: config.model, system, messages: messages.map(m => ({ role: m.role, content: m.content })) }),
        config, signal, timeouts, onText: parser.push
      });
      parser.end();
      /* A reply that stops early must not look complete. */
      if (!finished) throw new T.TutorError('interrupted', 'The reply stopped before it was complete. Try again.');
      return { text, usage: null, truncated: false };
    },

    /* The "Test connection" button. Return ok: false with advice when the learner can fix the problem. */
    async test(config) {
      const models = await adapter.models(config);
      if (!models.length) return { ok: false, models, message: 'The server runs but has no models yet.' };
      if (config.model && !models.includes(config.model)) return { ok: false, models, message: `The server does not have the model "${config.model}". Choose one from the list.` };
      return { ok: true, models, message: config.model ? 'Connected. The model is available.' : 'Connected. Choose a model.' };
    }
  };

  T.register(adapter);
})(typeof window !== 'undefined' ? window : globalThis);
