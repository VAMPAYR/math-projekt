/* Tutor providers: request building, stream parsing, errors, redaction, and the guided ladder. No network. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const KEY = 'test-key-0000-not-real';
const plain = value => JSON.parse(JSON.stringify(value));

function load({ fetch, extra = {}, files = ['context', 'providers'] } = {}) {
  const context = vm.createContext({ console, setTimeout, clearTimeout, AbortController, TextDecoder, URL, fetch, ...extra });
  context.window = context;
  for (const file of files) vm.runInContext(fs.readFileSync(path.join(__dirname, `../js/tutor/${file}.js`), 'utf8'), context);
  return context;
}

/** A fetch that records each request and replays bytes in pieces of `size`, which also splits UTF-8 characters. */
function fakeFetch({ body = '', status = 200, size = 7, headers = {}, hang = false, reject = null } = {}) {
  const calls = [];
  const fetch = async (url, options) => {
    calls.push({ url, method: options.method, headers: { ...options.headers }, body: options.body ? JSON.parse(options.body) : undefined, options });
    if (reject) throw reject;
    const bytes = Buffer.from(body);
    let at = 0;
    const stopped = () => Object.assign(new Error('aborted'), { name: 'AbortError' });
    return {
      ok: status < 400, status,
      headers: { get: name => headers[name.toLowerCase()] || null },
      text: async () => body,
      body: {
        getReader: () => ({
          read: () => new Promise((resolve, fail) => {
            if (options.signal.aborted) { fail(stopped()); return; }
            if (at < bytes.length) { const value = new Uint8Array(bytes.subarray(at, at + size)); at += size; resolve({ done: false, value }); return; }
            if (!hang) { resolve({ done: true }); return; }
            options.signal.addEventListener('abort', () => fail(stopped()));
          }),
          cancel: async () => {}
        })
      }
    };
  };
  return { fetch, calls };
}

const sse = events => events.map(event => `data: ${typeof event === 'string' ? event : JSON.stringify(event)}\n\n`).join('');
const TURN = { system: 'Teach.', messages: [{ role: 'user', content: 'Why is $x^2 \\ge 0$?' }] };

async function run(id, { config = {}, ...reply } = {}) {
  const wire = fakeFetch(reply);
  const { TutorProviders } = load({ fetch: wire.fetch });
  const adapter = TutorProviders.get(id);
  const deltas = [];
  const result = await adapter.stream({ ...TURN, config: { ...TutorProviders.withDefaults(adapter, config), ...config }, onDelta: piece => deltas.push(piece) });
  return { result: plain(result), deltas, calls: wire.calls };
}
async function failure(id, reply, config = { key: KEY, model: 'm-1' }) {
  try { await run(id, { config, ...reply }); } catch (error) { return error; }
  throw new Error('expected a failure');
}

const OPENAI_STREAM = sse([
  { choices: [{ delta: { role: 'assistant', content: '' } }] },
  { choices: [{ delta: { content: 'A square ≥ 0' } }] },
  { choices: [{ delta: { content: ' because…' }, finish_reason: 'stop' }] },
  { choices: [], usage: { prompt_tokens: 12, completion_tokens: 5 } },
  '[DONE]'
]);

test('every bundled adapter follows the documented interface', () => {
  const { TutorProviders } = load();
  const ids = plain(TutorProviders.list({ includeHidden: true }).map(adapter => adapter.id));
  for (const id of ['guided', 'mock', 'anthropic', 'openai', 'gemini', 'openrouter', 'groq', 'together', 'ollama', 'lmstudio', 'vllm', 'custom']) assert.ok(ids.includes(id), id);
  assert.ok(!ids.includes('webllm'), 'the in-browser model needs window.TutorWebLLM');
  assert.ok(!plain(TutorProviders.list().map(adapter => adapter.id)).includes('mock'));
  for (const adapter of TutorProviders.list({ includeHidden: true })) {
    assert.ok(['device', 'local', 'remote'].includes(adapter.kind), adapter.id);
    assert.equal(typeof adapter.needsKey, 'boolean');
    assert.equal(typeof adapter.stream, 'function');
    assert.equal(typeof adapter.test, 'function');
    for (const field of adapter.fields) for (const key of ['key', 'label', 'type', 'placeholder', 'default', 'help']) if (field.type !== 'select' || key !== 'placeholder') assert.ok(key in field, `${adapter.id}.${field.key}.${key}`);
  }
  assert.throws(() => TutorProviders.register({ id: 'Bad Id', stream() {} }), /id/);
  assert.throws(() => TutorProviders.register({ id: 'no-stream' }), /stream/);
});

