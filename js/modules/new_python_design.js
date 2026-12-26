/* Python from First Principles, topics 10 to 12 and 17: iteration, classes, errors, and the capstone. See m_python.js for the code marks. */
(function () {
  'use strict';
  if (!window.DeepenContent || !window.PyText) return;
  const T = window.PyText.write;

  /* ============================================================
     10. Iterators and Generators
     ============================================================ */
  window.DeepenContent.addTopic('python', {
    id: 'iterators-generators',
    title: 'Iterators and Generators',
    description: 'The iterator protocol used by for loops, and generator functions that yield values lazily.',
    intuitionLab: false,
    foundationRefs: [
      { moduleId: 'python', topicId: 'closures', note: 'A closure remembers names. A generator also remembers its place.' },
      { moduleId: 'precalculus', topicId: 'sequences-series-sums', note: 'A generator can describe an infinite sequence, term by term.' }
    ],
    prereqRecap: [
      { term: 'For loop', definition: T`«for x in items:» points «x» to each object in turn.` },
      { term: 'Frame', definition: 'The names of one call, together with the line at which it stands.' }
    ],
    hook: T`<div class="callout callout-puzzle"><h4>Example: A Generator With an Infinite Loop</h4>«««
def squares():
    n = 1
    while True:
        yield n * n
        n += 1

for s in squares():
    if s > 50:
        break
    print(s, end=" ")
»»»<p>The function «squares» contains an infinite «while True» loop, yet the program terminates after printing «1 4 9 16 25 36 49». Explain why execution stops when the caller breaks out of the loop.</p></div>`,
    whyExists: { html: T`<p>Lists, strings, dictionaries, files, and ranges have different internal representations, yet Python's «for» loop traverses all of them through one shared interface. Implementing this interface lets user-defined types work in loops and allows programs to process sequences too large to store in memory.</p>` },
    concept: { html: T`
      <h4>What a for loop asks</h4>
      <p>A «for» loop needs only two things. It calls «iter(x)» once to get an <strong>iterator</strong>, an object that knows its place. Then it calls «next» on the iterator again and again. Each call returns one item, or raises «StopIteration» when nothing is left. So this loop</p>«««
for x in [5, 8]:
    print(x)
»»»<p>is short for this one:</p>«««
it = iter([5, 8])
while True:
    try:
        x = next(it)
    except StopIteration:
        break
    print(x)
»»»<p>The loop never sees the list. It sees something that can hand over the next item. This agreement is the <strong>iterator protocol</strong>. Every object that keeps it works with «for», «sum», «max», «list», «zip», and all the rest.</p>
      <h4>The thing and the place in it</h4>
      <p>A list is <strong>iterable</strong>: each call of «iter» gives a new iterator that starts at the front. The iterator itself is used up as it goes. Like a bookmark, it moves in one direction. A second loop over the same iterator finds nothing.</p>
      <h4>Functions that pause</h4>
      <p>Writing an iterator by hand takes some bookkeeping. A <strong>generator function</strong> does it for you. Any function that contains «yield» is one. Calling it runs no line of the body. It returns a generator, which is an iterator. Each «next» runs the body up to the next «yield», hands that value over, and pauses. The frame stays alive, with all its names and its place. The next «next» goes on from there.</p>
      <p>In the opening example, the «while True» loop advances only when the caller requests the next item with «next». After «break» exits the loop, no further calls occur and the generator remains suspended.</p>
      <h4>One item at a time</h4>
      <p>Values that are made only when needed are called <strong>lazy</strong>. Laziness lets you connect small steps without storing anything in between:</p>«««
def evens(items):
    for x in items:
        if x % 2 == 0:
            yield x

def first(n, items):
    for x in items:
        if n == 0:
            return
        yield x
        n -= 1

from itertools import count
print(list(first(4, evens(count(1)))))
»»»<p>«count(1)» gives «1, 2, 3, ...» forever, and the program prints «[2, 4, 6, 8]». Each item travels through all steps before the next one starts. The memory in use stays the same, whether the source has ten items or ten billion.</p>
      <h4>Short forms</h4>
      <p>«[f(x) for x in items if test(x)]» builds a list. The same words in round brackets build a generator: «sum(x * x for x in items)» adds the squares and never stores them. Use a list when you need the values twice, or need «len» or a place such as «a[3]». Use a generator when you need each value once.</p>
      <h4>Recursion and yield</h4>
      <p>«yield from other» hands over all items of another iterable. With it, a walk through nested data takes a few lines, and the caller sees one flat stream.</p>«««
def leaves(x):
    if isinstance(x, list):
        for part in x:
            yield from leaves(part)
    else:
        yield x

print(list(leaves([1, [2, [3, 4]], 5])))
»»»` },
    definition: { html: T`<p>An object is iterable if «iter» returns an iterator for it. An iterator is an object for which «next» returns the next item or raises «StopIteration», and for which «iter» returns the object itself. A generator is an iterator whose items come from a function body that pauses at each «yield».</p>` },
    formalDefinitions: [
      { term: 'Iterable', symbol: T`«iter(x)»`, definition: 'An object that can give a new iterator over its items, such as a list, a string, or a range.' },
      { term: 'Iterator', symbol: T`«next(it)»`, definition: T`An object that hands over one item at a time and raises «StopIteration» at the end. It can be used once.` },
      { term: 'Generator', symbol: T`«yield value»`, definition: 'An iterator made by calling a function that contains yield. Its frame pauses between items.' },
      { term: 'Lazy evaluation', symbol: 'on demand', definition: 'A value is worked out only when somebody asks for it.' }
    ],
    examples: [{
      title: 'Pairs of neighbors',
      problem: T`Write a generator that turns any iterable into pairs of neighbors: «1, 5, 9» becomes «(1, 5), (5, 9)». It must work with iterators that have no places.`,
      steps: [
        { title: 'Decide what to remember', content: T`Only the item before the present one: «previous».`, why: T`An iterator has no «items[i - 1]», so we keep what we need.` },
        { title: 'Start', content: T`Get the iterator with «it = iter(items)» and take the first item: «for previous in it: break», or «return» if there is none.`, why: 'An empty input has no pairs.' },
        { title: 'Step', content: T`«for x in it: yield (previous, x)», then «previous = x».`, why: T`The same iterator goes on after the first item, because it knows its place.` },
        { title: 'State the invariant', content: T`Before each round, all pairs up to «previous» have been handed over.`, why: 'It shows that no pair is lost or repeated.' },
        { title: 'Use it', content: T`«all(a <= b for a, b in pairs(items))» tests whether data is sorted, and stops at the first pair that is not.`, why: 'Laziness saves the rest of the work.' }
      ]
    }],
    stuckGuide: { html: T`<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>Replace the «for» loop by «iter» and «next» and go through it by hand.</li><li>For a generator, mark the «yield» at which it waits and write down its names.</li><li>If a result is empty, ask whether the iterator was used up earlier.</li><li>To see what a generator gives, turn a few items into a list.</li></ol></div>` },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        { title: 'Core Task', content: T`Explain how one «for» loop can work with a list, a file, and an endless generator.` },
        { title: 'Method', content: T`Follow the requests: each «next» runs the body to the next «yield» and no further.` },
        { title: 'Contrasting / Limiting Case', content: T`An ordinary function computes everything and returns once. A generator returns control after each value and keeps its frame.` },
        { title: 'When This Method Fails', content: T`An iterator can be used only once and has no length. If you need the items again, store them in a list.` }
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        { title: 'Why the pipeline needs constant memory', content: T`Each generator in a chain holds one frame with a fixed number of names. An item is produced, passed through, and dropped before the next is asked for. With $k$ steps in the chain, the memory is proportional to $k$ and does not depend on the number $n$ of items.` },
        { title: 'Why the work is the same', content: T`Laziness changes the order of the work. For a full run over $n$ items and $k$ steps, both the lazy and the stored version do about $nk$ operations. The lazy one can stop early, and then it does less.` },
        { title: 'Prime numbers without a limit', content: T`Euclid proved that there are infinitely many primes, so no list can hold them all. A generator «primes()» can still describe them: it yields each number that no smaller prime divides. The caller decides how far to go. The description of a sequence is separate from the use of it.` }
      ]
    },
    cliffhanger: { question: 'A list can stand in a loop. How can an object that you invent do the same?', targetModuleId: 'python', targetTopicId: 'classes-protocols', label: 'Continue to Classes and Protocols' },

    codeTasks: {
      explain: {
        prompt: T`Explain how the generator «squares» can contain an endless loop without freezing the program.`,
        points: ['Calling the function runs none of its lines. It returns a generator.', T`Each request with «next» runs the body to the next «yield» and pauses there.`, T`The frame stays alive, with its names and its place.`, 'When nobody asks any more, nothing runs.']
      },
      tasks: [
        { title: 'Running totals', prompt: T`Write a generator that hands over the sum so far after each item.`,
          starter: 'def totals(items):\n    total = 0\n    for x in items:\n        total += x\n    yield total\n', tests: 'list(totals([1, 2, 3])) == [1, 3, 6]\nlist(totals([])) == []\nlist(totals([5])) == [5]\nnext(totals(iter([7, 8]))) == 7',
          hint: T`When should the function pause: after the loop, or in each round?`, solution: 'def totals(items):\n    total = 0\n    for x in items:\n        total += x\n        yield total\n',
          explanation: T`The indentation of «yield» decides. Inside the loop it pauses once for each item.` },
        { title: 'In portions', prompt: T`Hand over the items in lists of length «size». The last list may be shorter. The input can be any iterable.`,
          starter: 'def portions(items, size):\n    yield list(items)\n', tests: 'list(portions([1, 2, 3, 4, 5], 2)) == [[1, 2], [3, 4], [5]]\nlist(portions([], 3)) == []\nlist(portions("abcdef", 3)) == [["a", "b", "c"], ["d", "e", "f"]]\nlist(portions(iter([1, 2]), 5)) == [[1, 2]]',
          hint: T`Collect items in a list. When it is full, hand it over and start a new list.`, solution: 'def portions(items, size):\n    part = []\n    for x in items:\n        part.append(x)\n        if len(part) == size:\n            yield part\n            part = []\n    if part:\n        yield part\n',
          explanation: T`«part = []» builds a new list. With «part.clear()» you would empty the list that the caller has just received.` },
        { title: 'Improve: primes without a limit', prompt: T`This function needs an upper limit. Write «primes()» without a parameter, a generator of all primes. Test a number only with primes up to its square root.`,
          starter: 'def primes(limit=20):\n    for n in range(2, limit):\n        if all(n % d != 0 for d in range(2, n)):\n            yield n\n', tests: 'from itertools import islice\nlist(islice(primes(), 5)) == [2, 3, 5, 7, 11]\nlist(islice(primes(), 300))[-1] == 1987',
          hint: T`Keep the primes found so far in a list. A number «n» is prime if no prime «p» with «p * p <= n» divides it.`, solution: 'from itertools import count, takewhile\n\ndef primes():\n    found = []\n    for n in count(2):\n        small = takewhile(lambda p: p * p <= n, found)\n        if all(n % p != 0 for p in small):\n            found.append(n)\n            yield n\n',
          explanation: T`If $n = ab$ with $a \le b$, then $a^2 \le n$, so a factor up to the square root exists. «all» stops at the first divisor, and «takewhile» stops at the root.` }
      ]
    },

    exercises: [
      { difficulty: 'easy', question: T`What does calling a function that contains «yield» do at first?`, options: ['It runs the body to the end.', T`It runs the body to the first «yield».`, 'It returns a generator and runs no line of the body.', T`It gives a list of all values.`], correctIndex: 2, hint: '<p>Has anybody asked for a value yet?</p>', correctExplanation: T`The body begins to run at the first «next».`,
        wrongExplanations: { 0: 'An endless generator would then freeze the program.', 1: T`Execution up to the first «yield» occurs on the first «next» call, whereas calling the function only constructs the generator object.`, 3: T`For a list, write «list(f())».` } },
      { difficulty: 'easy', question: T`What does this program print?«««
it = iter([1, 2, 3])
print(sum(it), sum(it))
»»»`, options: [T`«6 0»`, T`«6 6»`, T`«0 6»`, T`It stops with a «StopIteration».`], correctIndex: 0, hint: '<p>Where does the iterator stand after the first sum?</p>', correctExplanation: 'The first sum uses the iterator up. The second finds no items, and the empty sum is 0.',
        wrongExplanations: { 1: T`This holds for the list itself, which gives a new iterator each time.`, 2: 'The left sum runs first.', 3: T`«sum» catches «StopIteration» internally and treats it as the normal end of iteration.` } },
      { difficulty: 'medium', question: T`«data» is a generator with ten million numbers. Which line needs very little memory?`, options: [T`«sum([x * x for x in data])»`, T`«len(list(data))»`, T`«sorted(data)[0]»`, T`«sum(x * x for x in data)»`], correctIndex: 3, hint: '<p>Which lines store all items first?</p>', correctExplanation: 'The generator expression hands each square to the sum and forgets it.',
        wrongExplanations: { 0: 'The square brackets build a list with ten million squares first.', 1: 'This stores every item to count them.', 2: T`Sorting needs all items at once. «min(data)» would not.` } },
      { difficulty: 'medium', question: T`What does this program print?«««
def f():
    print("a", end=" ")
    yield 1
    print("b", end=" ")
    yield 2

g = f()
print("c", end=" ")
next(g)
print("d")
»»»`, options: [T`«a c d»`, T`«c a d»`, T`«c a b d»`, T`«a b c d»`], correctIndex: 1, hint: T`<p>No line of «f» runs before the first «next».</p>`, correctExplanation: T`The call prints nothing. «next» runs the body up to the first «yield».`,
        wrongExplanations: { 0: T`The call «f()» does not start the body.`, 2: T`The body pauses at the first «yield», before «"b"».`, 3: 'This would be the order for an ordinary function.' } },
      { difficulty: 'hard', question: T`Why does «zip(a, a)» differ from «zip(it, it)», if «a» is «[1, 2, 3, 4]» and «it» is «iter(a)»?`, options: [T`They do not differ.`, T`«zip(it, it)» stops with an error.`, T`«zip(a, a)» makes two iterators, and «zip(it, it)» takes turns on one.`, T`«zip(a, a)» copies the list.`], correctIndex: 2, hint: T`<p>What do the first two requests to «it» return?</p>`, correctExplanation: T`«list(zip(it, it))» is «[(1, 2), (3, 4)]», since each request moves the one iterator. «zip(a, a)» pairs each item with itself.`,
        wrongExplanations: { 0: T`Only one of them pairs «1» with «1».`, 1: 'An iterator is a valid argument, also twice.', 3: 'Nothing is copied. Each iterator holds only a place in the same list.' } }
    ],
    freeResponse: [
      { difficulty: 'easy', question: T`What does this program print?«««
it = iter("abc")
next(it)
print(next(it))
»»»`, accept: ['b'], placeholder: 'Letter', hint: T`<p>The first «next» already took a letter.</p>`, explanation: T`The two requests return «a» and «b».` },
      { difficulty: 'easy', question: T`What does this program print?«««
def f():
    yield 3
    yield 1
    yield 4

print(max(f()))
»»»`, accept: [4], verify: () => Math.max(3, 1, 4), placeholder: 'Number', hint: T`<p>«max» asks for all items.</p>`, explanation: T`The generator hands over «3», «1», and «4».` },
      { difficulty: 'easy', question: T`What does this program print?«««
print(sum(1 for c in "mississippi" if c == "s"))
»»»`, accept: [4], verify: () => [...'mississippi'].filter(c => c === 's').length, placeholder: 'Number', hint: '<p>The generator gives a 1 for each match.</p>', explanation: T`The word contains four letters «s».` },
      { difficulty: 'medium', question: T`What does this program print?«««
def f(n):
    while n > 0:
        yield n
        n = n // 2

print(list(f(20)))
»»»`, accept: ['[20, 10, 5, 2, 1]'], placeholder: '[...]', hint: T`<p>The value is handed over before «n» is halved.</p>`, explanation: T`The names keep their values during each pause, so the halving goes on.` },
      { difficulty: 'medium', question: T`What does this program print?«««
g = (x * x for x in range(5))
next(g)
next(g)
print(list(g))
»»»`, accept: ['[4, 9, 16]'], placeholder: '[...]', hint: T`<p>Two values are gone.</p>`, explanation: T`The squares of «0» and «1» were taken by «next».` },
      { difficulty: 'medium', question: T`What does this program print?«««
it = iter([1, 2, 3, 4, 5, 6])
print([a * b for a, b in zip(it, it)])
»»»`, accept: ['[2, 12, 30]'], placeholder: '[...]', hint: '<p>Both arguments are one iterator.</p>', explanation: T`The pairs are «(1, 2)», «(3, 4)», and «(5, 6)».` },
      { difficulty: 'medium', question: T`How many numbers does this program take from «count(1)»?«««
from itertools import count
for n in count(1):
    if n * n > 200:
        break
»»»`, accept: [15], verify: () => { let n = 1; while (n * n <= 200) n++; return n; }, placeholder: 'Number', hint: T`<p>Find the first square above $200$.</p>`, explanation: T`$14^2 = 196$ and $15^2 = 225$, so the loop stops at «15».` },
      { difficulty: 'hard', question: T`What does this program print?«««
def f(x):
    if isinstance(x, list):
        for part in x:
            yield from f(part)
    else:
        yield x

print(sum(f([1, [2, 3], [[4]], []])))
»»»`, accept: [10], verify: () => [1, [2, 3], [[4]], []].flat(Infinity).reduce((a, b) => a + b, 0), placeholder: 'Number', hint: '<p>The generator hands over every number at any depth.</p>', explanation: T`$1 + 2 + 3 + 4 = 10$. The empty list gives nothing.` },
      { difficulty: 'hard', question: T`What does this program print?«««
def fib():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b

total = 0
for x in fib():
    if x > 100:
        break
    if x % 2 == 0:
        total += x
print(total)
»»»`, accept: [44], verify: () => { let [a, b, t] = [0, 1, 0]; while (a <= 100) { if (a % 2 === 0) t += a; [a, b] = [b, a + b]; } return t; }, placeholder: 'Number', hint: T`<p>Write the sequence up to $100$ and mark the even terms.</p>`, explanation: T`The even terms are $0, 2, 8, 34$, with sum $44$.` }
    ],
    multiPart: [{
      difficulty: 'medium', question: T`Follow the requests.«««
def f():
    x = 1
    while True:
        yield x
        x = x * 3

g = f()
a = next(g)
b = next(g)
h = f()
c = next(h)
d = next(g)
»»»`,
      parts: [
        { question: T`What is «b»?`, accept: [3], verify: () => 3 ** 1, placeholder: 'Number', explanation: T`The first request gave «1». Then «x» became «3».` },
        { question: T`What is «c»?`, accept: [1], verify: () => 3 ** 0, placeholder: 'Number', explanation: T`«h» is a new generator with its own frame.` },
        { question: T`What is «d»?`, accept: [9], verify: () => 3 ** 2, placeholder: 'Number', explanation: T`«g» goes on from its own place.` },
        { question: T`How many frames of «f» are paused at the end?`, accept: [2], verify: () => new Set(['g', 'h']).size, placeholder: 'Number', explanation: T`One for «g» and one for «h», each with its own «x».` }
      ],
      completionMessage: 'Each generator is a paused call with a frame of its own.'
    }],
    strategySelect: [
      { difficulty: 'medium', scenario: 'You search a file of 50 gigabytes for the first line that contains a word.', options: ['Read the whole file into a list, then search', 'Go through the lines one at a time and stop at the first match', 'Sort the lines first'], correctIndex: 1,
        explanation: 'Iterating over a file object reads one line at a time, keeping memory usage constant and stopping as soon as a match is found.', wrongExplanations: { 0: 'The list may not fit into memory, and the match may be in the first line.', 2: 'Sorting needs all lines and answers a different question.' } },
      { difficulty: 'medium', scenario: 'You need the average of the data and then the distance of each value from it.', options: ['One generator, used twice', 'A list of the values', 'Two generators built from one iterator'], correctIndex: 1,
        explanation: 'The values are needed twice, so they must be stored.', wrongExplanations: { 0: 'After the first pass the generator is used up.', 2: 'Both take from the same iterator, so the second one finds nothing.' } }
    ],
    fadedExamples: [{
      difficulty: 'medium', problem: T`Write a generator that hands over every second item of any iterable, starting with the first.`,
      steps: [
        { given: T`Keep a name «take», which is «True» at the start and changes with each item.` },
        { prompt: T`For the input «a, b, c, d, e», how many items does it hand over?`, accept: [3], explanation: T`«a», «c», and «e».`, wrongHint: 'Mark the first item and then every second one.' },
        { prompt: T`Which statement flips «take»: «take = ...»? Write the right side.`, accept: ['not take'], explanation: T`«not» turns «True» into «False» and back.`, wrongHint: T`One word turns a truth value into its opposite.` }
      ],
      completionMessage: T`This needs no places and no length, so it works with every iterable.`
    }],
    flashCards: [
      { type: 'define', front: T`What does a «for» loop ask of an object?`, back: T`«iter» gives an iterator. Then «next» gives one item at a time until «StopIteration».` },
      { type: 'contrast', front: 'Iterable or iterator?', back: 'An iterable can be started again and again. An iterator has a place and is used up.' },
      { type: 'define', front: T`What does «yield» do?`, back: 'It hands a value to the caller and pauses the function. The frame stays alive.' },
      { type: 'contrast', front: 'List or generator?', back: 'A list stores all items and can be read many times. A generator makes one item at a time, once.' }
    ],
    verificationHabits: [
      { check: 'Test with an iterator', detail: T`Call your function with «iter([1, 2, 3])» too. If it needs «len» or places, this test shows it.` },
      { check: 'Look for a second use', detail: 'When a result is strangely empty, search for the line that used up the iterator before.' },
      { check: 'Take a few', detail: T`Look at an endless generator through «islice(g, 5)», never through «list(g)».` }
    ],
    counterexamples: [
      { claim: 'Everything that works in a for loop can be used twice.', breaks: T`With «g = (x for x in [1, 2])», the second «list(g)» is «[]».`, lesson: 'Iterators and generators are used up.' },
      { claim: 'A generator is faster than a list.', breaks: 'For a full pass over a small collection, both do about the same work, and the pauses cost a little extra.', lesson: 'The gain lies in memory and in stopping early.' }
    ]
  });

  /* ============================================================
     11. Classes and Protocols
     ============================================================ */
  window.DeepenContent.addTopic('python', {
    id: 'classes-protocols',
    title: 'Classes and Protocols',
    description: 'Define custom types with classes, enforce class invariants, and implement Python special-method protocols.',
    intuitionLab: false,
    foundationRefs: [
      { moduleId: 'mathematical-meaning', topicId: 'structures-and-transformations', note: 'A type is a set of values together with operations and the laws they obey.' },
      { moduleId: 'python', topicId: 'iterators-generators', note: T`Your own class can support «for» by answering «iter».` }
    ],
    prereqRecap: [
      { term: 'Type', definition: 'The category of an object that determines its valid operations and methods.' },
      { term: 'Invariant', definition: 'A statement that every step keeps true.' }
    ],
    hook: T`<div class="callout callout-puzzle"><h4>Example: Operator Dispatch for +</h4><p>In Python, «2 + 3» adds integers, «"a" + "b"» concatenates strings, and «[1] + [2]» concatenates lists. A user-defined «Fraction» class can also support «Fraction(1, 2) + Fraction(1, 3)» without altering the «+» operator itself. Determine how Python dispatches «+» to custom types.</p></div>`,
    whyExists: { html: T`<p>Some data belongs together and obeys rules: a date has a valid month, a fraction has a denominator that is not zero. If every part of a program handles the raw numbers, every part can break the rules. A class puts the data and the only code that touches it in one place.</p>` },
    concept: { html: T`
      <h4>A class makes objects</h4>
      <p>A <strong>class</strong> is a new type. Calling it builds an object, an <strong>instance</strong>. The method «__init__» sets the first values. Inside a method, «self» is the instance the method was called on: «acc.pay_in(20)» means «Account.pay_in(acc, 20)».</p>«««
class Account:
    def __init__(self, owner):
        self.owner = owner
        self.balance = 0

    def pay_in(self, amount):
        if amount <= 0:
            raise ValueError("the amount must be positive")
        self.balance += amount

a = Account("Ada")
b = Account("Bo")
a.pay_in(20)
print(a.balance, b.balance)
»»»<p>This prints «20 0». Each instance has its own attributes. The methods exist once, in the class.</p>
      <h4>How a dot is resolved</h4>
      <p>For «a.x» Python looks in the instance first, then in its class, then in the classes that the class is built on. So a value stored in the class is shared by all instances until an instance gets its own. This also explains a trap: a list written directly in the class body is one object for all instances. Build it in «__init__».</p>
      <h4>A class guards an invariant</h4>
      <p>The best reason for a class is a statement that is always true about its data, here "the balance is the sum of all payments, and each payment was positive". The constructor makes it true. Every method may rely on it and must keep it. Code outside should change the data through methods only. Then you check the statement once, inside one class, and trust it everywhere.</p>
      <h4>Special-method protocols</h4>
      <p>To evaluate «a + b», Python looks up and calls «a.__add__(b)» on the left operand's class. Defining «__add__» on a custom class enables the «+» operator for its instances. Built-in operators and functions follow the same protocol pattern:</p>
      <ul><li>«a + b» asks «__add__», and «a * b» asks «__mul__»</li><li>«a == b» asks «__eq__»</li><li>«len(a)» asks «__len__», and «a[i]» asks «__getitem__»</li><li>«for x in a» asks «__iter__»</li><li>«print(a)» asks «__str__», or «__repr__» if there is none</li></ul>«««
from math import gcd

class Fraction:
    def __init__(self, top, bottom):
        d = gcd(top, bottom)
        self.top = top // d
        self.bottom = bottom // d

    def __add__(self, other):
        return Fraction(self.top * other.bottom + other.top * self.bottom,
                        self.bottom * other.bottom)

    def __repr__(self):
        return f"{self.top}/{self.bottom}"

print(Fraction(1, 2) + Fraction(1, 3))
»»»<p>It prints «5/6». The invariant is "in lowest terms", and the constructor takes care of it, so no operation has to. The rest of Python plays along: «sum(fractions, Fraction(0, 1))» works, because «sum» only uses «+».</p>
      <p>Code written against a protocol accepts any object that implements the required methods regardless of its concrete class, allowing independent types to interoperate through a small set of standard methods.</p>
      <h4>Building on another class</h4>
      <p>«class Savings(Account):» starts with everything that «Account» has and may add or replace methods. «super().__init__(owner)» calls the version of the parent. Use inheritance only when every subclass instance satisfies the complete contract of the parent class. When one object uses another object's capabilities, store that object as an attribute; this pattern is called <strong>composition</strong> and is the standard default.</p>` },
    definition: { html: T`<p>A class is an object that builds instances and holds the attributes they share. «a.f(x)» for a method «f» of the class «C» of «a» means «C.f(a, x)». A protocol is a set of methods with an agreed meaning. An operation of the language works for every object whose type provides the methods of its protocol.</p>` },
    formalDefinitions: [
      { term: 'Instance and attribute', symbol: T`«self.x = value»`, definition: 'An object built by a class, and a name that belongs to that object.' },
      { term: 'Method', symbol: T`«a.f(x)» means «C.f(a, x)»`, definition: T`A function stored in a class. The object before the dot becomes its first argument, «self».` },
      { term: 'Class invariant', symbol: 'true after every method', definition: 'A statement about the attributes that the constructor establishes and every method preserves.' },
      { term: 'Protocol', symbol: T`«__add__», «__len__», «__iter__»`, definition: 'Methods with an agreed meaning, through which operations of the language reach your type.' }
    ],
    examples: [{
      title: 'A stack',
      problem: T`Build a type «Stack» that supports «push», «pop», «len», and «for», where the newest item comes first in the loop.`,
      steps: [
        { title: 'State the invariant', content: T`«self.items» holds the pushed and not yet popped items, the newest at the end.`, why: 'The end of a list is the cheap place to add and remove.' },
        { title: 'Constructor', content: T`«self.items = []» in «__init__».`, why: 'Each stack needs its own list object.' },
        { title: 'Operations', content: T`«push» appends. «pop» calls «self.items.pop()» and returns the item.`, why: 'Both keep the newest item at the end.' },
        { title: 'Protocols', content: T`«__len__» returns «len(self.items)». «__iter__» returns «reversed(self.items)».`, why: T`Now «len(s)» and «for x in s» work, and so does «if s:», since an object of length «0» counts as false.` },
        { title: 'Look from outside', content: 'A user needs no word about the list inside. You could store the items in another way tomorrow.', why: 'The contract consists of the methods. The list is a detail.' }
      ]
    }],
    stuckGuide: { html: T`<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>Write the lines that you wish to be possible, such as «print(v + w)».</li><li>Translate each into the method that Python will call.</li><li>State what is always true about the attributes.</li><li>If an attribute seems to be missing, check that «__init__» sets it on «self».</li></ol></div>` },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        { title: 'Core Task', content: T`Explain how «a + b» finds its meaning, and why a new type can join in without any change to Python.` },
        { title: 'Method', content: 'Specify the desired interface, state the class invariant, establish it in __init__, and implement the required protocol methods.' },
        { title: 'Contrasting / Limiting Case', content: T`A class with only «__init__» and one other method is often a function in disguise. A closure or a plain function may be clearer.` },
        { title: 'When This Method Fails', content: T`The invariant is only a promise. Python lets code outside write «a.balance = -5», so the protection rests on discipline.` }
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        { title: 'Addition of fractions keeps the invariant', content: T`$\frac{a}{b} + \frac{c}{d} = \frac{ad + cb}{bd}$. If $b$ and $d$ are not zero, then $bd$ is not zero. The constructor divides both parts by their greatest common divisor, and the results have no common factor except $1$. So every sum satisfies the invariant, whatever the inputs.` },
        { title: 'Equality and hashing belong together', content: T`Two instances are equal only if they are one object, unless the class defines «__eq__». If you define it, equal instances must also have equal hashes, or dictionaries will lose them. Python therefore removes the hash of a class that defines «__eq__» alone. For a type that never changes, add «__hash__» that returns «hash((self.top, self.bottom))».` },
        { title: 'When a subclass may stand in', content: T`Suppose a function works for every «Account», relying only on the contract. It works for a subclass too, provided that each replaced method accepts everything the old one accepted and promises at least as much. If a subclass forbids payments, it breaks the contract, although Python will not object.` }
      ]
    },
    cliffhanger: { question: 'Your class promises that its data is valid. What should a method do when somebody asks for the impossible?', targetModuleId: 'python', targetTopicId: 'errors-tests', label: 'Continue to Errors, Tests, and Debugging' },

    codeTasks: {
      explain: {
        prompt: T`Explain what happens, step by step, when Python meets «Fraction(1, 2) + Fraction(1, 3)».`,
        points: [T`Each call of the class builds an instance, and «__init__» sets its attributes in lowest terms.`, T`For «+» Python calls the method «__add__» of the left object, with the right one as argument.`, 'The method returns a new instance and changes neither of the two.', T`«print» asks the result for its text through «__repr__» or «__str__».`]
      },
      tasks: [
        { title: 'A vector', prompt: T`Complete the class so that vectors in the plane can be added, compared, and multiplied by a number from the right.`,
          starter: 'class Vector:\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n\n    def __repr__(self):\n        return f"Vector({self.x}, {self.y})"\n', tests: 'v = Vector(1, 2)\nw = Vector(3, -1)\nv + w == Vector(4, 1)\nv * 3 == Vector(3, 6)\nnot (v == w)\nrepr(v) == "Vector(1, 2)"',
          hint: T`Write «__add__», «__mul__», and «__eq__». The first two return a new «Vector».`, solution: 'class Vector:\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n\n    def __repr__(self):\n        return f"Vector({self.x}, {self.y})"\n\n    def __add__(self, other):\n        return Vector(self.x + other.x, self.y + other.y)\n\n    def __mul__(self, k):\n        return Vector(k * self.x, k * self.y)\n\n    def __eq__(self, other):\n        return self.x == other.x and self.y == other.y\n',
          explanation: T`Without «__eq__», two vectors with equal parts would count as different, because they are two objects.` },
        { title: 'Repair: one list for everybody', prompt: 'All teams share their members. Give each team its own.',
          starter: 'class Team:\n    members = []\n\n    def join(self, name):\n        self.members.append(name)\n', tests: 'a = Team()\nb = Team()\na.join("Ada");\na.members == ["Ada"]\nb.members == []',
          hint: T`A list in the class body is built once. Where is code that runs for each new team?`, solution: 'class Team:\n    def __init__(self):\n        self.members = []\n\n    def join(self, name):\n        self.members.append(name)\n',
          explanation: T`«self.members» was found in the class, so all instances reached one list. «__init__» runs for each instance and builds a new one.` },
        { title: 'Improve: a polynomial you can call', prompt: T`A polynomial is stored as a list of coefficients, the constant first. Make it callable, so that «p(2)» gives its value, and addable. Use as few multiplications as you can.`,
          starter: 'class Polynomial:\n    def __init__(self, coefficients):\n        self.c = list(coefficients)\n\n    def value(self, x):\n        return sum(a * x ** k for k, a in enumerate(self.c))\n', tests: 'p = Polynomial([1, 0, 2])\np(0) == 1\np(3) == 19\n(p + Polynomial([0, 1]))(3) == 22\n(Polynomial([1]) + p)(1) == 4\nPolynomial([])(5) == 0',
          hint: T`Calling asks for «__call__». For $1 + 0x + 2x^2$ compute $1 + x(0 + x \cdot 2)$, from the last coefficient to the first. For the sum, pad the shorter list with zeros.`, solution: 'class Polynomial:\n    def __init__(self, coefficients):\n        self.c = list(coefficients)\n\n    def __call__(self, x):\n        result = 0\n        for a in reversed(self.c):\n            result = result * x + a\n        return result\n\n    def __add__(self, other):\n        n = max(len(self.c), len(other.c))\n        a = self.c + [0] * (n - len(self.c))\n        b = other.c + [0] * (n - len(other.c))\n        return Polynomial([x + y for x, y in zip(a, b)])\n',
          explanation: T`The nested form needs one multiplication for each coefficient. Your object now behaves like a function, and like a number for «+». That is what a protocol gives you.` }
      ]
    },

    exercises: [
      { difficulty: 'easy', question: T`What is «self» in a method?`, options: ['The class', T`The instance on which the method was called`, 'A reserved word for the program', 'A copy of the instance'], correctIndex: 1, hint: T`<p>«a.f(x)» is short for «C.f(a, x)».</p>`, correctExplanation: T`The object before the dot becomes the first argument.`,
        wrongExplanations: { 0: T`The class is «type(self)».`, 2: T`«self» is an ordinary parameter name. Only the custom is fixed.`, 3: T`Nothing is copied. Changes to «self» stay in the object.` } },
      { difficulty: 'easy', question: T`Which method makes «len(box)» work for your class?`, options: [T`«length»`, T`«__size__»`, T`«len»`, T`«__len__»`], correctIndex: 3, hint: T`<p>Look at the spelling of «__init__».</p>`, correctExplanation: T`«len(box)» asks the type of «box» for «__len__».`,
        wrongExplanations: { 0: T`You could call «box.length()», but «len» does not know this name.`, 1: 'This name has no agreed meaning in Python.', 2: T`Names of protocol methods look like «__init__». This one is an ordinary method.` } },
      { difficulty: 'medium', question: T`What does this program print?«««
class Dog:
    tricks = []

    def learn(self, trick):
        self.tricks.append(trick)

a = Dog()
b = Dog()
a.learn("sit")
print(b.tricks)
»»»`, options: [T`«['sit']»`, T`«[]»`, T`It stops with an «AttributeError».`, T`«None»`], correctIndex: 0, hint: '<p>How many lists does this program build?</p>', correctExplanation: T`The class body runs once, so there is one list. Both dogs find it in the class.`,
        wrongExplanations: { 1: T`This needs «self.tricks = []» in «__init__».`, 2: T`«b» has no attribute of its own, and then Python looks in the class.`, 3: 'The attribute leads to a list.' } },
      { difficulty: 'medium', question: T`A class has «__init__» and no «__eq__». What is «Point(1, 2) == Point(1, 2)»?`, options: [T`«True», because the values agree`, T`It stops with a «TypeError».`, T`«False», because they are two objects`, T`«None»`], correctIndex: 2, hint: '<p>What can Python compare if you do not tell it what matters?</p>', correctExplanation: T`By default, equality of instances means identity.`,
        wrongExplanations: { 0: T`Python cannot know that these two attributes decide. You say so with «__eq__».`, 1: T`«==» works for all objects.`, 3: T`A comparison gives a truth value here.` } },
      { difficulty: 'hard', question: T`A library class «Report» needs a printer. When should you write «class Report(Printer)»?`, options: ['Always, since it saves lines', T`Only if every report is a printer and keeps all promises of one`, T`Whenever «Report» calls a method of «Printer»`, 'Whenever both classes have a name'], correctIndex: 1, hint: '<p>Is a report a kind of printer, or does it use one?</p>', correctExplanation: 'A report uses a printer, so it should store one as an attribute. Inheritance claims more than that.',
        wrongExplanations: { 0: 'Inheriting purely to reuse code tightly couples the subclass to changes in the parent class.', 2: 'To call a method, it is enough to hold the object.', 3: 'Common attributes say nothing about the relation between the two.' } }
    ],
    freeResponse: [
      { difficulty: 'easy', question: T`What does this program print?«««
class Box:
    def __init__(self, n):
        self.n = n

    def double(self):
        self.n = self.n * 2

b = Box(5)
b.double()
b.double()
print(b.n)
»»»`, accept: [20], verify: () => 5 * 2 * 2, placeholder: 'Number', hint: '<p>The method changes the object.</p>', explanation: T`«5», then «10», then «20».` },
      { difficulty: 'easy', question: T`What does this program print?«««
class A:
    def __len__(self):
        return 7

print(len(A()) + 1)
»»»`, accept: [8], verify: () => 7 + 1, placeholder: 'Number', hint: T`<p>«len» asks the object.</p>`, explanation: T`$7 + 1 = 8$.` },
      { difficulty: 'easy', question: T`What does this program print?«««
class P:
    def __init__(self, x):
        self.x = x

    def __repr__(self):
        return f"P({self.x})"

print([P(1), P(2)])
»»»`, accept: ['[P(1), P(2)]'], placeholder: '[...]', hint: T`<p>A list shows each item through «__repr__».</p>`, explanation: 'The text comes from your method.' },
      { difficulty: 'medium', question: T`What does this program print?«««
class Money:
    def __init__(self, cents):
        self.cents = cents

    def __add__(self, other):
        return Money(self.cents + other.cents)

total = Money(250) + Money(75) + Money(5)
print(total.cents)
»»»`, accept: [330], verify: () => 250 + 75 + 5, placeholder: 'Number', hint: '<p>Each sum builds a new object.</p>', explanation: T`$250 + 75 = 325$, and $325 + 5 = 330$.` },
      { difficulty: 'medium', question: T`What does this program print?«««
class C:
    n = 1

a = C()
b = C()
a.n = 5
C.n = 2
print(a.n, b.n)
»»»`, accept: ['5 2'], placeholder: 'Two numbers', hint: '<p>Python looks in the instance first, then in the class.</p>', explanation: T`«a» has its own «n» now. «b» has none, so it finds the present value in the class.` },
      { difficulty: 'medium', question: T`What does this program print?«««
class Count:
    def __init__(self, stop):
        self.stop = stop

    def __iter__(self):
        n = self.stop
        while n > 0:
            yield n
            n -= 1

c = Count(3)
print(list(c), sum(c))
»»»`, accept: ['[3, 2, 1] 6'], placeholder: '[...] number', hint: T`<p>Each loop calls «__iter__» again.</p>`, explanation: T`The object gives a new generator each time, so it can be used twice.` },
      { difficulty: 'medium', question: T`What does this program print?«««
class Animal:
    def speak(self):
        return "..."

    def twice(self):
        return self.speak() + self.speak()

class Duck(Animal):
    def speak(self):
        return "quack"

print(Duck().twice())
»»»`, accept: ['quackquack'], placeholder: 'Text', hint: T`<p>Which «speak» does «self.speak()» find for a duck?</p>`, explanation: T`The search begins in the class of the instance, «Duck», also when the calling method stands in «Animal».` },
      { difficulty: 'hard', question: T`What does this program print?«««
class V:
    def __init__(self, x):
        self.x = x

    def __add__(self, other):
        return V(self.x + other.x)

    def __mul__(self, k):
        return V(self.x * k)

a = V(2)
b = V(3)
print((a + b * 4).x)
»»»`, accept: [14], verify: () => 2 + 3 * 4, placeholder: 'Number', hint: '<p>The order of operations stays the same for your own types.</p>', explanation: T`«b * 4» comes first and gives «V(12)». Then $2 + 12 = 14$.` },
      { difficulty: 'hard', question: T`In the class «Fraction» of the lesson, what is the attribute «bottom» of «Fraction(1, 6) + Fraction(1, 3)»?`, accept: [2], verify: () => { const g = (a, b) => (b ? g(b, a % b) : a); const top = 1 * 3 + 1 * 6; const bottom = 6 * 3; return bottom / g(top, bottom); }, placeholder: 'Number', hint: '<p>The constructor reduces to lowest terms.</p>', explanation: T`$\frac{3 + 6}{18} = \frac{9}{18} = \frac{1}{2}$.` }
    ],
    multiPart: [{
      difficulty: 'medium', question: T`Follow the stack.«««
class Stack:
    def __init__(self):
        self.items = []

    def push(self, x):
        self.items.append(x)
        return self

    def pop(self):
        return self.items.pop()

    def __len__(self):
        return len(self.items)

s = Stack()
s.push(4).push(8).push(1)
»»»`,
      parts: [
        { question: T`What is «len(s)»?`, accept: [3], verify: () => [4, 8, 1].length, placeholder: 'Number', explanation: T`«push» returns the stack itself, so three calls can be chained.` },
        { question: T`What does «s.pop()» return?`, accept: [1], verify: () => [4, 8, 1].pop(), placeholder: 'Number', explanation: 'The newest item leaves first.' },
        { question: T`What does «s.pop() + s.pop()» return next?`, accept: [12], verify: () => 8 + 4, placeholder: 'Number', explanation: T`$8 + 4 = 12$.` },
        { question: T`Check: what is «len(s)» now?`, accept: [0], verify: () => 3 - 1 - 2, placeholder: 'Number', explanation: 'Three items went in, and three came out.' }
      ],
      completionMessage: 'You used the stack through its methods only. The list inside never mattered.'
    }],
    strategySelect: [
      { difficulty: 'medium', scenario: T`A program handles temperatures. Some functions expect Celsius and others Fahrenheit, and mistakes keep happening.`, options: ['Add comments to each function', T`Make a class «Temperature» that stores one unit and converts on request`, 'Convert at random places until the output looks right'], correctIndex: 1,
        explanation: 'The class holds the invariant "stored in Celsius", so no other code has to know the unit.', wrongExplanations: { 0: 'A comment cannot stop a wrong call.', 2: 'This hides one mistake behind another.' } },
      { difficulty: 'medium', scenario: 'You need a function that turns a price into a price with tax.', options: [T`A class «TaxCalculator» with one method`, 'Two classes, one for each price', 'A plain function'], correctIndex: 2,
        explanation: 'There is no state to protect and one operation. A function says this in two lines.', wrongExplanations: { 0: 'The class adds a construction step and protects nothing.', 1: 'Both prices are numbers with the same behavior.' } }
    ],
    fadedExamples: [{
      difficulty: 'medium', problem: T`Follow «Vector(1, 2) + Vector(3, 4)» for a class with a suitable «__add__».`,
      steps: [
        { given: T`Python calls «Vector.__add__(v, w)», with «v» as «self» and «w» as «other».` },
        { prompt: T`What is «self.x + other.x»?`, accept: [4], explanation: T`$1 + 3 = 4$.`, wrongHint: 'Take the first part of each vector.' },
        { prompt: T`What is «self.y + other.y»?`, accept: [6], explanation: T`$2 + 4 = 6$. The method returns a new vector with these parts.`, wrongHint: 'Take the second part of each vector.' }
      ],
      completionMessage: T`The left object decided what «+» means.`
    }],
    flashCards: [
      { type: 'define', front: 'What is a class invariant?', back: 'A statement about the attributes that the constructor makes true and every method keeps true.' },
      { type: 'how', front: T`What does Python call for «a + b»?`, back: T`«a.__add__(b)»` },
      { type: 'how', front: T`Where does Python look for «a.x»?`, back: 'In the instance, then in its class, then in the parent classes.' },
      { type: 'contrast', front: 'Inheritance or composition?', back: 'Inheritance says "is a" and must keep every promise of the parent. Composition says "has a" and stores the other object.' }
    ],
    verificationHabits: [
      { check: 'Write the invariant down', detail: 'Put it in a comment above the class, and check each method against it.' },
      { check: 'Build two instances', detail: 'Change one and look at the other. A shared list shows up at once.' },
      { check: 'Print the object', detail: T`Write «__repr__» early. A clear text for each object makes every later search easier.` }
    ],
    counterexamples: [
      { claim: 'Good programs put everything into classes.', breaks: T`A function that computes a square needs no class. Neither does a list of names.`, lesson: 'Use a class when there is an invariant to protect or a protocol to answer.' },
      { claim: T`«a += b» can never change another name if «a» is an instance of my class.`, breaks: T`If the class defines «__iadd__» that changes «self», every alias of «a» sees it.`, lesson: 'Operators mean what the class says. Follow the custom of the built-in types.' }
    ]
  });

  /* ============================================================
     12. Errors, Tests, and Debugging
     ============================================================ */
  window.DeepenContent.addTopic('python', {
    id: 'errors-tests',
    title: 'Errors, Tests, and Debugging',
    description: 'Handle errors with exceptions, isolate defects by binary search over program execution, and prevent regressions with unit tests.',
    intuitionLab: false,
    foundationRefs: [
      { moduleId: 'foundations', topicId: 'proof-techniques', note: 'One counterexample refutes a claim. A failing test is a counterexample.' },
      { moduleId: 'python', topicId: 'counting-cost', note: 'Halving finds one mistake among a thousand steps in ten looks.' }
    ],
    prereqRecap: [
      { term: 'Contract', definition: 'What a function needs and what it promises.' },
      { term: 'Call stack', definition: 'The frames of all calls that have not finished yet.' }
    ],
    hook: T`<div class="callout callout-puzzle"><h4>Example: Locating the Source of a Runtime Error</h4>«««
def average(items):
    return sum(items) / len(items)

week = {"Sat": [3, 5], "Sun": []}
for day in week:
    print(day, average(week[day]))
»»»<p>The call for «"Sat"» succeeds, while the call for «"Sun"» raises a «ZeroDivisionError» inside «average». Determine whether the defect is in «average» or in its caller.</p></div>`,
    whyExists: { html: T`<p>Systematic debugging replaces trial-and-error edits with a repeatable method: state the expected invariant, locate the earliest step where the program state violates it, fix the cause, and add a regression test so the defect cannot recur.</p>` },
    concept: { html: T`
      <h4>An error is a message with an address</h4>
      <p>When an operation cannot keep its contract, it <strong>raises</strong> an exception. The present call stops, then its caller, and so on, until something handles the exception or the program ends. Python then prints the path, the <strong>traceback</strong>. Read it from the bottom: the last line says what happened, and the lines above say where, from the innermost call outwards.</p>
      <p>In the opening example, the traceback points to the division line, which only marks where the failure surfaced. Determining the defect depends on the function contract: if «average» requires a nonempty list, the caller violated the precondition and the fix belongs in the loop; if «average» accepts empty lists, then «average» must define that case explicitly. The crash site is the starting point for diagnosis and frequently differs from the location of the defect.</p>
      <h4>Raise early, handle where you know what to do</h4>
      <p>Check the inputs at the border and complain in words:</p>«««
def average(items):
    if not items:
        raise ValueError("average needs at least one number")
    return sum(items) / len(items)

for data in [[3, 5], []]:
    try:
        print(average(data))
    except ValueError as error:
        print("skipped:", error)
»»»<p>It prints «4.0» and then «skipped: average needs at least one number». Handle an exception only where you can do something useful, and name the type you expect. A bare «except:» also swallows misspelled names and hides real mistakes. Raising an exception immediately when an invalid input arrives keeps the fault easy to locate, whereas allowing an invalid value to propagate causes failures far from the original error.</p>
      <h4>Tests are examples that check themselves</h4>
      <p>A test states an input and the expected result. «assert average([3, 5]) == 4» does nothing when the condition is true and stops the program with an «AssertionError» when it is false. Choose the cases with care: a typical one, the smallest one, the edges, and each mistake you have ever made.</p>
      <p>You can also test a <strong>property</strong> that holds for all inputs. For a sort: the result is in order, and it has the same items as the input. Then try many random inputs. A property needs no table of answers, and it finds cases that nobody would have thought of.</p>
      <h4>Debugging is halving</h4>
      <p>Suppose a program executes a thousand steps with a valid initial state and an incorrect final result. Inspecting the program state at step $500$ checks whether the invariant still holds: if so, the defect occurs in the second half; otherwise, it occurs in the first half. Repeating this binary search isolates the faulty step in at most $\lceil \log_2 1000 \rceil = 10$ checks.</p>
      <p>The method has five steps:</p>
      <ol><li><strong>Reproduce.</strong> Find an input that fails every time, and make it as small as you can.</li><li><strong>Predict.</strong> Write what should be true at some point in the middle.</li><li><strong>Observe.</strong> Print it, or use a debugger. Do not guess.</li><li><strong>Halve</strong> until one line turns a right state into a wrong one.</li><li><strong>Repair and keep.</strong> Turn the small input into a test, see it fail, repair the line, and see it pass.</li></ol>
      <p>A fix is complete only when you can state why the original code violated the contract and why the modified code preserves it.</p>
      <h4>What tests cannot do</h4>
      <p>A test can prove that a mistake exists. No number of passing tests proves that there is none, because the inputs are endless. An argument with an invariant covers all of them, but it can contain a slip too. The two protect each other, so use both.</p>` },
    definition: { html: T`<p>«raise e» ends the running call and passes the exception «e» to the nearest enclosing «try» whose «except» names its type, in this call or in one that waits for it. A test is a pair of an input and a condition on the result. A failing test is a counterexample to the claim that the program keeps its contract.</p>` },
    formalDefinitions: [
      { term: 'Exception', symbol: T`«raise ValueError("...")»`, definition: 'An object that reports why a call cannot keep its contract. It travels up the call stack until it is handled.' },
      { term: 'Traceback', symbol: 'read from the bottom', definition: 'The list of waiting calls at the moment of the error, with the innermost call last.' },
      { term: 'Property test', symbol: T`for all $x$: $P(x, f(x))$`, definition: 'A condition that must hold for every input, tried on many random inputs.' },
      { term: 'Regression test', symbol: 'fails before, passes after', definition: 'A test made from a mistake that was found, kept so that it cannot come back.' }
    ],
    examples: [{
      title: 'A median that is sometimes wrong',
      problem: T`«def median(a): a = sorted(a); return a[len(a) // 2]» passes the test «median([3, 1, 2]) == 2». A user reports a wrong result. Find and repair the mistake.`,
      steps: [
        { title: 'Reproduce', content: T`Try the smallest lists. «median([5])» is «5». «median([1, 2])» gives «2», but the median is «1.5».`, why: 'Small inputs can be checked by hand.' },
        { title: 'Predict', content: T`For $n = 2$ the two middle places are «0» and «1», and the median is their average.`, why: 'The contract must be stated before the program can be judged.' },
        { title: 'Observe', content: T`«len(a) // 2» is «1», so only the upper middle item is used.`, why: 'The input list is sorted correctly, so the index expression is the step that produces the incorrect return value.' },
        { title: 'Repair', content: T`For an even length, return «(a[n // 2 - 1] + a[n // 2]) / 2».`, why: 'It treats both middle items alike, as the contract says.' },
        { title: 'Keep a test', content: T`Add «median([1, 2]) == 1.5» and «median([4, 1, 3, 2]) == 2.5».`, why: 'The first is the case that failed. The second is an even length that is not sorted.' }
      ]
    }],
    stuckGuide: { html: T`<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>Read the last line of the traceback aloud, then the line number.</li><li>Say what you expected at that line, and print what is there.</li><li>Make the input smaller while it still fails.</li><li>Check the state in the middle and halve.</li><li>Explain the program line by line to somebody, or to a rubber duck. The sentence you cannot finish marks the place.</li></ol></div>` },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        { title: 'Core Task', content: 'Explain why the line that crashes is often not the line with the mistake, and how you find the latter.' },
        { title: 'Method', content: 'Reproduce the failure on a small input, state the expected intermediate value, inspect the midpoint, narrow by binary search, fix the cause, and add a regression test.' },
        { title: 'Contrasting / Limiting Case', content: 'An explicit exception provides a traceback at the point of violation, whereas silent corruption propagates downstream; assertions convert silent invariant violations into immediate failures.' },
        { title: 'When This Method Fails', content: 'Halving needs a failure that repeats. If it comes and goes, first find what differs: the time, the order, a random number, an old file.' }
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        { title: 'Why ten looks are enough', content: T`Let the state be right after step $0$ and wrong after step $n$. Keep two numbers $r \lt w$ with a right state after $r$ and a wrong one after $w$. Look at the middle and replace one of them. The distance $w - r$ halves each time. When it is $1$, step $w$ turned a right state into a wrong one. For $n = 1000$ this takes $10$ looks.` },
        { title: 'How strong random tests are', content: T`Suppose a mistake shows for a fraction $p$ of the inputs. The chance that $k$ independent random tests all miss it is $(1 - p)^k$. For $p = 0.01$ and $k = 500$ this is about $0.0066$. For a mistake that needs one special input among a billion, random tests are nearly useless, and you must choose the case by thought.` },
        { title: 'What a passing test says', content: T`A test refutes "the program is right for all inputs" when it fails. When it passes, it confirms one input. This is the asymmetry of every general claim: one counterexample is enough to refute it, and no number of examples proves it.` }
      ]
    },
    cliffhanger: { question: 'How does breadth-first search compute shortest paths on a graph?', targetModuleId: 'python', targetTopicId: 'graphs-search', label: 'Continue to Graphs and Shortest Paths' },

    codeTasks: {
      explain: {
        prompt: 'A classmate changes random lines until the error message is gone. Explain to them a better way, and why it is faster.',
        points: ['Find a small input that fails every time.', 'Say what should be true in the middle, and look whether it is.', 'Each look halves the part that can contain the mistake, so a few looks are enough.', 'Keep the small input as a test, and be able to say why the repair works.']
      },
      tasks: [
        { title: 'Complain in words', prompt: T`Make «root(n)» raise a «ValueError» for a negative number, and return the largest whole number whose square is at most «n» otherwise.`,
          starter: 'def root(n):\n    r = 0\n    while (r + 1) * (r + 1) <= n:\n        r += 1\n    return r\n', tests: 'root(0) == 0\nroot(15) == 3\nroot(16) == 4\nraises(ValueError, root, -1)',
          hint: T`Test the input in the first line. «raise ValueError("...")» ends the call.`, solution: 'def root(n):\n    if n < 0:\n        raise ValueError("a negative number has no real root")\n    r = 0\n    while (r + 1) * (r + 1) <= n:\n        r += 1\n    return r\n',
          explanation: T`Without the check, «root(-1)» returned «0», a wrong answer that nobody would notice. The test «raises» checks that the call complains.` },
        { title: 'Hunt the mistake', prompt: T`«rotate(items, k)» should move each item «k» places to the right, and items that fall off the end come back at the front. One test passes. Find a failing input, then repair the function.`,
          starter: 'def rotate(items, k):\n    return items[-k:] + items[:-k]\n', tests: 'rotate([1, 2, 3, 4], 1) == [4, 1, 2, 3]\nrotate([1, 2, 3], 0) == [1, 2, 3]\nrotate([1, 2, 3], 5) == [2, 3, 1]\nrotate([], 2) == []\nrotate([1, 2, 3], -1) == [2, 3, 1]',
          hint: T`What is «items[-5:]» for a list of three? Bring «k» into the range from «0» to «n - 1» first, and mind the empty list.`, solution: 'def rotate(items, k):\n    if not items:\n        return []\n    k = k % len(items)\n    return items[len(items) - k:] + items[:len(items) - k]\n',
          explanation: T`A rotation by the full length changes nothing, so only «k % n» matters. A slice that reaches beyond the end gives no error, which is why the mistake stayed hidden.` },
        { title: 'Improve: a tester of properties', prompt: T`Write «find_failure(check, inputs)». It returns the shortest input for which «check» returns «False» or raises an exception, or «None» if there is none.`,
          starter: 'def find_failure(check, inputs):\n    for x in inputs:\n        if not check(x):\n            return x\n    return None\n', tests: 'find_failure(lambda s: len(s) < 3, ["a", "abcd", "xyz"]) == "xyz"\nfind_failure(lambda s: s[0] == "a", ["ab", ""]) == ""\nfind_failure(lambda s: True, ["a", "b"]) is None\nfind_failure(lambda a: a == sorted(a), [[1, 2], [3, 1, 2], [2, 1]]) == [2, 1]',
          hint: T`Wrap the call of «check» in «try». Collect the failures and take the smallest with «key=len».`, solution: 'def find_failure(check, inputs):\n    failures = []\n    for x in inputs:\n        try:\n            ok = check(x)\n        except Exception:\n            ok = False\n        if not ok:\n            failures.append(x)\n    return min(failures, key=len, default=None)\n',
          explanation: 'A short failing input is easier to understand than a long one. Professional tools for property tests do the same: they find a failure and then shrink it.' }
      ]
    },

    exercises: [
      { difficulty: 'easy', question: 'Which part of a traceback do you read first?', options: ['The first line', 'The last line', 'The line with your file name', 'None. You run the program again.'], correctIndex: 1, hint: '<p>Where does it say what happened?</p>', correctExplanation: 'The last line names the type of the error and the reason. The calls above it say where.',
        wrongExplanations: { 0: 'It shows the outermost call, which is far from the event.', 2: 'This is useful as the second step, once you know what happened.', 3: 'The same input will give the same message.' } },
      { difficulty: 'easy', question: T`What does «assert x > 0» do when «x» is «5»?`, options: [T`It prints «True».`, T`It returns «True».`, 'Nothing. The program goes on.', T`It sets «x» to «1».`], correctIndex: 2, hint: '<p>An assertion speaks up only when it is false.</p>', correctExplanation: T`A true assertion has no effect. A false one raises an «AssertionError».`,
        wrongExplanations: { 0: 'Nothing is shown.', 1: T`«assert» is a statement and gives no value.`, 3: 'An assertion never changes a name.' } },
      { difficulty: 'medium', question: T`What does this program print?«««
def f(x):
    try:
        return 10 // x
    except ZeroDivisionError:
        return -1

print(f(5) + f(0))
»»»`, options: [T`«1»`, T`«2»`, T`It stops with a «ZeroDivisionError».`, T`«-1»`], correctIndex: 0, hint: '<p>What does each call return?</p>', correctExplanation: T`«f(5)» is «2» and «f(0)» is «-1».`,
        wrongExplanations: { 1: T`The second call also returns a number.`, 2: T`The error is handled inside «f».`, 3: 'This leaves out the first call.' } },
      { difficulty: 'medium', question: T`Which set of tests is best for a function that returns the largest item of a list?`, options: [T`«[1, 2, 3]», «[2, 3, 4]», «[5, 6, 7]»`, T`One list with a million items`, T`No tests, since the function is short`, T`«[7]», «[3, 1]», «[1, 3]», «[-5, -2]», «[4, 4]»`], correctIndex: 3, hint: '<p>Which set contains different kinds of cases?</p>', correctExplanation: 'It covers one item, the largest first and last, negative numbers, and equal items.',
        wrongExplanations: { 0: 'All three are of the same kind: rising and positive. A wrong start value of 0 would pass.', 1: 'It is still one case, and its answer is hard to check by hand.', 2: T`The version with «best = 0» is short too, and wrong.` } },
      { difficulty: 'hard', question: T`A wrong number appears after step $4096$, and the start is right. How many looks in the middle find the guilty step?`, options: [T`$2048$`, T`$12$`, T`$64$`, T`$4096$`], correctIndex: 1, hint: T`<p>$4096 = 2^{12}$.</p>`, correctExplanation: 'Each look halves the distance between a right and a wrong state. After 12 looks it is 1.',
        wrongExplanations: { 0: 'This is the average for looking at one step after another.', 2: T`This is $\sqrt{4096}$. Halving is much faster.`, 3: 'This is the worst case for looking at every step.' } }
    ],
    freeResponse: [
      { difficulty: 'easy', question: T`Which exception does «[1, 2][5]» raise? Write its name.`, accept: ['IndexError'], placeholder: 'Name of the error', hint: '<p>The place does not exist.</p>', explanation: T`A list with two items has the places «0» and «1».` },
      { difficulty: 'easy', question: T`Which exception does «int("abc")» raise? Write its name.`, accept: ['ValueError'], placeholder: 'Name of the error', hint: '<p>The type is right, and the value is not.</p>', explanation: T`«int» accepts strings, but this one contains no number.` },
      { difficulty: 'easy', question: T`What does this program print?«««
try:
    x = int("7") + 1
except ValueError:
    x = 0
print(x)
»»»`, accept: [8], verify: () => Number('7') + 1, placeholder: 'Number', hint: '<p>Does the first line fail?</p>', explanation: T`No exception is raised, so the «except» block is skipped.` },
      { difficulty: 'medium', question: T`What does this program print?«««
def f(items, i):
    try:
        return items[i]
    except IndexError:
        return 0

print(f([4, 5], 1) + f([4, 5], 2) + f([], 0))
»»»`, accept: [5], verify: () => 5 + 0 + 0, placeholder: 'Number', hint: '<p>Two of the calls ask for a missing place.</p>', explanation: T`The calls return «5», «0», and «0».` },
      { difficulty: 'medium', question: T`What does this program print?«««
log = []
try:
    log.append(1)
    1 / 0
    log.append(2)
except ZeroDivisionError:
    log.append(3)
finally:
    log.append(4)
print(log)
»»»`, accept: ['[1, 3, 4]'], placeholder: '[...]', hint: T`<p>What happens to the rest of the «try» block after the error?</p>`, explanation: T`The error skips the «2». The matching «except» runs, and «finally» runs in any case.` },
      { difficulty: 'medium', question: T`What does this program print?«««
def g(x):
    if x < 0:
        raise ValueError("negative")
    return x

def f(x):
    return g(x) + 1

try:
    print(f(-3))
except ValueError as e:
    print("caught", e)
»»»`, accept: ['caught negative'], placeholder: 'Text', hint: T`<p>The exception passes through «f».</p>`, explanation: T`«f» does not handle it, so it travels on to the «try» of the program.` },
      { difficulty: 'medium', question: T`A state is right at step $0$ and wrong at step $500$. How many looks are needed at most to find the first wrong step?`, accept: [9], verify: () => { let n = 500; let k = 0; while (n > 1) { n = Math.ceil(n / 2); k++; } return k; }, placeholder: 'Number', hint: T`<p>$2^8 = 256$ and $2^9 = 512$.</p>`, explanation: T`The distance $500$ falls to $250, 125, 63, 32, 16, 8, 4, 2, 1$ in the worst case.` },
      { difficulty: 'hard', question: T`A mistake shows for $10\%$ of random inputs. What is the probability that $20$ independent random tests all miss it? Round to $2$ decimals.`, accept: [0.12], tolerance: 0.005, verify: () => 0.9 ** 20, placeholder: 'Number', hint: T`<p>Each test misses it with probability $0.9$.</p>`, explanation: T`$0.9^{20} \approx 0.12$. Twenty tests are not enough to feel safe.` },
      { difficulty: 'hard', question: T`What does this program print?«««
def f(n):
    try:
        if n == 0:
            raise ValueError("end")
        return f(n - 1)
    except KeyError:
        return "key"

try:
    print(f(3))
except ValueError as e:
    print(e)
»»»`, accept: ['end'], placeholder: 'Text', hint: T`<p>Does «except KeyError» match this exception?</p>`, explanation: T`No call of «f» handles a «ValueError», so it passes all four frames and reaches the program.` }
    ],
    multiPart: [{
      difficulty: 'medium', question: T`This function should count the words of a text. The text «"a  b"» has two spaces in the middle.«««
def words(text):
    count = 0
    for c in text:
        if c == " ":
            count += 1
    return count + 1
»»»`,
      parts: [
        { question: T`What does «words("a b")» return?`, accept: [2], verify: () => [...'a b'].filter(c => c === ' ').length + 1, placeholder: 'Number', explanation: 'One space gives 2, which is right.' },
        { question: T`What does «words("a  b")» return?`, accept: [3], verify: () => [...'a  b'].filter(c => c === ' ').length + 1, placeholder: 'Number', explanation: 'Two spaces give 3, but there are two words.' },
        { question: T`What does «words("")» return?`, accept: [1], verify: () => [...''].filter(c => c === ' ').length + 1, placeholder: 'Number', explanation: 'The empty text has no words, so this is a second failing case.' },
        { question: T`What does the repaired version «len(text.split())» give for «"a  b"»?`, accept: [2], verify: () => 'a  b'.split(/\s+/).filter(Boolean).length, placeholder: 'Number', explanation: T`«split» without an argument treats a run of spaces as one gap and gives no empty words.` }
      ],
      completionMessage: 'The function counted gaps, and the contract asked for words. Two small inputs showed the difference.'
    }],
    strategySelect: [
      { difficulty: 'medium', scenario: 'A report with 10 000 rows ends in a wrong total, and you know which total is right.', options: ['Read the program again from the first line', 'Try the first half of the rows, compare the total by another route, and halve again', 'Subtract the difference at the end'], correctIndex: 1,
        explanation: 'About 14 halvings isolate one row.', wrongExplanations: { 0: 'You read it before and did not see the mistake.', 2: 'This hides the mistake, and the next report will be wrong by another amount.' } },
      { difficulty: 'medium', scenario: T`A function gets an age of «-4» from another part of the program.`, options: [T`Treat it as «0» and go on`, T`Print a warning and return «None»`, T`Raise a «ValueError» that names the value`], correctIndex: 2,
        explanation: 'The caller broke the contract, and the message leads to the place where it happened.', wrongExplanations: { 0: 'A wrong value becomes a believable one, and nobody will look for the cause.', 1: T`The «None» will cause another error later, far from the cause.` } }
    ],
    fadedExamples: [{
      difficulty: 'medium', problem: T`Find the smallest failing input for «def last(a): return a[len(a)]», which should return the last item.`,
      steps: [
        { given: T`Try a list with one item: «last([7])».` },
        { prompt: T`Which place does the function ask for?`, accept: [1], explanation: T`«len([7])» is «1», but the only place is «0». The call raises an «IndexError».`, wrongHint: T`What is «len([7])»?` },
        { prompt: T`Which index gives the last item of a list with $n$ items? Answer for $n = 7$.`, accept: [6], explanation: T`The places run from «0» to «n - 1». In Python «a[-1]» does the same.`, wrongHint: 'The first place has the number 0.' }
      ],
      completionMessage: 'A one-element list already triggers the off-by-one indexing error; minimal failing inputs make defects easiest to trace.'
    }],
    stepBuilder: [{
      difficulty: 'easy', question: 'Order the steps of a careful search for a mistake.',
      steps: [{ content: 'Find an input that fails every time, and make it small.' }, { content: 'Write what should be true in the middle of the run.' }, { content: 'Look at the state there, and decide which half contains the mistake.' }, { content: 'Repeat until one line is left.' }, { content: 'Repair the line and keep the small input as a test.' }],
      explanation: 'Each step makes the next one cheap.'
    }],
    flashCards: [
      { type: 'how', front: 'How do you read a traceback?', back: 'From the bottom: first what happened, then the innermost call, then outwards.' },
      { type: 'define', front: 'What is a property test?', back: 'A condition that must hold for every input, tried on many random inputs.' },
      { type: 'why', front: T`Why is a bare «except:» dangerous?`, back: 'It also catches mistakes that you did not expect, such as a misspelled name, and hides them.' },
      { type: 'why', front: 'Why turn each mistake into a test?', back: 'The test proves that the repair works, and it warns you if the mistake comes back.' }
    ],
    verificationHabits: [
      { check: 'See the test fail first', detail: 'Run a new regression test before applying the fix to confirm that it reproduces the failure.' },
      { check: 'Explain the repair', detail: 'Say why the old line was wrong and why the new one is right. If you cannot, keep looking.' },
      { check: 'Try the edges', detail: 'Empty, one item, two equal items, negative, very large.' }
    ],
    counterexamples: [
      { claim: 'The line in the error message contains the mistake.', breaks: T`In the puzzle the division is right. The loop passed an empty list to it.`, lesson: 'The traceback identifies where an operation failed, while the violated precondition may have occurred in an earlier caller.' },
      { claim: 'All tests pass, so the program is right.', breaks: T`«words» passes for «"a b"» and «"one two three"», and fails for «""».`, lesson: 'Passing tests confirm the cases that were tried.' }
    ]
  });

  /* ============================================================
     17. Capstone: dual numbers
     ============================================================ */
  window.DeepenContent.addTopic('python', {
    id: 'dual-numbers',
    title: 'Capstone: A Program That Differentiates',
    description: 'Thirty lines that compute exact derivatives of almost any Python function, built from the ideas of this course.',
    intuitionLab: false,
    foundationRefs: [
      { moduleId: 'calculus-1', topicId: 'derivatives', note: 'The derivative as the best linear approximation is all the calculus you need here.' },
      { moduleId: 'python', topicId: 'classes-protocols', note: T`A new number type answers «+» and «*» in its own way.` },
      { moduleId: 'python', topicId: 'closures', note: 'The derivative is a function that takes a function and returns one.' }
    ],
    prereqRecap: [
      { term: 'Derivative', definition: T`$f'(x)$ is the slope of $f$ at $x$: for small $h$, $f(x + h) \approx f(x) + f'(x)h$.` },
      { term: 'Protocol', definition: T`«a + b» asks «a.__add__(b)». If that gives no answer, Python asks «b.__radd__(a)».` }
    ],
    hook: T`<div class="callout callout-puzzle"><h4>Puzzle: The Slope of a Program</h4>«««
def f(x):
    result = 1
    for i in range(5):
        result = result * x + i
    return result
»»»<p>Compute the derivative $f'(2)$. Expanding the loop symbolically becomes impractical for large programs, and a finite difference «(f(2.001) - f(2)) / 0.001» introduces truncation and rounding error. Passing a dual number into «f» computes the exact derivative in a single evaluation.</p></div>`,
    whyExists: { html: T`<p>Machine learning, numerical weather prediction, and engineering optimization require derivatives of functions defined by programs with millions of operations. Forward-mode automatic differentiation with dual numbers computes exact derivatives by combining classes, operator protocols, higher-order functions, invariants, and unit tests.</p>` },
    concept: { html: T`
      <h4>A number that carries its slope</h4>
      <p>For a differentiable function $f$, the first-order Taylor approximation near $x$ is $f(x + h) = f(x) + f'(x)h + O(h^2)$. Retaining only the value and first-order coefficient while discarding terms of order $h^2$ and higher yields an algebraic system for propagating derivatives.</p>
      <p>Write such a pair as $a + b\varepsilon$, with the rule $\varepsilon^2 = 0$. These are <strong>dual numbers</strong>. The rule says "too small to matter" in a form that a program can follow.</p>
      <h4>The arithmetic follows</h4>
      <p>Adding is easy: $(a + b\varepsilon) + (c + d\varepsilon) = (a + c) + (b + d)\varepsilon$. Multiply out for the product:</p>
      <p>$$(a + b\varepsilon)(c + d\varepsilon) = ac + (ad + bc)\varepsilon + bd\,\varepsilon^2 = ac + (ad + bc)\varepsilon.$$</p>
      <p>When $b$ and $d$ represent derivatives, the $\varepsilon$-coefficient $ad + bc$ equals the product rule directly from polynomial multiplication and the relation $\varepsilon^2 = 0$.</p>
      <h4>Write it down</h4>«««
class Dual:
    def __init__(self, value, slope=0):
        self.value = value
        self.slope = slope

    def __add__(self, other):
        other = lift(other)
        return Dual(self.value + other.value, self.slope + other.slope)

    def __mul__(self, other):
        other = lift(other)
        return Dual(self.value * other.value,
                    self.value * other.slope + self.slope * other.value)

    __radd__ = __add__
    __rmul__ = __mul__

def lift(x):
    return x if isinstance(x, Dual) else Dual(x)

def derivative(f):
    return lambda x: lift(f(Dual(x, 1))).slope

print(derivative(lambda x: x * x * x + 5 * x)(2))
»»»<p>It prints «17», and indeed $3 \cdot 2^2 + 5 = 17$. A constant has slope $0$, and the input $x$ has slope $1$ with respect to itself. That is what «Dual(x, 1)» says. The method «__radd__» answers for «5 + x», where the left number does not know our type.</p>
      <h4>Why it works for whole programs</h4>
      <p>The function «f» was written for plain numbers and never mentions «Dual». But «f» only uses «+» and «*», and those ask the objects. So the same program now computes with pairs. This is the invariant:</p>
      <p><em>After every step, each number in the program is a pair of its value and its slope with respect to the input.</em></p>
      <p>It holds for the input and for constants. Each operation keeps it, because each is a rule of calculus. So it holds for the result, after loops, calls, and any number of steps. That is induction over the run of the program.</p>
      <h4>Other functions</h4>
      <p>For $\sin$ the rule is $\sin(a + b\varepsilon) = \sin a + b\cos a\,\varepsilon$, the chain rule. In general $g(a + b\varepsilon) = g(a) + g'(a)\,b\,\varepsilon$. Teach the type a few such functions, and every program built from them can be differentiated.</p>
      <h4>Compare it with the quotient</h4>
      <p>«(f(x + h) - f(x)) / h» has two errors that fight each other. A large $h$ gives a wrong slope, because the curve bends. A tiny $h$ subtracts two nearly equal floats, and the rounding errors take over. The best choice for $h$ still loses about half of the digits. Dual numbers contain no $h$. They follow the exact rules, so only the usual rounding remains.</p>
      <h4>What you can improve</h4>
      <p>The class above implements addition and multiplication, and extends to division, powers, and elementary functions. Nesting dual numbers computes second derivatives, while recording the computation graph and propagating derivatives backward computes gradients with respect to many inputs in a few passes; this reverse-mode automatic differentiation is the standard method for training neural networks.</p>` },
    definition: { html: T`<p>The dual numbers are the expressions $a + b\varepsilon$ with real $a$ and $b$, added and multiplied as polynomials with $\varepsilon^2 = 0$. For a function $f$ that is differentiable at $a$, set $f(a + b\varepsilon) = f(a) + f'(a)\,b\,\varepsilon$. For polynomials this agrees with the arithmetic.</p>` },
    formalDefinitions: [
      { term: 'Dual number', symbol: T`$a + b\varepsilon,\ \varepsilon^2 = 0$`, definition: T`A pair of a value $a$ and a slope $b$.` },
      { term: 'Product of dual numbers', symbol: T`$ac + (ad + bc)\varepsilon$`, definition: 'The values multiply, and the slopes follow the product rule.' },
      { term: 'Automatic differentiation', symbol: T`$f(x + \varepsilon) = f(x) + f'(x)\varepsilon$`, definition: 'Computing a derivative by running the program for the function with numbers that carry slopes.' }
    ],
    examples: [{
      title: 'Follow one run by hand',
      problem: T`Find the slope of $f(x) = (x + 1)(x + 1)$ at $x = 3$ with dual numbers.`,
      steps: [
        { title: 'Start', content: T`The input is $3 + 1\varepsilon$.`, why: T`The slope of $x$ with respect to $x$ is $1$.` },
        { title: 'Add', content: T`$x + 1 = 4 + 1\varepsilon$.`, why: 'The constant 1 has slope 0.' },
        { title: 'Multiply', content: T`$(4 + \varepsilon)(4 + \varepsilon) = 16 + (4 + 4)\varepsilon = 16 + 8\varepsilon$.`, why: T`The term with $\varepsilon^2$ is dropped.` },
        { title: 'Read off', content: T`$f(3) = 16$ and $f'(3) = 8$.`, why: T`Check with a formula: $f'(x) = 2(x + 1)$ gives $8$.` }
      ]
    }],
    stuckGuide: { html: T`<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>Write the pair «(value, slope)» next to each step of the run.</li><li>For each operation, ask which rule of calculus gives the slope.</li><li>If «5 * x» fails, look at «__rmul__».</li><li>Test each new operation against a formula that you know, at two or three points.</li></ol></div>` },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        { title: 'Core Task', content: T`Explain why running a program with $x + \varepsilon$ gives the exact slope, also when the program contains loops.` },
        { title: 'Method', content: 'Give the input slope 1, let every operation follow its rule, and read the slope of the result.' },
        { title: 'Contrasting / Limiting Case', content: T`A constant function returns a plain number or a pair with slope $0$. That is why «derivative» lifts the result.` },
        { title: 'When This Method Fails', content: T`At a corner, such as $|x|$ at $0$, no slope exists. The program still returns the slope of the branch that it took. With «if», you get the slope of the branch, and nothing warns you about the jump.` }
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        { title: 'Dual numbers obey the usual laws', content: T`They are the polynomials in $\varepsilon$ with every multiple of $\varepsilon^2$ set to zero. Sums and products of polynomials are commutative, associative, and distributive, and setting multiples of $\varepsilon^2$ to zero respects both operations. So all laws carry over, except that $\varepsilon$ is not zero although $\varepsilon \cdot \varepsilon$ is.` },
        { title: 'Why every polynomial comes out right', content: T`By induction. For $f(x) = x$ and constants the claim $f(a + \varepsilon) = f(a) + f'(a)\varepsilon$ holds. If it holds for $f$ and $g$, it holds for $f + g$ by the sum rule and for $fg$ by the product rule. Every polynomial is built from $x$ and constants by finitely many sums and products.` },
        { title: 'Division', content: T`We need $\frac{1}{c + d\varepsilon}$. Try $\frac{1}{c} + s\varepsilon$: the product with $c + d\varepsilon$ is $1 + \left(\frac{d}{c} + cs\right)\varepsilon$. It equals $1$ when $s = -\frac{d}{c^2}$. So $\frac{1}{c + d\varepsilon} = \frac{1}{c} - \frac{d}{c^2}\varepsilon$ for $c \ne 0$, the rule for the derivative of a reciprocal.` },
        { title: 'The two errors of the quotient', content: T`By Taylor, $\frac{f(x+h) - f(x)}{h} = f'(x) + \frac{h}{2}f''(\xi)$. Rounding adds an error of size about $\frac{2u|f(x)|}{h}$ with $u \approx 10^{-16}$. The sum of the two is smallest near $h \approx 2\sqrt{u}$, up to factors from $f$, and it is then about $\sqrt{u} \approx 10^{-8}$. Half of the $16$ digits are lost.` }
      ]
    },
    cliffhanger: { question: 'How are derivatives used to locate extrema, analyze monotonicity, and solve optimization problems?', targetModuleId: 'calculus-1', targetTopicId: 'derivative-applications', label: 'Continue to Derivative Applications' },

    codeTasks: {
      explain: {
        prompt: T`Explain to a student of calculus how thirty lines of Python can find the exact slope of a function that contains a loop.`,
        points: ['Each number is replaced by a pair: its value and its slope with respect to the input.', T`The operators ask the objects, so the old program works with the new pairs unchanged.`, 'Each operation follows its rule of calculus, so every step keeps the pairs right.', T`The input starts with slope 1 and constants with slope 0. There is no small step $h$, so there is no error from one.`]
      },
      tasks: [
        { title: 'Build the core', prompt: T`Complete «__mul__» with the product rule. The rest is given.`,
          starter: 'class Dual:\n    def __init__(self, value, slope=0):\n        self.value = value\n        self.slope = slope\n\n    def __add__(self, other):\n        other = lift(other)\n        return Dual(self.value + other.value, self.slope + other.slope)\n\n    def __mul__(self, other):\n        other = lift(other)\n        return Dual(self.value * other.value, 0)\n\n    __radd__ = __add__\n    __rmul__ = __mul__\n\ndef lift(x):\n    return x if isinstance(x, Dual) else Dual(x)\n\ndef derivative(f):\n    return lambda x: lift(f(Dual(x, 1))).slope\n', tests: 'derivative(lambda x: x * x)(3) == 6\nderivative(lambda x: 7 * x + 2)(10) == 7\nderivative(lambda x: x * x * x)(2) == 12\nderivative(lambda x: 4)(1) == 0',
          hint: T`$(a + b\varepsilon)(c + d\varepsilon) = ac + (ad + bc)\varepsilon$.`, solution: 'class Dual:\n    def __init__(self, value, slope=0):\n        self.value = value\n        self.slope = slope\n\n    def __add__(self, other):\n        other = lift(other)\n        return Dual(self.value + other.value, self.slope + other.slope)\n\n    def __mul__(self, other):\n        other = lift(other)\n        return Dual(self.value * other.value,\n                    self.value * other.slope + self.slope * other.value)\n\n    __radd__ = __add__\n    __rmul__ = __mul__\n\ndef lift(x):\n    return x if isinstance(x, Dual) else Dual(x)\n\ndef derivative(f):\n    return lambda x: lift(f(Dual(x, 1))).slope\n',
          explanation: T`One line of algebra gives the product rule, and products and sums already cover every polynomial.` },
        { title: 'Improve: subtract and divide', prompt: T`Add «-» and «/», also with a plain number on the left. Then the slope of any quotient of polynomials comes for free.`,
          starter: 'class Dual:\n    def __init__(self, value, slope=0):\n        self.value = value\n        self.slope = slope\n\n    def __add__(self, other):\n        other = lift(other)\n        return Dual(self.value + other.value, self.slope + other.slope)\n\n    def __mul__(self, other):\n        other = lift(other)\n        return Dual(self.value * other.value,\n                    self.value * other.slope + self.slope * other.value)\n\n    __radd__ = __add__\n    __rmul__ = __mul__\n\ndef lift(x):\n    return x if isinstance(x, Dual) else Dual(x)\n\ndef derivative(f):\n    return lambda x: lift(f(Dual(x, 1))).slope\n', tests: 'derivative(lambda x: x - 5)(1) == 1\nderivative(lambda x: 5 - x)(1) == -1\nderivative(lambda x: 1 / x)(2) == -0.25\nderivative(lambda x: x / 4)(8) == 0.25\nabs(derivative(lambda x: x / (1 + x * x))(2) - (-0.12)) < 1e-12',
          hint: T`The slope of a quotient is $\frac{bc - ad}{c^2}$. «5 - x» asks «x.__rsub__(5)», and «1 / x» asks «x.__rtruediv__(1)».`, solution: 'class Dual:\n    def __init__(self, value, slope=0):\n        self.value = value\n        self.slope = slope\n\n    def __add__(self, other):\n        other = lift(other)\n        return Dual(self.value + other.value, self.slope + other.slope)\n\n    def __mul__(self, other):\n        other = lift(other)\n        return Dual(self.value * other.value,\n                    self.value * other.slope + self.slope * other.value)\n\n    __radd__ = __add__\n    __rmul__ = __mul__\n\n    def __sub__(self, other):\n        return self + lift(other) * -1\n\n    def __rsub__(self, other):\n        return lift(other) - self\n\n    def __truediv__(self, other):\n        other = lift(other)\n        c = other.value\n        return Dual(self.value / c,\n                    (self.slope * c - self.value * other.slope) / (c * c))\n\n    def __rtruediv__(self, other):\n        return lift(other) / self\n\ndef lift(x):\n    return x if isinstance(x, Dual) else Dual(x)\n\ndef derivative(f):\n    return lambda x: lift(f(Dual(x, 1))).slope\n',
          explanation: T`Subtraction reuses «+» and «*», so there is less to get wrong. The methods with an «r» only swap the sides.` },
        { title: 'Use it: solve any equation', prompt: T`Newton's method improves a guess «x» for $f(x) = 0$ by «x - f(x) / slope». Write «solve(f, x)» with «20» such steps. «Dual» is given.`,
          starter: 'class Dual:\n    def __init__(self, value, slope=0):\n        self.value = value\n        self.slope = slope\n\n    def __add__(self, other):\n        other = lift(other)\n        return Dual(self.value + other.value, self.slope + other.slope)\n\n    def __mul__(self, other):\n        other = lift(other)\n        return Dual(self.value * other.value,\n                    self.value * other.slope + self.slope * other.value)\n\n    __radd__ = __add__\n    __rmul__ = __mul__\n\ndef lift(x):\n    return x if isinstance(x, Dual) else Dual(x)\n\ndef solve(f, x):\n    return x\n', tests: 'abs(solve(lambda x: x * x + -2, 1.0) - 2 ** 0.5) < 1e-12\nabs(solve(lambda x: x * x * x + -27, 5.0) - 3) < 1e-12\nabs(solve(lambda x: 2 * x + -9, 0.0) - 4.5) < 1e-12',
          hint: T`One run with «Dual(x, 1)» gives both the value and the slope.`, solution: 'class Dual:\n    def __init__(self, value, slope=0):\n        self.value = value\n        self.slope = slope\n\n    def __add__(self, other):\n        other = lift(other)\n        return Dual(self.value + other.value, self.slope + other.slope)\n\n    def __mul__(self, other):\n        other = lift(other)\n        return Dual(self.value * other.value,\n                    self.value * other.slope + self.slope * other.value)\n\n    __radd__ = __add__\n    __rmul__ = __mul__\n\ndef lift(x):\n    return x if isinstance(x, Dual) else Dual(x)\n\ndef solve(f, x):\n    for i in range(20):\n        y = f(Dual(x, 1))\n        x = x - y.value / y.slope\n    return x\n',
          explanation: T`The user of «solve» writes a plain function and no derivative. Near a simple root, the number of right digits about doubles with each step.` }
      ]
    },

    exercises: [
      { difficulty: 'easy', question: T`What is $(2 + 3\varepsilon) + (4 + \varepsilon)$?`, options: [T`$6 + 3\varepsilon$`, T`$6 + 4\varepsilon$`, T`$10\varepsilon$`, T`$8 + 3\varepsilon$`], correctIndex: 1, hint: '<p>Add the values, and add the slopes.</p>', correctExplanation: T`$2 + 4 = 6$ and $3 + 1 = 4$.`,
        wrongExplanations: { 0: T`The second slope is $1$, since $\varepsilon = 1\varepsilon$.`, 2: 'Values and slopes stay apart.', 3: 'This multiplies the parts.' } },
      { difficulty: 'easy', question: T`Which dual number stands for the input $x = 5$ when you want $f'(5)$?`, options: [T`$5 + 0\varepsilon$`, T`$5 + 5\varepsilon$`, T`$0 + 5\varepsilon$`, T`$5 + 1\varepsilon$`], correctIndex: 3, hint: T`<p>How fast does $x$ change when $x$ changes?</p>`, correctExplanation: T`The slope of $x$ with respect to $x$ is $1$.`,
        wrongExplanations: { 0: 'This is the constant 5, and the result would have slope 0.', 1: 'This would give five times the slope.', 2: T`The value must be $5$.` } },
      { difficulty: 'medium', question: T`Why does «derivative(f)» work for a function «f» that was written long before «Dual»?`, options: [T`Python translates «f» into a formula.`, T`«f» is changed by the call.`, T`The operators in «f» ask the objects what to do, and «Dual» answers.`, T`«derivative» compares «f» with a table of known functions.`], correctIndex: 2, hint: T`<p>What does «a * b» do when «a» is a «Dual»?</p>`, correctExplanation: T`«f» relies only on the protocol for «+» and «*», so any type that keeps it will do.`,
        wrongExplanations: { 0: 'No formula appears anywhere. The program simply runs.', 1: T`«f» stays the same object. Only its argument is new.`, 3: 'It would then fail for every function that is not in the table.' } },
      { difficulty: 'medium', question: T`What goes wrong with «(f(x + h) - f(x)) / h» for a very tiny «h», such as «1e-15»?`, options: ['The curve bends too much.', 'Two nearly equal floats are subtracted, and rounding errors dominate.', T`Python refuses to divide by a small number.`, 'Nothing. Smaller is always better.'], correctIndex: 1, hint: '<p>How many digits of the two values agree?</p>', correctExplanation: 'The difference keeps only the last few digits, and those carry the rounding errors.',
        wrongExplanations: { 0: T`That is the problem with a large «h».`, 2: 'Dividing by a small number is allowed.', 3: T`For $f(x) = x^2$ at $x = 1$ and «h = 1e-15», the quotient gives about «2.22» instead of «2».` } },
      { difficulty: 'hard', question: T`What is $f(2 + \varepsilon)$ for $f(x) = x^3$?`, options: [T`$8 + 12\varepsilon$`, T`$8 + 3\varepsilon$`, T`$8 + 6\varepsilon$`, T`$8 + 12\varepsilon + 6\varepsilon^2 + \varepsilon^3$`], correctIndex: 0, hint: T`<p>Expand $(2 + \varepsilon)^3$ and use $\varepsilon^2 = 0$.</p>`, correctExplanation: T`$8 + 3 \cdot 4\varepsilon = 8 + 12\varepsilon$, and $f'(2) = 3 \cdot 2^2 = 12$.`,
        wrongExplanations: { 1: T`The factor $2^2$ is missing.`, 2: T`This is the slope of $x^3$ at $\sqrt{2}$. At $2$ it is $3 \cdot 4$.`, 3: T`The last two terms contain $\varepsilon^2$, which is $0$.` } }
    ],
    freeResponse: [
      { difficulty: 'easy', question: T`What is the slope part of $(3 + 2\varepsilon)(5 + 4\varepsilon)$?`, accept: [22], verify: () => 3 * 4 + 2 * 5, placeholder: 'Number', hint: T`<p>$ad + bc$</p>`, explanation: T`$3 \cdot 4 + 2 \cdot 5 = 22$.` },
      { difficulty: 'easy', question: T`What is the value part of $(3 + 2\varepsilon)(5 + 4\varepsilon)$?`, accept: [15], verify: () => 3 * 5, placeholder: 'Number', hint: '<p>The values multiply as usual.</p>', explanation: T`$3 \cdot 5 = 15$.` },
      { difficulty: 'easy', question: T`What is the slope part of $(4 + \varepsilon)^2$?`, accept: [8], verify: () => 2 * 4, placeholder: 'Number', hint: T`<p>Expand, and drop $\varepsilon^2$.</p>`, explanation: T`$16 + 8\varepsilon + \varepsilon^2 = 16 + 8\varepsilon$.` },
      { difficulty: 'medium', question: T`With $f(x) = x^2 + 3x$, what is the slope part of $f(5 + \varepsilon)$?`, accept: [13], verify: () => (((5.001 ** 2 + 3 * 5.001) - (4.999 ** 2 + 3 * 4.999)) / 0.002), placeholder: 'Number', hint: '<p>Work out both terms and add their slopes.</p>', explanation: T`$10 + 3 = 13$, which is $2x + 3$ at $x = 5$.` },
      { difficulty: 'medium', question: T`$\frac{1}{2 + \varepsilon}$ has the value $0.5$. What is its slope part?`, accept: [-0.25], verify: () => -1 / 2 ** 2, placeholder: 'Number', hint: T`<p>$-\frac{d}{c^2}$ with $c = 2$ and $d = 1$.</p>`, explanation: T`$-\frac{1}{4}$. Check: $(2 + \varepsilon)(0.5 - 0.25\varepsilon) = 1 + (0.5 - 0.5)\varepsilon = 1$.` },
      { difficulty: 'medium', question: T`The loop «for i in range(3): x = x * x» starts with the pair $1 + \varepsilon$. What is the slope at the end?`, accept: [8], verify: () => { let [v, s] = [1, 1]; for (let i = 0; i < 3; i++) [v, s] = [v * v, 2 * v * s]; return s; }, placeholder: 'Number', hint: T`<p>Squaring $1 + b\varepsilon$ gives $1 + 2b\varepsilon$.</p>`, explanation: T`The slope doubles in each round: $1, 2, 4, 8$. The loop computes $x^8$, whose slope at $1$ is $8$.` },
      { difficulty: 'medium', question: T`What does this program print?«««
class Dual:
    def __init__(self, v, s=0):
        self.v = v
        self.s = s

    def __mul__(self, o):
        return Dual(self.v * o.v, self.v * o.s + self.s * o.v)

x = Dual(3, 1)
y = x * x * x
print(y.v, y.s)
»»»`, accept: ['27 27'], placeholder: 'Two numbers', hint: T`<p>$x^3$ and $3x^2$ at $x = 3$.</p>`, explanation: T`$3^3 = 27$ and $3 \cdot 3^2 = 27$.` },
      { difficulty: 'hard', question: T`One Newton step for $f(x) = x^2 - 2$ starts at $x = 1$. What is the new $x$?`, accept: [1.5], verify: () => 1 - (1 - 2) / (2 * 1), placeholder: 'Number', hint: T`<p>$f(1 + \varepsilon) = -1 + 2\varepsilon$.</p>`, explanation: T`$1 - \frac{-1}{2} = 1.5$. The next step gives $1.41\overline{6}$, already close to $\sqrt{2}$.` },
      { difficulty: 'hard', question: T`What is the slope of the function of the puzzle at $x = 2$? Its rounds send a pair $(v, s)$ to $(2v + i, 2s + v)$, from $(1, 0)$, for $i = 0, 1, 2, 3, 4$.`, accept: [103], verify: () => { const f = x => { let r = 1; for (let i = 0; i < 5; i++) r = r * x + i; return r; }; return Math.round((f(2.0001) - f(1.9999)) / 0.0002); }, placeholder: 'Number', hint: '<p>Make a table with one row for each round. Use the old value for the slope.</p>', explanation: T`The pairs are $(2, 1)$, $(5, 4)$, $(12, 13)$, $(27, 38)$, $(58, 103)$. The slope is the last second part.` }
    ],
    multiPart: [{
      difficulty: 'medium', question: T`Run $f(x) = (x + 2)(3x)$ at $x = 4$ with dual numbers.`,
      parts: [
        { question: T`What is the slope part of $x + 2$?`, accept: [1], verify: () => 1 + 0, placeholder: 'Number', explanation: T`$x + 2 = 6 + 1\varepsilon$.` },
        { question: T`What is the slope part of $3x$?`, accept: [3], verify: () => 3 * 1 + 0 * 4, placeholder: 'Number', explanation: T`$3x = 12 + 3\varepsilon$.` },
        { question: T`What is the slope part of the product?`, accept: [30], verify: () => 6 * 3 + 1 * 12, placeholder: 'Number', explanation: T`$6 \cdot 3 + 1 \cdot 12 = 30$.` },
        { question: T`Check: $f(x) = 3x^2 + 6x$. What is $f'(4)$ from the formula?`, accept: [30], verify: () => 6 * 4 + 6, placeholder: 'Number', explanation: T`$6 \cdot 4 + 6 = 30$. Both routes agree.` }
      ],
      completionMessage: 'You did by hand what the program does, and the formula confirms it.'
    }],
    strategySelect: [
      { difficulty: 'medium', scenario: 'You added a rule for the exponential function to the type and want to know whether it is right.', options: ['Look at the code again', T`Compare with a known slope, and with the quotient for a small $h$, at several points`, 'Use it in a large program and see what happens'], correctIndex: 1,
        explanation: 'Two independent routes that agree are strong evidence. The quotient is rough, and it needs no formula.', wrongExplanations: { 0: 'You wrote it with the same idea in mind and will probably read over a slip.', 2: 'If something goes wrong there, you will not know where.' } },
      { difficulty: 'medium', scenario: T`A function has a million inputs and one output, and you need the slope with respect to each input.`, options: ['Run it with dual numbers, once for each input', T`Use the quotient with a tiny $h$ for each input`, 'Record the steps of one run and carry the slopes backwards'], correctIndex: 2,
        explanation: 'The backward method gives all slopes for the cost of a few runs.', wrongExplanations: { 0: 'This works, and it needs a million runs.', 1: 'This needs a million runs too, and loses half of the digits.' } }
    ],
    fadedExamples: [{
      difficulty: 'medium', problem: T`Find the slope of $f(x) = x^2 \cdot (x + 1)$ at $x = 2$ with dual numbers.`,
      steps: [
        { given: T`$x = 2 + \varepsilon$, so $x^2 = 4 + 4\varepsilon$.` },
        { prompt: T`What is the value part of $x + 1$?`, accept: [3], explanation: T`$x + 1 = 3 + \varepsilon$.`, wrongHint: 'Add 1 to the value of the input.' },
        { prompt: T`What is the slope part of the product?`, accept: [16], explanation: T`$4 \cdot 1 + 4 \cdot 3 = 16$. The formula $3x^2 + 2x$ gives $12 + 4 = 16$.`, wrongHint: T`Use $ad + bc$ for $(4 + 4\varepsilon)(3 + \varepsilon)$.` }
      ],
      completionMessage: 'Each step was arithmetic. The calculus sits in the rule for the product.'
    }],
    stepBuilder: [{
      difficulty: 'medium', question: T`Order the argument that the method is right for every polynomial.`,
      steps: [{ content: T`Claim: $f(a + \varepsilon) = f(a) + f'(a)\varepsilon$.` }, { content: T`It holds for $f(x) = x$ and for constants.` }, { content: 'If it holds for two functions, it holds for their sum and their product, by the sum and product rules.' }, { content: T`Every polynomial is built from $x$ and constants by finitely many sums and products.` }, { content: 'So it holds for every polynomial.' }],
      explanation: 'This is induction on the number of operations. The same argument covers a run of a program.'
    }],
    flashCards: [
      { type: 'define', front: 'What is a dual number?', back: T`$a + b\varepsilon$ with $\varepsilon^2 = 0$: a value $a$ together with a slope $b$.` },
      { type: 'why', front: 'Where does the product rule come from in dual numbers?', back: T`$(a + b\varepsilon)(c + d\varepsilon) = ac + (ad + bc)\varepsilon$, because $\varepsilon^2 = 0$.` },
      { type: 'why', front: T`Why does «Dual» need «__rmul__»?`, back: T`In «5 * x» the left object is an «int», which does not know «Dual». Python then asks the right one.` },
      { type: 'contrast', front: 'Dual numbers or a difference quotient?', back: 'Dual numbers follow exact rules, so only rounding remains. The quotient has an error from the step h and loses about half of the digits.' }
    ],
    verificationHabits: [
      { check: 'Use a second route', detail: 'Compare the slope with a known formula or with a difference quotient. They should agree to about seven digits.' },
      { check: 'Test the constant', detail: 'A constant function must have slope 0, and the function x must have slope 1.' },
      { check: 'Try both sides', detail: T`Test «x * 5» and «5 * x», «x - 1» and «1 - x». Forgotten right-hand methods are the most common gap.` }
    ],
    counterexamples: [
      { claim: 'A smaller step h always gives a better slope.', breaks: T`For $f(x) = x^2$ at $x = 1$, «h = 1e-8» gives about $2.00000$, while «h = 1e-16» gives exactly «0.0», because «1 + 1e-16» is stored as «1».`, lesson: 'Rounding errors grow as h shrinks. The best h is a compromise.' },
      { claim: 'The method gives a sensible slope wherever the program returns a number.', breaks: T`For «x if x > 0 else -x» at «0», the program takes the second branch and reports «-1», but $|x|$ has no slope at $0$.`, lesson: 'Automatic differentiation returns the derivative of the executed branch, so you must verify separately that the function is differentiable at branch boundaries.' }
    ]
  });
})();
