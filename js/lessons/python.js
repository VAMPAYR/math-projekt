/* Card lessons for python. Format: docs/widget-sdk.md, section 5. The marks «code» and ««« listing »»» are explained in js/modules/m_python.js. */
(function () {
  'use strict';
  if (!window.LessonLibrary) return;
  const register = (topicId, spec) => window.LessonLibrary.register('python', topicId, spec);
  const escape = code => code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const listing = code => `<pre class="py"><code>${escape(code.trim())}</code></pre>`;
  const T = window.PyText ? window.PyText.write : (...parts) => String.raw(...parts)
    .replace(/«««([\s\S]*?)»»»/g, (all, code) => listing(code)).replace(/«([^«»]*)»/g, (all, code) => `<code class="py">${escape(code)}</code>`);
  /* A program for a figure, and a listing with gaps {0}, {1} for tiles. */
  const P = strings => `${strings.raw[0].trim()}\n`;
  const G = strings => listing(strings.raw[0]);
  /* Tiles are pieces of a program, so each one is shown as code. Feedback keys are written "gap:tile". */
  const mark = tile => `<code class="py">${escape(tile)}</code>`;
  const gaps = answer => Object.assign({ kind: 'slots' }, answer, {
    tiles: answer.tiles.map(mark), solution: answer.solution.map(mark),
    feedback: Object.fromEntries(Object.entries(answer.feedback).map(([key, text]) => [key.replace(/:([\s\S]*)$/, (all, tile) => `:${mark(tile)}`), text]))
  });
  const trace = (code, more = {}) => Object.assign({ widget: 'python.trace', params: Object.assign({ code }, more.params) }, more.figure);
  const END = { set: { step: 600 }, animate: 'glide' };
  const PLACES = [128, 64, 32, 16, 8, 4, 2, 1].map(p => `flip-${p}`);

register('objects-names', {
  objective: 'Predict what a program prints by drawing names, objects, and the arrows between them.',
  minutes: 11,
  cards: [
    {
      type: 'predict', id: 'shared',
      title: 'Who changed my list?',
      question: 'What does the program print?',
      figure: trace(P`
a = [1, 2]
b = a
b.append(3)
print(a)
`, { figure: { controls: [] } }),
      answer: { kind: 'choice', options: [
        { text: T`«[1, 2, 3]»`, correct: true, feedback: T`Both names lead to one list.` },
        { text: T`«[1, 2]»`, feedback: T`That would be right if «b = a» made a copy. It does not.` }
      ] },
      then: END,
      reveal: T`The line «b = a» copies an arrow and builds no list. So «append» changes the one list that both names lead to.`
    },
    {
      type: 'idea', id: 'two-worlds',
      title: 'Names point to objects',
      body: T`<p>A program has <strong>objects</strong>, such as a list or a number, and <strong>names</strong> that point to them. A name contains nothing.</p><p>In the picture each arrow starts at a name and ends at an object. Later figures write a number beside its name to save space, but it is an object too.</p>`,
      figure: trace(P`
price = 5
items = [1, 2]
other = items
`, { params: { boxes: true, step: 3 }, figure: { controls: [] } })
    },
    {
      type: 'discover', id: 'find-change',
      title: 'Move a name, or change an object?',
      body: T`Each line below does one of the two. Only one line changes a list that already exists.`,
      figure: trace(P`
a = [1]
b = a
b = [7]
a.append(2)
a = b
`),
      answer: { kind: 'manipulate', goal: { state: 'line', is: 4 }, solution: { step: 3 }, prompt: 'Stop where the marked line is the one that changes an existing list.' },
      reveal: T`«a.append(2)» contains no «=» sign. It follows the arrow of «a» and changes the object there. Every other line moves a name.`
    },
    {
      type: 'check', id: 'why-both',
      title: 'Say why',
      question: T`After «b = a», the call «b.append(3)» also shows in «a». What is the best explanation?`,
      answer: { kind: 'choice', options: [
        { text: 'There is one list, and both names lead to it', correct: true, feedback: 'One object, two arrows.' },
        { text: T`Python copies every change of «b» back to «a»`, feedback: 'Nothing is copied back. There is no second list that could differ.' },
        { text: T`The names «a» and «b» are linked for good`, feedback: T`Run «b = [9]», and «a» does not notice. Only the arrows of this moment agree.` }
      ] },
      reveal: 'A change to an object is visible through every name that leads to it.'
    },
    {
      type: 'define', id: 'assignment',
      title: 'What = does',
      term: 'Assignment',
      symbol: T`«name = expression»`,
      statement: T`Python works out the expression on the right to one object. Then it points the name on the left to that object. No object changes.`,
      hypotheses: ['The right side always comes first.', 'The arrow is copied once, at this moment.']
    },
    {
      type: 'check', id: 'n-plus-one',
      title: 'The other name stays',
      body: T`«««
n = 5
m = n
n = n + 1
»»»`,
      question: T`Where does «m» point at the end?`,
      answer: { kind: 'number', accept: [5], tolerance: 0, verify: () => { let n = 5; const m = n; n += 1; return n - 1 === m ? m : NaN; }, feedback: { 6: T`That is «n». The third line moves «n» only.` } },
      hint: T`Which names stand to the left of a «=» sign in line 3?`,
      reveal: T`The third line finds the object «6» and moves «n» to it. The name «m» still points to «5».`
    },
    {
      type: 'check', id: 'order-steps',
      title: 'Inside one line',
      question: T`What happens in «n = n + 1», and in which order?`,
      answer: { kind: 'order', items: [T`Follow the name «n» to its object`, 'Add 1, which gives a new object', T`Point «n» to the new object`], feedback: { 0: T`Python needs the old object before it can add.`, 1: 'The name can move only after the sum exists.' } },
      reveal: 'The right side is finished before the name on the left moves. So the line is no equation. It is an action.'
    },
    {
      type: 'check', id: 'equal-same',
      title: 'Equal, or the same?',
      body: T`Each pair of brackets builds a new list. «==» compares values. «is» asks whether both sides are one object.`,
      question: 'Fill in the results.',
      answer: gaps({ template: T`<p>«[1] == [1]» is {0}.</p><p>«[1] is [1]» is {1}.</p>`, tiles: ['True', 'False', 'None'], solution: ['True', 'False'],
        feedback: { '0:False': 'Both lists hold the single number 1, so their values agree.', '1:True': 'Two pairs of brackets built two objects.' } }),
      reveal: T`Equal values, two objects. Use «==» to compare data. Keep «is» for questions about identity, such as «x is None».`
    },
    {
      type: 'check', id: 'write-backup',
      title: 'Repair the backup',
      body: T`The program should keep the old scores in «backup».`,
      figure: { widget: 'python.write', params: { code: P`
scores = [3, 5]
backup = scores
scores.append(9)
`, tests: 'scores == [3, 5, 9]\nbackup == [3, 5]' } },
      answer: { kind: 'manipulate', goal: { state: 'passed', is: true }, solution: { code: P`
scores = [3, 5]
backup = list(scores)
scores.append(9)
` }, prompt: 'Change one line until both tests pass.' },
      hint: T`You need a second object. «list(scores)» builds one with the same contents.`,
      reveal: T`«list(scores)» builds a new list. Now «append» changes one object, and «backup» leads to the other.`
    },
    {
      type: 'check', id: 'count-objects',
      title: 'Count the lists',
      body: T`«««
a = []
b = [a, a]
c = b
a.append(b)
»»»`,
      question: 'How many list objects does this program build?',
      answer: { kind: 'number', accept: [2], tolerance: 0, unit: 'lists', verify: () => ['a = []', 'b = [a, a]', 'c = b', 'a.append(b)'].filter(line => /= \[/.test(line)).length,
        feedback: { 3: T`«c = b» builds nothing. It adds an arrow.`, 4: 'Count only the lines in which brackets build a list.' } },
      reveal: T`Only «[]» and «[a, a]» build lists. The second holds two arrows to the first, and at the end the first holds an arrow back.`
    },
    {
      type: 'counterexample', id: 'box',
      title: 'The box picture',
      claim: 'A variable is a box that contains a value.',
      drops: 'Boxes cannot share their contents.',
      body: T`<p>With boxes, «b = a» would put a second list into the box «b», and «b.append(3)» would leave «a» alone. The program from the first card shows otherwise.</p><p>For numbers the picture seems to work, because no operation changes a number. Sharing it has no visible effect.</p>`
    },
    {
      type: 'recap', id: 'keep',
      title: 'What you can do now',
      points: [
        T`Read «x = e» as: find the object, then move the name.`,
        'Tell rebinding, which moves one name, from mutation, which changes an object.',
        'Count objects by counting the constructions that ran.',
        T`Choose between «==» for values and «is» for identity.`
      ]
    }
  ]
});

register('expressions-types', {
  objective: 'Predict the value and type of an expression, and explain why some decimal numbers cannot be stored exactly.',
  minutes: 12,
  cards: [
    {
      type: 'predict', id: 'sum-off',
      title: 'A sum every child knows',
      question: T`What does Python say to «0.1 + 0.2 == 0.3»?`,
      figure: { widget: 'python.floats', params: { zoom: 0 }, controls: [] },
      answer: { kind: 'choice', options: [
        { text: T`«False»`, correct: true, feedback: 'The two sides are stored as different numbers.' },
        { text: T`«True»`, feedback: 'On this scale they look the same. Zoom in and they separate.' }
      ] },
      then: { set: { zoom: 15.9 }, animate: 'glide' },
      reveal: T`The marks are neighboring floats. The stored «0.3» lies just below three tenths, and the sum lands on the next float above.`
    },
    {
      type: 'idea', id: 'binary',
      title: 'Why a tenth does not fit',
      body: T`<p>A <strong>float</strong> is a whole number times a power of two. So $\frac{1}{2}$ and $\frac{3}{4}$ fit exactly.</p><p>$\frac{1}{10}$ has a factor $5$ in the denominator. No power of two contains it, so the binary digits go on forever, as $0.333\ldots$ does in decimal. Python keeps the nearest number that fits.</p>`
    },
    {
      type: 'check', id: 'which-fit',
      title: 'Which are exact?',
      question: 'Which numbers can a float store exactly? Choose all.',
      answer: { kind: 'multi', options: [
        { text: T`$0.75$`, correct: true, feedback: T`$\frac{3}{4}$ has the denominator $2^2$.` },
        { text: T`$0.1$`, feedback: T`$\frac{1}{10}$ needs a factor $5$ in the denominator.` },
        { text: T`$2.5$`, correct: true, feedback: T`$\frac{5}{2}$ has the denominator $2$.` },
        { text: T`$0.2$`, feedback: T`$\frac{1}{5}$ has no power of two as its denominator.` }
      ] },
      hint: 'Write each one as a fraction in lowest terms and look at the denominator.',
      reveal: 'A fraction in lowest terms has a finite binary form exactly when its denominator is a power of two.'
    },
    {
      type: 'check', id: 'type-decides',
      title: 'The type decides',
      question: T`What does «"3" + "4"» give?`,
      answer: { kind: 'choice', options: [
        { text: T`«"34"»`, correct: true, feedback: 'Two strings are joined.' },
        { text: T`«7»`, feedback: 'The quotes make both sides text. Python does not turn text into numbers by itself.' },
        { text: 'An error', feedback: 'Strings can be joined. The error comes when one side is a string and the other a number.' }
      ] },
      reveal: T`The sign «+» asks the objects what to do. Numbers add, and strings and lists join. To calculate, convert on purpose: «int("3") + int("4")».`
    },
    {
      type: 'define', id: 'division',
      title: 'Quotient and remainder',
      term: 'Floor division',
      symbol: T`«a // b», «a % b»`,
      statement: T`For whole numbers with $b \ne 0$, «a // b» is $\frac{a}{b}$ rounded down, and «a % b» is what is left: «a == (a // b) * b + a % b».`,
      hypotheses: ['Rounding goes down, also for negative numbers.', T`For $b \gt 0$ the remainder lies between $0$ and $b - 1$.`]
    },
    {
      type: 'check', id: 'negative',
      title: 'Below zero',
      question: T`What is «-7 // 2»?`,
      answer: { kind: 'number', accept: [-4], tolerance: 0, verify: () => Math.floor(-7 / 2), feedback: { '-3': 'That rounds toward zero. Python rounds down, to the left on the number line.', '-3.5': T`That is «-7 / 2». The sign «//» gives a whole number.` } },
      reveal: T`$-3.5$ rounded down is $-4$. The remainder is then $-7 - (-4) \cdot 2 = 1$, which is positive.`
    },
    {
      type: 'check', id: 'clock',
      title: 'Build a clock',
      body: T`Return the hour on a 24-hour clock, «shift» hours after «hour». The shift can be negative.`,
      figure: { widget: 'python.write', params: { code: P`
def later(hour, shift):
    return hour + shift
`, tests: 'later(22, 5) == 3\nlater(1, -3) == 22\nlater(0, 48) == 0' } },
      answer: { kind: 'manipulate', goal: { state: 'passed', is: true }, solution: { code: P`
def later(hour, shift):
    return (hour + shift) % 24
` }, prompt: 'Change the function until every test passes.' },
      hint: 'Full days change nothing. Which operation keeps only the rest?',
      reveal: T`«(hour + shift) % 24» always lies between «0» and «23». Rounding down makes the negative case work without extra code.`
    },
    {
      type: 'check', id: 'slice',
      title: 'Count the letters',
      body: T`«word» is «"python"». Places are numbered from «0», and a slice stops before its end.`,
      question: T`What is «word[1:4]»?`,
      answer: { kind: 'choice', options: [
        { text: T`«"yth"»`, correct: true, feedback: 'Places 1, 2, and 3.' },
        { text: T`«"pyth"»`, feedback: 'That is places 0 to 3. The first letter has the number 0.' },
        { text: T`«"ytho"»`, feedback: 'The place 4 is not included.' }
      ] },
      reveal: T`The length of a slice is the difference of its ends, here $4 - 1 = 3$.`
    },
    {
      type: 'check', id: 'guard',
      title: 'Protect the division',
      body: T`«and» stops at the first false part.`,
      question: T`Build a test that is safe when «n» is «0».`,
      answer: gaps({ template: G`{0} and {1}`, tiles: ['n != 0', '10 / n > 2', 'n == 0'], solution: ['n != 0', '10 / n > 2'],
        feedback: { '0:10 / n > 2': T`The first part always runs, so it would divide by zero.`, '0:n == 0': T`Then the division runs exactly when «n» is «0».` } }),
      reveal: T`For «n = 0» the first part is false, so Python never looks at the division.`
    },
    {
      type: 'limits', id: 'tests',
      title: 'Where numbers surprise',
      tests: [
        { name: 'Large integers', result: T`«2 ** 100» has all $31$ digits. An «int» is exact at any size.` },
        { name: 'Large floats', result: T`Above $2^{53}$ neighboring floats are more than $1$ apart, so adding $1$ can change nothing.` },
        { name: 'Comparing floats', result: T`Ask «abs(a - b) < 1e-9», never «a == b», when a value was computed.` },
        { name: 'Money', result: 'Count whole cents. Integers never round.' }
      ]
    },
    {
      type: 'recap', id: 'keep',
      title: 'What you can do now',
      points: [
        'Evaluate from the inside out, and let the types decide what each sign means.',
        T`Split a total with «//» and «%», and check it by multiplying back.`,
        'Explain why a tenth has no finite binary form.',
        T`Use «and» and «or» to protect an operation.`
      ]
    }
  ]
});

register('control-invariants', {
  objective: 'Prove that a loop is right with one statement that every round keeps true.',
  minutes: 13,
  cards: [
    {
      type: 'predict', id: 'mystery',
      title: 'Halve, double, add',
      question: 'What does the program print?',
      figure: trace(P`
a = 13
b = 20
total = 0
while a > 0:
    if a % 2 == 1:
        total = total + b
    a = a // 2
    b = b * 2
print(total)
`, { figure: { controls: [] } }),
      answer: { kind: 'choice', options: [
        { text: T`«260»`, correct: true, feedback: T`That is $13 \cdot 20$.` },
        { text: T`«33»`, feedback: T`That is the sum. Look at what doubling «b» and halving «a» do to the product.` },
        { text: T`«320»`, feedback: T`That is the last «b». The total collects «20», «80», and «160».` }
      ] },
      then: END,
      reveal: T`The loop multiplies. To trust it for all numbers, we need a reason and no list of examples.`
    },
    {
      type: 'idea', id: 'so-far',
      title: 'What stays true?',
      body: T`<p>In a loop that adds a list, «total» changes in every round. One sentence does not:</p><p><em>«total» is the sum of the items seen so far.</em></p><p>It is true before the first round, since the empty sum is «0». Each round keeps it true. At the end, "so far" means "all".</p>`,
      figure: trace(P`
total = 0
for x in [4, 1, 7]:
    total = total + x
`, { params: { step: 5 } })
    },
    {
      type: 'check', id: 'pick-invariant',
      title: 'Find the invariant',
      body: T`«««
items = [4, 9, 2]
best = items[0]
for x in items:
    if x > best:
        best = x
»»»`,
      question: 'Which sentence is true before the loop and after every round?',
      answer: { kind: 'choice', options: [
        { text: T`«best» is the largest of the items seen so far`, correct: true, feedback: T`Before the loop, one item has been seen: the first.` },
        { text: T`«best» is the largest item of the list`, feedback: 'This is true only at the end. It is the goal.' },
        { text: T`«best» is equal to «x»`, feedback: T`It fails whenever a smaller item follows a larger one.` }
      ] },
      reveal: 'The invariant turns into the goal when the loop ends. That is how you find it: put "so far" into the goal.'
    },
    {
      type: 'define', id: 'invariant',
      title: 'Loop invariant',
      term: 'Loop invariant',
      statement: 'A statement that holds before the first round, and that holds after each round whenever it held before it. When the loop ends, the invariant holds and the loop condition is false.',
      hypotheses: ['Start: the first values make it true.', 'Step: one round keeps it true.']
    },
    {
      type: 'check', id: 'use-it',
      title: 'Predict without running',
      body: T`In the first program, $a \cdot b + \text{total}$ never changes. Now it starts with «a = 57», «b = 3», «total = 0».`,
      question: T`What is «total» at the end, when «a» is «0»?`,
      answer: { kind: 'number', accept: [171], tolerance: 0, verify: () => { let [a, b, t] = [57, 3, 0]; while (a > 0) { if (a % 2) t += b; a = Math.floor(a / 2); b *= 2; } return t; }, feedback: { 60: 'The invariant contains a product.', 0: T`«a» and with it the product become «0». The sum of the three keeps its value.` } },
      hint: T`What is $a \cdot b + \text{total}$ at the start?`,
      reveal: T`It starts at $57 \cdot 3 + 0 = 171$. At the end $0 \cdot b + \text{total} = 171$.`
    },
    {
      type: 'derive', id: 'why-invariant',
      title: 'Why it never changes',
      steps: [
        { text: T`Even case: $a = 2k$. The round gives $k$, $2b$, and the same total $t$.`, why: 'Nothing is added, because the remainder is 0.' },
        { tex: 'k \\cdot 2b + t = 2k \\cdot b + t', why: 'Halving one factor and doubling the other keeps the product.' },
        { text: T`Odd case: $a = 2k + 1$. The round gives $k$, $2b$, and $t + b$.`, why: T`«a // 2» drops the half. That loses one $b$, and the total has just saved it.`, ask: 'What must be added to make up for the lost half?' },
        { tex: 'k \\cdot 2b + (t + b) = (2k + 1) \\cdot b + t', why: 'So both cases keep the value.' }
      ]
    },
    {
      type: 'check', id: 'digit-sum',
      title: 'Write the loop',
      body: T`Add the decimal digits of «n». Keep this true: «total» plus the digit sum of the present «n» stays the same.`,
      figure: { widget: 'python.write', params: { code: P`
def digit_sum(n):
    total = 0
    while n > 0:
        n = n // 10
    return total
`, tests: 'digit_sum(0) == 0\ndigit_sum(7) == 7\ndigit_sum(2024) == 8' } },
      answer: { kind: 'manipulate', goal: { state: 'passed', is: true }, solution: { code: P`
def digit_sum(n):
    total = 0
    while n > 0:
        total = total + n % 10
        n = n // 10
    return total
` }, prompt: 'Add one line so that every test passes.' },
      hint: T`«n // 10» removes the last digit. Save it first: it is «n % 10».`,
      reveal: T`The new line must stand before «n = n // 10», because that line destroys the digit. The invariant tells you what to save, and when.`
    },
    {
      type: 'check', id: 'stops',
      title: 'Does it end?',
      question: T`Why does the loop «while n > 0: n = n // 10» end for every whole number?`,
      answer: { kind: 'choice', options: [
        { text: T`«n» gets smaller in each round and never goes below «0»`, correct: true, feedback: 'A falling sequence of whole numbers from n to 0 is finite.' },
        { text: 'The loop has a condition', feedback: T`«while n > 0: n = n + 1» has one too, and it never ends.` },
        { text: 'It keeps an invariant', feedback: 'An invariant says that the result is right if the loop ends. Ending needs its own reason.' }
      ] },
      reveal: 'Name a whole number that falls in every round and cannot become negative. That is the proof.'
    },
    {
      type: 'check', id: 'arrange',
      title: 'Put the proof in order',
      question: 'Order the argument that a summing loop is right for every list.',
      answer: { kind: 'order', items: ['Before the first round nothing is seen, and the total is 0', 'If the total is right before a round, adding the new item keeps it right', 'At the end, every item has been seen', 'So the total is the sum of the whole list'], feedback: { 0: 'Begin with the state before the loop.', 1: 'Show that one round keeps the statement before you speak about the end.' } },
      reveal: 'Start, step, end. This is a proof by induction on the number of rounds, and it covers lists of every length.'
    },
    {
      type: 'counterexample', id: 'zero-start',
      title: 'A start that lies',
      claim: T`To find the largest item, start with «best = 0».`,
      drops: 'The invariant must hold before the first round.',
      body: T`<p>With «best = 0», the sentence "«best» is the largest so far" is false at the start: no item «0» was seen.</p><p>For «[-4, -9]» the loop returns «0», which is not in the list. Tests with positive numbers would never show it.</p>`
    },
    {
      type: 'recap', id: 'keep',
      title: 'What you can do now',
      points: [
        'State what a loop keeps true, usually with the words "so far".',
        'Check start, step, and end, and trust the loop for every input.',
        'Name the whole number that falls, to prove that the loop ends.',
        'Write the invariant first and let it dictate the start values and the body.'
      ]
    }
  ]
});

register('functions-frames', {
  objective: 'Follow a call from its arguments to its result, and say which names it can and cannot move.',
  minutes: 11,
  cards: [
    {
      type: 'predict', id: 'raise',
      title: 'The raise that vanished',
      question: 'What does the program print?',
      figure: trace(P`
def add_raise(pay):
    pay = pay + 100

pay = 2000
add_raise(pay)
print(pay)
`, { figure: { controls: [] } }),
      answer: { kind: 'choice', options: [
        { text: T`«2000»`, correct: true, feedback: 'The call moved its own name and nobody else\'s.' },
        { text: T`«2100»`, feedback: T`The addition ran, but in the frame of the call. Watch the second box.` },
        { text: T`«None»`, feedback: T`The call gives «None», but «print» shows «pay».` }
      ] },
      then: END,
      reveal: T`There are two names «pay». The one in the call moves to «2100» and disappears with the call.`
    },
    {
      type: 'idea', id: 'frame',
      title: 'Each call gets a frame',
      body: T`<p>A call works out its arguments, then makes a <strong>frame</strong>: a private set of names. Each parameter points to its argument. Then the body runs.</p><p>At «return» the frame disappears, and the returned object takes the place of the call. In the figure, the waiting line keeps a thin mark.</p>`,
      figure: trace(P`
def area(w, h):
    a = w * h
    return a

x = area(3, 4)
y = area(x, 2)
`, { params: { step: 4 } })
    },
    {
      type: 'discover', id: 'three-deep',
      title: 'Calls inside calls',
      figure: trace(P`
def h(x):
    return x + 1

def g(x):
    return h(x) * 2

def f(x):
    return g(x) - 3

print(f(5))
`),
      answer: { kind: 'manipulate', goal: { state: 'depth', is: 3 }, solution: { step: 6 }, prompt: 'Step to a moment when three calls are open at once.' },
      reveal: T`«f» waits for «g», and «g» waits for «h». Three frames exist, each with its own «x».`
    },
    {
      type: 'check', id: 'result',
      title: 'Read off the result',
      question: T`In that program, what does «f(5)» return?`,
      answer: { kind: 'number', accept: [9], tolerance: 0, verify: () => (5 + 1) * 2 - 3, feedback: { 12: T`That is what «g» returns. «f» still subtracts «3».`, 6: T`That is what «h» returns.` } },
      reveal: T`«h» gives «6», «g» gives «12», and «f» gives «9». The newest call finishes first.`
    },
    {
      type: 'define', id: 'call',
      title: 'What a call does',
      term: 'Call',
      symbol: T`«f(e)»`,
      statement: T`Python works out the argument to an object, makes a new frame, points the parameter to that object, and runs the body. The value of the call is the object of the first «return» that runs, or «None» if there is none.`
    },
    {
      type: 'check', id: 'no-return',
      title: 'A dead end',
      body: T`«««
def double(x):
    print(2 * x)

y = double(4)
»»»`,
      question: T`Where does «y» point at the end?`,
      answer: { kind: 'choice', options: [
        { text: T`«None»`, correct: true, feedback: T`The body ends without «return».` },
        { text: T`«8»`, feedback: T`«print» shows «8» to a person. It hands nothing to the program.` },
        { text: 'Nowhere, since the program stops', feedback: 'Nothing here is an error. The surprise comes when you use the name later.' }
      ] },
      reveal: T`«print» is for people, and «return» is for the program. Let functions return, and print at the edge.`
    },
    {
      type: 'check', id: 'fix-larger',
      title: 'Make it usable',
      body: 'The function shows the larger number. The program needs to go on calculating with it.',
      figure: { widget: 'python.write', params: { code: P`
def larger(a, b):
    if a > b:
        print(a)
    else:
        print(b)
`, tests: 'larger(3, 8) == 8\nlarger(9, 1) + larger(2, 5) == 14' } },
      answer: { kind: 'manipulate', goal: { state: 'passed', is: true }, solution: { code: P`
def larger(a, b):
    if a > b:
        return a
    return b
` }, prompt: 'Change the function until both tests pass.' },
      hint: 'What does a call give when the body never returns anything?',
      reveal: T`With «return», the call becomes a value, so it can stand inside a sum.`
    },
    {
      type: 'check', id: 'scope',
      title: 'Which name is found?',
      body: T`«««
n = 3

def f():
    return n * 2

def g(n):
    return f() + n
»»»`,
      question: T`What is «g(10)»?`,
      answer: { kind: 'number', accept: [16], tolerance: 0, verify: () => 3 * 2 + 10, feedback: { 30: T`«f» does not look into the frame of its caller. It finds «n» in the program.`, 9: T`Inside «g», the name «n» is the parameter, «10».` } },
      hint: 'Python looks in the frame of the call, then in enclosing functions, then in the program.',
      reveal: T`«f» finds «n = 3» in the program and returns «6». In «g», «n» is «10». The sum is «16».`
    },
    {
      type: 'check', id: 'return-order',
      title: 'Five steps',
      question: T`Order what happens in «f(2 + 3)».`,
      answer: { kind: 'order', items: [T`Work out «2 + 3»`, 'Make a new frame', 'Point the parameter to the argument', T`Run the body up to «return»`, 'Put the result in the place of the call'], feedback: { 0: 'The argument must be an object before the call can begin.', 1: 'A parameter needs a frame to live in.' } },
      reveal: 'Every call follows these steps, in short programs and in huge ones.'
    },
    {
      type: 'counterexample', id: 'objects-leak',
      title: 'What a frame does not protect',
      claim: 'A function can never change anything outside.',
      drops: 'A frame protects names. Objects are shared.',
      body: T`«««
def add(items):
    items.append(1)

data = []
add(data)
print(data)
»»»<p>This prints «[1]». The parameter is a second name for the list of the caller.</p>`
    },
    {
      type: 'recap', id: 'keep',
      title: 'What you can do now',
      points: [
        'Draw a frame for each open call and bind its parameters.',
        'Explain why an assignment in a body cannot move a name outside.',
        T`Choose «return» for results and «print» for people.`,
        'Describe a function by what it needs and what it gives.'
      ]
    }
  ]
});

register('mutation-aliasing', {
  objective: 'Find every way to reach an object before you change it, and copy exactly as deep as needed.',
  minutes: 12,
  cards: [
    {
      type: 'predict', id: 'board',
      title: 'One click, three changes',
      question: T`How many rows start with «"X"» at the end?`,
      figure: trace(P`
board = [["."] * 2] * 3
board[0][0] = "X"
`, { figure: { controls: [] } }),
      answer: { kind: 'choice', keepOrder: true, options: [
        { text: 'One', feedback: 'The program names one row, but look how many arrows lead to it.' },
        { text: 'All three', correct: true, feedback: 'There is only one row, and the board shows it three times.' }
      ] },
      then: END,
      reveal: T`«* 3» repeats the arrow to a row. It copies no row. So the change shows in all three places.`
    },
    {
      type: 'idea', id: 'alias',
      title: 'Aliases',
      body: T`<p>Two ways to reach one object are <strong>aliases</strong>. They arise from «b = a», from passing an argument, from storing an object in a list, and from «*» on a list.</p><p>None of these copies anything. Before a line that changes an object, ask who else can reach it.</p>`
    },
    {
      type: 'check', id: 'repair-board',
      title: 'Three real rows',
      body: T`Brackets inside a comprehension run once in each round.`,
      figure: { widget: 'python.write', params: { code: P`
board = [["."] * 2] * 3
board[0][0] = "X"
`, tests: 'board[0] == ["X", "."]\nboard[1] == [".", "."]\nboard[2] == [".", "."]' } },
      answer: { kind: 'manipulate', goal: { state: 'passed', is: true }, solution: { code: P`
board = [["."] * 2 for i in range(3)]
board[0][0] = "X"
` }, prompt: 'Change the first line so that only one row gets the mark.' },
      hint: T`Try «[... for i in range(3)]» with the row inside.`,
      reveal: T`«["."] * 2» now runs three times and builds three lists. Inside a row, repeating is harmless, because a string cannot change.`
    },
    {
      type: 'check', id: 'who-changes',
      title: 'New object, or old one?',
      question: T`Which lines change the list that «a» leads to? Choose all.`,
      answer: { kind: 'multi', options: [
        { text: T`«a.sort()»`, correct: true, feedback: 'It sorts in place.' },
        { text: T`«sorted(a)»`, feedback: 'It returns a new list and leaves the old one alone.' },
        { text: T`«a += [1]»`, correct: true, feedback: T`For lists, «+=» works in place.` },
        { text: T`«a + [1]»`, feedback: 'It builds a new list.' }
      ] },
      reveal: T`Methods that change an object usually return «None». So «a = a.sort()» loses the list.`
    },
    {
      type: 'define', id: 'shallow',
      title: 'Shallow copy',
      term: 'Shallow copy',
      symbol: T`«list(a)», «a[:]»`,
      statement: 'A new outer object whose places hold the same arrows as the original. A deep copy also builds new inner objects, at every level.',
      hypotheses: ['A shallow copy is enough when the inner objects never change.']
    },
    {
      type: 'predict', id: 'one-level',
      title: 'How deep is the copy?',
      question: 'What does the program print?',
      figure: trace(P`
a = [[1], [2]]
b = list(a)
b.append([3])
b[0].append(9)
print(a)
`, { figure: { controls: [] } }),
      answer: { kind: 'choice', options: [
        { text: T`«[[1, 9], [2]]»`, correct: true, feedback: 'The outer lists differ, and the inner ones are shared.' },
        { text: T`«[[1], [2]]»`, feedback: T`The copy has its own outer list, but its first place still leads to the inner list of «a».` },
        { text: T`«[[1, 9], [2], [3]]»`, feedback: T`«b.append([3])» changes only the outer list of «b».` }
      ] },
      then: END,
      reveal: T`One change stays private, and the other does not. To protect the rows too, write «[list(row) for row in a]».`
    },
    {
      type: 'check', id: 'after-copy',
      title: 'Follow the arrows',
      body: T`«««
a = [1]
b = [a, a[:]]
a.append(2)
»»»`,
      question: T`What is «b» now?`,
      answer: gaps({ template: G`b == [{0}, {1}]`, tiles: ['[1]', '[1, 2]', '[2]'], solution: ['[1, 2]', '[1]'],
        feedback: { '0:[1]': T`The first place leads to «a» itself.`, '1:[1, 2]': T`The slice built a new list before the change.` } }),
      reveal: T`The first place is an alias of «a». The second leads to a copy that was made earlier.`
    },
    {
      type: 'check', id: 'default',
      title: 'The default that remembers',
      body: T`«««
def add(x, bag=[]):
    bag.append(x)
    return len(bag)

add("a")
add("b")
»»»`,
      question: T`What does a third call «add("c")» return?`,
      answer: { kind: 'number', accept: [3], tolerance: 0, verify: () => ['a', 'b', 'c'].length, feedback: { 1: T`The default list is built once, when «def» runs. All calls share it.` } },
      hint: T`How often do the brackets in the first line run?`,
      reveal: T`One list collects the items of all calls. The repair: use «bag=None», and build a new list in the body when «bag is None».`
    },
    {
      type: 'counterexample', id: 'loop-remove',
      title: 'Do not saw the branch',
      claim: T`To delete the negative numbers, loop over the list and call «remove».`,
      drops: 'A loop over a list relies on the places staying where they are.',
      body: T`«««
a = [3, -1, -2, 4]
for x in a:
    if x < 0:
        a.remove(x)
print(a)
»»»<p>It prints «[3, -2, 4]». Removing «-1» moves «-2» to the left, and the loop steps over it. Build a new list: «[x for x in a if x >= 0]».</p>`
    },
    {
      type: 'recap', id: 'keep',
      title: 'What you can do now',
      points: [
        'List all aliases of an object before you change it.',
        'Tell operations that change an object from those that build a new one.',
        'Say what a shallow copy shares and what it does not.',
        T`Avoid shared rows, shared defaults, and lists that change under a loop.`
      ]
    }
  ]
});

register('dictionaries-hashing', {
  objective: 'Explain how a dictionary finds a key without searching, and choose keys that make a problem easy.',
  minutes: 12,
  cards: [
    {
      type: 'discover', id: 'buckets',
      title: 'Compute where to look',
      body: T`The hash of a word here is the sum of its letters' places in the alphabet. The remainder for the number of buckets says where the word lives.`,
      figure: { widget: 'python.buckets', params: { n: 8, size: 2 }, controls: ['n', 'size'], readout: true },
      answer: { kind: 'manipulate', goal: { named: 'short' }, prompt: 'Store 8 keys so that no chain is longer than 2.' },
      reveal: 'More buckets make the chains shorter. A lookup compares only the keys in one bucket.'
    },
    {
      type: 'check', id: 'home',
      title: 'Where does it live?',
      body: T`«"fig"» has the letters $6$, $9$, and $7$ of the alphabet. The table has $8$ buckets.`,
      question: 'In which bucket is it?',
      answer: { kind: 'number', accept: [6], tolerance: 0, verify: () => [...'fig'].reduce((s, c) => s + c.charCodeAt(0) - 96, 0) % 8, feedback: { 22: 'That is the hash. Take the remainder for 8 buckets.', 2: T`$22 = 2 \cdot 8 + 6$. The bucket is the remainder.` } },
      reveal: T`The hash is $22$, and «22 % 8» is «6». A later lookup repeats the calculation and goes straight to bucket $6$.`
    },
    {
      type: 'idea', id: 'collision',
      title: 'When two keys meet',
      body: T`<p>Different keys can land in one bucket. This is a <strong>collision</strong>. The lookup then compares the keys there with «==», so the answer stays right.</p><p>Python makes the table larger when it fills up. The buckets stay nearly empty, and a lookup needs about one comparison, for ten keys or ten million.</p>`,
      figure: { widget: 'python.buckets', params: { n: 10, size: 4, seek: 5 }, controls: ['seek'], readout: true }
    },
    {
      type: 'define', id: 'hash',
      title: 'Hash',
      term: 'Hash function',
      symbol: T`«hash(key)»`,
      statement: 'It computes a whole number from a key. Equal keys must always give equal numbers. Different keys may give the same number.',
      hypotheses: ['The key must not change while it is stored.']
    },
    {
      type: 'check', id: 'why-fixed',
      title: 'Why no lists as keys?',
      question: 'Suppose a list were a key, and someone changed it after it was stored. What would go wrong?',
      answer: { kind: 'choice', options: [
        { text: 'Its hash would change, and the lookup would search another bucket', correct: true, feedback: 'The entry would still exist, and nobody could find it.' },
        { text: 'The dictionary would become too large', feedback: 'The number of entries stays the same.' },
        { text: 'The value would change as well', feedback: 'The value is a separate object. Only the way to it is lost.' }
      ] },
      reveal: T`Keys must be immutable: numbers, strings, and tuples of such objects. A list as a key gives a «TypeError».`
    },
    {
      type: 'check', id: 'count',
      title: 'Count with a dictionary',
      body: T`Map each character to how often it was seen so far. «d.get(c, 0)» gives «0» for a character that is new.`,
      figure: { widget: 'python.write', params: { code: P`
def counts(text):
    d = {}
    for c in text:
        d[c] = 1
    return d
`, tests: 'counts("aba") == {"a": 2, "b": 1}\ncounts("") == {}\ncounts("mississippi")["s"] == 4' } },
      answer: { kind: 'manipulate', goal: { state: 'passed', is: true }, solution: { code: P`
def counts(text):
    d = {}
    for c in text:
        d[c] = d.get(c, 0) + 1
    return d
` }, prompt: 'Change the function until every test passes.' },
      hint: T`The new count is the old count plus one.`,
      reveal: T`Invariant: «d» holds the counts of the characters seen so far.`
    },
    {
      type: 'check', id: 'key-choice',
      title: 'Choose the key',
      body: T`You want to group words that use the same letters: «tea», «eat», and «ate» belong together.`,
      question: 'Which key brings them together?',
      answer: { kind: 'choice', options: [
        { text: 'The letters of the word in sorted order', correct: true, feedback: T`All three give «aet».` },
        { text: 'The word itself', feedback: 'Then every word is alone in its group.' },
        { text: 'The length of the word', feedback: T`«tea» and «dog» would share a group.` }
      ] },
      reveal: 'Words belong together exactly when their sorted letters agree. With the right key, one pass groups any number of words.'
    },
    {
      type: 'check', id: 'pair',
      title: 'Two numbers with a given sum',
      body: 'Go through the list once and remember what you have seen.',
      question: 'Complete the loop.',
      answer: gaps({ template: G`
seen = set()
for x in items:
    if {0} in seen:
        return True
    {1}
return False`, tiles: ['target - x', 'seen.add(x)', 'x', 'seen.add(target)'], solution: ['target - x', 'seen.add(x)'],
        feedback: { '0:x': 'That finds repeated numbers. Which partner does x need?', '1:seen.add(target)': 'Remember the numbers of the list, so that later ones can find them.' } }),
      reveal: T`The partner of «x» is known, so a lookup replaces the search. Ask before you add, or a number could be its own partner.`
    },
    {
      type: 'check', id: 'compare-cost',
      title: 'What did it save?',
      body: T`A list has $1000$ numbers, and no pair fits.`,
      question: 'How many pairs would the method without a set compare?',
      answer: { kind: 'number', accept: [499500], tolerance: 0, unit: 'pairs', verify: () => { let c = 0; for (let i = 0; i < 1000; i++) c += i; return c; }, feedback: { 1000000: 'That counts each pair twice, and each number with itself.', 499000: T`$\frac{1000 \cdot 999}{2}$ is a little more.` } },
      hint: T`$\frac{n(n-1)}{2}$`,
      reveal: T`$\frac{1000 \cdot 999}{2} = 499\,500$ comparisons, against $1000$ lookups.`
    },
    {
      type: 'limits', id: 'edges',
      title: 'What a dictionary cannot do',
      tests: [
        { name: 'All hashes equal', result: 'Every key lands in one bucket, and a lookup becomes a search through a list.' },
        { name: 'Order', result: 'Hashes scatter the keys. For the next larger key you need sorted data.' },
        { name: 'Missing key', result: T`«d[k]» raises a «KeyError». Use «d.get(k)» or test with «in» when a key may be absent.` }
      ]
    },
    {
      type: 'recap', id: 'keep',
      title: 'What you can do now',
      points: [
        'Explain a lookup: hash, remainder, compare the few keys there.',
        'Say why keys must not change and why collisions do no harm.',
        'Count, group, and find partners in one pass.',
        'Start a design with the sentence "for a given key I want to know this value".'
      ]
    }
  ]
});

register('recursion-stack', {
  objective: 'Write a recursive function by trusting its contract, and see its waiting calls on the stack.',
  minutes: 12,
  cards: [
    {
      type: 'predict', id: 'down-up',
      title: 'Before and after the inner call',
      question: 'What is printed last?',
      figure: trace(P`
def dive(n):
    if n == 0:
        return
    print("in", n)
    dive(n - 1)
    print("out", n)

dive(3)
`, { figure: { controls: [] } }),
      answer: { kind: 'choice', options: [
        { text: T`«out 3»`, correct: true, feedback: 'The first call finishes last.' },
        { text: T`«out 1»`, feedback: 'The innermost call finishes first, and the others still wait.' },
        { text: T`«in 1»`, feedback: 'After the way down, every waiting call goes on with its last line.' }
      ] },
      then: END,
      reveal: 'Each call waits in its own frame until the inner one is done. So the frames finish in the opposite order.'
    },
    {
      type: 'idea', id: 'two-questions',
      title: 'Two questions',
      body: T`<p>A recursive function answers two questions. What is the answer for the smallest case? How does the answer for a smaller case give this one?</p><p>The sum of an empty list is «0». Any other list is a first item and a rest, and its sum is the first item plus the sum of the rest.</p>`,
      figure: trace(P`
def total(items):
    if not items:
        return 0
    return items[0] + total(items[1:])

print(total([4, 1, 7]))
`)
    },
    {
      type: 'discover', id: 'deepest',
      title: 'The deepest moment',
      body: 'The figure shows one box for each open call.',
      figure: trace(P`
def total(items):
    if not items:
        return 0
    return items[0] + total(items[1:])

print(total([4, 1, 7]))
`),
      answer: { kind: 'manipulate', goal: { state: 'depth', is: 4 }, solution: { step: 8 }, prompt: 'Step to a moment when four calls are open.' },
      reveal: 'The lists have lengths 3, 2, 1, and 0. The call with the empty list answers directly, and then the additions begin.'
    },
    {
      type: 'check', id: 'trust',
      title: 'What may you assume?',
      question: T`You are writing the line «return items[0] + total(items[1:])». What may you assume about the inner call?`,
      answer: { kind: 'choice', options: [
        { text: 'That it returns the right sum of the shorter list', correct: true, feedback: 'This is the contract. Induction justifies the trust.' },
        { text: 'Nothing, so you must follow all calls in your head', feedback: 'One level is enough. If the base case and one step are right, all cases are.' },
        { text: 'That it changes the list to the right one', feedback: 'It returns a number. The slice is a new list, and the old one stays.' }
      ] },
      reveal: 'Check the base case. Check that one step is right whenever the smaller call is right. Then every length is covered.'
    },
    {
      type: 'define', id: 'recursion',
      title: 'Recursion',
      term: 'Recursive function',
      statement: 'A function that calls itself on a smaller problem. "Smaller" is measured by a whole number that falls with every inner call and cannot fall forever. The smallest cases are answered directly.',
      hypotheses: ['There is a base case.', 'Every chain of calls reaches it.']
    },
    {
      type: 'check', id: 'nested',
      title: 'Follow the shape of the data',
      body: T`Count the numbers in a list that may contain lists, to any depth. A number counts as one.`,
      figure: { widget: 'python.write', params: { code: P`
def count(x):
    if not isinstance(x, list):
        return 1
    total = 0
    for part in x:
        total += 1
    return total
`, tests: 'count(7) == 1\ncount([1, 2]) == 2\ncount([1, [2, 3], [[4], 5]]) == 5\ncount([]) == 0' } },
      answer: { kind: 'manipulate', goal: { state: 'passed', is: true }, solution: { code: P`
def count(x):
    if not isinstance(x, list):
        return 1
    total = 0
    for part in x:
        total += count(part)
    return total
` }, prompt: 'Change one line until every test passes.' },
      hint: 'A part may be a list itself. Which function knows how many numbers it holds?',
      reveal: 'The loop handles one level, and the recursion handles the depth. You never mention how deep the lists go.'
    },
    {
      type: 'check', id: 'base-missing',
      title: 'A call that never lands',
      body: T`«««
def f(n):
    if n == 0:
        return 0
    return 1 + f(n - 2)
»»»`,
      question: T`What happens with «f(5)»?`,
      answer: { kind: 'choice', options: [
        { text: T`It stops with a «RecursionError»`, correct: true, feedback: T`$5, 3, 1, -1, -3, \ldots$ steps over «0».` },
        { text: T`It returns «2»`, feedback: T`That needs a base case for odd numbers as well.` },
        { text: T`It returns «0»`, feedback: T`Only «n == 0» returns «0», and this chain never gets there.` }
      ] },
      reveal: 'A base case is not enough. Every chain of calls must reach it.'
    },
    {
      type: 'check', id: 'hanoi',
      title: 'The Tower of Hanoi',
      body: T`To move $n$ discs: move the upper $n - 1$ away, move the largest, then move the $n - 1$ on top. So $M(n) = 2M(n - 1) + 1$ with $M(0) = 0$.`,
      question: T`What is $M(5)$?`,
      answer: { kind: 'number', accept: [31], tolerance: 0, unit: 'moves', verify: () => { let m = 0; for (let i = 0; i < 5; i++) m = 2 * m + 1; return m; }, feedback: { 32: T`The rule gives $2^n - 1$.`, 15: T`That is $M(4)$.` } },
      hint: T`Work upwards from $M(0) = 0$.`,
      reveal: T`$0, 1, 3, 7, 15, 31$. In general $M(n) = 2^n - 1$.`
    },
    {
      type: 'discover', id: 'fib-memo',
      title: 'Work done twice',
      body: T`«fib(n)» asks for «fib(n - 1)» and «fib(n - 2)». Pale circles repeat a value that was asked before.`,
      figure: { widget: 'python.calls', params: { n: 5, memo: false }, controls: ['n', 'memo'], readout: true },
      answer: { kind: 'manipulate', goal: { named: 'fewer' }, prompt: T`For $n = 6$, bring the number of calls down to $11$.` },
      reveal: T`Without a memory there are $25$ calls. With one, each value is worked out once, and a repeated question is answered at once.`
    },
    {
      type: 'check', id: 'memo-order',
      title: 'Give it a memory',
      question: T`Order the lines of a «fib» that remembers its results in the dictionary «memo».`,
      answer: { kind: 'order', items: [T`«if n in memo: return memo[n]»`, T`«if n < 2: return n»`, T`«memo[n] = fib(n - 1) + fib(n - 2)»`, T`«return memo[n]»`], feedback: { 0: 'Look into the memory before any work begins.', 1: 'The base case must be tested before the inner calls.', 2: 'Store the result before you return it.' } },
      reveal: T`Now «fib(90)» needs about $180$ calls. Without the memory it would need more than $10^{18}$.`
    },
    {
      type: 'limits', id: 'edges',
      title: 'When a loop is better',
      tests: [
        { name: 'Depth', result: T`Python stops at about a thousand waiting calls. A flat list with a million items needs a loop.` },
        { name: 'Overlap', result: 'If smaller problems repeat, remember their results, or the number of calls explodes.' },
        { name: 'Smallest input', result: 'Test the base case first. A wrong one spoils every larger answer.' }
      ]
    },
    {
      type: 'recap', id: 'keep',
      title: 'What you can do now',
      points: [
        'Write the contract, the base case, and one step that trusts the smaller call.',
        'Name the number that falls in each call.',
        'Read a stack of frames: the newest finishes first.',
        'Notice repeated subproblems and give the function a memory.'
      ]
    }
  ]
});

register('counting-cost', {
  objective: 'Predict how the running time of a program grows with the size of its input.',
  minutes: 12,
  cards: [
    {
      type: 'predict', id: 'race',
      title: 'The faster computer loses',
      body: T`A fast computer does $10^9$ steps a second and needs $n^2$ steps. An old one does $10^6$ steps a second and needs $20n$ steps.`,
      question: T`Which one finishes first for a million items?`,
      figure: { widget: 'python.growth', params: { n: 4 }, controls: [], readout: false },
      answer: { kind: 'choice', options: [
        { text: 'The old computer', correct: true, feedback: '20 seconds against about 17 minutes.' },
        { text: 'The fast computer', feedback: T`It is a thousand times as fast, but it has $50\,000$ times as many steps to do.` }
      ] },
      then: { set: { n: 22 }, animate: 'glide' },
      reveal: T`$\frac{10^{12}}{10^9} = 1000$ seconds against $\frac{2 \cdot 10^7}{10^6} = 20$ seconds. For large inputs, growth beats speed.`
    },
    {
      type: 'idea', id: 'count-steps',
      title: 'Count steps',
      body: T`<p>Seconds depend on the computer. The number of steps depends only on the method and the input size $n$.</p><p>Steps one after another add. A loop multiplies its body by the number of rounds. Find the line that runs most often and count its runs.</p>`
    },
    {
      type: 'check', id: 'pairs',
      title: 'Count the inner line',
      body: T`«««
n = 100
runs = 0
for i in range(n):
    for j in range(i):
        runs += 1
»»»`,
      question: T`How often does the last line run for $n = 100$?`,
      answer: { kind: 'number', accept: [4950], tolerance: 0, unit: 'times', verify: () => { let c = 0; for (let i = 0; i < 100; i++) for (let j = 0; j < i; j++) c++; return c; }, feedback: { 10000: T`The inner loop has only «i» rounds, and «i» starts at $0$.`, 5050: T`The sum runs from $0$ to $99$.` } },
      hint: T`$0 + 1 + 2 + \cdots + 99$`,
      reveal: T`$\frac{100 \cdot 99}{2} = 4950$. For $200$ it is $19\,900$, about four times as much.`
    },
    {
      type: 'define', id: 'big-o',
      title: 'Order of growth',
      term: 'Order of growth',
      symbol: T`$T(n) = O(g(n))$`,
      statement: T`From some size on, the number of steps $T(n)$ stays below a fixed multiple of $g(n)$. Constant factors and slower terms drop out, so $3n^2 + 100n$ is $O(n^2)$.`,
      hypotheses: ['It speaks about large inputs.', 'It does not tell you seconds.']
    },
    {
      type: 'discover', id: 'sixteen',
      title: 'Compare four kinds of growth',
      figure: { widget: 'python.growth', params: { n: 8 }, controls: ['n'], readout: true },
      answer: { kind: 'manipulate', goal: { named: 'tenfold' }, prompt: 'Find the size at which all pairs cost 16 times as much as one pass.' },
      reveal: T`$\frac{n^2}{n} = n$, so the factor equals the size itself. At a million items it is a million.`
    },
    {
      type: 'check', id: 'double',
      title: 'Twice the data',
      body: T`A program with $n^2$ steps takes $3$ seconds for $1000$ items.`,
      question: 'How long does it take for 4000 items?',
      answer: { kind: 'number', accept: [48], tolerance: 0, unit: 'seconds', verify: () => 3 * 4000 ** 2 / 1000 ** 2, feedback: { 12: 'That would be linear growth. The factor 4 must be squared.', 24: T`Four times the size means $4^2$ times the work.` } },
      reveal: T`$4^2 = 16$, and $16 \cdot 3 = 48$ seconds.`
    },
    {
      type: 'discover', id: 'halving',
      title: 'Throw half away',
      body: T`$31$ sorted items. Each look compares the middle one and drops the half that cannot match.`,
      figure: { widget: 'python.halving', params: { target: 21, look: 1 }, controls: ['target', 'look'], readout: true },
      answer: { kind: 'manipulate', goal: { named: 'worst' }, prompt: 'Find an item that needs all five looks, and go to the last look.' },
      reveal: T`After each look at most half is left: $31, 15, 7, 3, 1$. No item needs more than five.`
    },
    {
      type: 'check', id: 'million',
      title: 'A million items',
      question: T`About how many looks does the search by halving need at most for $1\,000\,000$ sorted items?`,
      answer: { kind: 'estimate', min: 1, max: 100, step: 1, value: 20, tolerance: 3, unit: 'looks', verify: () => Math.floor(Math.log2(1e6)) + 1 },
      hint: T`$2^{10}$ is about a thousand.`,
      reveal: T`$2^{20}$ is about a million, so $20$ looks are enough. A billion items need only $30$.`
    },
    {
      type: 'check', id: 'hidden',
      title: 'Find the hidden loop',
      question: T`«items» and «seen» are lists with $n$ entries. Which lines walk through a list? Choose all.`,
      answer: { kind: 'multi', options: [
        { text: T`«if x in seen:»`, correct: true, feedback: 'A list is searched entry by entry.' },
        { text: T`«seen.append(x)»`, feedback: 'Adding at the end takes a fixed amount of work on average.' },
        { text: T`«items.insert(0, x)»`, correct: true, feedback: 'Every entry must move one place.' },
        { text: T`«items[5]»`, feedback: 'The place is computed directly.' }
      ] },
      reveal: T`Inside a loop with $n$ rounds, such a line makes the whole program $O(n^2)$. A set answers «in» in about one step.`
    },
    {
      type: 'check', id: 'write-below',
      title: 'Search by halving',
      body: T`«items» is sorted. Return the first place whose entry is at least «limit». All items before «lo» are smaller. From «hi» on, none is.`,
      figure: { widget: 'python.write', params: { code: P`
def first_at_least(items, limit):
    lo = 0
    hi = len(items)
    while lo < hi:
        mid = (lo + hi) // 2
        if items[mid] < limit:
            hi = mid
        else:
            lo = mid + 1
    return lo
`, tests: 'first_at_least([1, 3, 8], 3) == 1\nfirst_at_least([1, 3, 8], 9) == 3\nfirst_at_least([], 5) == 0\nfirst_at_least(range(10 ** 9), 77) == 77' } },
      answer: { kind: 'manipulate', goal: { state: 'passed', is: true }, solution: { code: P`
def first_at_least(items, limit):
    lo = 0
    hi = len(items)
    while lo < hi:
        mid = (lo + hi) // 2
        if items[mid] < limit:
            lo = mid + 1
        else:
            hi = mid
    return lo
` }, prompt: 'Two lines stand in the wrong places. Repair the function.' },
      hint: T`If the middle entry is too small, can the answer lie to its left?`,
      reveal: T`A middle entry that is too small belongs to the left part, so «lo» moves past it. The billion numbers of the last test take $30$ looks.`
    },
    {
      type: 'check', id: 'why-lines',
      title: 'Say why',
      question: T`Why may «lo» jump to «mid + 1» when «items[mid]» is too small?`,
      answer: { kind: 'choice', options: [
        { text: 'The items are sorted, so everything up to that place is too small as well', correct: true, feedback: 'The invariant about the places before lo stays true.' },
        { text: 'The middle is always the best guess', feedback: 'Halving is about ruling out places. A guess would prove nothing.' },
        { text: 'It makes the loop shorter', feedback: 'That is an effect. It would be wrong without a reason why nothing is lost.' }
      ] },
      reveal: 'One comparison rules out half of the places, and only because of the order. On unsorted data the same program gives nonsense.'
    },
    {
      type: 'limits', id: 'edges',
      title: 'What growth does not tell',
      tests: [
        { name: 'Small inputs', result: T`$n^2$ beats $100n$ for all $n$ below $100$.` },
        { name: 'Same order', result: 'Two methods of the same order can differ by a large factor. Measure them.' },
        { name: 'Memory', result: 'A set of the items seen so far saves time and costs space. The trade must fit your computer.' }
      ]
    },
    {
      type: 'recap', id: 'keep',
      title: 'What you can do now',
      points: [
        'Count the runs of the busiest line for size $n$.',
        T`Predict the effect of doubling the input for $n$, $n^2$, and $\log n$.`,
        'Spot loops that hide in short lines.',
        'Search sorted data by halving, and prove that it loses nothing.'
      ]
    }
  ]
});

register('closures', {
  objective: 'Pass functions as values, build functions that remember, and wrap one function in another.',
  minutes: 12,
  cards: [
    {
      type: 'predict', id: 'counter',
      title: 'Where does the number live?',
      question: 'What does the program print?',
      figure: trace(P`
def make_counter():
    count = 0
    def step():
        nonlocal count
        count += 1
        return count
    return step

tick = make_counter()
tick()
print(tick())
`, { params: { defs: true }, figure: { controls: [] } }),
      answer: { kind: 'choice', options: [
        { text: T`«2»`, correct: true, feedback: T`The function object keeps «count» alive.` },
        { text: T`«1»`, feedback: T`That would need a new «count» in each call. The line «count = 0» ran only once.` },
        { text: 'An error', feedback: T`The outer call has ended, but the inner function still holds its name.` }
      ] },
      then: END,
      reveal: T`The inner function uses «count» of the outer call. So this name survives, and only «tick» can reach it.`
    },
    {
      type: 'idea', id: 'function-object',
      title: 'A function is an object',
      body: T`<p>«square» is a name for a function object. «square(3)» calls it. Without brackets you hold the object itself: you can store it, pass it on, or return it.</p><p>«sorted(words, key=len)» passes the function «len». The sort knows how to sort, and your function says what to compare.</p>`
    },
    {
      type: 'check', id: 'object-result',
      title: 'Object or result?',
      question: T`Complete the function that applies «f» two times.`,
      answer: gaps({ template: G`
def twice(f, x):
    return {0}

print(twice({1}, -3))`, tiles: ['f(f(x))', 'abs', 'f(f)(x)', 'abs(-3)'], solution: ['f(f(x))', 'abs'],
        feedback: { '0:f(f)(x)': T`«f(f)» calls «f» with a function as its argument.`, '1:abs(-3)': 'That passes the number 3. The parameter needs a function.' } }),
      reveal: T`With brackets you call. Without them you pass the function on.`
    },
    {
      type: 'define', id: 'closure',
      title: 'Closure',
      term: 'Closure',
      statement: 'A function object together with links to those names of the enclosing call that its body uses. It looks the names up when it runs.',
      hypotheses: ['Each outer call makes its own names, so two closures do not disturb each other.']
    },
    {
      type: 'check', id: 'two-closures',
      title: 'Two of a kind',
      body: T`«««
def multiplier(k):
    return lambda x: k * x

f = multiplier(3)
g = multiplier(5)
»»»`,
      question: T`What is «f(g(2))»?`,
      answer: { kind: 'number', accept: [30], tolerance: 0, verify: () => 3 * (5 * 2), feedback: { 50: T`«f» keeps its own «k», which is «3».`, 18: T`«g» keeps its own «k», which is «5».` } },
      reveal: T`«g(2)» is «10», and «f(10)» is «30». Two outer calls made two names «k».`
    },
    {
      type: 'predict', id: 'late',
      title: 'Three functions from a loop',
      question: 'What does the program print?',
      figure: trace(P`
fs = []
for i in range(3):
    fs.append(lambda: i)
print([f() for f in fs])
`, { figure: { controls: [] } }),
      answer: { kind: 'choice', options: [
        { text: T`«[2, 2, 2]»`, correct: true, feedback: T`All three look up the same «i», after the loop.` },
        { text: T`«[0, 1, 2]»`, feedback: T`The functions do not store the value of «i». They store the way to the name.` }
      ] },
      then: END,
      reveal: T`There is one name «i», and it is «2» when the functions run. Write «lambda i=i: i» to keep the value of each round.`
    },
    {
      type: 'check', id: 'why-late',
      title: 'Say why',
      question: T`Why does «lambda i=i: i» repair it?`,
      answer: { kind: 'choice', options: [
        { text: 'A default is worked out when the function is built, so each function keeps its own', correct: true, feedback: T`The value goes into a parameter of this one function.` },
        { text: T`It makes «i» a global name`, feedback: T`«i» was a name of the program before. That was the cause.` },
        { text: 'It runs each function at once', feedback: 'Nothing is called in the loop. Only the default is worked out.' }
      ] },
      reveal: 'A name in the body is looked up late, at the call. A default is worked out early, when the function is built.'
    },
    {
      type: 'idea', id: 'decorator',
      title: 'Wrap a function',
      body: T`<p>A <strong>decorator</strong> takes a function and returns one that does the same and a little more. The line «@d» above «def f» means «f = d(f)».</p>«««
def loud(f):
    def wrapper(x):
        return f(x) + "!"
    return wrapper

@loud
def greet(name):
    return "hi " + name
»»»`
    },
    {
      type: 'check', id: 'write-remember',
      title: 'A memory for any function',
      body: T`«remember(f)» should return a function that computes each result once. The list «log» shows which calls really ran.`,
      figure: { widget: 'python.write', params: { code: P`
def remember(f):
    memo = {}
    def wrapper(x):
        return f(x)
    return wrapper
`, tests: 'log = []\ng = remember(lambda x: log.append(x) or x)\n[g(4), g(4), g(5), g(4)] == [4, 4, 5, 4]\nlog == [4, 5]' } },
      answer: { kind: 'manipulate', goal: { state: 'passed', is: true }, solution: { code: P`
def remember(f):
    memo = {}
    def wrapper(x):
        if x not in memo:
            memo[x] = f(x)
        return memo[x]
    return wrapper
` }, prompt: 'Use the dictionary until every test passes.' },
      hint: T`Call «f» only when «x» is not in «memo» yet.`,
      reveal: T`«memo» belongs to the outer call, so it survives between calls. Changing the dictionary moves no name, so «nonlocal» is not needed.`
    },
    {
      type: 'check', id: 'when-safe',
      title: 'When is a memory safe?',
      question: 'Which function may be remembered?',
      answer: { kind: 'choice', options: [
        { text: 'One that returns the number of primes below its argument', correct: true, feedback: 'The same argument always gives the same result.' },
        { text: 'One that returns the present time', feedback: 'The memory would return the time of the first call forever.' },
        { text: 'One that adds a line to a file', feedback: 'The second call would add nothing.' }
      ] },
      reveal: 'Only a pure function may be remembered: its result depends on the arguments alone, and it changes nothing.'
    },
    {
      type: 'counterexample', id: 'snapshot',
      title: 'No photograph',
      claim: 'A closure stores the values of the outside names.',
      drops: 'It stores links to the names.',
      body: T`«««
n = 1
f = lambda: n
n = 5
print(f())
»»»<p>This prints «5». The function follows the name when it runs, and the name has moved.</p>`
    },
    {
      type: 'recap', id: 'keep',
      title: 'What you can do now',
      points: [
        T`Tell the function «f» from its result «f(x)».`,
        'Explain which name a closure keeps alive, and who can reach it.',
        'Predict what functions from a loop see, and keep a value with a default.',
        'Write a decorator that counts, remembers, or checks.'
      ]
    }
  ]
});

register('iterators-generators', {
  objective: 'Explain what a for loop asks of an object, and write functions that hand over one item at a time.',
  minutes: 11,
  cards: [
    {
      type: 'predict', id: 'endless',
      title: 'An endless loop that ends',
      question: 'What does the program print?',
      figure: trace(P`
def squares():
    n = 1
    while True:
        yield n * n
        n += 1

for s in squares():
    if s > 10:
        break
    print(s, end=" ")
`, { figure: { controls: [] } }),
      answer: { kind: 'choice', options: [
        { text: T`«1 4 9»`, correct: true, feedback: 'The function runs only while someone asks for values.' },
        { text: 'Nothing, because the function never returns', feedback: T`At «yield» it hands over a value and pauses.` },
        { text: 'All squares, without end', feedback: T`After «break» nobody asks for the next value.` }
      ] },
      then: END,
      reveal: T`Each request runs the body to the next «yield». After «break» no request comes, so the endless loop stands still.`
    },
    {
      type: 'idea', id: 'protocol',
      title: 'What a for loop asks',
      body: T`<p>«for x in items» calls «iter(items)» once and gets an <strong>iterator</strong>, an object that knows its place. Then it calls «next» again and again. Each call returns one item, or signals the end with «StopIteration».</p><p>The loop needs nothing else. So it works with lists, files, and your own objects.</p>`
    },
    {
      type: 'check', id: 'next-twice',
      title: 'Ask by hand',
      body: T`«««
it = iter([5, 8, 2])
next(it)
»»»`,
      question: T`What does the following «next(it)» return?`,
      answer: { kind: 'number', accept: [8], tolerance: 0, verify: () => { const it = [5, 8, 2][Symbol.iterator](); it.next(); return it.next().value; }, feedback: { 5: 'That one is gone. An iterator moves in one direction.' } },
      reveal: 'The iterator keeps its place, like a bookmark.'
    },
    {
      type: 'define', id: 'generator',
      title: 'Generator',
      term: 'Generator',
      symbol: T`«yield value»`,
      statement: T`A function that contains «yield» returns a generator when it is called, and runs no line yet. Each «next» runs the body to the next «yield», hands the value over, and pauses with the frame alive.`,
      hypotheses: ['A generator can be used once.']
    },
    {
      type: 'check', id: 'who-first',
      title: 'What runs when?',
      body: T`«««
def f():
    print("start")
    yield 1

g = f()
print("made")
next(g)
»»»`,
      question: 'Order what happens.',
      answer: { kind: 'order', items: [T`«f()» returns a generator`, T`«"made"» is printed`, T`«"start"» is printed`, T`«next» returns «1»`], feedback: { 0: T`The call comes first. It runs no line of the body.`, 1: T`The body waits until somebody asks for a value.` } },
      reveal: 'Calling makes the generator. Asking runs it.'
    },
    {
      type: 'check', id: 'write-totals',
      title: 'Running totals',
      body: 'Hand over the sum so far after each item.',
      figure: { widget: 'python.write', params: { code: P`
def totals(items):
    total = 0
    for x in items:
        total += x
    yield total
`, tests: 'list(totals([1, 2, 3])) == [1, 3, 6]\nlist(totals([])) == []\nnext(totals([7, 8])) == 7' } },
      answer: { kind: 'manipulate', goal: { state: 'passed', is: true }, solution: { code: P`
def totals(items):
    total = 0
    for x in items:
        total += x
        yield total
` }, prompt: 'Change one line until every test passes.' },
      hint: T`How often does the function pause now, and how often should it?`,
      reveal: T`The indentation decides. Inside the loop, «yield» pauses once for each item.`
    },
    {
      type: 'check', id: 'memory',
      title: 'Which one stores less?',
      body: T`«data» hands over ten million numbers.`,
      question: 'Which line needs hardly any memory?',
      answer: { kind: 'choice', options: [
        { text: T`«sum(x * x for x in data)»`, correct: true, feedback: 'Each square is added and forgotten.' },
        { text: T`«sum([x * x for x in data])»`, feedback: 'The square brackets store ten million squares first.' },
        { text: T`«len(list(data))»`, feedback: 'This stores every number just to count them.' }
      ] },
      reveal: 'A generator makes a value when it is needed. A list makes all of them at once.'
    },
    {
      type: 'predict', id: 'used-up',
      title: 'Twice the same',
      question: 'What does the program print?',
      figure: trace(P`
g = (x for x in [1, 2, 3])
print(sum(g), sum(g))
`, { figure: { controls: [] } }),
      answer: { kind: 'choice', options: [
        { text: T`«6 0»`, correct: true, feedback: 'The first sum used the generator up.' },
        { text: T`«6 6»`, feedback: 'A list would do that, since it gives a new iterator each time.' }
      ] },
      then: END,
      reveal: 'The second sum finds no items left, and the empty sum is 0. No error warns you.'
    },
    {
      type: 'check', id: 'pipeline',
      title: 'Connect small steps',
      question: 'Build a generator that hands over only the even items.',
      answer: gaps({ template: G`
def evens(items):
    for x in items:
        if {0}:
            {1} x`, tiles: ['x % 2 == 0', 'yield', 'return', 'x % 2 == 1'], solution: ['x % 2 == 0', 'yield'],
        feedback: { '0:x % 2 == 1': 'Those are the odd items.', '1:return': T`«return» ends the function at the first even item.` } }),
      reveal: T`Such steps can be chained: «first(5, evens(numbers))». Each item passes through the whole chain before the next one starts, so nothing is stored.`
    },
    {
      type: 'limits', id: 'edges',
      title: 'What an iterator cannot do',
      tests: [
        { name: 'Second pass', result: 'It is used up. Store the items in a list if you need them twice.' },
        { name: 'Length', result: T`An iterator has no «len» and no «it[3]». It knows only the next item.` },
        { name: 'Endless source', result: T`«list(squares())» never ends. Take a few with «islice(squares(), 5)».` }
      ]
    },
    {
      type: 'recap', id: 'keep',
      title: 'What you can do now',
      points: [
        T`Rewrite a «for» loop with «iter» and «next».`,
        T`Say what runs at the call and what runs at each «next».`,
        'Describe an endless sequence and take only what you need.',
        'Choose a list for repeated use and a generator for one pass.'
      ]
    }
  ]
});

register('classes-protocols', {
  objective: 'Build a type that keeps its data valid and answers the operators of the language.',
  minutes: 12,
  cards: [
    {
      type: 'predict', id: 'two-accounts',
      title: 'Two of the same class',
      question: 'What does the program print?',
      figure: trace(P`
class Account:
    def __init__(self):
        self.balance = 0

    def pay_in(self, amount):
        self.balance += amount

a = Account()
b = Account()
a.pay_in(20)
print(a.balance, b.balance)
`, { figure: { controls: [] } }),
      answer: { kind: 'choice', options: [
        { text: T`«20 0»`, correct: true, feedback: 'Each instance has its own balance.' },
        { text: T`«20 20»`, feedback: T`The class is shared, but «__init__» gave each object its own «balance».` },
        { text: T`«0 0»`, feedback: T`«self» is the object of «a», so its balance changes.` }
      ] },
      then: END,
      reveal: T`«a.pay_in(20)» means «Account.pay_in(a, 20)». The object before the dot becomes «self».`
    },
    {
      type: 'idea', id: 'invariant',
      title: 'Why a class?',
      body: T`<p>A class puts data and the only code that touches it in one place. Its best use is to protect a <strong>class invariant</strong>, a statement that is always true about the data.</p><p>For a fraction: in lowest terms, and the bottom is not zero. The constructor makes it true, every method keeps it, and all other code may rely on it.</p>`
    },
    {
      type: 'check', id: 'who-keeps',
      title: 'Where to check?',
      body: 'A program uses dates in fifty places. A month must lie between 1 and 12.',
      question: 'Where should the check stand?',
      answer: { kind: 'choice', options: [
        { text: T`In the constructor of a class «Date»`, correct: true, feedback: 'No invalid date can come into being, so nobody else has to check.' },
        { text: 'In each of the fifty places', feedback: 'One forgotten place lets a month 13 through.' },
        { text: 'In the line that prints the date', feedback: 'By then a wrong date has already been used in calculations.' }
      ] },
      reveal: 'Check once, at the door. Everything inside can then trust the data.'
    },
    {
      type: 'define', id: 'protocol',
      title: 'Protocol',
      term: 'Protocol',
      symbol: T`«a + b» asks «a.__add__(b)»`,
      statement: T`Methods with an agreed meaning, through which the language reaches your type. «len(a)» asks «__len__», «a == b» asks «__eq__», «for x in a» asks «__iter__», and «print(a)» asks «__str__» or «__repr__».`
    },
    {
      type: 'check', id: 'which-method',
      title: 'Match question and answer',
      question: 'Which method does Python call?',
      answer: gaps({ template: T`<p>«v * 3» calls {0}.</p><p>«len(v)» calls {1}.</p><p>«v == w» calls {2}.</p>`, tiles: ['__mul__', '__len__', '__eq__', '__add__', '__is__'], solution: ['__mul__', '__len__', '__eq__'],
        feedback: { '0:__add__': T`That answers for «+».`, '2:__is__': T`No such method exists. «is» asks about identity, and no class can change that.` } }),
      reveal: 'The operator asks, and the type of the left object answers.'
    },
    {
      type: 'check', id: 'write-vector',
      title: 'Teach + to a vector',
      body: T`Two vectors add part by part: $(1, 2) + (3, -1) = (4, 1)$.`,
      figure: { widget: 'python.write', params: { code: P`
class Vector:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __add__(self, other):
        return self
`, tests: 'v = Vector(1, 2)\nw = Vector(3, -1)\n(v + w).x == 4\n(v + w).y == 1\nv.x == 1' } },
      answer: { kind: 'manipulate', goal: { state: 'passed', is: true }, solution: { code: P`
class Vector:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __add__(self, other):
        return Vector(self.x + other.x,
                      self.y + other.y)
` }, prompt: 'Repair the method for + until every test passes.' },
      hint: T`Build a new «Vector» from the sums of the parts.`,
      reveal: T`The method returns a new object and leaves both vectors alone, as «+» does for numbers.`
    },
    {
      type: 'check', id: 'why-new',
      title: 'Why a new object?',
      question: T`Why should «__add__» not change «self» and return it?`,
      answer: { kind: 'choice', options: [
        { text: T`After «u = v + w», the vector «v» would have changed too`, correct: true, feedback: 'Nobody expects a sum to change its first number.' },
        { text: 'Python forbids a method to change self', feedback: T`«pay_in» does it all the time. The question is what the reader of «+» expects.` },
        { text: 'It would be slower', feedback: 'It would even save an object. The meaning would be wrong.' }
      ] },
      reveal: 'An operator carries a promise. Keep the custom of the built-in types, and your type fits into every program.'
    },
    {
      type: 'check', id: 'equal',
      title: 'Two equal points?',
      body: T`A class «Point» defines «__init__» and nothing else.`,
      question: T`What is «Point(1, 2) == Point(1, 2)»?`,
      answer: { kind: 'choice', options: [
        { text: T`«False»`, correct: true, feedback: T`Without «__eq__», only the same object is equal.` },
        { text: T`«True»`, feedback: 'Python cannot know that the two numbers decide. You must say so.' },
        { text: 'An error', feedback: T`«==» works for all objects.` }
      ] },
      reveal: T`Define «__eq__» to compare the parts. If the objects should also be keys, add a matching «__hash__».`
    },
    {
      type: 'check', id: 'search-order',
      title: 'What a dot finds',
      question: T`Order the places where Python looks for «a.x».`,
      answer: { kind: 'order', items: ['The instance itself', 'The class of the instance', 'The parent classes'], feedback: { 0: 'What belongs to the object itself comes first.', 1: 'The own class comes before the classes it is built on.' } },
      reveal: 'So an instance can override its class, and a class its parents.'
    },
    {
      type: 'counterexample', id: 'shared-list',
      title: 'One list for everybody',
      claim: 'Names written in the class body give each instance its own data.',
      drops: 'The class body runs once.',
      body: T`«««
class Team:
    members = []

a = Team()
b = Team()
a.members.append("Ada")
print(b.members)
»»»<p>This prints «['Ada']». The list belongs to the class. Build it in «__init__», which runs for each instance.</p>`
    },
    {
      type: 'recap', id: 'keep',
      title: 'What you can do now',
      points: [
        T`Translate «a.f(x)» into a call with «self».`,
        'State the invariant of a class, and set it up in the constructor.',
        'Make operators work by answering their protocol.',
        'Prefer a plain function when there is nothing to protect.'
      ]
    }
  ]
});

register('errors-tests', {
  objective: 'Find a mistake by prediction and halving, and prove the repair with a test.',
  minutes: 11,
  cards: [
    {
      type: 'predict', id: 'sunday',
      title: 'The crash on Sunday',
      question: 'Where does the program stop?',
      figure: trace(P`
def average(items):
    return sum(items) / len(items)

week = {"Sat": [3, 5], "Sun": []}
for day in week:
    print(day, average(week[day]))
print("done")
`, { figure: { controls: [] } }),
      answer: { kind: 'choice', options: [
        { text: 'In line 2, in the second round', correct: true, feedback: 'The empty list has length 0.' },
        { text: 'In line 4, because of the empty list', feedback: 'An empty list is a fine value. The trouble starts when someone averages it.' },
        { text: 'Nowhere', feedback: T`Dividing by «len([])» means dividing by zero.` }
      ] },
      then: END,
      reveal: T`The division raises a «ZeroDivisionError». Yet the division did nothing wrong. Someone asked for the average of nothing.`
    },
    {
      type: 'idea', id: 'address',
      title: 'A message with an address',
      body: T`<p>An error travels from the failing call to its caller, and on, until something handles it. The <strong>traceback</strong> lists this path. Read the last line first: it says what happened. The lines above say where.</p><p>That is the place where a promise could not be kept. The mistake may lie earlier.</p>`
    },
    {
      type: 'check', id: 'who-broke',
      title: 'Who broke the contract?',
      body: T`The contract of «average» says: "needs at least one number".`,
      question: 'Where does the repair of the weekly program belong?',
      answer: { kind: 'choice', options: [
        { text: 'In the loop, which passed an empty list', correct: true, feedback: 'The caller broke the contract.' },
        { text: T`In «average»: return «0» for an empty list`, feedback: 'Then Sunday would show an average of 0, as if something had been measured.' },
        { text: 'In the division', feedback: 'Division by zero has no answer. The operator did what it could.' }
      ] },
      reveal: 'A contract tells you whose mistake it is. Without one, you can only argue.'
    },
    {
      type: 'define', id: 'exception',
      title: 'Exception',
      term: 'Exception',
      symbol: T`«raise ValueError("...")»`,
      statement: T`An object that says why a call cannot keep its contract. It ends the open calls one after another, until a «try» with a matching «except» handles it, or the program ends.`,
      hypotheses: ['Raise early, with a message in words.', 'Handle only the type you expect, where you can do something useful.']
    },
    {
      type: 'check', id: 'write-raise',
      title: 'Complain at the door',
      body: T`Make «average» refuse an empty list with a «ValueError». The test «raises» checks that a call complains.`,
      figure: { widget: 'python.write', params: { code: P`
def average(items):
    return sum(items) / len(items)
`, tests: 'average([3, 5]) == 4\nraises(ValueError, average, [])' } },
      answer: { kind: 'manipulate', goal: { state: 'passed', is: true }, solution: { code: P`
def average(items):
    if not items:
        raise ValueError("needs at least one number")
    return sum(items) / len(items)
` }, prompt: 'Change the function until both tests pass.' },
      hint: T`Test «if not items:» in the first line of the body.`,
      reveal: 'The caller now reads what went wrong in words, at the moment it happens.'
    },
    {
      type: 'check', id: 'try-flow',
      title: 'Follow the flow',
      body: T`«««
log = []
try:
    log.append(1)
    int("abc")
    log.append(2)
except ValueError:
    log.append(3)
»»»`,
      question: T`What is «log» at the end?`,
      answer: { kind: 'choice', options: [
        { text: T`«[1, 3]»`, correct: true, feedback: T`The error skips the rest of the «try» block.` },
        { text: T`«[1, 2, 3]»`, feedback: T`After the error, the program does not return to the «try» block.` },
        { text: T`«[3]»`, feedback: 'What ran before the error stays done.' }
      ] },
      reveal: 'An exception jumps to the matching handler. It undoes nothing.'
    },
    {
      type: 'idea', id: 'halve',
      title: 'Halve the search',
      body: T`<p>The state was right at the start and is wrong at the end. Look in the middle. If it is still right there, the mistake comes later. Otherwise it came earlier.</p><p>Each look halves the part that can hide the mistake. To look well, write down first what should be true at that point. That is the invariant.</p>`
    },
    {
      type: 'check', id: 'ten-looks',
      title: 'How many looks?',
      question: T`A wrong value appears somewhere in $1000$ steps. About how many looks in the middle find the guilty step?`,
      answer: { kind: 'estimate', min: 1, max: 100, step: 1, value: 10, tolerance: 2, unit: 'looks', verify: () => Math.ceil(Math.log2(1000)) },
      hint: T`How often can you halve $1000$?`,
      reveal: T`$2^{10} = 1024$, so ten looks are enough. Reading from the top takes $500$ on average.`
    },
    {
      type: 'check', id: 'cases',
      title: 'Choose your cases',
      body: T`A function returns the largest item of a list with at least one number.`,
      question: T`Which cases can show the mistake «best = 0» at the start? Choose all.`,
      answer: { kind: 'multi', options: [
        { text: T`«[-5, -2]»`, correct: true, feedback: T`The result would be «0».` },
        { text: T`«[1, 2, 3]»`, feedback: T`The first item already beats «0».` },
        { text: T`«[-7]»`, correct: true, feedback: T`One negative item is the smallest witness.` },
        { text: T`«[9, 9]»`, feedback: 'Equal items test something else.' }
      ] },
      reveal: 'Tests of the same kind find the same mistakes. Vary them: one item, the edges, negative, equal, large.'
    },
    {
      type: 'check', id: 'method-order',
      title: 'The method',
      question: 'Order the steps of a careful search.',
      answer: { kind: 'order', items: ['Find a small input that fails every time', 'Write what should be true in the middle', 'Look there, and keep the half with the mistake', 'Repair the one line that is left', 'Keep the small input as a test'], feedback: { 0: 'Without a failure that repeats, you cannot tell whether a repair worked.', 1: 'You need a prediction before you look, or everything seems plausible.' } },
      reveal: 'If you cannot say why the repair works, you have moved the mistake.'
    },
    {
      type: 'counterexample', id: 'all-pass',
      title: 'All tests pass',
      claim: 'All tests pass, so the program is right.',
      drops: 'Tests cover finitely many inputs.',
      body: T`<p>«def words(t): return t.count(" ") + 1» passes for «"a b"» and for «"one two three"». For «""» it returns «1», and for two spaces in a row it counts too many.</p><p>One failing test refutes a program. No number of passing tests proves it. An invariant argues about all inputs at once, so use both.</p>`
    },
    {
      type: 'recap', id: 'keep',
      title: 'What you can do now',
      points: [
        'Read a traceback from the bottom, and ask who broke the contract.',
        'Raise early with a clear message, and handle only what you expect.',
        'Halve the search with a prediction at each look.',
        'Turn every mistake into a test that fails before the repair.'
      ]
    }
  ]
});

register('graphs-search', {
  objective: 'Describe a map or a puzzle as a graph, and find a shortest way with a search in waves.',
  minutes: 12,
  cards: [
    {
      type: 'predict', id: 'first-touch',
      title: 'Which wave touches the flag?',
      body: 'A search starts at the top left. In each round it enters every free place next to a place that it knows. Gray blocks are walls.',
      question: 'The shortest way to the flag has 17 steps. When does the search touch it?',
      figure: { widget: 'python.waves', params: { round: 0 }, controls: [], readout: false },
      answer: { kind: 'choice', options: [
        { text: 'In round 17', correct: true, feedback: 'Each round goes one step further in all directions.' },
        { text: 'Later, because it also walks into dead ends', feedback: 'It enters the dead ends too, but in the same rounds. They cost work and no rounds.' }
      ] },
      then: { set: { round: 17 }, animate: 'glide' },
      reveal: 'After round 5, exactly the places at distance 5 or less are known. So the number of the round is the distance.'
    },
    {
      type: 'define', id: 'graph',
      title: 'Places and connections',
      term: 'Graph',
      symbol: T`$G = (V, E)$`,
      statement: T`A graph consists of a set $V$ of places and a set $E$ of connections between pairs of places. In Python, a dictionary leads from each place to the list of its neighbors.`,
      hypotheses: ['A place can be a city, a person, or one position of a puzzle.', 'The distance is the smallest number of connections between two places.']
    },
    {
      type: 'check', id: 'by-hand',
      title: 'Count by hand',
      body: T`«««
roads = {
    "A": ["B", "C"],
    "B": ["A", "D"],
    "C": ["A", "D"],
    "D": ["B", "C", "E"],
    "E": ["D"],
}
»»»`,
      question: 'What is the distance from A to E?',
      answer: { kind: 'number', accept: [3], tolerance: 0, unit: 'steps', verify: () => { const g = { A: 'BC', B: 'AD', C: 'AD', D: 'BCE', E: 'D' }; const d = { A: 0 }; const q = ['A']; for (const p of q) for (const n of g[p]) if (!(n in d)) { d[n] = d[p] + 1; q.push(n); } return d.E; }, feedback: { 4: 'Count the connections on the way. The places on it are one more.', 2: 'D is reached in two steps, and E comes after D.' } },
      hint: 'First wave: B and C. Which places does the second wave add?',
      reveal: 'B and C have distance 1, D has distance 2, and E has distance 3.'
    },
    {
      type: 'idea', id: 'queue',
      title: 'First found, first handled',
      body: T`<p>The program keeps the places in a list, the <strong>queue</strong>, in the order of discovery. The loop takes them from the front. New places join at the end.</p><p>A dictionary notes the distance of every known place. A place that is already known is skipped, so nothing is handled twice.</p>`
    },
    {
      type: 'discover', id: 'watch',
      title: 'Watch the queue grow',
      body: 'The loop runs through a list that becomes longer while it runs.',
      figure: trace(P`
near = {1: [2, 3], 2: [1, 4], 3: [1, 4],
        4: [2, 3, 5], 5: [4]}
known = {1: 0}
queue = [1]
for place in queue:
    for x in near[place]:
        if x not in known:
            known[x] = known[place] + 1
            queue.append(x)
print(known)
`),
      answer: { kind: 'manipulate', goal: { named: 'end' }, prompt: T`Run the program to its end, and compare the order in «queue» with the numbers in «known».` },
      reveal: T`The queue is $1, 2, 3, 4, 5$ and the distances are $0, 1, 1, 2, 3$. They never fall.`
    },
    {
      type: 'check', id: 'why-shortest',
      title: 'Say why',
      question: 'Why is the first number that a place gets already its smallest?',
      answer: { kind: 'choice', options: [
        { text: 'All places at distance 1 are handled before any at distance 2, and so on', correct: true, feedback: 'So a place is found from a neighbor that is as close to the start as possible.' },
        { text: 'The program compares all ways and keeps the best', feedback: 'It never compares ways. A known place is simply skipped.' },
        { text: 'Every place has only one way to it', feedback: 'Place 4 can be reached through 2 and through 3.' }
      ] },
      reveal: 'A shorter way would come through a place that was handled earlier, and that place would have found this one already.'
    },
    {
      type: 'check', id: 'order',
      title: 'Put one round in order',
      question: 'What happens when the loop handles a place?',
      answer: { kind: 'order', items: ['Take the next place from the front of the queue', 'Look at each of its neighbors', 'Skip a neighbor that is already known', 'Give a new neighbor its distance and add it to the end'], feedback: { 0: 'The round starts with a place.', 1: 'Only a neighbor can be known or new.', 2: 'The test comes before the change.' } },
      reveal: 'The neighbor becomes known at the moment when it joins the queue. If the program waited longer, the same place could join many times.'
    },
    {
      type: 'check', id: 'cost',
      title: 'What does it cost?',
      body: T`A map has $400$ crossings and $700$ two-way streets. Every crossing can be reached.`,
      question: 'How often does the inner loop run in total?',
      answer: { kind: 'number', accept: [1400], tolerance: 0, unit: 'times', verify: () => 2 * 700, feedback: { 700: 'Each street stands in two lists, one for each of its ends.', 280000: 'The inner loop only looks at the neighbors of one place.' } },
      reveal: T`Each street is seen from both ends: $2 \cdot 700$. With $V$ places and $E$ connections the cost is $O(V + E)$.`
    },
    {
      type: 'check', id: 'write',
      title: 'Write the search',
      body: T`Return a dictionary with the distance of every place that can be reached.`,
      figure: { widget: 'python.write', params: { code: P`
def distances(near, start):
    known = {start: 0}
    queue = [start]
    for place in queue:
        for x in near[place]:
            known[x] = known[place] + 1
            queue.append(x)
        if len(queue) > 99:
            break
    return known
`, tests: 'distances({1: [2], 2: [1]}, 1) == {1: 0, 2: 1}\ndistances({1: [2, 3], 2: [1, 4], 3: [1, 4], 4: [2, 3]}, 1)[4] == 2\ndistances({1: [], 2: []}, 1) == {1: 0}' } },
      answer: { kind: 'manipulate', goal: { state: 'passed', is: true }, solution: { code: P`
def distances(near, start):
    known = {start: 0}
    queue = [start]
    for place in queue:
        for x in near[place]:
            if x not in known:
                known[x] = known[place] + 1
                queue.append(x)
    return known
` }, prompt: 'One test is missing, so the search walks back and forth. Add it, and remove the emergency brake.' },
      hint: 'When should a neighbor be skipped?',
      reveal: T`Without «if x not in known» the search returns to the start and raises its distance again and again.`
    },
    {
      type: 'check', id: 'puzzle',
      title: 'A puzzle is a graph too',
      body: T`Start with the number $1$. One step adds $1$ or doubles the number.`,
      question: T`How many steps are needed at least to reach $12$?`,
      answer: { kind: 'number', accept: [4], tolerance: 0, unit: 'steps', verify: () => { const d = { 1: 0 }; const q = [1]; for (const p of q) for (const n of [p + 1, 2 * p]) if (!(n in d) && n <= 12) { d[n] = d[p] + 1; q.push(n); } return d[12]; }, feedback: { 5: T`Try to end with two doublings: $3, 6, 12$.` } },
      hint: T`Search from the other end: $12$ can come from $11$ or from $6$.`,
      reveal: T`$1, 2, 3, 6, 12$. The places are numbers, and nobody had to write the graph down.`
    },
    {
      type: 'counterexample', id: 'lengths',
      title: 'When roads have lengths',
      claim: 'The search in waves always finds the shortest road trip.',
      drops: 'Every connection has the same length.',
      body: T`<p>One road of $100$ km leads from A to B. Another way uses two roads of $10$ km each. The first wave finds the single road and stops there.</p><p>The search counts roads. For kilometers, the program must always continue with the place that has the smallest total so far.</p>`
    },
    {
      type: 'recap', id: 'keep',
      title: 'What you can do now',
      points: [
        'Name the places and the steps of a problem.',
        'Search in waves with a queue and a dictionary of known places.',
        'Explain why the first way found has the fewest steps.',
        T`Predict the cost $O(V + E)$, and say when waves are not enough.`
      ]
    }
  ]
});

register('bits-bytes', {
  objective: 'Read a row of bits as a number, as a negative number, and as text.',
  minutes: 12,
  cards: [
    {
      type: 'predict', id: 'what-is-it',
      title: 'What do these bits say?',
      body: T`One program reads these eight bits as the number $72$. Another reads them as the letter H.`,
      question: 'Which program is right?',
      figure: { widget: 'python.bits', params: { pattern: 72 }, controls: [], readout: false },
      answer: { kind: 'choice', options: [
        { text: 'Both, because bits get their meaning from an agreement', correct: true, feedback: 'The pattern is the same. The two programs follow different agreements.' },
        { text: 'Only the first, because bits are numbers', feedback: 'Reading them as a number is an agreement too.' }
      ] },
      then: { set: { pattern: 72 }, animate: false },
      reveal: T`Place values give $64 + 8 = 72$, and the worldwide list of characters has H at number $72$.`
    },
    {
      type: 'idea', id: 'double',
      title: 'Each bit doubles',
      body: T`<p>A <strong>bit</strong> is one choice between $0$ and $1$. Each further bit doubles the number of patterns, so $n$ bits have $2^n$ patterns.</p><p>Eight bits are a <strong>byte</strong>, with $256$ patterns. The places count $1, 2, 4, 8, 16, 32, 64, 128$ from right to left.</p>`
    },
    {
      type: 'discover', id: 'build-a',
      title: 'Build a letter',
      body: T`The letter A has the number $65$. Each button flips one place.`,
      figure: { widget: 'python.bits', params: { pattern: 0 }, controls: PLACES, readout: true },
      answer: { kind: 'manipulate', goal: { named: 'letter' }, prompt: 'Build the pattern of the letter A, number 65.' },
      reveal: T`$65 = 64 + 1$, so the pattern is $01000001$.`
    },
    {
      type: 'check', id: 'read',
      title: 'Read a pattern',
      question: T`Which number has the binary digits $101100$?`,
      answer: { kind: 'number', accept: [44], tolerance: 0, verify: () => parseInt('101100', 2), feedback: { 13: 'You read the digits from the other end.', 22: 'The last place counts 1, and it holds a 0. Check the other places again.' } },
      hint: T`The places count $32, 16, 8, 4, 2, 1$.`,
      reveal: T`$32 + 8 + 4 = 44$.`
    },
    {
      type: 'discover', id: 'divide',
      title: 'Find the digits',
      body: T`Dividing by $2$ again and again gives the digits from right to left.`,
      figure: trace(P`
n = 13
digits = ""
while n > 0:
    digits = str(n % 2) + digits
    n = n // 2
print(digits)
`),
      answer: { kind: 'manipulate', goal: { named: 'end' }, prompt: T`Run the program to its end. In each round compare «n» with the digit that is added.` },
      reveal: T`$13, 6, 3, 1$ leave the remainders $1, 0, 1, 1$. Written from right to left they are $1101 = 8 + 4 + 1$.`
    },
    {
      type: 'check', id: 'write-binary',
      title: 'Read digits with a loop',
      body: T`A further digit on the right moves the others one place to the left.`,
      figure: { widget: 'python.write', params: { code: P`
def from_binary(text):
    value = 0
    for digit in text:
        value = value + int(digit)
    return value
`, tests: 'from_binary("1") == 1\nfrom_binary("1011") == 11\nfrom_binary("100000") == 32' } },
      answer: { kind: 'manipulate', goal: { state: 'passed', is: true }, solution: { code: P`
def from_binary(text):
    value = 0
    for digit in text:
        value = 2 * value + int(digit)
    return value
` }, prompt: 'Change one line so that the function returns the number.' },
      hint: 'What happens to the value of all earlier digits when they move one place?',
      reveal: T`After each round, «value» is the number that the digits so far stand for. Moving them one place doubles it.`
    },
    {
      type: 'check', id: 'width',
      title: 'How many bits?',
      question: T`A school gives each of its $900$ students a different pattern. How many bits are needed at least?`,
      answer: { kind: 'number', accept: [10], tolerance: 0, unit: 'bits', verify: () => { let n = 0; while (2 ** n < 900) n++; return n; }, feedback: { 9: T`$2^9 = 512$ patterns are not enough.`, 900: 'Each bit doubles the number of patterns, so far fewer are needed.' } },
      reveal: T`$2^9 = 512$ is too small, and $2^{10} = 1024$ is enough.`
    },
    {
      type: 'define', id: 'complement',
      title: 'Numbers below zero',
      term: "Two's complement",
      symbol: T`$-b_{7} \cdot 128 + b_6 \cdot 64 + \cdots + b_0$`,
      statement: T`With eight bits, the first place counts $-128$ in place of $+128$. All other places count as before. The range is $-128$ to $127$.`,
      hypotheses: ['The number of bits must be fixed first.', T`Counting goes around like a clock: one step below $0$ is the pattern of $255$.`]
    },
    {
      type: 'discover', id: 'minus-three',
      title: 'Build a negative number',
      figure: { widget: 'python.bits', params: { pattern: 3, signed: true }, controls: PLACES, readout: true },
      answer: { kind: 'manipulate', goal: { named: 'minus' }, solution: { pattern: 253 }, prompt: 'The first place counts $-128$. Build the number $-3$.' },
      hint: T`$-128 + 125 = -3$. How do you build $125$ from the seven other places?`,
      reveal: T`$-128 + 64 + 32 + 16 + 8 + 4 + 1 = -3$. Without a sign, the same pattern is $253 = 256 - 3$.`
    },
    {
      type: 'check', id: 'overflow',
      title: 'Over the edge',
      body: T`A game stores points in eight bits with a sign. A player has $127$ points and wins one more.`,
      question: 'What does the game show?',
      answer: { kind: 'choice', options: [
        { text: T`$-128$`, correct: true, feedback: T`$01111111$ becomes $10000000$, and the first place counts $-128$.` },
        { text: T`$128$`, feedback: T`$128$ lies outside the range of eight bits with a sign.` },
        { text: T`$0$`, feedback: T`This would happen without a sign, one step after $255$.` }
      ] },
      reveal: T`This is called overflow. A whole number in Python cannot overflow, because it uses as many bits as it needs. In tables with a fixed width it can.`
    },
    {
      type: 'derive', id: 'utf8',
      title: 'One letter, two bytes',
      body: T`The letter é has the number $233$. One byte must also say how to read it, so UTF-8 uses two.`,
      steps: [
        { tex: String.raw`233 = 3 \cdot 64 + 41`, why: 'Cut off the last six bits. They go into the second byte.' },
        { tex: String.raw`192 + 3 = 195`, why: T`$192$ is $11000000$. This mark says: a character with two bytes begins here.`, ask: 'What does the first byte look like?' },
        { tex: String.raw`128 + 41 = 169`, why: T`$128$ is $10000000$. This mark says: I belong to the character before me.`, ask: 'And the second byte?' }
      ]
    },
    {
      type: 'check', id: 'two-bytes',
      title: 'Write another letter',
      body: T`The letter ö has the number $246 = 3 \cdot 64 + 54$.`,
      question: 'Which two bytes does UTF-8 use?',
      answer: gaps({ template: G`[{0}, {1}]`, tiles: ['195', '182', '246', '54'], solution: ['195', '182'],
        feedback: { '0:246': T`$246$ is the number of the character. A first byte needs the mark $192$.`, '1:54': T`A following byte needs the mark $128$.` } }),
      reveal: T`$192 + 3 = 195$ and $128 + 54 = 182$. Only the second byte differs from é, because the two letters have the same first part.`
    },
    {
      type: 'check', id: 'garbled',
      title: 'A strange name',
      body: 'A website shows the name José as "JosÃ©". Every other letter is right.',
      question: 'What happened?',
      answer: { kind: 'choice', options: [
        { text: 'The two bytes of é were read as two characters', correct: true, feedback: T`An older agreement gives $195$ and $169$ a character each.` },
        { text: 'The bytes were damaged on the way', feedback: 'Damage would hit the other letters too, and it would not give the same pair each time.' },
        { text: 'The font has no é', feedback: 'Then you would see an empty box in its place.' }
      ] },
      reveal: 'The data is intact. Read it again as UTF-8, and the name is right.'
    },
    {
      type: 'limits', id: 'readings',
      title: 'Where readings go wrong',
      tests: [
        { name: 'Unknown agreement', result: 'Bits alone never tell which reading is meant. The type of a file or of a variable must say it.' },
        { name: 'Fixed width', result: T`With eight bits and a sign, $100 + 100$ gives $-56$.` },
        { name: 'Counting characters', result: T`«len("é")» is $1$, and in a UTF-8 file the letter takes two bytes. Most emoji take four.` }
      ]
    },
    {
      type: 'recap', id: 'keep',
      title: 'What you can do now',
      points: [
        T`Read and write whole numbers in base two.`,
        'Read a pattern with a sign, and foresee an overflow.',
        'Explain how UTF-8 writes a character with several bytes.',
        'Ask for the agreement before you say what bits mean.'
      ]
    }
  ]
});

register('source-machine', {
  objective: 'Follow a line of Python down to instructions, and build the machine that carries them out.',
  minutes: 13,
  cards: [
    {
      type: 'predict', id: 'who',
      title: 'Who knows about brackets?',
      body: T`A processor carries out one small instruction after another. It knows nothing about brackets.`,
      question: T`How can «2 * (3 + 4)» still give $14$?`,
      figure: { widget: 'python.stack', params: { program: 'first', step: 0 }, controls: [], readout: false },
      answer: { kind: 'choice', options: [
        { text: 'The order of the instructions already contains the brackets', correct: true, feedback: 'Python worked out the structure before the first instruction ran.' },
        { text: 'There is an instruction for brackets', feedback: 'No instruction in the list speaks of brackets.' }
      ] },
      then: { set: { step: 5 }, animate: 'glide' },
      reveal: T`The sum comes before the multiplication in the list. The machine only follows the list.`
    },
    {
      type: 'idea', id: 'layers',
      title: 'Four forms of one program',
      body: T`<p>You type <strong>characters</strong>. Python groups them into names, numbers, and signs. It finds the structure, a <strong>tree</strong>. It flattens the tree into a list of small instructions, the <strong>bytecode</strong>. A program called the interpreter carries them out.</p><p>The interpreter itself is <strong>machine code</strong>, the only language of the chip.</p>`
    },
    {
      type: 'check', id: 'top',
      title: 'The top of the tree',
      question: T`In «1 + 2 * 3», which operation is at the top of the tree?`,
      answer: { kind: 'choice', options: [
        { text: 'The addition, because it is done last', correct: true, feedback: 'It needs the product before it can start.' },
        { text: 'The multiplication, because it is done first', feedback: 'What is done first lies deepest in the tree.' }
      ] },
      reveal: T`The tree is «("+", 1, ("*", 2, 3))». With brackets, «(1 + 2) * 3» has the multiplication at the top.`
    },
    {
      type: 'discover', id: 'three-high',
      title: 'Three values wait',
      body: T`«push» puts a value on the stack. A sign takes the two top values and puts back the result.`,
      figure: { widget: 'python.stack', params: { program: 'second', step: 0 }, controls: ['program', 'step'], readout: true },
      answer: { kind: 'manipulate', goal: { named: 'three' }, prompt: 'Find an expression and a moment at which three values wait on the stack.' },
      reveal: T`In «2 * (3 + 4)» the $2$ must wait until the sum is ready. In «2 * 3 + 4» the product is formed at once.`
    },
    {
      type: 'check', id: 'follow',
      title: 'Follow the stack',
      body: T`<p>push 10, push 4, push 3, subtract, multiply</p>`,
      question: 'Here subtract means: lower value minus top value. What is left at the end?',
      answer: { kind: 'number', accept: [10], tolerance: 0, verify: () => 10 * (4 - 3), feedback: { '-10': 'The value below the top comes first: 4 minus 3.', 37: 'subtract comes before multiply.', 18: 'Here subtract joins only the two values on top.' } },
      reveal: T`subtract gives $4 - 3 = 1$, and multiply gives $10 \cdot 1 = 10$. The expression was «10 * (4 - 3)».`
    },
    {
      type: 'check', id: 'flatten',
      title: 'Flatten a tree',
      question: T`Put the instructions for «(5 + 1) * 7» in order.`,
      answer: { kind: 'order', items: ['push 5', 'push 1', 'add', 'push 7', 'multiply'], feedback: { 0: 'Begin with the left part, from its left.', 2: 'The left part is finished by its sign before the right part starts.', 4: 'The top of the tree comes last.' } },
      reveal: 'Left part, right part, sign. The rule holds at every level of the tree, so a short recursive function can flatten any expression.'
    },
    {
      type: 'check', id: 'build',
      title: 'Build the machine',
      body: T`Each instruction is a tuple such as «("push", 7)» or «("subtract",)».`,
      figure: { widget: 'python.write', params: { code: P`
def run(code):
    stack = []
    for name, *rest in code:
        if name == "push":
            stack.append(rest[0])
        else:
            a = stack.pop()
            b = stack.pop()
            if name == "add":
                stack.append(a + b)
            else:
                stack.append(a - b)
    return stack.pop()
`, tests: 'run([("push", 5)]) == 5\nrun([("push", 2), ("push", 3), ("add",)]) == 5\nrun([("push", 7), ("push", 2), ("subtract",)]) == 5' } },
      answer: { kind: 'manipulate', goal: { state: 'passed', is: true }, solution: { code: P`
def run(code):
    stack = []
    for name, *rest in code:
        if name == "push":
            stack.append(rest[0])
        else:
            b = stack.pop()
            a = stack.pop()
            if name == "add":
                stack.append(a + b)
            else:
                stack.append(a - b)
    return stack.pop()
` }, prompt: 'Sums are right and differences are wrong. Repair the machine.' },
      hint: 'Which of the two values was pushed last?',
      reveal: 'The second value lies on top, so it comes off first. A sum hides the mistake, because its order does not matter.'
    },
    {
      type: 'define', id: 'chip',
      title: 'The chip',
      term: 'Program counter',
      symbol: T`$c \to c + 1$`,
      statement: T`Below all programs, the chip repeats one cycle. It fetches the instruction at the address $c$ in the program counter, carries it out, and moves on to $c + 1$. A jump sets $c$ to another address.`,
      hypotheses: ['Instructions are bytes in the same memory as the data.', 'A jump back that depends on a test is a loop.']
    },
    {
      type: 'check', id: 'jump',
      title: 'Count the instructions',
      body: T`<ol start="0"><li>set «n» to $3$</li><li>lower «n» by $1$</li><li>jump to 1 if «n» is not zero</li><li>stop</li></ol>`,
      question: 'How many instructions does the chip carry out, the stop included?',
      answer: { kind: 'number', accept: [8], tolerance: 0, unit: 'instructions', verify: () => { let c = 1; let n = 3; do { n--; c += 2; } while (n); return c + 1; }, feedback: { 4: 'The jump goes back, so two of the lines run several times.', 7: 'Count the stop as well.' } },
      reveal: T`$1 + 3 \cdot 2 + 1 = 8$. Every «while» and every «for» ends as a test with a jump back.`
    },
    {
      type: 'check', id: 'speed',
      title: 'Where the time goes',
      body: T`A Python loop adds ten million numbers in half a second. A library with a loop in machine code needs a hundredth of a second.`,
      question: 'What does the interpreter do extra for each addition? Choose all.',
      answer: { kind: 'multi', options: [
        { text: 'It fetches and reads bytecode', correct: true, feedback: 'The machine for the bytecode is itself a program.' },
        { text: 'It looks up the types of both objects', correct: true, feedback: T`«+» means one thing for numbers and another for lists.` },
        { text: 'It reads your source text again', feedback: 'The text is read once, before the run.' },
        { text: 'It compares every pair of numbers', feedback: 'Both loops make one pass.' }
      ] },
      reveal: T`Both programs take $n$ additions, so their order of growth is the same. The constant factor differs.`
    },
    {
      type: 'limits', id: 'ai',
      title: 'What each layer promises',
      tests: [
        { name: 'A compiler', result: 'It keeps the meaning of the program exactly.' },
        { name: 'A library', result: 'It does what its description says. Read the description.' },
        { name: 'A language model that writes code', result: 'It turns a sentence into a likely program. The sentence can be read in several ways, and the program can be wrong. You must read it and test it.' }
      ]
    },
    {
      type: 'recap', id: 'keep',
      title: 'What you can do now',
      points: [
        'Name the forms that a line of Python passes through.',
        'Flatten an expression, and follow its stack.',
        'Explain a loop as a test with a jump.',
        'Say why a library can be faster with the same method.'
      ]
    }
  ]
});

register('limits-computation', {
  objective: 'Prove that no program can tell for every program whether it stops, and say what to do in its place.',
  minutes: 13,
  cards: [
    {
      type: 'predict', id: 'prize',
      title: 'The perfect checker',
      body: 'A company offers a prize for a program that reads any program and always says correctly whether it will stop.',
      question: 'Can somebody win the prize with enough time and a better computer?',
      answer: { kind: 'choice', options: [
        { text: 'No, such a program cannot exist', correct: true, feedback: 'The next cards prove it.' },
        { text: 'Yes, it is only very hard', feedback: 'Many people think so. The proof on the next cards needs six lines of Python.' }
      ] },
      reveal: 'Some tasks wait for a better idea. This one is impossible, and that can be proved.'
    },
    {
      type: 'idea', id: 'assume',
      title: 'Suppose it exists',
      body: T`<p>Somebody hands us «stops(f, x)». It returns «True» if the call «f(x)» ends and «False» if it runs forever. It always answers, and it is always right.</p><p>We do not ask how it works. We only use it, inside a new program.</p>`
    },
    {
      type: 'check', id: 'contrary',
      title: 'A program that does the opposite',
      body: T`«««
def contrary(f):
    if stops(f, f):
        while True:
            pass
    return "I stopped"
»»»`,
      question: T`The checker says that «contrary(contrary)» stops. What does the call do?`,
      answer: { kind: 'choice', options: [
        { text: 'It runs forever', correct: true, feedback: 'The test is true, so it enters the endless loop.' },
        { text: 'It stops', feedback: T`Read the line below «if stops(f, f):».` }
      ] },
      reveal: 'The prediction was "stops", and the program runs forever. So this prediction is wrong.'
    },
    {
      type: 'check', id: 'other-case',
      title: 'The other prediction',
      question: T`Now the checker says that «contrary(contrary)» runs forever. Complete the sentence.`,
      answer: gaps({ template: T`<p>Then «stops(f, f)» is {0}, and the call gives {1}.</p>`, tiles: ['False', '"I stopped"', 'True'], solution: ['False', '"I stopped"'],
        feedback: { '0:True': T`«True» would be the prediction that it stops.`, '1:True': T`Read the last line of «contrary».` } }),
      reveal: 'Again the prediction is wrong. Both answers fail for this one call, so a checker that is always right does not exist.'
    },
    {
      type: 'define', id: 'undecidable',
      title: 'The halting problem',
      term: 'Undecidable question',
      symbol: T`$H(p, x)$`,
      statement: T`A yes or no question is undecidable if no program stops on every input with the right answer. "Does the program $p$ stop on the input $x$?" is undecidable.`,
      hypotheses: ['It speaks about one method for all programs.', 'It does not depend on the speed of a computer.']
    },
    {
      type: 'discover', id: 'diagonal',
      title: 'A row that is missing',
      body: 'Each row shows on which inputs one program stops. Each button flips one entry of your row.',
      figure: { widget: 'python.diagonal', params: { own: 28, diagonal: true }, controls: ['flip-1', 'flip-2', 'flip-3', 'flip-4', 'flip-5', 'diagonal'], readout: true },
      answer: { kind: 'manipulate', goal: { named: 'flipped' }, prompt: 'Build a row that differs from program 1 at input 1, from program 2 at input 2, and so on to program 5.' },
      hint: 'Read the marked entries from the top left to the bottom right, and take the opposite of each.',
      reveal: T`The new row equals no row of the table. The same rule works for a table with infinitely many rows. The program «contrary» would have exactly this row.`
    },
    {
      type: 'check', id: 'entries',
      title: 'How much must you read?',
      question: T`A table has $300$ rows and $300$ columns. How many entries must you read to build a row that is missing from it in this way?`,
      answer: { kind: 'number', accept: [300], tolerance: 0, unit: 'entries', verify: () => Array.from({ length: 300 }, (_, i) => i).length, feedback: { 90000: 'You do not need the whole table. One entry of each row is enough.' } },
      reveal: 'One entry for each row, on the diagonal. The new row differs from every row at one place, and one place is enough.'
    },
    {
      type: 'check', id: 'what-it-says',
      title: 'What did we prove?',
      question: 'Which statements are true? Choose all.',
      answer: { kind: 'multi', options: [
        { text: 'No single method is right for all programs', correct: true, feedback: 'This is the theorem.' },
        { text: 'For some given programs you can prove that they stop', correct: true, feedback: 'A loop variant does that.' },
        { text: 'You can never know whether a program stops', feedback: 'For many programs it is easy to see.' },
        { text: 'A faster computer will solve it', feedback: 'The proof does not mention time.' }
      ] },
      reveal: 'The limit concerns a method for all programs. The program in front of you may have a simple proof.'
    },
    {
      type: 'discover', id: 'limit-run',
      title: 'Half an answer',
      body: T`Run a program with a limit. If it stops, the answer is a certain yes. If not, you know nothing yet.`,
      figure: trace(P`
n = 6
steps = 0
while n != 1 and steps < 20:
    if n % 2 == 0:
        n = n // 2
    else:
        n = 3 * n + 1
    steps += 1
print(n, steps)
`),
      answer: { kind: 'manipulate', goal: { named: 'end' }, prompt: 'Run the program to its end. Did it stop by itself, or because of the limit?' },
      reveal: T`It reaches $1$ after $8$ steps. Nobody has proved that this rule reaches $1$ from every start.`
    },
    {
      type: 'check', id: 'after-limit',
      title: 'After the limit',
      body: 'A program was stopped after a million steps, before it had finished.',
      question: 'What do you know?',
      answer: { kind: 'choice', options: [
        { text: 'It does not stop within a million steps', correct: true, feedback: 'Nothing more is certain.' },
        { text: 'It runs forever', feedback: 'It might have stopped in the next step.' },
        { text: 'It contains a mistake', feedback: 'Some correct programs simply need longer.' }
      ] },
      reveal: 'The editor of this course also works with a limit. It says "stopped after so many steps" and never "this runs forever".'
    },
    {
      type: 'counterexample', id: 'open',
      title: 'Unknown is something else',
      claim: 'A question that nobody can answer yet is undecidable.',
      drops: 'One method for a whole family of inputs.',
      body: T`<p>Does the rule with $3n + 1$ reach $1$ from every start? Nobody knows. Yet this is one question with one answer. One of two tiny programs, which print "yes" and "no", is right about it. We only do not know which one.</p><p>Undecidable describes a family of questions for which no single program is right every time.</p>`
    },
    {
      type: 'check', id: 'subset',
      title: 'Finding is harder than checking',
      body: T`You look for a selection of $n$ numbers with a given sum by trying all of them. For $n = 20$ this takes one second.`,
      question: T`How many seconds does it take for $n = 30$?`,
      answer: { kind: 'number', accept: [1024], tolerance: 0, unit: 'seconds', verify: () => 2 ** 30 / 2 ** 20, feedback: { 10: T`Each further number doubles the work, and there are $10$ more.`, 1.5: 'The work does not grow in step with n. It doubles with each number.', 20: 'Ten doublings are far more than ten times two.' } },
      reveal: T`$2^{10} = 1024$ seconds, about $17$ minutes. To check a selection that somebody shows you, one sum is enough.`
    },
    {
      type: 'check', id: 'trust',
      title: 'A program from a language model',
      body: 'A language model writes a function for you, and you must rely on it.',
      question: 'What is the best plan?',
      answer: { kind: 'choice', options: [
        { text: 'Say what a right result is, test that on many inputs, and read the loops', correct: true, feedback: 'You use the easy direction: checking.' },
        { text: 'Ask another program to confirm that it is right in every case', feedback: 'No program can do this for all programs.' },
        { text: 'Trust it, because the model has seen millions of programs', feedback: 'A likely program is not always a right one.' }
      ] },
      reveal: 'The limit holds for people and machines alike. Whoever can state and check what is right stays in charge.'
    },
    {
      type: 'recap', id: 'keep',
      title: 'What you can do now',
      points: [
        'Prove that no perfect checker for endless loops exists.',
        'Say what the proof rules out, and what it leaves open.',
        'Run unknown programs with a limit, and read the result with care.',
        'Use the gap between finding a solution and checking one.'
      ]
    }
  ]
});

register('dual-numbers', {
  objective: 'Build a number type that carries its slope, and use it to differentiate programs exactly.',
  minutes: 14,
  cards: [
    {
      type: 'predict', id: 'slope-of-program',
      title: 'The slope of a program',
      question: 'What does the program print?',
      figure: trace(P`
class Dual:
    def __init__(self, v, s):
        self.v = v
        self.s = s

    def __mul__(self, o):
        v = self.v * o.v
        s = self.v * o.s + self.s * o.v
        return Dual(v, s)

x = Dual(3, 1)
y = x * x
print(y.v, y.s)
`, { figure: { controls: [] } }),
      answer: { kind: 'choice', options: [
        { text: T`«9 6»`, correct: true, feedback: T`The value of $x^2$ at $3$ and its slope $2x$.` },
        { text: T`«9 1»`, feedback: T`The second part follows line 8: $3 \cdot 1 + 1 \cdot 3$.` },
        { text: T`«9 9»`, feedback: 'The second number has a rule of its own, in line 8.' }
      ] },
      then: END,
      reveal: T`The program squared a number, and out came the slope of $x^2$ at $3$ as well. Nobody wrote a derivative of a square.`
    },
    {
      type: 'idea', id: 'epsilon',
      title: 'A number with a slope',
      body: T`<p>Near $x$, a smooth function is almost a line: $f(x) + f'(x)h$, plus terms with $h^2$ that are far smaller.</p><p>So keep two numbers, the value and the slope, and write them as $a + b\varepsilon$. The rule $\varepsilon^2 = 0$ drops everything too small to matter. These are <strong>dual numbers</strong>.</p>`
    },
    {
      type: 'derive', id: 'product',
      title: 'The product rule appears',
      steps: [
        { tex: '(a + b\\varepsilon)(c + d\\varepsilon) = ac + ad\\,\\varepsilon + bc\\,\\varepsilon + bd\\,\\varepsilon^2', why: 'Multiply out as usual.' },
        { tex: '= ac + (ad + bc)\\,\\varepsilon', why: T`The last term is zero because $\varepsilon^2 = 0$.`, ask: 'Which term disappears?' },
        { text: T`If $b$ and $d$ are slopes, then $ad + bc$ is the slope of the product.`, why: 'This is the product rule. It came out of plain algebra.' }
      ]
    },
    {
      type: 'check', id: 'by-hand',
      title: 'One product by hand',
      question: T`What is the slope part of $(4 + \varepsilon)(5 + 2\varepsilon)$?`,
      answer: { kind: 'number', accept: [13], tolerance: 0, verify: () => 4 * 2 + 1 * 5, feedback: { 20: 'That is the value part.', 2: 'The slopes do not multiply. Each slope meets the value of the other.' } },
      hint: T`$ad + bc$ with $a = 4$, $b = 1$, $c = 5$, $d = 2$.`,
      reveal: T`$4 \cdot 2 + 1 \cdot 5 = 13$. The whole product is $20 + 13\varepsilon$.`
    },
    {
      type: 'define', id: 'dual',
      title: 'Dual number',
      term: 'Dual number',
      symbol: T`$a + b\varepsilon$`,
      statement: T`A pair of a value $a$ and a slope $b$, added and multiplied with $\varepsilon^2 = 0$. For a differentiable function, $f(x + \varepsilon) = f(x) + f'(x)\varepsilon$.`,
      hypotheses: [T`The input is $x + 1\varepsilon$.`, T`A constant is $c + 0\varepsilon$.`]
    },
    {
      type: 'check', id: 'write-mul',
      title: 'Teach it to multiply',
      body: T`Addition is done. The slope of a product is still wrong.`,
      figure: { widget: 'python.write', params: { code: P`
class Dual:
    def __init__(self, v, s=0):
        self.v = v
        self.s = s

    def __add__(self, o):
        v = self.v + o.v
        s = self.s + o.s
        return Dual(v, s)

    def __mul__(self, o):
        v = self.v * o.v
        s = self.s * o.s
        return Dual(v, s)

def f(x):
    return x * x * x + x
`, tests: 'y = f(Dual(2, 1))\ny.v == 10\ny.s == 13\nf(Dual(0, 1)).s == 1' } },
      answer: { kind: 'manipulate', goal: { state: 'passed', is: true }, solution: { code: P`
class Dual:
    def __init__(self, v, s=0):
        self.v = v
        self.s = s

    def __add__(self, o):
        v = self.v + o.v
        s = self.s + o.s
        return Dual(v, s)

    def __mul__(self, o):
        v = self.v * o.v
        s = self.v * o.s + self.s * o.v
        return Dual(v, s)

def f(x):
    return x * x * x + x
` }, prompt: 'Repair the product until every test passes.' },
      hint: T`The slope of the product is $ad + bc$, and here $a$ is «self.v» and $b$ is «self.s».`,
      reveal: T`$f(x) = x^3 + x$ has slope $3 \cdot 4 + 1 = 13$ at $2$. The function «f» never learned about slopes. Its operators asked the objects.`
    },
    {
      type: 'check', id: 'why-works',
      title: 'Why does it work for a whole program?',
      question: 'Which statement stays true after every step of the run?',
      answer: { kind: 'choice', options: [
        { text: 'Each number is a pair of its value and its slope with respect to the input', correct: true, feedback: 'True for the input and constants, and kept by each operation.' },
        { text: 'Each slope is a good approximation for a small step', feedback: 'There is no step anywhere. The rules are exact.' },
        { text: 'Python knows the formula of the function', feedback: 'No formula appears. The program simply runs.' }
      ] },
      reveal: 'It is an invariant. Each operation is a rule of calculus, so loops and calls of any length keep it true.'
    },
    {
      type: 'check', id: 'loop',
      title: 'Through a loop',
      body: T`«««
def f(x):
    for i in range(3):
        x = x * x
    return x
»»»`,
      question: T`What is the slope of «f» at $x = 1$?`,
      answer: { kind: 'number', accept: [8], tolerance: 0, verify: () => { let [v, s] = [1, 1]; for (let i = 0; i < 3; i++) [v, s] = [v * v, v * s + s * v]; return s; }, feedback: { 3: 'That is the number of rounds. Follow the pair through each round.', 6: T`Squaring $1 + b\varepsilon$ doubles the slope each time.` } },
      hint: T`$(1 + b\varepsilon)^2 = 1 + 2b\varepsilon$`,
      reveal: T`$1 + \varepsilon$, then $1 + 2\varepsilon$, $1 + 4\varepsilon$, $1 + 8\varepsilon$. The loop computes $x^8$, whose slope at $1$ is $8$.`
    },
    {
      type: 'check', id: 'plain-left',
      title: 'A plain number on the left',
      body: T`In «5 * x», the left object is an «int». It does not know «Dual».`,
      question: 'What does Python try next?',
      answer: gaps({ template: T`<p>First «(5).__mul__(x)», which gives no answer. Then {0} with the argument {1}.</p>`, tiles: ['x.__rmul__', 'x.__add__', '5', 'x'], solution: ['x.__rmul__', '5'],
        feedback: { '0:x.__add__': T`That answers for «+».`, '1:x': T`«x» is the object that is asked. The argument is the other number.` } }),
      reveal: T`The «r» stands for "right". Since $5x = x5$, the method can do the same as «__mul__».`
    },
    {
      type: 'check', id: 'quotient',
      title: 'Compare with a small step',
      question: T`Why not use «(f(x + h) - f(x)) / h» with a very tiny «h»?`,
      answer: { kind: 'choice', options: [
        { text: 'Two nearly equal floats are subtracted, and only rounding errors are left', correct: true, feedback: T`With «h = 1e-16», «1 + h» is stored as «1», and the slope of $x^2$ at $1$ comes out as «0.0».` },
        { text: 'The curve bends too much', feedback: 'That is the problem with a large step.' },
        { text: 'It takes too long', feedback: 'It needs two calls. The trouble lies in the digits.' }
      ] },
      reveal: 'The best step still loses about half of the digits. Dual numbers have no step to choose.'
    },
    {
      type: 'limits', id: 'edges',
      title: 'Where it stops, and where it goes on',
      tests: [
        { name: 'Corners', result: T`At $0$, $|x|$ has no slope. The program reports the slope of the branch that it took.` },
        { name: 'Constants', result: 'A constant function must give slope 0, and the function x must give 1. Test both.' },
        { name: 'Many inputs', result: 'One run gives the slope for one input. Carrying slopes backwards gives all of them at once. This is how neural networks learn.' }
      ]
    },
    {
      type: 'recap', id: 'keep',
      title: 'What you built',
      points: [
        T`A type whose operators follow the rules of calculus, from $\varepsilon^2 = 0$.`,
        'A reason why it is right for whole programs: an invariant that each operation keeps.',
        'Exact slopes of loops and calls, without a formula and without a small step.',
        'Next, on the reference page: division, and a solver for equations.'
      ]
    }
  ]
});
})();