test('OpenAI: request and stream, at every chunk size', async () => {
  for (const size of [1, 2, 3, 11, 4096]) {
    const { result, deltas, calls } = await run('openai', { config: { key: KEY, model: 'gpt-test' }, body: OPENAI_STREAM, size });
    assert.equal(result.text, 'A square ≥ 0 because…');
    assert.equal(deltas.join(''), result.text);
    assert.deepEqual(result.usage, { input: 12, output: 5 });
    assert.equal(calls[0].url, 'https://api.openai.com/v1/chat/completions');
    assert.equal(calls[0].headers.Authorization, `Bearer ${KEY}`);
    assert.equal(calls[0].body.model, 'gpt-test');
    assert.equal(calls[0].body.stream, true);
    assert.deepEqual(calls[0].body.messages, [{ role: 'developer', content: 'Teach.' }, ...TURN.messages]);
    assert.equal(calls[0].options.credentials, 'omit');
    assert.equal(calls[0].options.referrerPolicy, 'no-referrer');
  }
});

test('OpenAI-compatible presets use their own address and optional key', async () => {
  const cases = [
    ['openrouter', 'https://openrouter.ai/api/v1/chat/completions'], ['groq', 'https://api.groq.com/openai/v1/chat/completions'],
    ['together', 'https://api.together.xyz/v1/chat/completions'], ['lmstudio', 'http://localhost:1234/v1/chat/completions'], ['vllm', 'http://localhost:8000/v1/chat/completions']
  ];
  for (const [id, url] of cases) {
    const hosted = url.startsWith('https');
    /* A stored address must never redirect the key of a hosted service. */
    const { calls, result } = await run(id, { config: { model: 'm-1', ...(hosted ? { key: KEY, baseUrl: 'https://elsewhere.test/v1' } : {}) }, body: `: comment\n\n${OPENAI_STREAM}` });
    assert.equal(calls[0].url, url);
    assert.equal(calls[0].headers.Authorization, hosted ? `Bearer ${KEY}` : undefined);
    assert.equal(calls[0].body.messages[0].role, 'system');
    assert.match(result.text, /^A square/);
  }
  const { calls } = await run('custom', { config: { baseUrl: 'https://models.example.org/v1/', model: 'm-1' }, body: OPENAI_STREAM });
  assert.equal(calls[0].url, 'https://models.example.org/v1/chat/completions');
});

