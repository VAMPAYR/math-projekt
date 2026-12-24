/* Course: Python from First Principles. The files new_python_*.js add its topics.
   PyText.write turns the marks of the course text into code: «x + 1» inside a sentence, ««« ... »»» for a listing.
   Listings are run by tests/python_course.test.cjs, so every program in the course must work. */
(function () {
  'use strict';
  const escape = code => code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const paint = code => (window.MiniPython ? window.MiniPython.paint(code).map(([kind, text]) => (kind ? `<span class="py-${kind}">${escape(text)}</span>` : escape(text))).join('') : escape(code));
  const inline = code => `<code class="py">${escape(code)}</code>`;
  const block = code => `<pre class="py"><code>${paint(code)}</code></pre>`;
  const markup = text => text.replace(/«««\n?([\s\S]*?)\s*»»»/g, (all, code) => block(code)).replace(/«([^«»]*)»/g, (all, code) => inline(code));
  /* A template tag. It keeps backslashes, as String.raw does. */
  const write = (...parts) => markup(String.raw(...parts));

  /* Code for a voice: a // b is "a floor divided by b", and items[1:] is "items from 1 on". */
  const SIGNS = [
    ['==', 'equals'], ['!=', 'is not equal to'], ['<=', 'is at most'], ['>=', 'is at least'], ['+=', 'plus equals'], ['-=', 'minus equals'], ['**', 'to the power'], ['//', 'floor divided by'],
    ['<', 'is less than'], ['>', 'is greater than'], ['=', 'gets'], ['+', 'plus'], ['-', 'minus'], ['*', 'times'], ['/', 'divided by'], ['%', 'modulo'], ['@', 'at']
  ];
  const ALONE = { '=': 'the equals sign', '==': 'the double equals sign', '%': 'the percent sign', '*': 'the star', '//': 'the double slash', '+': 'the plus sign', '+=': 'plus equals', '[]': 'the empty list', '{}': 'the empty dictionary', '""': 'the empty text' };
  function say(code) {
    if (ALONE[code]) return ALONE[code];
    const kept = [];
    const keep = words => ` \uE001${kept.push(words) - 1}\uE001 `;
    let text = code.replace(/"([^"]*)"|'([^']*)'/g, (all, a = '', b = '') => keep((a + b).trim() ? `"${a + b}"` : a + b ? 'a space' : 'the empty text'));
    text = text.replace(/(\d)e-(\d+)/g, '$1 times 10 to the minus $2').replace(/\.\.\./g, ' and so on ')
      .replace(/__(\w+?)__/g, ' double underscore $1 ').replace(/([A-Za-z])_(?=[A-Za-z])/g, '$1 ')
      .replace(/([\w)\]])\.(?=\s*[A-Za-z])/g, '$1 dot ');
    /* Brackets from the inside out: a call, an index, a slice, a list. */
    const NAME = '([A-Za-z]\\w*|\uE001\\s*)';
    const rules = [
      [new RegExp(`${NAME}\\s?\\(\\s*\\)`, 'g'), '$1 with no argument'], [new RegExp(`${NAME}\\(([^()\\[\\]]*)\\)`, 'g'), '$1 of $2'], [/\(([^()[\]]*)\)/g, ', $1, '],
      [new RegExp(`${NAME}\\[\\s*:\\s*\\]`, 'g'), '$1 from start to end'], [new RegExp(`${NAME}\\[([^()[\\]:]+):\\s*\\]`, 'g'), '$1 from $2 on'], [new RegExp(`${NAME}\\[\\s*:([^()[\\]:]+)\\]`, 'g'), '$1 up to $2'],
      [new RegExp(`${NAME}\\[([^()[\\]:]+):([^()[\\]:]+)\\]`, 'g'), '$1 from $2 to $3'], [new RegExp(`${NAME}\\[([^()[\\]]+)\\]`, 'g'), '$1 at $2'],
      [/\{([^{}]*)\}/g, ' $1 '], [/\[\s*\]/g, ' the empty list '], [/\[([^()[\]]*)\]/g, ' the list $1 ']
    ];
    const signs = part => SIGNS.reduce((t, [sign, words]) => t.split(sign).join(` ${words} `), part);
    for (let last = ''; last !== text;) { last = text; for (const [rule, words] of rules) { text = text.replace(rule, words); if (text !== last) break; } }
    text = signs(text).replace(/\s*:\s*/g, ', ');
    for (let n = 0; n < 3; n++) text = text.replace(/\uE001(\d+)\uE001/g, (all, i) => kept[Number(i)]);
    return text.replace(/\s+/g, ' ').replace(/\s+,/g, ',').replace(/,(?:\s*,)+/g, ',').replace(/^[\s,]+|[\s,]+$/g, '');
  }
  const plain = html => html.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  /* A listing is for the eyes, so the voice points to it. */
  const speak = html => html.replace(/<pre\b[\s\S]*?<\/pre>/gi, '<p>Read the program.</p>').replace(/<code class="py">([^<]*)<\/code>/g, (all, code) => say(plain(code)));
  window.PyText = { write, markup, block, inline, say, speak };

  window.MATH_MODULES = window.MATH_MODULES || [];
  window.MATH_MODULES.push({
    id: 'python',
    title: 'Python from First Principles',
    icon: '&gt;_',
    description: 'A small set of ideas that explains every Python program: objects, names, calls, cost, and protocols. Run each idea one step at a time, then build with it.',
    order: 40,
    topics: []
  });
})();
