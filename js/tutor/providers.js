/* TutorProviders: one adapter interface for every source of tutor replies.
   No adapter runs until the learner chooses it, and none sends anything on its own.
   Contract and setup notes: docs/tutor.md */
(() => {
  'use strict';

  const win = typeof window !== 'undefined' ? window : {};
  const adapters = new Map();

  /* ============================================================
     ERRORS
     ============================================================ */

  /** `message` is written for the learner. `detail` holds the provider's own words with secrets removed. */
  class TutorError extends Error {
    constructor(code, message, extra = {}) {
      super(message);
      this.name = 'TutorError';
      this.code = code;
      this.detail = extra.detail || '';
      this.status = extra.status || 0;
      this.retryAfter = extra.retryAfter || 0;
    }
  }

  const KEY_PATTERNS = [
    /\b(?:sk|rk|pk|gsk|xai|tgp|ek)[-_](?=[A-Za-z0-9_-]*\d)[A-Za-z0-9_-]{16,}/g,
    /\bAIza[0-9A-Za-z_-]{20,}/g,
    /\bAQ\.[0-9A-Za-z_-]{20,}/g,
    /\bBearer\s+(?=\S*\d)[A-Za-z0-9._~+/=-]{12,}/g
  ];

  /** Removes known secrets, then anything shaped like a key. Providers sometimes echo a key in an error. */
  function redact(text, secrets = []) {
    let out = String(text == null ? '' : text);
    for (const secret of secrets) if (typeof secret === 'string' && secret.length > 3) out = out.split(secret).join('[key removed]');
    for (const pattern of KEY_PATTERNS) out = out.replace(pattern, '[key removed]');
    return out;
  }

  const secretsOf = config => [String((config && config.key) || '').trim()];

  function errorDetail(body) {
    const text = String(body || '').trim();
    if (!text) return { detail: '', code: '' };
    try {
      const parsed = JSON.parse(text);
      const root = Array.isArray(parsed) ? parsed[0] : parsed;
      const error = (root && (root.error || root.detail)) || root || {};
      if (typeof error === 'string') return { detail: error, code: '' };
      const reason = Array.isArray(error.details) ? (error.details.find(item => item && item.reason) || {}).reason : '';
      return { detail: String(error.message || (error[0] && error[0].msg) || ''), code: String(reason || error.code || error.type || error.status || '') };
    } catch (error) {
      return { detail: /^\s*</.test(text) ? '' : text, code: '' };
    }
  }

  function httpError(status, body, adapter, config, retryAfter = 0) {
    const { detail: rawDetail, code } = errorDetail(body);
    const extra = { status, retryAfter, detail: redact(rawDetail, secretsOf(config)).slice(0, 300) };
    const name = adapter.label;
    const model = config.model ? `"${config.model}"` : 'the chosen model';
    const badKey = status === 401 || /API_KEY_INVALID|invalid_api_key|authentication_error/i.test(code);
    const noMoney = status === 402 || /insufficient_quota|billing/i.test(code);
    if (badKey && /CORS/i.test(rawDetail)) return new TutorError('cors', `${name} does not accept requests from a browser for this account. A small local proxy solves this. See the tutor guide.`, extra);
    if (badKey) return new TutorError('auth', config.key ? `${name} did not accept the key. Check that it is complete and still active, then paste it again.` : `${name} needs a key. Add one in the tutor settings.`, extra);
    if (noMoney) return new TutorError('billing', `${name} reports that this account has no credit left. Add credit with the provider or choose another one.`, extra);
    if (status === 403) return new TutorError('forbidden', `${name} refused this request. The key may lack access to ${model}, or the server may not allow this site.`, extra);
    if (status === 404 || /model_not_found/i.test(code)) return new TutorError('model', `${name} has no model named ${model}. Load the model list in settings and choose one.`, extra);
    if (status === 413) return new TutorError('too-long', 'The conversation is too long for this model. Clear it and ask again.', extra);
    if (status === 429) return new TutorError('rate', `${name} asks you to slow down.${retryAfter ? ` Try again in ${retryAfter} seconds.` : ' Wait a minute, then try again.'}`, extra);
    if (status >= 500) return new TutorError('server', `${name} has a problem on its side right now. Try again shortly.`, extra);
    return new TutorError('request', `${name} could not use this request.`, extra);
  }

  function networkError(adapter, url) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false && !isLocalHost(hostOf(url))) {
      return new TutorError('offline', 'You are offline. Guided hints still work without a connection.');
    }
    if (isLocalHost(hostOf(url))) {
      return new TutorError('local', `Nothing answered at ${originOf(url)}. Start ${adapter.label}, and allow this site as an origin if it is already running.`);
    }
    return new TutorError('cors', `The browser could not reach ${hostOf(url)}. The service may be blocking requests from web pages, or a network filter may be in the way. The tutor guide shows a local proxy.`);
  }

  /** Any thrown value becomes a TutorError without secrets. */
  function toTutorError(error, config) {
    if (error instanceof TutorError) return error;
    if (error && error.name === 'AbortError') return new TutorError('aborted', 'Stopped.');
    return new TutorError('unknown', 'Something went wrong while reading the reply. Try again.', { detail: redact(error && error.message, secretsOf(config)).slice(0, 300) });
  }

  /* ============================================================
     ADDRESSES
     ============================================================ */

  function parseUrl(url) {
    const match = String(url || '').trim().match(/^(https?):\/\/(\[[0-9a-f:.]+\]|[^/?#:@\s]+)(:\d+)?([/?#]\S*)?$/i);
    return match ? { scheme: match[1].toLowerCase(), host: match[2].toLowerCase(), port: match[3] || '' } : null;
  }
  const hostOf = url => (parseUrl(url) || { host: '' }).host;
  const originOf = url => { const parts = parseUrl(url); return parts ? `${parts.scheme}://${parts.host}${parts.port}` : ''; };
  const isLocalHost = host => /^(localhost|127(\.\d+){3}|\[::1\]|0\.0\.0\.0)$/.test(host) || host.endsWith('.localhost');
  const isPrivateHost = host => isLocalHost(host) || /^(10(\.\d+){3}|192\.168(\.\d+){2}|172\.(1[6-9]|2\d|3[01])(\.\d+){2})$/.test(host) || host.endsWith('.local');

  /** A key must not travel over plain HTTP to a public host. */
  function checkUrl(url, label) {
    const parts = parseUrl(url);
    if (!parts) throw new TutorError('address', `The address for ${label} needs the form https://host/path.`);
    if (parts.scheme === 'http' && !isPrivateHost(parts.host)) throw new TutorError('address', `Use https for ${parts.host}. Plain http is allowed only for your own computer or home network.`);
    /* A query could smuggle a key into the saved preferences, and the adapters append their own paths. */
    if (/[?#]/.test(url)) throw new TutorError('address', `The address for ${label} must end before any ? or #.`);
    return String(url).trim().replace(/\/+$/, '');
  }

  function checkKey(key, label) {
    const value = String(key || '').trim();
    if (value && !/^[\x21-\x7e]+$/.test(value)) throw new TutorError('auth', `The key for ${label} contains a space or an unusual character. Copy it again.`);
    return value;
  }

  /* ============================================================
     STREAM PARSERS
     ============================================================ */

  /** Splits text into lines across arbitrary chunk borders. Accepts LF, CRLF, and CR. */
  function createLineReader(onLine) {
    let buffer = '';
    const drain = final => {
      let start = 0;
      for (let i = 0; i < buffer.length; i++) {
        const char = buffer[i];
        if (char !== '\n' && char !== '\r') continue;
        /* A trailing CR may be half of a CRLF pair, so wait for the next chunk. */
        if (char === '\r' && i === buffer.length - 1 && !final) break;
        onLine(buffer.slice(start, i));
        if (char === '\r' && buffer[i + 1] === '\n') i++;
        start = i + 1;
      }
      buffer = buffer.slice(start);
      if (final && buffer) { onLine(buffer); buffer = ''; }
    };
    return { push(text) { buffer += text; drain(false); }, end() { drain(true); } };
  }

  /** Server-sent events: onEvent({ event, data }) once per complete event. */
  function createSSEParser(onEvent) {
    let event = '';
    let data = [];
    let first = true;
    const flush = () => {
      if (data.length) onEvent({ event: event || 'message', data: data.join('\n') });
      event = '';
      data = [];
    };
    const reader = createLineReader(raw => {
      const line = first ? raw.replace(/^\ufeff/, '') : raw;
      first = false;
      if (!line) { flush(); return; }
      if (line[0] === ':') return;
      const colon = line.indexOf(':');
      const field = colon < 0 ? line : line.slice(0, colon);
      const value = colon < 0 ? '' : line.slice(colon + 1).replace(/^ /, '');
      if (field === 'data') data.push(value);
      else if (field === 'event') event = value;
    });
    /* Some servers close the stream without the final blank line, so end() delivers what is complete. */
    return { push: reader.push, end() { reader.end(); flush(); } };
  }

  /** Newline-delimited JSON: onObject(value) once per line. */
  function createNDJSONParser(onObject) {
    return createLineReader(line => { if (line.trim()) onObject(parseJson(line)); });
  }

  function parseJson(text) {
    try { return JSON.parse(text); } catch (error) {
      throw new TutorError('format', 'The reply arrived in a form this tutor cannot read. Check that the address points to the right kind of server.');
    }
  }

  /* ============================================================
     TRANSPORT
     ============================================================ */

  const TIMEOUTS = { connect: 60000, connectLocal: 180000, idle: 120000 };

  /** One request with abort, a limit on the wait for the first byte, and a limit on silence between chunks. */
  async function request(adapter, url, { method = 'POST', headers = {}, body, config = {}, signal, timeouts = {}, onText, as = 'json' }) {
    const send = typeof fetch === 'function' ? fetch : null;
    if (!send) throw new TutorError('unknown', 'This browser cannot make network requests from the page.');
    const controller = new AbortController();
    let timedOut = false;
    let timer = 0;
    const arm = ms => { clearTimeout(timer); timer = setTimeout(() => { timedOut = true; controller.abort(); }, ms); };
    const stop = () => controller.abort();
    if (signal) {
      if (signal.aborted) throw new TutorError('aborted', 'Stopped.');
      signal.addEventListener('abort', stop, { once: true });
    }
    const idle = timeouts.idle || TIMEOUTS.idle;
    arm(timeouts.connect || (isPrivateHost(hostOf(url)) ? TIMEOUTS.connectLocal : TIMEOUTS.connect));
    try {
      let response;
      try {
        response = await send(url, { method, headers, body, signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' });
      } catch (error) {
        if (controller.signal.aborted) throw error;
        throw networkError(adapter, url);
      }
      arm(idle);
      if (!response.ok) {
        const text = await response.text().catch(() => '');
        const retry = Number(response.headers && response.headers.get && response.headers.get('retry-after'));
        throw httpError(response.status, text, adapter, config, Number.isFinite(retry) ? Math.ceil(retry) : 0);
      }
      if (as === 'blob') return await response.blob();
      if (as === 'text') return await response.text();
      if (!onText) return parseJson(await response.text());
      if (!response.body || !response.body.getReader) { onText(await response.text()); return null; }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          arm(idle);
          onText(decoder.decode(value, { stream: true }));
        }
        const tail = decoder.decode();
        if (tail) onText(tail);
      } catch (error) {
        if (reader.cancel) reader.cancel().catch(() => {});
        if (error instanceof TutorError || controller.signal.aborted) throw error;
        throw new TutorError('interrupted', 'The connection dropped before the reply was complete. Try again.');
      }
      return null;
    } catch (error) {
      if (timedOut) throw new TutorError('timeout', `${adapter.label} took too long to answer. Try again, or choose a smaller model.`);
      throw toTutorError(error, config);
    } finally {
      clearTimeout(timer);
      if (signal) signal.removeEventListener('abort', stop);
    }
  }

  /** Collects deltas into the final text. */
  function collector(onDelta) {
    let text = '';
    return {
      add(piece) { if (typeof piece === 'string' && piece) { text += piece; if (onDelta) onDelta(piece); } },
      get text() { return text; }
    };
  }

  const refused = adapter => new TutorError('refused', `${adapter.label} declined to answer this. Ask in a different way, or use guided hints.`);
  const incomplete = () => new TutorError('interrupted', 'The reply stopped before it was complete. Try again.');
  const needModel = (config, adapter) => {
    const model = String(config.model || '').trim();
    if (!model) throw new TutorError('model', `Choose a model for ${adapter.label} in the tutor settings.`);
    return model;
  };
  const count = value => (Number.isFinite(value) ? value : 0);
  const sortIds = ids => [...new Set(ids.filter(id => typeof id === 'string' && id))].sort((a, b) => a.localeCompare(b));

  /** Merges neighbours with the same role and starts with a learner turn, which every provider accepts. */
  function cleanMessages(messages) {
    const out = [];
    for (const { role, content } of messages || []) {
      const text = String(content || '').trim();
      if (!text || (role !== 'user' && role !== 'assistant')) continue;
      const last = out[out.length - 1];
      if (last && last.role === role) last.content += `\n\n${text}`;
      else if (last || role === 'user') out.push({ role, content: text });
    }
    return out;
  }

  /* ============================================================
     FIELDS SHARED BY SETTINGS
     ============================================================ */

  const keyField = help => ({ key: 'key', label: 'API key', type: 'password', placeholder: 'Paste your key', default: '', help });
  const modelField = (value, help = 'Load the list to see what your account offers.') => ({ key: 'model', label: 'Model', type: 'model', placeholder: 'Model name', default: value, help });
  const urlField = (value, help) => ({ key: 'baseUrl', label: 'Server address', type: 'url', placeholder: value || 'https://host/v1', default: value, help });

  /* ============================================================
     OPENAI-COMPATIBLE CHAT COMPLETIONS
     ============================================================ */

  function openAICompatible(preset) {
    const fixed = preset.kind === 'remote' && Boolean(preset.baseUrl);
    const adapter = {
      id: preset.id,
      label: preset.label,
      kind: preset.kind,
      needsKey: Boolean(preset.needsKey),
      about: preset.about,
      fields: [
        ...(fixed ? [] : [urlField(preset.baseUrl || '', preset.urlHelp)]),
        keyField(preset.keyHelp || (preset.needsKey ? 'Billed to your own account with this provider.' : 'Only if your server asks for one.')),
        modelField(preset.model || '')
      ],
      /* A hosted preset keeps its own address, so a stored value can never redirect its key. */
      endpoint: config => String((!fixed && config && config.baseUrl) || preset.baseUrl || '')
    };
    const base = config => checkUrl(adapter.endpoint(config), adapter.label);
    const headers = config => {
      const key = checkKey(config.key, adapter.label);
      return { 'Content-Type': 'application/json', ...(key ? { Authorization: `Bearer ${key}` } : {}) };
    };

    adapter.models = async (config = {}, options = {}) => {
      const { 'Content-Type': unused, ...auth } = headers(config);
      const data = await request(adapter, `${base(config)}/models`, { ...options, method: 'GET', headers: auth, config });
      return sortIds((Array.isArray(data) ? data : data.data || data.models || []).map(item => item && (item.id || item.name)));
    };

    adapter.stream = async ({ system, messages, signal, config = {}, onDelta, timeouts }) => {
      const out = collector(onDelta);
      let usage = null;
      let finish = '';
      let done = false;
      const parser = createSSEParser(({ data }) => {
        if (data.trim() === '[DONE]') { done = true; return; }
        const chunk = parseJson(data);
        if (chunk.error) throw httpError(Number(chunk.error.code) || 500, JSON.stringify(chunk), adapter, config);
        const choice = chunk.choices && chunk.choices[0];
        if (choice && choice.delta) out.add(choice.delta.content);
        if (choice && choice.finish_reason) finish = choice.finish_reason;
        const reported = chunk.usage || (chunk.x_groq && chunk.x_groq.usage);
        if (reported) usage = { input: count(reported.prompt_tokens), output: count(reported.completion_tokens) };
      });
      await request(adapter, `${base(config)}/chat/completions`, {
        headers: headers(config), config, signal, timeouts, onText: parser.push,
        body: JSON.stringify({
          model: needModel(config, adapter),
          messages: [{ role: preset.systemRole || 'system', content: system }, ...cleanMessages(messages)],
          stream: true,
          ...(preset.extra || {})
        })
      });
      parser.end();
      if (finish === 'content_filter' && !out.text) throw refused(adapter);
      if (!done && !finish) throw incomplete();
      return { text: out.text, usage, truncated: finish === 'length' };
    };

    adapter.test = async config => {
      const ids = await adapter.models(config);
      return reportModels(config, ids);
    };
    return adapter;
  }

  function reportModels(config, ids) {
    const model = String(config.model || '').trim();
    if (!ids.length) return { ok: true, models: ids, message: 'Connected. The server listed no models, so type the name yourself.' };
    if (!model) return { ok: true, models: ids, message: `Connected. Choose one of ${ids.length} models.` };
    /* Aliases such as "name" for "name:latest" or a dated snapshot count as present. */
    if (!ids.some(id => id === model || id === `${model}:latest` || id.startsWith(`${model}-20`))) return { ok: false, models: ids, message: `Connected, but "${model}" is not in the model list. Choose one from the list.` };
    return { ok: true, models: ids, message: 'Connected. The model is available.' };
  }

  /* ============================================================
     ANTHROPIC MESSAGES API
     ============================================================ */

  const ANTHROPIC_URL = 'https://api.anthropic.com';
  const ANTHROPIC_VERSION = '2026-10-21';
  /* Models that accept the server-side fallback field, which retries a declined request on another model. */
  const ANTHROPIC_FALLBACK = /^claude-(?:(?:fable|mythos)-5(?:-[12])?|opus-5(?:-[56])?|sonnet-5-[56])$/;

  const anthropic = {
    id: 'anthropic',
    label: 'Anthropic (Claude)',
    kind: 'remote',
    needsKey: true,
    about: 'Claude models through the Anthropic API.',
    fields: [
      keyField('Billed to your own Anthropic account.'),
      modelField('claude-opus-5-6'),
      { key: 'effort', label: 'Thinking effort', type: 'select', default: '', options: [['', 'Model default'], ['low', 'Low: quicker replies'], ['medium', 'Medium'], ['high', 'High: slower, more careful']], help: 'Older models may not accept this setting.' },
      { ...urlField(ANTHROPIC_URL, 'Change this only if you run a proxy that holds the key for you.'), advanced: true }
    ],
    endpoint: config => String((config && config.baseUrl) || ANTHROPIC_URL),
    headers(config) {
      const key = checkKey(config.key, 'Anthropic');
      return {
        'anthropic-version': ANTHROPIC_VERSION,
        'anthropic-dangerous-direct-browser-access': 'true',
        ...(key ? { 'x-api-key': key } : {})
      };
    },
    async models(config = {}, options = {}) {
      const data = await request(anthropic, `${checkUrl(anthropic.endpoint(config), anthropic.label)}/v1/models?limit=100`, { ...options, method: 'GET', headers: anthropic.headers(config), config });
      return (data.data || []).map(item => item.id).filter(Boolean);
    },
    async stream({ system, messages, signal, config = {}, onDelta, timeouts }) {
      const out = collector(onDelta);
      const usage = { input: 0, output: 0 };
      let stopReason = '';
      let done = false;
      const model = needModel(config, anthropic);
      const fallback = ANTHROPIC_FALLBACK.test(model);
      const parser = createSSEParser(({ data }) => {
        const event = parseJson(data);
        if (event.type === 'message_start' && event.message && event.message.usage) usage.input = count(event.message.usage.input_tokens);
        else if (event.type === 'content_block_delta' && event.delta && event.delta.type === 'text_delta') out.add(event.delta.text);
        else if (event.type === 'message_delta') {
          if (event.delta && event.delta.stop_reason) stopReason = event.delta.stop_reason;
          if (event.usage) usage.output = count(event.usage.output_tokens);
        } else if (event.type === 'message_stop') done = true;
        else if (event.type === 'error') {
          const status = { overloaded_error: 529, rate_limit_error: 429, authentication_error: 401, not_found_error: 404 }[event.error && event.error.type] || 500;
          throw httpError(status, data, anthropic, config);
        }
      });
      await request(anthropic, `${checkUrl(anthropic.endpoint(config), anthropic.label)}/v1/messages`, {
        headers: { ...anthropic.headers(config), 'Content-Type': 'application/json', ...(fallback ? { 'anthropic-beta': 'server-side-fallback-2026-07-01' } : {}) },
        config, signal, timeouts, onText: parser.push,
        body: JSON.stringify({
          model,
          max_tokens: 16000,
          system,
          messages: cleanMessages(messages),
          stream: true,
          ...(config.effort ? { output_config: { effort: config.effort } } : {}),
          ...(fallback ? { fallbacks: 'default' } : {})
        })
      });
      parser.end();
      /* After a refusal no model answered, so any text that already arrived is discarded. */
      if (stopReason === 'refusal') throw refused(anthropic);
      if (!done && !stopReason) throw incomplete();
      return { text: out.text, usage, truncated: stopReason === 'max_tokens' };
    },
    async test(config) { return reportModels(config, await anthropic.models(config)); }
  };

  /* ============================================================
     GOOGLE GEMINI
     ============================================================ */

  const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta';
  const GEMINI_REFUSALS = /^(SAFETY|RECITATION|BLOCKLIST|PROHIBITED_CONTENT|SPII)$/;

  const gemini = {
    id: 'gemini',
    label: 'Google Gemini',
    kind: 'remote',
    needsKey: true,
    about: 'Gemini models through the Gemini API.',
    fields: [keyField('Create one in Google AI Studio.'), modelField('gemini-3.8-flash')],
    endpoint: () => GEMINI_URL,
    headers(config) {
      const key = checkKey(config.key, 'Google Gemini');
      return key ? { 'x-goog-api-key': key } : {};
    },
    async models(config = {}, options = {}) {
      const data = await request(gemini, `${GEMINI_URL}/models?pageSize=1000`, { ...options, method: 'GET', headers: gemini.headers(config), config });
      return sortIds((data.models || [])
        .filter(item => !item.supportedGenerationMethods || item.supportedGenerationMethods.includes('generateContent'))
        .map(item => String(item.name || '').replace(/^models\//, '')));
    },
    async stream({ system, messages, signal, config = {}, onDelta, timeouts }) {
      const out = collector(onDelta);
      let usage = null;
      let finish = '';
      let blocked = false;
      const parser = createSSEParser(({ data }) => {
        const chunk = parseJson(data);
        if (chunk.error) throw httpError(Number(chunk.error.code) || 500, data, gemini, config);
        if (chunk.promptFeedback && chunk.promptFeedback.blockReason) blocked = true;
        const candidate = chunk.candidates && chunk.candidates[0];
        const parts = (candidate && candidate.content && candidate.content.parts) || [];
        parts.forEach(part => { if (!part.thought) out.add(part.text); });
        if (candidate && candidate.finishReason) finish = candidate.finishReason;
        if (chunk.usageMetadata) usage = { input: count(chunk.usageMetadata.promptTokenCount), output: count(chunk.usageMetadata.candidatesTokenCount) + count(chunk.usageMetadata.thoughtsTokenCount) };
      });
      const model = needModel(config, gemini).replace(/^models\//, '');
      await request(gemini, `${GEMINI_URL}/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, {
        headers: { ...gemini.headers(config), 'Content-Type': 'application/json' },
        config, signal, timeouts, onText: parser.push,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: cleanMessages(messages).map(({ role, content }) => ({ role: role === 'assistant' ? 'model' : 'user', parts: [{ text: content }] }))
        })
      });
      parser.end();
      if (blocked || GEMINI_REFUSALS.test(finish)) throw refused(gemini);
      if (!finish) throw incomplete();
      return { text: out.text, usage, truncated: finish === 'MAX_TOKENS' };
    },
    async test(config) { return reportModels({ ...config, model: String(config.model || '').replace(/^models\//, '') }, await gemini.models(config)); }
  };

  /* ============================================================
     OLLAMA
     ============================================================ */

  const OLLAMA_URL = 'http://localhost:11434';

  const ollama = {
    id: 'ollama',
    label: 'Ollama',
    kind: 'local',
    needsKey: false,
    about: 'Open models that run on your own computer.',
    fields: [
      urlField(OLLAMA_URL, 'If the connection fails, allow this site through OLLAMA_ORIGINS and restart Ollama.'),
      modelField('', 'Load the list to see the models you have pulled.')
    ],
    endpoint: config => String((config && config.baseUrl) || OLLAMA_URL),
    async models(config = {}, options = {}) {
      const data = await request(ollama, `${checkUrl(ollama.endpoint(config), ollama.label)}/api/tags`, { ...options, method: 'GET', config });
      return sortIds((data.models || []).map(item => item.name || item.model));
    },
    async stream({ system, messages, signal, config = {}, onDelta, timeouts }) {
      const out = collector(onDelta);
      let last = null;
      const parser = createNDJSONParser(chunk => {
        if (chunk.error) throw httpError(/not found/i.test(chunk.error) ? 404 : 500, JSON.stringify(chunk), ollama, config);
        if (chunk.message) out.add(chunk.message.content);
        if (chunk.done) last = chunk;
      });
      await request(ollama, `${checkUrl(ollama.endpoint(config), ollama.label)}/api/chat`, {
        headers: { 'Content-Type': 'application/json' }, config, signal, timeouts, onText: parser.push,
        body: JSON.stringify({ model: needModel(config, ollama), messages: [{ role: 'system', content: system }, ...cleanMessages(messages)], stream: true })
      });
      parser.end();
      if (!last) throw incomplete();
      return { text: out.text, usage: { input: count(last.prompt_eval_count), output: count(last.eval_count) }, truncated: last.done_reason === 'length' };
    },
    async test(config) {
      const ids = await ollama.models(config);
      if (!ids.length) return { ok: false, models: ids, message: 'Ollama is running but has no models yet. Pull one first, for example with "ollama pull".' };
      return reportModels(config, ids);
    }
  };

  /* ============================================================
     IN-BROWSER MODEL HOOK (window.TutorWebLLM)
     ============================================================ */

  const webllm = {
    id: 'webllm',
    label: 'Model in this browser',
    kind: 'device',
    needsKey: false,
    about: 'A model that runs in this page through WebGPU, supplied by an extension of the site.',
    fields: [modelField('', 'The first use may download a large model file.')],
    available: () => Boolean(win.TutorWebLLM && typeof win.TutorWebLLM.chat === 'function'),
    endpoint: () => '',
    async models() {
      const engine = win.TutorWebLLM;
      return engine && typeof engine.models === 'function' ? sortIds(await engine.models()) : [];
    },
    async stream({ system, messages, signal, config = {}, onDelta }) {
      if (!webllm.available()) throw new TutorError('model', 'No in-browser model is loaded on this page.');
      const out = collector(onDelta);
      try {
        const result = await win.TutorWebLLM.chat({ model: config.model || '', messages: [{ role: 'system', content: system }, ...cleanMessages(messages)], signal, onDelta: out.add });
        if (signal && signal.aborted) throw new TutorError('aborted', 'Stopped.');
        const text = out.text || (result && result.text) || '';
        if (!out.text && text && onDelta) onDelta(text);
        return { text, usage: (result && result.usage) || null, truncated: false };
      } catch (error) { throw toTutorError(error, config); }
    },
    async test(config) { return reportModels(config, await webllm.models()); }
  };

  /* ============================================================
     GUIDED HINTS (NO AI)
     A scripted Socratic ladder over the lesson's own material.
     ============================================================ */

  const INTENTS = [
    ['solution', /\b(full|whole|complete|worked)\s+(solution|answer|explanation)\b|\bshow\b.*\b(solution|answer|walkthrough|steps)\b|\bgive\b.*\banswer\b|\bi give up\b/i],
    ['mistake', /\b(mistake|wrong|error|incorrect|last (attempt|answer))\b/i],
    ['limits', /\b(limiting|limit(ing)? case|extreme|special case|sanity|dimension|units?|symmetry)\b/i],
    ['hint', /\b(hint|stuck|help|clue|next step|where do i (start|begin)|don'?t know)\b/i],
    ['why', /^\s*why\b|\bwhy (does|is|do|are|would|should)\b|\bwhat makes\b/i],
    ['question', /\b(ask me|quiz|test me|question me|check my understanding)\b/i]
  ];
  const DEFINE = /\b(what (is|are|does)|define|meaning of|definition of)\b/i;
  const intentOf = text => (INTENTS.find(([, pattern]) => pattern.test(text)) || ['reply'])[0];

  const CHECKS = {
    physics: [
      'Write the dimensions of every term. Do both sides match, and does each sum add like quantities?',
      'Let one quantity go to zero. Which simpler, familiar law should come back?',
      'Let one quantity grow without limit. Should the result grow, vanish, or settle? Say why before you compute.',
      'Reverse the sign of a coordinate, or swap two equivalent bodies. Should the answer change?'
    ],
    finance: [
      'Set the volatility or the interest rate to zero. What should the value become without any formula?',
      'Shrink the time horizon to zero. Which value must the result approach?',
      'Double every amount of money. Which parts of the answer should double, and which should stay fixed?'
    ],
    probability: [
      'Does the result stay between 0 and 1 for every allowed input?',
      'Make one event certain, then impossible. What must the answer become in each case?',
      'Do the probabilities of all separate outcomes add to 1?'
    ],
    geometry: [
      'Flatten the figure until one angle or side becomes zero. What should the formula give?',
      'Make the figure as symmetric as possible. Which quantities must then be equal?',
      'Double every length. A length should double and an area should grow by a factor of 4. Does yours?'
    ],
    mathematics: [
      'Try the smallest case that still makes sense, such as $0$ or $1$. Does the statement hold there?',
      'Try a very large input. Which term controls the result, and does your answer agree?',
      'Change the sign of the input. Should the result keep its sign, flip it, or lose its meaning?'
    ]
  };

  const sentences = text => String(text || '').split(/(?<=[.!?])\s+(?=[A-Z$(])/).map(part => part.trim()).filter(Boolean);
  const cap = (text, max) => (win.TutorContext ? win.TutorContext.clip(text, max) : String(text || '').slice(0, max));
  const pick = (items, n) => items[((n % items.length) + items.length) % items.length];

  function guidedReply(messages, context) {
    const turns = (messages || []).filter(message => message.role === 'user');
    const asked = String((turns[turns.length - 1] || {}).content || '');
    const intent = intentOf(asked);
    const local = context && context.local;
    const before = pattern => turns.slice(0, -1).filter(turn => intentOf(turn.content) === pattern).length;

    /* "What is a limit?" names a glossary term even though "limit" also names a check. */
    const entry = lookUp(asked, context);
    if (entry) return { kind: 'define', text: entry };
    if (!local) {
      return { kind: 'start', text: 'I work from the lesson you have open, and none is open right now. Open a lesson and ask again. You can also ask "What is a derivative?" or name any other glossary term.' };
    }
    const ladder = context.hintsGiven || 0;
    switch (intent) {
      case 'question': return { kind: 'question', text: diagnostic(local, before('question')) };
      case 'hint': return hint(local, ladder);
      case 'limits': return { kind: 'limits', text: limitCheck(local, before('limits')) };
      case 'why': return { kind: 'why', text: whyReply(local) };
      case 'mistake': return { kind: 'mistake', text: mistakeReply(local, context.attempts || []) };
      case 'solution': return { kind: 'solution', text: solutionReply(local) };
      default: return { kind: 'reply', text: replyToAnswer(local, messages, before('reply')) };
    }
  }

  function lookUp(asked, context) {
    const glossary = win.MathGlossary;
    if (!glossary || typeof glossary.findEntry !== 'function' || !DEFINE.test(asked)) return '';
    const term = asked.replace(/[?.!]+\s*$/, '').replace(/^.*\b(?:what (?:is|are|does)|define|meaning of|definition of)\s+/i, '').replace(/^(?:an?|the)\s+/i, '').replace(/\s+mean$/i, '').trim();
    const home = context && context.moduleId;
    const entry = term && (glossary.findEntry(term, home) || glossary.findEntry(term.replace(/s$/, ''), home));
    if (!entry) return '';
    return [
      `**${entry.term}.** ${entry.plain}`,
      entry.formal && `Formally: ${entry.formal}`,
      entry.example && `Example: ${entry.example}`,
      entry.contrast ? `Do not confuse it with a neighbour: ${entry.contrast}` : '',
      'Can you give a case that almost fits this meaning but fails?'
    ].filter(Boolean).join('\n\n');
  }

  function diagnostic(local, n) {
    const options = [];
    if (local.question) options.push('Before you answer the card, say it in your own words: what is given, and what must you find?');
    local.recall.slice(0, 6).forEach(item => options.push(item.front));
    if (local.hypotheses.length) options.push(`The statement rests on this: ${local.hypotheses.join('; ')}. Which condition would you drop first, and what breaks?`);
    if (local.definitions[0]) options.push(`State the meaning of **${local.definitions[0].term}** without using the word itself. Then give one example that fits and one that does not.`);
    if (local.exercise) options.push(`${local.exercise.question}\n\n${local.exercise.options.map(option => `- ${option}`).join('\n')}\n\nSay which one you choose and why.`);
    return options.length ? pick(options, n) : 'What do you already know about this topic, and where does it stop making sense?';
  }

  function hint(local, given) {
    const level = given + 1;
    const definition = local.definitions[0];
    const lessonHint = local.hint || (local.question ? '' : local.exercise ? local.exercise.hint : '');
    const label = `**Hint ${Math.min(level, 4)} of 4.** `;
    if (level === 1) {
      return { kind: 'hint', text: `${label}Start with the target. What exactly must you find, and which facts are given?${definition ? ` One word carries most of the weight here: **${definition.term}**. Can you say what it means?` : ''}` };
    }
    if (level === 2) {
      const idea = definition
        ? `The idea to use is **${definition.term}**${definition.symbol ? ` (${definition.symbol})` : ''}: ${cap(definition.statement, 320)}`
        : `The lesson suggests this order of work: ${cap(local.stuck[0] || 'name the objects, then write one relation between them.', 320)}`;
      return { kind: 'hint', text: `${label}${idea}\n\nWhich given fact matches a part of that statement?` };
    }
    if (level === 3) {
      const source = local.question || !local.exercise ? '' : `For the practice question "${cap(local.exercise.question, 200)}": `;
      const step = lessonHint || local.stuck[1] || local.stuck[0] || 'Write the relation with symbols first. Put numbers in only at the end.';
      return { kind: 'hint', text: `${label}${source}${cap(step, 420)}\n\nWrite the first line that follows from this.` };
    }
    if (level === 4) return { kind: 'hint', text: `${label}${partialSolution(local)}\n\nThe last step is yours. What do you get?` };
    return { kind: 'hint', text: 'You have seen all four hints. Write down your best attempt, even a rough one. If you want the worked answer now, ask me to show the full solution.' };
  }

  function partialSolution(local) {
    if (local.steps.length > 1) return `Here is the argument up to its last step:\n\n${local.steps.slice(0, -1).map((step, i) => `${i + 1}. ${cap(step, 220)}`).join('\n')}`;
    const parts = sentences(local.reveal || (local.question ? '' : local.exercise && local.exercise.explanation));
    if (parts.length > 1) return `The reasoning starts like this: ${cap(parts.slice(0, Math.max(1, Math.floor(parts.length / 2))).join(' '), 420)}`;
    if (local.stuck.length) return `Follow the lesson's order of work:\n\n${local.stuck.slice(0, 4).map((step, i) => `${i + 1}. ${cap(step, 200)}`).join('\n')}`;
    return 'Write every given fact as an equation, then combine two of them so that one unknown disappears.';
  }

  function limitCheck(local, n) {
    const tests = local.tests;
    if (tests.length && n % 2 === 1) {
      const test = pick(tests, (n - 1) / 2);
      return `Compare your prediction with the lesson.\n\n**${test.name}:** ${test.result}\n\nIf you predicted something else, which assumption led you there?`;
    }
    if (tests.length) return `Test the result on a case you can foresee.\n\n**${pick(tests, n / 2).name}.** What should happen here? Predict first, then ask me for another check to compare.`;
    return `${pick(CHECKS[local.subject] || CHECKS.mathematics, n)}\n\nPredict first, then compute. A mismatch tells you where to look.`;
  }

  function whyReply(local) {
    /* The card's own explanation would give the answer away, so it waits until the card is solved. */
    const reason = local.solved && local.reveal ? cap(local.reveal, 480) : local.hypotheses.length
      ? `The claim holds under these conditions: ${local.hypotheses.join('; ')}.`
      : cap(local.why, 480) || (local.definitions[0] ? `It follows from the meaning of **${local.definitions[0].term}**: ${cap(local.definitions[0].statement, 320)}` : '');
    const why = local.recall.find(item => /^why\b/i.test(item.front));
    return [reason, why ? `Test yourself: ${why.front}` : 'Which single step would fail if you removed one condition?'].filter(Boolean).join('\n\n');
  }

  function mistakeReply(local, attempts) {
    const last = [...attempts].reverse().find(item => item.correct === false);
    if (!last) {
      return `I have no missed answer on record for this card.${local.commonError ? ` A slip many people make here: ${cap(local.commonError, 420)}` : ''}\n\nTell me the line you are unsure about, and check it against the definition.`;
    }
    return [
      last.given ? `You answered: ${last.given}.` : 'Your last answer did not match.',
      last.feedback || (local.commonError ? `A common slip here: ${cap(local.commonError, 360)}` : 'The lesson has no specific note on that answer.'),
      'Go back to the first line where that idea entered. What did you assume there, and is it given?'
    ].join('\n\n');
  }

  function solutionReply(local) {
    const exercise = local.question ? null : local.exercise;
    const steps = local.steps.length ? local.steps.map((step, i) => `${i + 1}. ${step}`).join('\n') : '';
    const answer = local.answer || (exercise && exercise.answer) || '';
    const reveal = local.reveal || (exercise && exercise.explanation) || '';
    if (!steps && !answer && !reveal) return 'This card asks for no answer, so there is no solution to show. Ask me a question about it, or move on to the next card.';
    return [
      exercise && `Practice question: ${exercise.question}`,
      steps,
      answer && `**Answer:** ${answer}`,
      reveal,
      'Now cover this and say the key step in one sentence. If you cannot, that step is the one to study.'
    ].filter(Boolean).join('\n\n');
  }

  function replyToAnswer(local, messages, n) {
    const previous = [...messages].reverse().find(message => message.role === 'assistant');
    const card = previous && local.recall.find(item => item.front && previous.content.includes(item.front));
    if (card) return `Compare yours with the lesson's answer:\n\n${card.back}\n\nWhat did yours leave out, and what did it add?`;
    if (n === 0) return `I run on scripted hints, so I cannot judge free text. You can judge it yourself with one check.\n\n${pick(CHECKS[local.subject] || CHECKS.mathematics, 0)}`;
    return `${pick(CHECKS[local.subject] || CHECKS.mathematics, n)}\n\nIf your answer passes, submit it on the card. If it fails, ask me for a hint.`;
  }

  /** Delivers scripted text in small pieces so that it reads like any other streamed reply. */
  async function deliver(text, { onDelta, signal, pace }) {
    const pieces = text.match(/\S+\s*|\s+/g) || [];
    for (let i = 0; i < pieces.length; i += 4) {
      if (signal && signal.aborted) throw new TutorError('aborted', 'Stopped.');
      if (onDelta) onDelta(pieces.slice(i, i + 4).join(''));
      if (pace) await new Promise(resolve => setTimeout(resolve, pace));
    }
  }

  const guided = {
    id: 'guided',
    label: 'Guided hints (no AI)',
    kind: 'device',
    needsKey: false,
    about: "Uses the lesson's own hints, definitions, and checks. No account, no key, no network.",
    fields: [],
    endpoint: () => '',
    async stream({ messages, signal, config = {}, onDelta, context }) {
      const reply = guidedReply(messages, context || (win.TutorContext ? win.TutorContext.build() : null));
      await deliver(reply.text, { onDelta, signal, pace: config.pace });
      return { text: reply.text, usage: null, truncated: false, kind: reply.kind };
    },
    async test() { return { ok: true, models: [], message: 'Ready. Guided hints need no connection.' }; }
  };

  /* ============================================================
     MOCK (tests and contributors)
     ============================================================ */

  const mock = {
    id: 'mock',
    label: 'Mock provider',
    kind: 'device',
    hidden: true,
    needsKey: false,
    about: 'Replays a fixed reply. For tests and interface work.',
    fields: [
      { key: 'reply', label: 'Reply', type: 'text', placeholder: '', default: 'Take $f(x) = x^2$. What is $f\'(3)$, and how do you know?', help: 'Sent back for every message.' },
      { key: 'fail', label: 'Fail with status', type: 'text', placeholder: '429', default: '', help: 'An HTTP status, "offline", or empty.' }
    ],
    endpoint: () => '',
    calls: [],
    async stream({ system, messages, signal, config = {}, onDelta }) {
      mock.calls.push({ system, messages: cleanMessages(messages) });
      if (config.fail) throw config.fail === 'offline' ? new TutorError('offline', 'You are offline. Guided hints still work without a connection.') : httpError(Number(config.fail), '', mock, config);
      const text = config.reply || mock.fields[0].default;
      await deliver(text, { onDelta, signal, pace: Number(config.pace) || 0 });
      return { text, usage: { input: 1, output: 1 }, truncated: false };
    },
    async test(config = {}) { return config.fail ? { ok: false, models: [], message: 'The mock is set to fail.' } : { ok: true, models: ['mock-1'], message: 'Connected.' }; }
  };

  /* ============================================================
     REGISTRY
     ============================================================ */

  function register(adapter) {
    if (!adapter || !/^[a-z0-9][a-z0-9-]*$/.test(adapter.id || '')) throw new Error('A tutor adapter needs an id made of lowercase letters, digits, and dashes.');
    if (typeof adapter.stream !== 'function') throw new Error(`Tutor adapter "${adapter.id}" needs a stream() function.`);
    adapters.set(adapter.id, { label: adapter.id, kind: 'remote', needsKey: false, fields: [], ...adapter });
    return adapters.get(adapter.id);
  }

  const get = id => adapters.get(id) || null;
  const list = ({ includeHidden = false } = {}) => [...adapters.values()].filter(adapter => (includeHidden || !adapter.hidden) && (!adapter.available || adapter.available()));

  /** Fills missing values from the field defaults. */
  function withDefaults(adapter, config = {}) {
    const out = {};
    for (const field of adapter.fields) out[field.key] = config[field.key] == null || config[field.key] === '' ? field.default || '' : config[field.key];
    return { ...config, ...out };
  }

  /** Where messages go: { place: 'device' | 'computer' | 'network' | 'remote', host }. */
  function destination(adapter, config = {}) {
    const url = adapter.endpoint ? adapter.endpoint(config) : '';
    if (adapter.kind === 'device') return { place: 'device', host: '' };
    const parts = parseUrl(url);
    const host = parts ? parts.host + parts.port : '';
    if (parts && isLocalHost(parts.host)) return { place: 'computer', host };
    if (parts && isPrivateHost(parts.host)) return { place: 'network', host };
    return { place: 'remote', host };
  }

  /** A proxy at a custom address may hold the key itself, so a key is required only for the default address. */
  function missing(adapter, config = {}) {
    const full = withDefaults(adapter, config);
    const urlSpec = adapter.fields.find(field => field.key === 'baseUrl');
    if (urlSpec && !full.baseUrl) return 'baseUrl';
    if (adapter.needsKey && !full.key && (!urlSpec || full.baseUrl === urlSpec.default)) return 'key';
    if (adapter.fields.some(field => field.key === 'model') && adapter.kind !== 'device' && !full.model) return 'model';
    return '';
  }

  [
    guided, mock, anthropic,
    openAICompatible({ id: 'openai', label: 'OpenAI', kind: 'remote', needsKey: true, baseUrl: 'https://api.openai.com/v1', model: 'gpt-6-luna', systemRole: 'developer', extra: { max_completion_tokens: 16000, stream_options: { include_usage: true } }, about: 'GPT models through the OpenAI API.' }),
    gemini,
    openAICompatible({ id: 'openrouter', label: 'OpenRouter', kind: 'remote', needsKey: true, baseUrl: 'https://openrouter.ai/api/v1', about: 'One key for many model makers.' }),
    openAICompatible({ id: 'groq', label: 'Groq', kind: 'remote', needsKey: true, baseUrl: 'https://api.groq.com/openai/v1', about: 'Open models on fast hosted hardware.' }),
    openAICompatible({ id: 'together', label: 'Together AI', kind: 'remote', needsKey: true, baseUrl: 'https://api.together.xyz/v1', about: 'Hosted open models.' }),
    ollama,
    openAICompatible({ id: 'lmstudio', label: 'LM Studio', kind: 'local', baseUrl: 'http://localhost:1234/v1', urlHelp: 'Turn on "Enable CORS" in the LM Studio server settings.', about: 'Open models that run on your own computer.' }),
    openAICompatible({ id: 'vllm', label: 'vLLM', kind: 'local', baseUrl: 'http://localhost:8000/v1', urlHelp: 'Start the server with --allowed-origins and the address of this site.', about: 'A model server you run yourself.' }),
    openAICompatible({ id: 'custom', label: 'Custom server', kind: 'remote', baseUrl: '', urlHelp: 'Any server with an OpenAI-style /chat/completions route.', about: 'Any OpenAI-compatible address.' }),
    webllm
  ].forEach(register);

  const TutorProviders = {
    register, get, list, withDefaults, destination, missing, request, redact, checkUrl, checkKey,
    openAICompatible, createSSEParser, createNDJSONParser, TutorError, toTutorError, guidedReply, KEY_PATTERNS
  };
  if (typeof window !== 'undefined') window.TutorProviders = TutorProviders;
})();