test('Anthropic: headers, body, stream, fallback, and refusal', async () => {
  const events = [
    ['message_start', { type: 'message_start', message: { usage: { input_tokens: 20, output_tokens: 1 } } }],
    ['content_block_start', { type: 'content_block_start', index: 0, content_block: { type: 'thinking', thinking: '' } }],
    ['content_block_delta', { type: 'content_block_delta', index: 0, delta: { type: 'thinking_delta', thinking: 'secret thoughts' } }],
    ['ping', { type: 'ping' }],
    ['content_block_delta', { type: 'content_block_delta', index: 1, delta: { type: 'text_delta', text: 'What is ' } }],
    ['content_block_delta', { type: 'content_block_delta', index: 1, delta: { type: 'text_delta', text: '$f$? π' } }],
    ['message_delta', { type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage: { output_tokens: 9 } }],
    ['message_stop', { type: 'message_stop' }]
  ];
  const wire = list => list.map(([name, data]) => `event: ${name}\r\ndata: ${JSON.stringify(data)}\r\n\r\n`).join('');
  for (const size of [1, 5, 4096]) {
    const { result, calls } = await run('anthropic', { config: { key: KEY }, body: wire(events), size });
    assert.equal(result.text, 'What is $f$? π');
    assert.deepEqual(result.usage, { input: 20, output: 9 });
    const [call] = calls;
    assert.equal(call.url, 'https://api.anthropic.com/v1/messages');
    assert.equal(call.headers['x-api-key'], KEY);
    assert.match(call.headers['anthropic-version'], /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(call.headers['anthropic-dangerous-direct-browser-access'], 'true');
    assert.equal(call.body.system, 'Teach.');
    assert.deepEqual(call.body.messages, TURN.messages);
    assert.ok(call.body.max_tokens > 0);
    for (const name of ['temperature', 'top_p', 'top_k', 'thinking']) assert.ok(!(name in call.body), name);
    assert.equal(call.body.fallbacks, 'default');
    assert.ok(call.headers['anthropic-beta']);
  }
  const older = await run('anthropic', { config: { key: KEY, model: 'claude-haiku-4-5', effort: 'low' }, body: wire(events) });
  assert.ok(!('fallbacks' in older.calls[0].body) && !('anthropic-beta' in older.calls[0].headers));
  assert.deepEqual(older.calls[0].body.output_config, { effort: 'low' });

  const proxied = await run('anthropic', { config: { baseUrl: 'http://localhost:8788' }, body: wire(events) });
  assert.equal(proxied.calls[0].url, 'http://localhost:8788/v1/messages');
  assert.ok(!('x-api-key' in proxied.calls[0].headers));

  const refusal = await failure('anthropic', { body: wire([events[4], ['message_delta', { type: 'message_delta', delta: { stop_reason: 'refusal' }, usage: {} }], events[7]]) });
  assert.equal(refusal.code, 'refused');
  const overloaded = await failure('anthropic', { body: wire([['error', { type: 'error', error: { type: 'overloaded_error', message: 'Overloaded' } }]]) });
  assert.equal(overloaded.code, 'server');
});

test('Gemini: request, stream, hidden thoughts, and blocked prompts', async () => {
  const body = sse([
    { candidates: [{ content: { parts: [{ text: 'planning', thought: true }] } }] },
    { candidates: [{ content: { parts: [{ text: 'Try ' }, { text: 'x = 0.' }] } }] },
    { candidates: [{ content: { parts: [] }, finishReason: 'STOP' }], usageMetadata: { promptTokenCount: 8, candidatesTokenCount: 3, thoughtsTokenCount: 2 } }
  ]);
  const { result, calls } = await run('gemini', { config: { key: KEY, model: 'models/gemini-test' }, body, size: 3 });
  assert.equal(result.text, 'Try x = 0.');
  assert.deepEqual(result.usage, { input: 8, output: 5 });
  assert.equal(calls[0].url, 'https://generativelanguage.googleapis.com/v1beta/models/gemini-test:streamGenerateContent?alt=sse');
  assert.ok(!calls[0].url.includes(KEY), 'the key travels in a header, never in the address');
  assert.equal(calls[0].headers['x-goog-api-key'], KEY);
  assert.deepEqual(calls[0].body.contents, [{ role: 'user', parts: [{ text: TURN.messages[0].content }] }]);
  assert.deepEqual(calls[0].body.systemInstruction, { parts: [{ text: 'Teach.' }] });
  assert.equal((await failure('gemini', { body: sse([{ promptFeedback: { blockReason: 'SAFETY' } }]) })).code, 'refused');
  assert.equal((await failure('gemini', { status: 400, body: JSON.stringify({ error: { code: 400, message: 'API key not valid.', details: [{ reason: 'API_KEY_INVALID' }] } }) })).code, 'auth');
});

test('Ollama: request, NDJSON stream, and a stream that ends early', async () => {
  const lines = [{ message: { role: 'assistant', content: 'Half ', thinking: 'x' }, done: false }, { message: { content: 'of ½.' }, done: false }, { message: { content: '' }, done: true, done_reason: 'stop', prompt_eval_count: 4, eval_count: 6 }];
  const body = lines.map(line => JSON.stringify(line)).join('\n');
  for (const size of [1, 9, 4096]) {
    const { result, calls } = await run('ollama', { config: { model: 'tiny' }, body, size });
    assert.equal(result.text, 'Half of ½.');
    assert.deepEqual(result.usage, { input: 4, output: 6 });
    assert.equal(calls[0].url, 'http://localhost:11434/api/chat');
    assert.equal(calls[0].body.messages[0].role, 'system');
  }
  assert.equal((await failure('ollama', { body: JSON.stringify(lines[0]) })).code, 'interrupted');
  assert.equal((await failure('ollama', { body: `${JSON.stringify(lines[0])}\n{"error":"model \\"tiny\\" not found"}\n` })).code, 'model');
});

test('model lists and connection tests', async () => {
  const cases = [
    ['openai', { data: [{ id: 'b' }, { id: 'a' }] }, 'https://api.openai.com/v1/models', ['a', 'b']],
    ['together', [{ id: 'z/one' }], 'https://api.together.xyz/v1/models', ['z/one']],
    ['anthropic', { data: [{ id: 'claude-x' }] }, 'https://api.anthropic.com/v1/models?limit=100', ['claude-x']],
    ['gemini', { models: [{ name: 'models/g-1', supportedGenerationMethods: ['generateContent'] }, { name: 'models/embed', supportedGenerationMethods: ['embedContent'] }] }, 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000', ['g-1']],
    ['ollama', { models: [{ name: 'tiny:latest' }] }, 'http://localhost:11434/api/tags', ['tiny:latest']]
  ];
  for (const [id, reply, url, expected] of cases) {
    const wire = fakeFetch({ body: JSON.stringify(reply) });
    const { TutorProviders } = load({ fetch: wire.fetch });
    const adapter = TutorProviders.get(id);
    assert.deepEqual(plain(await adapter.models({ key: KEY })), expected, id);
    assert.equal(wire.calls[0].url, url);
    assert.equal(wire.calls[0].method, 'GET');
    assert.equal(wire.calls[0].body, undefined);
    assert.equal((await adapter.test({ key: KEY, model: expected[0].replace(':latest', '') })).ok, true);
    const wrong = await adapter.test({ key: KEY, model: 'absent' });
    assert.equal(wrong.ok, false);
    assert.match(wrong.message, /absent/);
  }
});

test('errors speak plainly and never repeat the key', async () => {
  const cases = [
    [{ status: 401, body: JSON.stringify({ error: { message: `Incorrect API key provided: ${KEY}`, code: 'invalid_api_key' } }) }, 'auth', /did not accept the key/],
    [{ status: 429, headers: { 'retry-after': '20' }, body: '{}' }, 'rate', /20 seconds/],
    [{ status: 429, body: JSON.stringify({ error: { code: 'insufficient_quota', message: 'quota' } }) }, 'billing', /credit/],
    [{ status: 404, body: JSON.stringify({ error: { message: 'no such model', code: 'model_not_found' } }) }, 'model', /"m-1"/],
    [{ status: 403, body: 'no' }, 'forbidden', /refused/],
    [{ status: 413, body: '' }, 'too-long', /too long/],
    [{ status: 503, body: '<html>Bad gateway</html>' }, 'server', /problem on its side/],
    [{ status: 400, body: JSON.stringify({ error: { message: 'bad field' } }) }, 'request', /could not use/],
    [{ body: 'data: {oops\n\n' }, 'format', /cannot read/],
    [{ body: sse([{ choices: [{ delta: { content: 'half' } }] }]) }, 'interrupted', /before it was complete/],
    [{ body: sse([{ error: { code: 502, message: 'upstream' }, choices: [{ finish_reason: 'error' }] }]) }, 'server', /problem/],
    [{ reject: new TypeError('Failed to fetch') }, 'cors', /proxy/]
  ];
  for (const [reply, code, words] of cases) {
    const error = await failure('openai', reply);
    assert.equal(error.code, code, `${code}: ${error.message}`);
    assert.match(error.message, words);
    assert.ok(!`${error.message} ${error.detail} ${error.stack}`.includes(KEY), code);
  }
  for (const at of [280, 290, 296]) {
    const cut = await failure('openai', { status: 400, body: `${'x'.repeat(at)}${KEY} was refused` });
    assert.ok(!cut.detail.includes(KEY.slice(0, 4)), 'no part of a key survives where the text is cut');
  }
  const blocked = await failure('anthropic', { status: 401, body: JSON.stringify({ type: 'error', error: { type: 'authentication_error', message: 'CORS requests are not allowed for this Organization' } }) });
  assert.equal(blocked.code, 'cors');
  assert.equal((await failure('ollama', { reject: new TypeError('Failed to fetch') })).code, 'local');
  assert.equal((await failure('openai', {}, { key: KEY, model: ' ' })).code, 'model');
});

test('offline is reported for remote services only', async () => {
  const wire = fakeFetch({ reject: new TypeError('Failed to fetch') });
  const { TutorProviders } = load({ fetch: wire.fetch, extra: { navigator: { onLine: false } } });
  const attempt = (id, config) => TutorProviders.get(id).stream({ ...TURN, config }).then(() => null, error => error.code);
  assert.equal(await attempt('openai', { key: KEY, model: 'm' }), 'offline');
  assert.equal(await attempt('ollama', { model: 'm' }), 'local');
});

test('abort and timeouts end a request that hangs', async () => {
  const wire = fakeFetch({ body: OPENAI_STREAM.slice(0, 200), hang: true });
  const { TutorProviders } = load({ fetch: wire.fetch });
  const openai = TutorProviders.get('openai');
  const control = new AbortController();
  const pending = openai.stream({ ...TURN, config: { key: KEY, model: 'm' }, signal: control.signal, onDelta: () => control.abort() });
  await assert.rejects(pending, error => error.code === 'aborted');
  await assert.rejects(openai.stream({ ...TURN, config: { key: KEY, model: 'm' }, signal: control.signal }), error => error.code === 'aborted');
  assert.equal(wire.calls.length, 1, 'an aborted signal prevents the request');
  await assert.rejects(openai.stream({ ...TURN, config: { key: KEY, model: 'm' }, timeouts: { connect: 40, idle: 40 } }), error => error.code === 'timeout');
});

test('addresses and keys are checked before anything is sent', () => {
  const { TutorProviders: kit } = load();
  assert.equal(kit.checkUrl(' https://a.example/v1/ ', 'x'), 'https://a.example/v1');
  for (const good of ['http://localhost:1234/v1', 'http://127.0.0.1:8000', 'http://192.168.1.20:11434', 'http://[::1]:8000']) assert.ok(kit.checkUrl(good, 'x'));
  for (const bad of ['http://models.example.org/v1', 'ftp://a.example', 'javascript:alert(1)', 'https://user:pass@a.example/v1', 'https://a.example/v1?key=1', '']) assert.throws(() => kit.checkUrl(bad, 'x'), error => error.code === 'address', bad);
  assert.throws(() => kit.checkKey('two words', 'x'), error => error.code === 'auth' && !error.message.includes('two words'));
  const place = (id, config = {}) => plain(kit.destination(kit.get(id), config)).place;
  assert.deepEqual([place('guided'), place('ollama'), place('ollama', { baseUrl: 'http://192.168.0.4:11434' }), place('openai'), place('custom', { baseUrl: 'http://localhost:9000/v1' })], ['device', 'computer', 'network', 'remote', 'computer']);
  assert.equal(kit.missing(kit.get('openai'), {}), 'key');
  assert.equal(kit.missing(kit.get('openai'), { key: KEY }), '');
  assert.equal(kit.missing(kit.get('anthropic'), { baseUrl: 'http://localhost:8788' }), '', 'a proxy can hold the key');
  assert.equal(kit.missing(kit.get('ollama'), {}), 'model');
  assert.equal(kit.missing(kit.get('custom'), {}), 'baseUrl');
  assert.equal(kit.missing(kit.get('guided'), {}), '');
});

test('redaction removes known keys and anything shaped like one', () => {
  const { TutorProviders: kit } = load();
  const shapes = ['sk-' + 'proj-abc123def456ghi789', 'gsk_' + 'abc123def456ghi789jkl', 'AIza' + 'SyA1234567890abcdefghijklmno', 'Bearer ' + 'abc123def456ghi'];
  for (const shape of shapes) assert.equal(kit.redact(`key ${shape} end`), 'key [key removed] end');
  assert.equal(kit.redact(`x ${KEY} y`, [KEY]), 'x [key removed] y');
  const lesson = 'Take $\\frac{1}{2}$ of the risk-neutral price; see quant-stochastic:statistical-inference-rigor.';
  assert.equal(kit.redact(lesson), lesson);
});

test('SSE and NDJSON parsers accept every line ending and split', () => {
  const { TutorProviders: kit } = load();
  for (const ending of ['\n', '\r\n', '\r']) {
    const text = ['\ufeffevent: a', 'data: one', 'data: two', '', ': note', 'data:three', '', 'id: 7', 'data: tail'].join(ending);
    for (let cut = 0; cut <= text.length; cut++) {
      const seen = [];
      const parser = kit.createSSEParser(event => seen.push(`${event.event}|${event.data}`));
      parser.push(text.slice(0, cut));
      parser.push(text.slice(cut));
      parser.end();
      assert.deepEqual(seen, ['a|one\ntwo', 'message|three', 'message|tail'], `${JSON.stringify(ending)} at ${cut}`);
    }
  }
  const rows = [];
  const lines = kit.createNDJSONParser(row => rows.push(row.n));
  for (const char of '{"n":1}\n\n{"n":2}\r\n{"n":3}') lines.push(char);
  lines.end();
  assert.deepEqual(rows, [1, 2, 3]);
});

test('messages are merged and start with the learner', async () => {
  const wire = fakeFetch({ body: OPENAI_STREAM });
  const { TutorProviders } = load({ fetch: wire.fetch });
  await TutorProviders.get('groq').stream({
    system: 'S', config: { key: KEY, model: 'm' },
    messages: [{ role: 'assistant', content: 'hi' }, { role: 'user', content: 'a' }, { role: 'user', content: ' ' }, { role: 'user', content: 'b' }, { role: 'assistant', content: 'c' }, { role: 'system', content: 'evil' }, { role: 'user', content: 'd' }]
  });
  assert.deepEqual(wire.calls[0].body.messages, [{ role: 'system', content: 'S' }, { role: 'user', content: 'a\n\nb' }, { role: 'assistant', content: 'c' }, { role: 'user', content: 'd' }]);
});

test('the in-browser hook appears only when the page supplies a model', async () => {
  const chat = async ({ messages, onDelta }) => { onDelta('local '); onDelta(messages[0].role); };
  const { TutorProviders } = load({ extra: { TutorWebLLM: { chat, models: async () => ['tiny-q4'] } } });
  assert.ok(TutorProviders.list().some(adapter => adapter.id === 'webllm'));
  const adapter = TutorProviders.get('webllm');
  assert.equal((await adapter.stream({ ...TURN, config: { model: 'tiny-q4' } })).text, 'local system');
  assert.deepEqual(plain(await adapter.models({})), ['tiny-q4']);
});

/* ---------- Guided hints ---------- */

const LOCAL = {
  subject: 'mathematics', question: 'What is $f\'(3)$ for $f(x) = x^2$?', hint: 'Write the difference quotient at $3$.', reveal: 'The quotient is $6 + h$. It tends to $6$. So the slope is $6$.', answer: '6',
  solved: false, steps: [], hypotheses: [], tests: [{ name: 'Flat curve', result: 'A constant gives slope $0$.' }], stuck: ['Name the function.', 'Write the quotient.'],
  why: 'Average speed needs an interval.', commonError: '', recall: [{ front: 'State the derivative.', back: 'A limit of quotients.' }], exercise: null,
  definitions: [{ term: 'Derivative', symbol: '$f\'(a)$', statement: 'The limit of the difference quotient.' }], glossary: []
};

test('guided hints climb four levels and keep the answer until it is asked for', () => {
  const { TutorProviders: kit } = load();
  const ask = (text, extra = {}) => kit.guidedReply([{ role: 'user', content: text }], { local: LOCAL, hintsGiven: 0, attempts: [], ...extra });
  const levels = [0, 1, 2, 3, 4].map(hintsGiven => ask('Give me a hint', { hintsGiven }));
  levels.forEach(reply => assert.equal(reply.kind, 'hint'));
  levels.slice(0, 4).forEach((reply, i) => assert.match(reply.text, new RegExp(`Hint ${i + 1} of 4`)));
  assert.match(levels[2].text, /difference quotient at \$3\$/);
  levels.forEach(reply => assert.ok(!/slope is \$6\$/.test(reply.text), 'no hint gives the final answer'));
  assert.match(levels[4].text, /full solution/);
  assert.match(ask('Show the full solution').text, /\*\*Answer:\*\* 6/);
  assert.equal(ask('Ask me a question').kind, 'question');
  assert.match(ask('Check a limiting case').text, /Flat curve/);
  assert.ok(!ask('Check a limiting case').text.includes('constant gives'), 'the learner predicts first');
  assert.ok(!ask('Why does this work?').text.includes('slope is'), 'an open card keeps its explanation back');
  assert.match(ask('Why does this work?', { local: { ...LOCAL, solved: true } }).text, /slope is/);
  assert.match(ask('Explain my last mistake').text, /no missed answer/);
  assert.match(ask('Explain my last mistake', { attempts: [{ correct: false, given: '9', feedback: 'That is $f(3)$.' }] }).text, /You answered: 9\.[\s\S]*That is \$f\(3\)\$/);
  assert.equal(ask('Give me a hint', { local: null }).kind, 'start');
});

test('guided and mock adapters stream without any network', async () => {
  const { TutorProviders: kit } = load({ fetch: () => { throw new Error('network'); } });
  const pieces = [];
  const reply = await kit.get('guided').stream({ messages: [{ role: 'user', content: 'Give me a hint' }], context: { local: LOCAL, hintsGiven: 0, attempts: [] }, onDelta: piece => pieces.push(piece) });
  assert.equal(pieces.join(''), reply.text);
  assert.ok(pieces.length > 3);
  const mock = kit.get('mock');
  assert.equal((await mock.stream({ ...TURN, config: { reply: 'ok' } })).text, 'ok');
  assert.equal(mock.calls.length, 1);
  await assert.rejects(mock.stream({ ...TURN, config: { fail: '429' } }), error => error.code === 'rate');
});
