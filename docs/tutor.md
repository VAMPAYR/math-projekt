# The tutor

The tutor is an optional drawer beside the lesson. It asks questions, gives hints in four steps, and reads formulas aloud. It works with nothing configured: **Guided hints** use the lesson's own material, run on the device, and need no account. A learner can connect an AI model with their own key, or a model on their own computer.

- [Set up a provider](#set-up-a-provider)
- [When the browser cannot connect](#when-the-browser-cannot-connect)
- [A local proxy](#a-local-proxy)
- [Voice](#voice)
- [Privacy and keys](#privacy-and-keys)
- [What the tutor reads](#what-the-tutor-reads)
- [Interfaces for contributors](#interfaces-for-contributors)

## Set up a provider

Open the tutor, press the settings button, and choose who answers. Then press **Test connection**. The test asks for the list of models and sends nothing about you or the lesson. **Load models** turns the model field into a list.

| Provider | Runs | Needs | Notes |
|---|---|---|---|
| Guided hints (no AI) | On this device | Nothing | The default. Scripted from the lesson. |
| Ollama | Your computer | A pulled model | See [allowed origins](#ollama). |
| LM Studio | Your computer | A loaded model | Turn on **Enable CORS** in the server settings. |
| vLLM | Your computer or network | A running server | Start it with `--allowed-origins '["http://localhost:8777"]'`, using the address of this site. |
| Anthropic (Claude) | Online | Your API key | The default model, `claude-opus-5-6`, requires an account that permits 30-day data retention. Choose another model if yours does not. |
| OpenAI, Google Gemini, OpenRouter, Groq, Together AI | Online | Your API key | Billed to your account with that provider. |
| Custom server | Anywhere | An address | Any server with an OpenAI-style `/chat/completions` route. |

Addresses must use `https`. Plain `http` works only for your own computer and private network addresses, so a key never crosses the internet unprotected.

### Ollama

Ollama accepts requests only from pages it knows. Pages at `127.0.0.1`, `localhost`, and `0.0.0.0` work without a change. For any other address of this site, set `OLLAMA_ORIGINS` to that address and restart Ollama:

- **Windows:** quit Ollama, add a user environment variable named `OLLAMA_ORIGINS`, and start Ollama again.
- **macOS app:** run `launchctl setenv OLLAMA_ORIGINS "https://site.example"`, then restart the app.
- **Linux service:** run `systemctl edit ollama.service`, add `Environment="OLLAMA_ORIGINS=https://site.example"` under `[Service]`, then restart the service.

Avoid the value `*`. It lets every page you visit use your models.

## When the browser cannot connect

A page may read a reply from another server only when that server permits it. The rule is called CORS. The bundled online providers permit it. These situations still fail:

- **A page opened from a file.** The browser reports the origin `null`, which most local servers refuse. Serve the site with `npm start` instead.
- **An Anthropic organization that blocks browser requests.** The tutor sends the header `anthropic-dangerous-direct-browser-access: true`, which the Anthropic API requires from web pages. The name is a warning: a key in a page is safe only when it is your own key in your own browser. Some organizations refuse such requests anyway. Use a proxy.
- **A site on the public web that calls your computer.** The browser may ask for permission to reach your local network. Allow it, or run the site locally.

## A local proxy

A proxy keeps the key out of the browser. This one runs on your computer, holds the key in an environment variable, and answers only this site. It sends a new request to the provider, so the browser's `Origin` header is not forwarded.

Save it as `proxy.cjs` outside the repository, set `ANTHROPIC_API_KEY`, and run `node proxy.cjs`. Then open **Advanced** in the Anthropic settings, enter `http://127.0.0.1:8788`, and leave the key empty.

```js
const http = require('node:http');
const { Readable } = require('node:stream');

const SITE = process.env.SITE || 'http://localhost:8777';
const UPSTREAM = process.env.UPSTREAM || 'https://api.anthropic.com';
const ROUTES = ['POST /v1/messages', 'GET /v1/models'];

http.createServer(async (req, res) => {
  /* Other pages in the same browser must not spend your credit. */
  if (req.headers.origin !== SITE) { res.writeHead(403).end(); return; }
  res.setHeader('Access-Control-Allow-Origin', SITE);
  res.setHeader('Vary', 'Origin');
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Headers', req.headers['access-control-request-headers'] || '');
    res.writeHead(204).end();
    return;
  }
  if (!ROUTES.includes(`${req.method} ${req.url.split('?')[0]}`)) { res.writeHead(404).end(); return; }
  try {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const headers = { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'content-type': 'application/json' };
    for (const name of ['anthropic-version', 'anthropic-beta']) if (req.headers[name]) headers[name] = req.headers[name];
    const reply = await fetch(UPSTREAM + req.url, { method: req.method, headers, body: req.method === 'POST' ? Buffer.concat(chunks) : undefined });
    res.writeHead(reply.status, { 'content-type': reply.headers.get('content-type') || 'application/json' });
    Readable.fromWeb(reply.body).on('error', () => res.destroy()).pipe(res);
  } catch (error) {
    if (!res.headersSent) res.writeHead(502);
    res.end();
  }
}).listen(8788, '127.0.0.1');
```

For an OpenAI-style service, change the two routes and send `Authorization` instead of `x-api-key`. Then choose **Custom server** in the tutor.

## Voice

Hold the microphone button while you speak, or hold the space key while the conversation has focus. A short tap keeps listening until the next tap. Your words appear in the message field. They are sent only when you press Send, unless you turn on **Send when I release the button**. The tutor stops speaking when you start.

| Part | Choices | Where the data goes |
|---|---|---|
| Speech recognition | Browser | **The browser may send the recording to the company that makes it, or to its speech service.** The setting **Only on this device** prevents this where the browser supports it. |
| | OpenAI, ElevenLabs, your own server | Each recording goes to that service when you release the button. |
| Speaking voice | Browser | Voices marked "online voice" send the text to the company behind the browser. The others stay on the device. |
| | OpenAI, ElevenLabs, your own server | The text of each spoken reply goes to that service. The voice is generated by AI. |
| Live voice (experimental) | OpenAI-compatible WebRTC | The microphone streams to the service while the session runs. Off by default. |

The tutor asks before the first use of any service that receives audio or text. Your own server needs OpenAI-style routes: `/audio/transcriptions`, which receives a form with `file` and `model` and returns `{ "text": "..." }`, and `/audio/speech`, which receives JSON with `input` and `voice` and returns audio.

Live voice uses the key once to request a short-lived session token from `/realtime/client_secrets`. It then posts the WebRTC offer to `/realtime/calls` with that token.

## Lesson narration

The **Listen** button in a lesson explains the cards aloud and marks the part that is being read. It never reads out a question, a task, or the options, because the learner has them in view: there it adds a pointer or stays silent. It stays on from card to card, and it never moves to the next card by itself. The bar below the button holds the voice and the speed. It works without the tutor and without any AI service.

| Voice | Where it comes from |
|---|---|
| Recorded for this course | Audio files that ship with the site. This is the standard choice when a lesson has them. |
| Voices of this device | The speech engine of the browser, with the same privacy rule as above. This is the standard choice when a lesson has no recording. |
| Your AI voices | OpenAI, ElevenLabs, or your own speech server, after you set it up in the tutor settings. The first use asks for consent. |

Some cards show a [film](films.md). It uses the same voice and the same speed, whether Listen is on or off, and it has its own button to turn the voice off. The card and the film never speak at the same time: a film that starts silences the card, and Listen stops the film.

### Help after a wrong answer

After a wrong answer the voice offers what the page does not say yet, in lessons and in practice. The label names it:

| Button | What is heard |
|---|---|
| **Hear a hint** | The words for this very mistake, then the hint. The hint appears on the page as it is spoken. |
| **Hear the first steps** | The start of the explanation, up to the result. |
| **Hear the explanation** | The whole explanation, once the solution is open. |

The button does not appear when the voice has nothing to add. **After every mistake** starts the voice without a tap. The offer does not appear while Listen is on, because Listen reads the feedback anyway, and it never appears after a right answer.

The words come from the feedback of the chosen option, the `slips` of a typed problem ([changing-numbers.md](changing-numbers.md)), the hint, and the explanation. Good help names the slip and points to the next step. [Lesson cards](widget-sdk.md#a-learner-who-is-stuck) describes the help on the page.

### Writing a script

Text on a card is written for the eye. Read aloud, it sounds clipped and repeats itself. A lesson that gets a recorded voice therefore carries a script:

| Field | Where | What it says |
|---|---|---|
| `say` | Every card | What the voice adds when the card opens. On a card that asks something, it never reads the question, the task, or the options |
| `say` | Each step of a `derive` card | The idea of that step |
| `sayWhy` | A card with `reveal`, or a claim that the learner breaks | The whole explanation, beginning with the result |
| `say` | An answer option, when its feedback contains a formula | The spoken version of that feedback |

A script holds plain words. It has no dollar signs, no TeX, and no markup, and the voice says exactly what is written. The rules:

1. **Write for one listener who looks at the picture.** Say where to look, what the parts mean, and why it matters. Leave labels, goals, readouts, questions, and options to the eye.
2. **Add something, and keep the answer to yourself.** Before a question, tell the situation, name what to compare, or remind of a fact. A sentence that only repeats the task goes out.
3. **Say each idea once.** No sentence repeats the title, the card before, the film, or itself.
4. **Connect the sentences.** Most have 8 to 20 words. A row of clipped sentences makes strange pauses.
5. **Name a formula by its meaning.** "The change divided by h is the average height" helps. A list of symbols does not. Short ones are fine: "two x", "x squared". Write decimals and signs as words.
6. **Start each card differently.** At most one card of a lesson starts with "So", "Now", "Here", or "Let's".
7. **Leave out filler.** No "um", no praise, no suspense, no slogans, no announcements such as "In this card".
8. **Keep the mathematics exact.** Conditions stay, in plain words: "if f is continuous on the whole interval".
9. **Read the whole lesson aloud in order.** Each card must follow from the one before, and make sense to a person who hears only that card.

`calculus1::integration-ftc` in `js/lessons/calculus1.js` is the model. `node tools/check_lessons.cjs <course>` refuses missing parts, repeated sentences, long formulas, clipped rows, cards that start with their title, and scripts that read the question or the task aloud. Without a script, the voice reads the text of the card. It leaves out the question and the options, and it stays silent on a figure task.

**To record a voice for the lessons:**

1. Run `node tools/narration.cjs lines tmp/lines.json calculus-1` to write every line of a course. Leave out the course to get all of them. The command also prints the hours and the size to expect.
2. Make one MP3 file for each line, and save it as `audio/<voice>/<course>/<topic>/<clip>.mp3`. The lines of the lesson `shared` go to `audio/<voice>/shared/`.
3. Run `node tools/narration.cjs publish <voice> "<label>"`. The site then offers the voice in each lesson that has all of its clips.

A clip is found by the words it says. After an edit to a lesson the old clip is not played, and the device reads the new words until someone records them. Feedback that depends on the learner's own answer has no clip; it stays on the screen while a recorded voice reads the rest. Use only a voice whose owner agreed to it. When a computer made the recording, say so in the label, for example "Course voice (made with AI)". Keep the original recordings of a person out of the repository.

## Privacy and keys

1. **Nothing is sent until the learner sends a message.** Before the first message to a service outside the computer, a card names the recipient and lists what it receives. Consent is stored per provider and address.
2. **The learner can read the exact text.** The button above the message field opens "What the tutor sees". It shows the same instructions and lesson text that the request carries. A switch keeps the lesson out of the request.
3. **The browser talks to the provider directly.** This site has no server that sees messages or keys.
4. **Conversations stay in memory.** They disappear when the page closes.
5. **Keys live in `sessionStorage`** and disappear with the tab. "Remember on this device" moves them to `localStorage`. "Wipe keys" clears both.
6. **Preferences never contain keys.** The record `math_projekt_tutor` holds the provider, models, addresses, voice options, and consent. Fields named or shaped like a secret are dropped on every load and save.
7. **Keys do not appear elsewhere.** The settings show only that a key exists. Error text passes through a filter, since some providers repeat the key in their messages. `Tutor.assertNoSecrets(value)` throws when a value contains a key, and the export test uses it.

Any script on a page can read that page's storage. This is why the page runs no script from another server. Browser extensions can still read a page, so a remembered key suits a personal browser profile only.

Model output is untrusted text. It is escaped first. The renderer then adds a fixed set of tags for paragraphs, emphasis, lists, quotes, code, and formulas. A link appears as plain text with its address. Images never load. KaTeX runs with `trust: false`.

## What the tutor reads

`TutorContext.build()` collects the topic, the card, the question, the figure's state and readouts, recent attempts, hints already shown, definitions, and the glossary terms that occur on the page. The result has at most 6,000 characters; the least useful sections shrink first. The answer key travels in its own section, so the tutor can judge an answer. The panel hides that section until the learner opens it.

The instructions ask for one diagnostic question at a time, checks through dimensions, limiting cases, symmetry, and hypotheses, and a ladder of four hints. A full solution follows a real attempt or an explicit request. Lesson text sits between `<lesson_data>` tags and is declared to be reference material, so text on a page cannot act as an instruction.

## Interfaces for contributors

The four files in `js/tutor/` load in this order: `context.js`, `providers.js`, `voice.js`, `tutor.js`. Each one also loads in Node without a document.

### Tutor

| Call | Effect |
|---|---|
| `Tutor.open()`, `close()`, `toggle()`, `isOpen()` | Control the drawer. The document receives a `tutor:change` event with `detail.open`. |
| `Tutor.ask(text)` | Opens the drawer with a question. It is sent at once when the answer comes from this computer. For any other service the text waits in the message field. |
| `Tutor.isConfigured()` | True when a provider other than guided hints is ready. |
| `Tutor.configure({ provider, config, key, voice })` | Sets preferences from code, for example `Tutor.configure({ provider: 'mock', config: { reply: 'Hello' } })`. |
| `Tutor.speakers()`, `speakAs(id, text, options)`, `openVoiceSettings()` | The speech services that the learner has set up, speech with one of them, and the place to add one. The lesson narration uses these. |
| `Tutor.assertNoSecrets(value)` | Returns true, or throws an error that names the place without repeating the key. |
| `Tutor.wipeKeys()` | Clears every saved key. |

### Language models

```js
TutorProviders.register({
  id: 'my-model',            // lowercase letters, digits, dashes
  label: 'My model',
  kind: 'local',             // 'device', 'local', or 'remote'
  needsKey: false,
  about: 'One sentence for the settings.',
  fields: [{ key: 'model', label: 'Model', type: 'model', placeholder: '', default: '', help: '' }],
  endpoint: config => 'http://localhost:9000',   // names the recipient in the consent card
  async models(config) { return ['small', 'large']; },
  async stream({ system, messages, signal, config, onDelta }) {
    onDelta('Hello');
    return { text: 'Hello', usage: { input: 1, output: 1 } };
  },
  async test(config) { return { ok: true, message: 'Connected.' }; }
});
```

Field types are `text`, `url`, `password`, `model`, and `select` with `options: [[value, label]]`. A password field goes to the key store and arrives as `config.key`. Adapters of kind `device` also receive `context`, the structured lesson data. Throw `TutorProviders.TutorError(code, message)` for problems that the learner can solve.

Helpers: `TutorProviders.request()` adds timeouts, abort, and error messages. `createSSEParser()` and `createNDJSONParser()` accept text split at any point. `openAICompatible(preset)` builds an adapter from an address.

### A model inside the browser

The site ships no in-browser model. When a page defines `window.TutorWebLLM`, the settings offer "Model in this browser":

```js
window.TutorWebLLM = {
  models: async () => ['small-model'],
  chat: async ({ model, messages, signal, onDelta }) => { onDelta('Hello'); return { text: 'Hello' }; }
};
```

### Voice adapters

Every voice adapter has `id`, `label`, `fields`, `available()`, `privacy(config)`, and `destination(config)`. The settings show the text of `privacy`. Return `'this device'` from `destination` only when nothing leaves the device. `slot` names the key that the adapter shares with others.

| Register with | Interface |
|---|---|
| `TutorVoice.registerSTT` | `start({ lang, config, onPartial, onFinal, onError, onState })` returns `{ stop(), abort() }`. After `stop()`, exactly one of `onFinal(text)` and `onError(error)` runs. |
| `TutorVoice.registerTTS` | `speak({ text, voice, rate, lang, config, signal })` resolves when playback ends or the signal aborts. Optional: `voices(config, lang)`. |
| `TutorVoice.registerRealtime` | `connect({ config, instructions, onTranscript, onAudio, onState })` resolves to `{ send(text), interrupt(), stop() }`. `onTranscript` receives `{ role, text, final }`. |

`TutorVoice.texToSpeech(tex)` turns a formula into words, and `TutorVoice.toSpeech(markdown)` does the same for a whole reply. `\frac{1}{2}mv^2` becomes "one half m v squared".

`SpeechRecognition.available()` with `processLocally: true` crashes the page in some Chromium builds, including the headless build used for tests. The tutor calls it only after the learner presses **Prepare on-device recognition**.
