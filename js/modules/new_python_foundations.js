/* Python from First Principles, topics 1 to 3: names, values, and control. See m_python.js for the code marks. */
(function () {
  'use strict';
  if (!window.DeepenContent || !window.PyText) return;
  const T = window.PyText.write;

  /* ============================================================
     1. Objects and Names
     ============================================================ */
  window.DeepenContent.addTopic('python', {
    id: 'objects-names',
    title: 'Objects and Names',
    description: 'What an assignment does, in one picture that explains the rest of the language.',
    intuitionLab: false,
    foundationRefs: [
      { moduleId: 'beginning-algebra', topicId: 'variables-expressions', note: 'In algebra a letter stands for a number. In Python a name points to an object, and it can move.' },
      { moduleId: 'foundations', topicId: 'functions-as-maps', note: 'At each moment, the names of a program form a map from names to objects.' }
    ],
    prereqRecap: [
      { term: 'Program', definition: 'A list of instructions. Python carries them out one after another, from top to bottom.' },
      { term: 'Expression', definition: T`A piece of code that has a value, such as «2 + 3» or «price * 4».` }
    ],
    hook: T`<div class="callout callout-puzzle"><h4>Puzzle: Who Changed My List?</h4><p>This program changes «b» and never mentions «a» again before the last line.</p>«««
a = [1, 2]
b = a
b.append(3)
print(a)
»»»<p>It prints «[1, 2, 3]». Yet if «a» and «b» were numbers, a change to «b» could never show up in «a». One rule explains both cases.</p></div>`,
    whyExists: { html: T`<p>Most confusion in a first year of programming comes from one wrong picture: a variable as a box that holds a value. Python has no such boxes. It has objects, and names that point to them. This topic replaces the picture. Every later topic uses it.</p>` },
    concept: { html: T`
      <h4>Two separate worlds</h4>
      <p>A running program has <strong>objects</strong> and <strong>names</strong>. An object is a piece of data in memory: the number «7», the text «"fig"», the list «[1, 2]». A name is a label such as «a» or «price». A name does not contain an object. It points to one.</p>
      <p>Each object has three properties. Its <strong>identity</strong> says which object it is, and never changes. Its <strong>type</strong> says what it can do, and never changes either. Its <strong>value</strong> is the data. For some types, such as lists, the value can change.</p>
      <h4>What = does</h4>
      <p>The line «name = expression» has two steps, always in this order:</p>
      <ol><li>Work out the expression on the right. The result is one object.</li><li>Make the name on the left point to that object.</li></ol>
      <p>That is the whole rule. The sign is an action, and it says nothing about equality. This is why «n = n + 1» makes sense: Python finds the object for «n + 1» first, then moves the name «n» to it.</p>«««
n = 5
m = n
n = n + 1
print(n, m)
»»»<p>The second line makes «m» point to the object that «n» points to, the number «5». The third line moves «n» to a new object, «6». Nothing moved «m», so the program prints «6 5». Assignment never links two names for the future. It copies an arrow, once.</p>
      <h4>Moving a name, or changing an object</h4>
      <p>Now the puzzle. After «b = a», both names point to one list. The call «b.append(3)» contains no «=» sign. It moves no name. It goes to the object and changes it. The name «a» still points to that object, so «print(a)» shows the change.</p>
      <p>These are the only two ways in which a program changes its state:</p>
      <ul><li><strong>Rebinding</strong> moves a name to another object. Other names do not notice.</li><li><strong>Mutation</strong> changes an object. Every name that points to it sees the change.</li></ul>
      <p>Numbers and strings can never be mutated. No operation changes the object «5». This is why the box picture seems to work for numbers and then fails for lists.</p>
      <h4>Equal, or the same</h4>
      <p>Two lists can have equal values and be different objects. «==» compares values. «is» compares identities.</p>«««
a = [1, 2]
b = [1, 2]
c = a
print(a == b, a is b, a is c)
»»»<p>This prints «True False True». Each pair of brackets builds a new list, so «a» and «b» point to two objects that look alike. Use «==» when you care about the data, which is nearly always. Use «is» to ask whether two names lead to one object, and for «None», the single object that means "no value here".</p>
      <h4>Why the picture is worth the effort</h4>
      <p>Draw names on the left, objects on the right, and one arrow from each name. Then run the program with a pencil, one line at a time. If your drawing predicts the output, you understand the program. No other knowledge of Python is needed for this, and no amount of other knowledge replaces it.</p>` },
    definition: { html: T`<p>The state of a program is a set of objects, together with a map that sends each name to one object. The statement «x = e» evaluates «e» to an object and then changes the map so that «x» leads to that object. It changes no object.</p>` },
    formalDefinitions: [
      { term: 'Object', symbol: T`«[1, 2]», «"fig"», «7»`, definition: 'A piece of data with an identity, a type, and a value. Identity and type are fixed for its whole life.' },
      { term: 'Binding', symbol: T`«x = e»`, definition: 'The link from a name to an object. An assignment creates it or replaces it.' },
      { term: 'Mutation', symbol: T`«x.append(3)»`, definition: 'A change to the value of an existing object. Every name that leads to the object sees it.' },
      { term: 'Equality and identity', symbol: T`«a == b», «a is b»`, definition: T`«==» asks whether two values are equal. «is» asks whether both sides are one and the same object.` }
    ],
    examples: [{
      title: 'Swap two names',
      problem: T`After «a = 1» and «b = 2», a student writes «a = b» and then «b = a» to swap the names. What happens, and what works?`,
      steps: [
        { title: 'Draw the start', content: T`«a» points to «1», and «b» points to «2».`, why: 'A drawing holds the state, so you do not have to.' },
        { title: 'Run the first line', content: T`«a = b» moves «a» to the object of «b». Now both point to «2».`, why: 'An assignment copies the arrow on the right to the name on the left.' },
        { title: 'Notice the loss', content: T`No name points to «1» any more. The line «b = a» cannot bring it back, and both names end at «2».`, why: 'A program can only reach an object by starting from a name.' },
        { title: 'Repair it', content: T`Write «a, b = b, a». Python works out the whole right side first, which gives the objects «2» and «1». Then it moves both names.`, why: 'The right side always comes first. Here both arrows are read before either one moves.' }
      ]
    }],
    stuckGuide: { html: T`<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>Write every name on the left of a page.</li><li>For each line, ask: does it contain «name =»? Then move one arrow.</li><li>Does it call a method such as «append», or assign to a part such as «a[0] = 9»? Then change one object.</li><li>Follow the arrows to read off what gets printed.</li></ol></div>` },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        { title: 'Core Task', content: T`Explain, with arrows, why «b.append(3)» can change what «a» shows and why «b = b + [3]» cannot.` },
        { title: 'Method', content: 'For each line, decide first: does it move a name, or change an object? Then update the drawing.' },
        { title: 'Contrasting / Limiting Case', content: 'With numbers and strings, only rebinding exists. Sharing them has no visible effect, so the box picture gives the right answers there.' },
        { title: 'When This Method Fails', content: T`Do not use «is» to compare numbers or strings. Python may or may not reuse an object for equal ones, so the answer can differ between versions.` }
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        { title: 'Two maps instead of one', content: T`Write $E$ for the map from names to identities and $M$ for the map from identities to values. Reading a name «x» means computing $M(E(x))$. Rebinding changes $E$ at one name. Mutation changes $M$ at one identity.` },
        { title: 'Why sharing is visible only after mutation', content: T`Suppose $E(a) = E(b)$. If a line rebinds «b», then $E(a)$ and $M$ keep their values, so $M(E(a))$ stays the same. If a line changes $M$ at the identity $E(b)$, then $M(E(a))$ changes too, because it is the same entry of $M$.` },
        { title: 'Why immutable objects are safe to share', content: T`For numbers and strings no operation changes $M$. The value of «x» can then change only through $E(x)$, so a program cannot tell whether two equal numbers are one object or two. Python uses this freedom to save memory.` }
      ]
    },
    cliffhanger: { question: 'Python answers 0.1 + 0.2 with 0.30000000000000004. What kind of object is that number?', targetModuleId: 'python', targetTopicId: 'expressions-types', label: 'Continue to Expressions, Types, and Numbers' },

    codeTasks: {
      explain: {
        prompt: T`A friend says: "A variable is a box with a value in it." Explain to them why this picture fails, using the program from the puzzle.`,
        points: [T`Names point to objects. «b = a» gives two arrows to one list.`, T`«b.append(3)» changes the object and moves no arrow.`, 'With boxes, each name would hold its own copy, and the program would print the short list.', 'The box picture seems right for numbers because numbers never change.']
      },
      tasks: [
        { title: 'Rotate three names', prompt: T`Change the marked line so that «a» gets the old value of «b», «b» the old value of «c», and «c» the old value of «a».`,
          starter: 'a = 1\nb = 2\nc = 3\n\n# your line\n\nprint(a, b, c)\n', tests: 'a == 2\nb == 3\nc == 1',
          hint: 'The whole right side is worked out before any name moves.', solution: 'a = 1\nb = 2\nc = 3\n\na, b, c = b, c, a\n\nprint(a, b, c)\n',
          explanation: 'All three objects on the right are found first. Then the three names move, so no value is lost.' },
        { title: 'Repair: a backup that is no backup', prompt: T`The program should keep the old scores in «backup». Change one line.`,
          starter: 'scores = [3, 5]\nbackup = scores\nscores.append(9)\nprint(scores, backup)\n', tests: 'scores == [3, 5, 9]\nbackup == [3, 5]',
          hint: T`You need a second list object. The call «list(scores)» builds one.`, solution: 'scores = [3, 5]\nbackup = list(scores)\nscores.append(9)\nprint(scores, backup)\n',
          explanation: T`«list(scores)» builds a new object with the same contents. The line «backup = scores» only adds a second arrow.` }
      ]
    },

    exercises: [
      { difficulty: 'easy', question: T`What does the line «total = total + 5» do?`, options: [T`It states an equation that is false for every number.`, T`It finds the object for «total + 5» and then points «total» to it.`, T`It changes the number object that «total» points to.`, T`It makes «total» grow by 5 each time it is read.`], correctIndex: 1,
        hint: '<p>Which side does Python work out first?</p>', correctExplanation: 'The right side gives a new object. The name then moves to it.',
        wrongExplanations: { 0: T`The sign «=» is an instruction in Python. It claims nothing.`, 2: 'Number objects never change. The name moves to another one.', 3: 'The line runs once and moves the name once.' } },
      { difficulty: 'easy', question: T`After «x = [4]» and «y = x», how many list objects exist?`, options: ['None', 'Two, with equal values', 'One, with two names', T`Two, and «y» is a copy that updates itself`], correctIndex: 2,
        hint: '<p>Count the pairs of brackets that ran.</p>', correctExplanation: T`Only «[4]» builds a list. The second line adds an arrow.`,
        wrongExplanations: { 0: T`The brackets in «[4]» build a list object.`, 1: 'An assignment never copies an object.', 3: 'There is no copy. Both names lead to one object, which is why both show its changes.' } },
      { difficulty: 'medium', question: T`What does this program print?«««
a = [1, 2]
b = a
b = b + [3]
print(a)
»»»`, options: [T`«[1, 2, 3]»`, T`«[3]»`, 'It stops with an error.', T`«[1, 2]»`], correctIndex: 3,
        hint: T`<p>Does the third line change an object, or move a name?</p>`, correctExplanation: T`«b + [3]» builds a new list, and «b» moves to it. The first list keeps its value.`,
        wrongExplanations: { 0: T`That needs a mutation such as «b.append(3)». Here «+» builds a new list.`, 1: T`No line points «a» to that list.`, 2: 'Adding two lists is allowed. It joins them into a new list.' } },
      { difficulty: 'medium', question: T`«a = [0]» and «b = [0]». Which statement is true?`, options: [T`«a == b» is «True», and «a is b» is «False».`, T`Both are «True».`, T`Both are «False».`, T`«a == b» is «False», and «a is b» is «True».`], correctIndex: 0,
        hint: '<p>How many lists were built, and do their values agree?</p>', correctExplanation: 'Two pairs of brackets build two objects. Their values are equal.',
        wrongExplanations: { 1: T`«is» asks for one object. Here there are two.`, 2: 'Both lists contain the single number 0, so their values are equal.', 3: 'If both names led to one object, its value would equal itself.' } },
      { difficulty: 'hard', question: T`Which line can change what «print(a)» shows, if «a» and «b» point to one list?`, options: [T`«b = []»`, T`«b = a + [1]»`, T`«b[0] = 7»`, T`«b = 7»`], correctIndex: 2,
        hint: T`<p>Look for the line that changes an object.</p>`, correctExplanation: T`«b[0] = 7» changes the first place inside the shared list. The other lines only move «b».`,
        wrongExplanations: { 0: T`This points «b» to a new empty list. The old list stays as it was.`, 1: T`«+» builds a new list and leaves «a» alone.`, 3: T`This moves the name «b» to a number.` } }
    ],
    freeResponse: [
      { difficulty: 'easy', question: T`What does this program print?«««
x = 10
y = x
x = 3
print(y)
»»»`, accept: [10], verify: () => { let x = 10; const y = x; x = 3; return y; }, placeholder: 'Number', hint: T`<p>Did any line move «y» after the second one?</p>`, explanation: T`«y» still points to «10». Moving «x» does not affect it.` },
      { difficulty: 'easy', question: T`What does this program print?«««
a = 2
a = a * a
a = a * a
print(a)
»»»`, accept: [16], verify: () => 2 ** 4, placeholder: 'Number', hint: '<p>Work out each right side with the current object.</p>', explanation: T`The name moves from «2» to «4» and then to «16».` },
      { difficulty: 'easy', question: T`What does this program print?«««
p = [5]
q = p
q.append(6)
p.append(7)
print(len(q))
»»»`, accept: [3], verify: () => [5].concat(6, 7).length, placeholder: 'Number', hint: T`<p>«len» counts the entries. How many lists are there?</p>`, explanation: T`One list gets both additions, so it holds «5», «6», and «7».` },
      { difficulty: 'medium', question: T`What does this program print?«««
a = 1
b = 2
a = b
b = a
print(a + b)
»»»`, accept: [4], verify: () => { let [a, b] = [1, 2]; a = b; b = a; return a + b; }, placeholder: 'Number', hint: T`<p>Where does «a» point after the third line?</p>`, explanation: T`After «a = b», both names point to «2». The next line changes nothing.` },
      { difficulty: 'medium', question: T`What does this program print?«««
a = [1]
b = a
a = [2]
b.append(3)
print(a, b)
»»»`, accept: ['[2] [1, 3]'], placeholder: '[...] [...]', hint: T`<p>The third line moves «a» to a new list.</p>`, explanation: T`After the third line the names point to two lists. «append» changes only the first list, which «b» still has.` },
      { difficulty: 'medium', question: T`What does this program print?«««
a = [1, 2]
b = [1, 2]
c = b
print(a == c, a is c)
»»»`, accept: ['True False'], placeholder: 'Two words', hint: '<p>Count the lists that were built.</p>', explanation: 'The values agree, but the program built two separate lists.' },
      { difficulty: 'medium', question: T`How many list objects does this program build?«««
a = []
b = [a, a]
c = b
a.append(b)
»»»`, accept: [2], verify: () => new Set(['the empty list', 'the pair', 'the pair']).size, placeholder: 'Number', hint: '<p>Count the pairs of brackets that run.</p>', explanation: T`Only «[]» and «[a, a]» build lists. The other lines add arrows.` },
      { difficulty: 'hard', question: T`What does this program print?«««
row = [0, 0]
grid = [row, row]
grid[0][1] = 5
print(grid)
»»»`, accept: ['[[0, 5], [0, 5]]'], placeholder: '[[...], [...]]', hint: T`<p>To how many lists do the two places of «grid» point?</p>`, explanation: T`Both places of «grid» point to the one list «row». A change through the first place shows in the second.` },
      { difficulty: 'hard', question: T`What does this program print?«««
a = [1]
a = [a, a]
a[0].append(2)
print(len(a), len(a[1]))
»»»`, accept: ['2 2'], placeholder: 'Two numbers', hint: '<p>The outer list has two arrows to one inner list.</p>', explanation: T`The outer list has two places. Both lead to the inner list, which now holds «1» and «2».` }
    ],
    multiPart: [{
      difficulty: 'medium', question: T`Follow this program line by line.«««
a = [1]
b = a
c = [1]
b.append(2)
c = c + b
b = c
»»»`,
      parts: [
        { question: T`How many entries does «a» have after line 4?`, accept: [2], verify: () => [1, 2].length, placeholder: 'Number', explanation: T`«b» and «a» share the list, so both show «[1, 2]».` },
        { question: T`What is «c» after line 5?`, accept: ['[1, 1, 2]'], placeholder: '[...]', explanation: T`«c + b» joins «[1]» and «[1, 2]» in a new list.` },
        { question: T`What is «a» at the end?`, accept: ['[1, 2]'], placeholder: '[...]', explanation: T`The last two lines only move «c» and «b». They change no object.` },
        { question: T`Check: how many list objects did the program build in total?`, accept: [3], verify: () => ['line 1', 'line 3', 'line 5'].length, placeholder: 'Number', explanation: T`Lines 1 and 3 build one each, and «c + b» builds the third.` }
      ],
      completionMessage: 'You separated moving names from changing objects at every line. That is the whole skill.'
    }],
    strategySelect: [
      { difficulty: 'medium', scenario: T`Two parts of a program use one list. One part must sort it without a visible effect on the other.`, options: [T`Write «mine = data», then sort «mine»`, T`Write «mine = list(data)», then sort «mine»`, T`Sort «data» and sort it back later`], correctIndex: 1,
        explanation: 'Only a new list object separates the two parts.', wrongExplanations: { 0: 'This gives one list a second name. Sorting it changes what both parts see.', 2: 'The old order is lost after the sort, so nothing can bring it back.' } },
      { difficulty: 'medium', scenario: T`You must explain why a program prints an unexpected list.`, options: ['Read the last line again and guess', T`Replace every «=» by «==» and look`, 'Draw names, objects, and arrows after each line'], correctIndex: 2,
        explanation: 'The drawing shows the first line at which reality and expectation part.', wrongExplanations: { 0: 'The cause lies in an earlier line that moved a name or changed an object.', 1: 'That turns assignments into comparisons, and the names then point nowhere.' } }
    ],
    fadedExamples: [{
      difficulty: 'easy', problem: T`Find the output of «a = [1]», «b = [a]», «a.append(2)», «print(b)».`,
      steps: [
        { given: T`«a» points to a list. «b» points to a second list, and its only place points to the first.` },
        { prompt: T`What is the value of the first list after «append»?`, accept: ['[1, 2]'], explanation: T`«append» adds «2» to the object.`, wrongHint: T`The list was «[1]» and gets one more entry.` },
        { prompt: T`What does «print(b)» show?`, accept: ['[[1, 2]]'], explanation: 'The outer list shows whatever its inner list holds now.', wrongHint: 'Keep the outer brackets and write the current inner list between them.' }
      ],
      completionMessage: 'A list holds arrows as well. A change to an inner object shows through every arrow.'
    }],
    stepBuilder: [{
      difficulty: 'easy', question: T`Put the steps of «n = n + 1» in the order in which Python performs them.`,
      steps: [{ content: T`Follow «n» to its object.` }, { content: 'Add 1, which gives a new number object.' }, { content: T`Point the name «n» to the new object.` }],
      explanation: 'The right side comes first and uses the old arrow.'
    }],
    flashCards: [
      { type: 'define', front: T`What are the two steps of «x = e»?`, back: T`Work out «e» to one object. Then point «x» to it.` },
      { type: 'contrast', front: 'Rebinding or mutation: who notices?', back: 'Rebinding moves one name, and no other name notices. Mutation changes an object, and every name that leads to it notices.' },
      { type: 'contrast', front: T`When do «==» and «is» differ?`, back: 'When two separate objects have equal values.' },
      { type: 'why', front: 'Why does the box picture work for numbers?', back: 'Numbers can never be changed, so sharing them has no visible effect.' }
    ],
    verificationHabits: [
      { check: 'Name the kind of change', detail: 'For each line, say aloud: moves a name, or changes an object. A line does one of the two, or neither.' },
      { check: 'Count the constructions', detail: 'Count how many times brackets or a call such as list() ran. That is the number of new objects.' },
      { check: 'Predict, then run', detail: 'Write down the output before you run the program. A wrong prediction shows you exactly which rule to repair.' }
    ],
    counterexamples: [
      { claim: T`After «b = a», the two names stay linked for good.`, breaks: T`Run «b = a» and then «a = 5». «b» still shows the old object.`, lesson: 'An assignment copies the arrow that exists at that moment.' },
      { claim: T`Equal lists are the same list.`, breaks: T`«[1] == [1]» is «True», and «[1] is [1]» is «False».`, lesson: 'Equality is about values. Identity is about which object it is.' }
    ]
  });

  /* ============================================================
     2. Expressions, Types, and Numbers
     ============================================================ */
  window.DeepenContent.addTopic('python', {
    id: 'expressions-types',
    title: 'Expressions, Types, and Numbers',
    description: 'How a type gives meaning to an operation, and why a computer cannot store 0.1.',
    intuitionLab: false,
    foundationRefs: [
      { moduleId: 'foundations', topicId: 'number-systems', note: 'Integers and fractions behave differently in memory as well.' },
      { moduleId: 'foundations', topicId: 'propositional-logic', note: T`«and», «or», and «not» are the connectives of logic.` }
    ],
    prereqRecap: [
      { term: 'Object', definition: 'A piece of data with an identity, a type, and a value.' },
      { term: 'Remainder', definition: T`$17 = 3 \cdot 5 + 2$, so dividing $17$ by $5$ gives quotient $3$ and remainder $2$.` }
    ],
    hook: T`<div class="callout callout-puzzle"><h4>Puzzle: A Sum That Is Off</h4><p>Every school child knows this sum. Python disagrees.</p>«««
print(0.1 + 0.2 == 0.3)
print(0.5 + 0.25 == 0.75)
»»»<p>The first line prints «False» and the second «True». The computer made no mistake in either. What is different about $0.1$?</p></div>`,
    whyExists: { html: T`<p>The same sign can mean different things: «2 + 3» is «5», and «"2" + "3"» is «"23"». To predict a program you must know the type of each object. Numbers need special care, because the computer stores most decimal fractions only approximately.</p>` },
    concept: { html: T`
      <h4>Every expression becomes one object</h4>
      <p>Python evaluates an expression from the inside out until one object remains. In «2 + 3 * 4» the product comes first, as in algebra, and the result is «14». Brackets change the order: «(2 + 3) * 4» is «20».</p>
      <h4>The type decides the meaning</h4>
      <p>An operation asks the objects what to do. For numbers «+» adds. For strings and lists it joins. For a number and a string there is no sensible answer, so Python refuses with a «TypeError» instead of guessing. You convert on purpose: «int("12") + 1» is «13», and «str(12) + "1"» is «"121"».</p>
      <p>These types cover most programs:</p>
      <ul><li>«int»: whole numbers of any size</li><li>«float»: numbers with a point, such as «2.5»</li><li>«bool»: «True» and «False»</li><li>«str»: text</li><li>«list» and «tuple»: sequences of objects. A tuple cannot change after it is built.</li><li>«NoneType»: its only object is «None»</li></ul>
      <h4>Three divisions</h4>
      <p>«17 / 5» is «3.4», always a float. «17 // 5» is «3», the quotient rounded down. «17 % 5» is «2», the remainder. The last two belong together: for whole numbers «a» and «b» with «b» not zero,</p>«««
a = 17
b = 5
print(a == (a // b) * b + a % b)
»»»<p>prints «True». Rounding goes down, also for negative numbers: «-7 // 2» is «-4», and «-7 % 2» is «1». A remainder takes the sign of the divisor. This makes «%» ideal for clocks and cycles: «(hour + 30) % 24» is always between «0» and «23».</p>
      <h4>Why 0.1 is not 0.1</h4>
      <p>A float stores a whole number of up to $53$ binary digits, times a power of two. So it can hold $0.5 = \frac{1}{2}$ and $0.75 = \frac{3}{4}$ exactly. But $\frac{1}{10}$ has a factor $5$ in the denominator, and no power of two contains that factor. In binary its digits repeat without end, as $\frac{1}{3} = 0.333\ldots$ does in decimal. Python stores the nearest number that fits.</p>
      <p>The sum of the stored numbers for $0.1$ and $0.2$ lands on a different float than the one stored for $0.3$. The gap is about $0.00000000000000006$. So never ask whether two computed floats are equal. Ask whether they are close: «math.isclose(a, b)», or «abs(a - b) < 1e-9» with a size that suits the problem. For money, count whole cents with «int».</p>
      <h4>Positions and slices</h4>
      <p>Strings, lists, and tuples number their places from «0». With «word = "python"», «word[0]» is «"p"» and «word[-1]» is the last letter. A slice «word[a:b]» starts at «a» and stops before «b». This half-open rule has two gifts: the length is «b - a», and «word[:k] + word[k:]» is always the whole word.</p>
      <h4>Truth values and short circuits</h4>
      <p>«and» stops at the first false part, and «or» at the first true part. This protects an operation: in «n != 0 and 10 / n > 2» the division never runs when «n» is «0». In a condition, «0», empty text, empty lists, and «None» count as false. Everything else counts as true.</p>` },
    definition: { html: T`<p>For integers «a» and «b» with «b» not zero, «a // b» is $\left\lfloor \frac{a}{b} \right\rfloor$, and «a % b» is the number $r$ with $a = \left\lfloor \frac{a}{b} \right\rfloor b + r$. A finite float is a number $m \cdot 2^{e}$ with integers $m$ and $e$, where $|m| \lt 2^{53}$ and $e$ lies in a fixed range.</p>` },
    formalDefinitions: [
      { term: 'Type', symbol: T`«type(x)»`, definition: 'The part of an object that decides which operations it supports and what they mean.' },
      { term: 'Floor division and remainder', symbol: T`«a // b», «a % b»`, definition: T`The quotient rounded down, and what is left over. For integers, «a == (a // b) * b + a % b».` },
      { term: 'Float', symbol: T`$m \cdot 2^{e}$`, definition: T`A number stored with $53$ binary digits. Arithmetic returns the float nearest to the exact result.` },
      { term: 'Slice', symbol: T`«s[a:b]»`, definition: T`A new sequence with the places from «a» up to, and without, «b».` }
    ],
    examples: [{
      title: 'Seconds to a clock display',
      problem: T`Turn $7384$ seconds into hours, minutes, and seconds.`,
      steps: [
        { title: 'Take the minutes out', content: T`«7384 // 60» is «123» and «7384 % 60» is «4». So this is $123$ minutes and $4$ seconds.`, why: 'Quotient and remainder split a total into full groups and a rest.' },
        { title: 'Take the hours out', content: T`«123 // 60» is «2» and «123 % 60» is «3».`, why: 'The same split works again, one unit higher.' },
        { title: 'Put it together', content: T`The time is $2$ hours, $3$ minutes, $4$ seconds.`, why: 'Each remainder is below 60, as a clock needs.' },
        { title: 'Check', content: T`«2 * 3600 + 3 * 60 + 4» is «7384».`, why: 'The identity for quotient and remainder says that no second is lost.' }
      ]
    }],
    stuckGuide: { html: T`<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>Write the type under each part of the expression.</li><li>Evaluate the innermost brackets first.</li><li>For «//» and «%», write the sentence "a is q times b plus r" with real numbers.</li><li>For a slice, draw the marks between the letters and number them from 0.</li></ol></div>` },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        { title: 'Core Task', content: T`Explain why «0.1 + 0.2 == 0.3» is «False» and why «0.5 + 0.25 == 0.75» is «True».` },
        { title: 'Method', content: 'Evaluate from the inside out. At each step, name the types, then apply the rule for those types.' },
        { title: 'Contrasting / Limiting Case', content: T`Integers are exact at any size: «2 ** 100» has all its $31$ digits. Floats have a fixed number of digits at every size.` },
        { title: 'When This Method Fails', content: T`Above $2^{53}$ a float cannot hold every whole number. There, «float(2 ** 53) + 1» gives back «2 ** 53» as a float.` }
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        { title: 'Which fractions end in binary', content: T`A finite binary number is $\frac{m}{2^k}$ for integers $m$ and $k$. Suppose $\frac{1}{10} = \frac{m}{2^k}$. Then $2^k = 10m$, so $5$ divides $2^k$. That is impossible, because the only prime factor of $2^k$ is $2$. So $\frac{1}{10}$ has no finite binary form.` },
        { title: 'How large the error is', content: T`Rounding to $53$ binary digits changes a number by at most the fraction $2^{-53} \approx 1.1 \cdot 10^{-16}$ of its size. Each operation can add an error of that relative size. The errors are tiny, but subtraction of nearly equal numbers can leave little else.` },
        { title: 'Why the remainder has the sign of the divisor', content: T`Rounding down gives $\left\lfloor \frac{a}{b} \right\rfloor \le \frac{a}{b} \lt \left\lfloor \frac{a}{b} \right\rfloor + 1$. For $b \gt 0$, multiply by $b$ and subtract the first term: $0 \le r \lt b$. So the remainder of a division by $24$ is a valid hour, also for a negative start.` }
      ]
    },
    cliffhanger: { question: 'A loop runs a million times. How can you be sure of its result without watching a million steps?', targetModuleId: 'python', targetTopicId: 'control-invariants', label: 'Continue to Decisions, Loops, and Invariants' },

    codeTasks: {
      explain: {
        prompt: T`Explain to someone who knows fractions why a computer cannot store $0.1$, and what a careful programmer does about it.`,
        points: ['A float is a whole number times a power of two.', T`$\frac{1}{10}$ needs a factor 5 in the denominator, and powers of two have none.`, 'The computer keeps the nearest number that fits, so results are off by a tiny amount.', 'Compare with a tolerance, or count in whole units such as cents.']
      },
      tasks: [
        { title: 'Clock arithmetic', prompt: T`Return the hour on a 24-hour clock, «shift» hours after «hour». The shift can be negative.`,
          starter: 'def later(hour, shift):\n    return hour + shift\n', tests: 'later(22, 5) == 3\nlater(1, -3) == 22\nlater(0, 48) == 0',
          hint: 'A remainder for the divisor 24 lies between 0 and 23.', solution: 'def later(hour, shift):\n    return (hour + shift) % 24\n',
          explanation: T`Rounding down makes the remainder positive for a positive divisor, so negative shifts need no extra case.` },
        { title: 'Same forwards and backwards', prompt: T`Return «True» when a word reads the same in both directions. Ignore capital letters.`,
          starter: 'def is_palindrome(word):\n    return False\n', tests: 'is_palindrome("Level")\nis_palindrome("")\nnot is_palindrome("Python")',
          hint: T`«word.lower()» gives small letters, and «word[::-1]» gives the reversed text.`, solution: 'def is_palindrome(word):\n    word = word.lower()\n    return word == word[::-1]\n',
          explanation: 'The comparison already gives a truth value, so no if is needed. The empty word equals its own reverse.' },
        { title: 'Improve: exact change', prompt: T`The function adds prices in dollars as floats, so the total can be off. Change it to work in whole cents and return a string such as «"0.30"».`,
          starter: 'def total(prices):\n    """prices is a list of whole cents, such as [10, 20]"""\n    return str(sum(prices) / 100)\n', tests: 'total([10, 20]) == "0.30"\ntotal([1999, 1]) == "20.00"\ntotal([5]) == "0.05"\ntotal([99999999999999999]) == "999999999999999.99"',
          hint: T`Split the sum with «// 100» and «% 100». In an f-string, «{c:02d}» prints two digits.`, solution: 'def total(prices):\n    cents = sum(prices)\n    return f"{cents // 100}.{cents % 100:02d}"\n',
          explanation: 'Integers are exact at any size, so the last test passes too. A float has only about 16 digits.' }
      ]
    },

    exercises: [
      { difficulty: 'easy', question: T`What does «"3" + "4"» give?`, options: [T`«7»`, T`«"34"»`, T`«"7"»`, T`A «TypeError»`], correctIndex: 1, hint: '<p>Which type stands on both sides?</p>', correctExplanation: T`Both are strings, and «+» joins strings.`,
        wrongExplanations: { 0: 'The quotes make them text. Python does not turn text into numbers by itself.', 2: 'No addition of numbers takes place.', 3: 'Two strings can be joined. The error comes when only one of them is a string.' } },
      { difficulty: 'easy', question: T`What is the type of «6 / 2»?`, options: [T`«int», because the result is whole`, T`«str»`, T`«float»`, 'It depends on the numbers.'], correctIndex: 2, hint: T`<p>The sign «/» follows one rule for all numbers.</p>`, correctExplanation: T`«/» always gives a float, here «3.0». Use «//» for a whole quotient.`,
        wrongExplanations: { 0: T`The value is whole, but the type follows from the operation, and the result prints as «3.0».`, 1: 'No text is involved.', 3: T`Python chose one type for all results of «/», so that you can rely on it.` } },
      { difficulty: 'medium', question: T`What is «-7 // 2»?`, options: [T`«-3»`, T`«-3.5»`, T`«3»`, T`«-4»`], correctIndex: 3, hint: T`<p>Round $-3.5$ down on the number line.</p>`, correctExplanation: T`Rounding down moves to the left, from $-3.5$ to $-4$. The remainder is then $1$.`,
        wrongExplanations: { 0: 'This rounds toward zero. Python rounds down.', 1: T`That is the result of «/».`, 2: T`The quotient of a negative and a positive number is negative.` } },
      { difficulty: 'medium', question: T`Which test is safe for a computed float «x»?`, options: [T`«abs(x - 0.3) < 1e-9»`, T`«x == 0.3»`, T`«x is 0.3»`, T`«str(x) == "0.3"»`], correctIndex: 0, hint: '<p>The stored value may be off in the last digits.</p>', correctExplanation: 'A tolerance accepts the tiny rounding errors.',
        wrongExplanations: { 1: T`For «x = 0.1 + 0.2» this is «False», although the sum is right for every purpose.`, 2: 'This asks whether both are one object, which says nothing about closeness.', 3: T`The text of «0.1 + 0.2» is «0.30000000000000004».` } },
      { difficulty: 'hard', question: T`«items» may be an empty list. Which condition never stops with an error?`, options: [T`«items[0] == 5 and len(items) > 0»`, T`«items[0] == 5»`, T`«len(items) > 0 and items[0] == 5»`, T`«items[0] == 5 or len(items) == 0»`], correctIndex: 2, hint: T`<p>«and» stops at the first false part. Which part must come first?</p>`, correctExplanation: T`For an empty list the first part is false, so «items[0]» never runs.`,
        wrongExplanations: { 0: T`«items[0]» runs first and fails for an empty list.`, 1: 'An empty list has no place 0.', 3: 'Again the risky part runs first.' } }
    ],
    freeResponse: [
      { difficulty: 'easy', question: T`What is «29 % 6»?`, accept: [5], verify: () => 29 - 6 * Math.floor(29 / 6), placeholder: 'Number', hint: '<p>Take out as many full sixes as you can.</p>', explanation: T`$29 = 4 \cdot 6 + 5$.` },
      { difficulty: 'easy', question: T`What is «2 + 3 * 4 ** 2»?`, accept: [50], verify: () => 2 + 3 * (4 * 4), placeholder: 'Number', hint: T`<p>«**» is a power and comes first.</p>`, explanation: T`$4^2 = 16$, then $3 \cdot 16 = 48$, then $50$.` },
      { difficulty: 'easy', question: T`What does «print(len("a b"))» print?`, accept: [3], verify: () => 'a b'.length, placeholder: 'Number', hint: '<p>A space is a character too.</p>', explanation: 'Two letters and one space make 3 characters.' },
      { difficulty: 'medium', question: T`What is «-13 % 5»?`, accept: [2], verify: () => -13 - 5 * Math.floor(-13 / 5), placeholder: 'Number', hint: T`<p>Round $-2.6$ down first.</p>`, explanation: T`The quotient is $-3$, and $-13 = -3 \cdot 5 + 2$.` },
      { difficulty: 'medium', question: T`What does this program print?«««
s = "python"
print(s[1:4])
»»»`, accept: ['yth'], placeholder: 'Text', hint: '<p>Places start at 0, and the end is not included.</p>', explanation: T`Places $1$, $2$, and $3$ hold «y», «t», and «h».` },
      { difficulty: 'medium', question: T`How many characters does «word[3:11]» have if «word» has 20 characters?`, accept: [8], verify: () => 'abcdefghijklmnopqrst'.slice(3, 11).length, placeholder: 'Number', hint: '<p>The slice is half-open.</p>', explanation: T`The length is $11 - 3 = 8$.` },
      { difficulty: 'medium', question: T`What does this program print?«««
print(type(7 // 2 + 0.5).__name__, 7 // 2 + 0.5)
»»»`, accept: ['float 3.5'], placeholder: 'Type and value', hint: '<p>A sum of an int and a float is a float.</p>', explanation: T`«7 // 2» is the int «3». Adding «0.5» gives the float «3.5».` },
      { difficulty: 'hard', question: T`What does this program print?«««
n = 0
print(n != 0 and 10 // n > 2)
»»»`, accept: ['False'], placeholder: 'True, False, or an error name', hint: T`<p>What does «and» do after a false first part?</p>`, explanation: T`The first part is «False», so the division by zero never runs.` },
      { difficulty: 'hard', question: T`It is 9 o'clock on a 24-hour clock. What hour is it 1000 hours later?`, accept: [1], verify: () => { let h = 9; for (let i = 0; i < 1000; i++) h = h === 23 ? 0 : h + 1; return h; }, placeholder: 'Number from 0 to 23', hint: '<p>Full days change nothing.</p>', explanation: T`$1009 = 42 \cdot 24 + 1$, so the clock shows $1$.` },
      { difficulty: 'hard', question: T`What is the last digit of the integer «7 ** 100»? Use «%».`, accept: [1], verify: () => Number(7n ** 100n % 10n), placeholder: 'Digit', hint: T`<p>Look at the last digits of $7, 49, 343, 2401$.</p>`, explanation: T`The last digits repeat with period $4$, and $7^4$ ends in $1$. So $7^{100} = (7^4)^{25}$ ends in $1$ too.` }
    ],
    multiPart: [{
      difficulty: 'medium', question: T`A film lasts $9000$ seconds.`,
      parts: [
        { question: T`What is «9000 // 3600»?`, accept: [2], verify: () => Math.floor(9000 / 3600), placeholder: 'Number', explanation: 'Two full hours fit.' },
        { question: T`What is «9000 % 3600»?`, accept: [1800], verify: () => 9000 - 2 * 3600, placeholder: 'Number', explanation: T`$9000 - 7200 = 1800$ seconds remain.` },
        { question: 'How many minutes are left after the full hours?', accept: [30], verify: () => 9000 / 60 - 120, placeholder: 'Number', explanation: T`«1800 // 60» is «30».` },
        { question: T`Check: compute «2 * 3600 + 30 * 60».`, accept: [9000], verify: () => (2 * 60 + 30) * 60, placeholder: 'Number', explanation: 'The parts add up to the original number of seconds.' }
      ],
      completionMessage: 'Quotient and remainder split a total without losing anything, and the check proves it.'
    }],
    strategySelect: [
      { difficulty: 'medium', scenario: 'A shop program adds thousands of prices, and the total must be right to the cent.', options: ['Add floats and round the total at the end', 'Store each price as a whole number of cents', T`Compare with «==» and correct by hand`], correctIndex: 1,
        explanation: 'Integers are exact, so no rounding error can build up.', wrongExplanations: { 0: 'Small errors add up, and a total near a half cent can round the wrong way.', 2: 'Equality tests fail on floats that differ in the last digit.' } },
      { difficulty: 'medium', scenario: 'You need every third seat of a row of 90 seats, starting with the first.', options: [T`Test «i / 3 == 0»`, T`Test «i // 3»`, T`Test «i % 3 == 0»`], correctIndex: 2,
        explanation: 'The remainder repeats with period 3, so it is 0 at every third place.', wrongExplanations: { 0: T`This holds only for «i = 0».`, 1: 'The quotient counts full groups of three. It does not say where in the group you are.' } }
    ],
    fadedExamples: [{
      difficulty: 'medium', problem: T`Evaluate «(17 % 5) * 3 - 2 ** 3 // 3».`,
      steps: [
        { given: T`The brackets give «17 % 5», which is «2». So the first product is «6».` },
        { prompt: T`What is «2 ** 3 // 3»?`, accept: [2], explanation: T`The power comes first: «8 // 3» is «2».`, wrongHint: 'Powers come before division. Then round down.' },
        { prompt: 'What is the value of the whole expression?', accept: [4], explanation: T`$6 - 2 = 4$.`, wrongHint: 'Subtract the second result from the first product.' }
      ],
      completionMessage: 'Inside out, one object at a time.'
    }],
    stepBuilder: [{
      difficulty: 'medium', question: T`Prove that $\frac{1}{10}$ has no finite binary form.`,
      steps: [{ content: T`Suppose $\frac{1}{10} = \frac{m}{2^k}$ with integers $m$ and $k$.` }, { content: T`Multiply out: $2^k = 10m$.` }, { content: T`Then $5$ divides $2^k$.` }, { content: T`But $2$ is the only prime factor of $2^k$, so this cannot happen.` }],
      explanation: 'The denominator decides. A fraction in lowest terms ends in binary only when its denominator is a power of two.'
    }],
    flashCards: [
      { type: 'define', front: T`What do «//» and «%» give?`, back: T`The quotient rounded down, and the remainder. For integers «a == (a // b) * b + a % b».` },
      { type: 'why', front: T`Why is «0.1 + 0.2 == 0.3» false?`, back: 'None of the three has a finite binary form. The rounded sum is not the float nearest to 0.3.' },
      { type: 'how', front: T`How long is «s[a:b]», if both ends lie inside «s»?`, back: T`«b - a», because the end is left out.` },
      { type: 'define', front: 'Which values count as false?', back: T`«False», «0», «0.0», «None», and empty sequences, dictionaries, and sets.` }
    ],
    verificationHabits: [
      { check: 'Name the types', detail: 'Before you predict a result, say the type of each part. Many surprises are strings that look like numbers.' },
      { check: 'Rebuild the total', detail: 'After a split into quotient and remainder, multiply back and compare with the start.' },
      { check: 'Look for float equality', detail: 'Search your program for == next to a computed float. Replace it by a comparison with a tolerance.' }
    ],
    counterexamples: [
      { claim: T`«a // b» simply drops the digits after the point.`, breaks: T`«-7 // 2» is «-4», but dropping the digits of $-3.5$ would give $-3$.`, lesson: 'It rounds down, toward the left on the number line.' },
      { claim: 'Floats are unreliable, and every result is a little wrong.', breaks: T`«0.5 + 0.25» is exactly «0.75», and sums of whole floats below $2^{53}$ are exact.`, lesson: 'A float result is exact whenever the true result fits in 53 binary digits.' }
    ]
  });

  /* ============================================================
     3. Decisions, Loops, and Invariants
     ============================================================ */
  window.DeepenContent.addTopic('python', {
    id: 'control-invariants',
    title: 'Decisions, Loops, and Invariants',
    description: 'Prove that a loop is right with one sentence that stays true while everything else changes.',
    intuitionLab: false,
    foundationRefs: [
      { moduleId: 'foundations', topicId: 'induction-recursion', note: 'A loop invariant is a proof by induction on the number of rounds.' },
      { moduleId: 'foundations', topicId: 'propositional-logic', note: 'Conditions follow the rules of logic, including the negation of and and or.' }
    ],
    prereqRecap: [
      { term: 'Condition', definition: T`An expression that counts as true or false, such as «x > 3».` },
      { term: 'Rebinding', definition: T`«total = total + x» moves «total» to a new object.` }
    ],
    hook: T`<div class="callout callout-puzzle"><h4>Puzzle: What Does It Compute?</h4><p>This loop uses only addition, halving, and doubling.</p>«««
a = 13
b = 20
total = 0
while a > 0:
    if a % 2 == 1:
        total = total + b
    a = a // 2
    b = b * 2
print(total)
»»»<p>It prints «260», which is $13 \cdot 20$. Is that luck? You could test a thousand other pairs. One short sentence about «a», «b», and «total» settles all pairs at once.</p></div>`,
    whyExists: { html: T`<p>A loop lets a short program do long work. It also hides that work: you cannot read a million steps. The way out is to stop asking what happens in each round and to ask what stays true. Programmers who think this way write loops that work the first time.</p>` },
    concept: { html: T`
      <h4>Choosing a path</h4>
      <p>«if» runs its block when the condition is true. Python tests the conditions from top to bottom and takes the first that holds, so each later branch may rely on the earlier ones being false.</p>«««
def grade(points):
    if points >= 90:
        return "A"
    elif points >= 75:
        return "B"
    else:
        return "C"

print(grade(80))
»»»<p>The second test does not need to say «points < 90». The program reaches it only when that is already true.</p>
      <h4>Repeating</h4>
      <p>«for item in sequence:» points the name «item» to each object in turn and runs the block. «while condition:» runs the block as long as the condition holds. Use «for» when you know what to go through. Use «while» when you know only when to stop. «range(n)» counts «0, 1, ..., n - 1», so a loop over it has exactly «n» rounds.</p>
      <h4>The sentence that stays true</h4>
      <p>Take the loop that adds a list.</p>«««
total = 0
for x in [4, 1, 7]:
    total = total + x
print(total)
»»»<p>The number «total» changes in every round. One statement about it does not change: <em>«total» is the sum of the items seen so far.</em> Such a statement is a <strong>loop invariant</strong>. You check it in three places:</p>
      <ol><li><strong>Start.</strong> Before the first round no item has been seen, and the empty sum is «0». True.</li><li><strong>Step.</strong> If it is true before a round, then the round adds the new item to both sides. Still true.</li><li><strong>End.</strong> When the loop stops, "seen so far" means "all". So «total» is the sum of the whole list.</li></ol>
      <p>This is proof by induction, on the number of rounds. It covers lists of every length, which no set of tests can do.</p>
      <h4>The puzzle, solved</h4>
      <p>In the puzzle all three numbers change. Look at «a * b + total» instead. If «a» is even, halving «a» and doubling «b» keeps the product. If «a» is odd, «a // 2» loses a half, which costs one «b», and the line «total = total + b» has just saved it. So «a * b + total» never changes. It starts as «13 * 20 + 0». At the end «a» is «0», so all of it sits in «total».</p>
      <h4>Does it stop?</h4>
      <p>An invariant says that the result is right if the loop ends. That it ends needs a second argument: find a whole number that falls in every round and cannot go below zero. Here it is «a». If you cannot name such a number, the loop may run forever.</p>
      <h4>Use it before you write</h4>
      <p>State the invariant first, and the code follows. The start values make it true for nothing. The body restores it after one more item. The stopping condition turns it into the goal. Suppose you want the largest item: "«best» is the largest seen so far". Then «best» must start at the first item, since the largest of nothing does not exist. A start at «0» would fail for a list of negative numbers. The invariant told you so before any test did.</p>` },
    definition: { html: T`<p>A statement is an invariant of a loop if it holds before the first round and if each round, started while it holds and the loop condition is true, leaves it true. When the loop ends, the invariant holds and the loop condition is false.</p>` },
    formalDefinitions: [
      { term: 'Loop invariant', symbol: T`$I$ holds before and after every round`, definition: 'A statement about the names of a program that every round preserves.' },
      { term: 'Correctness at the end', symbol: T`$I \land \lnot C$`, definition: 'After the loop, the invariant I holds and the loop condition C is false. Together they must give the goal.' },
      { term: 'Measure of progress', symbol: T`$v \in \{0, 1, 2, \ldots\}$, smaller each round`, definition: 'A whole number that drops in every round and never goes below zero. It proves that the loop stops.' }
    ],
    examples: [{
      title: 'The largest item',
      problem: T`Write a loop that finds the largest number of a list with at least one entry, and prove it.`,
      steps: [
        { title: 'State the invariant', content: T`«best» is the largest of the items seen so far.`, why: 'It becomes the goal once all items have been seen.' },
        { title: 'Choose the start', content: T`«best = items[0]». One item has been seen, and it is the largest of one.`, why: T`Starting with «0» makes the sentence false for a list such as «[-5, -2]».` },
        { title: 'Restore it in each round', content: T`For each further «x»: «if x > best: best = x».`, why: 'If the new item is larger, it is the new largest. Otherwise the old one still is.' },
        { title: 'Read off the end', content: T`After the last item, «best» is the largest of all.`, why: '"So far" has become "all".' }
      ]
    }],
    stuckGuide: { html: T`<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>Finish this sentence: "After k rounds, «result» is ...".</li><li>Test it for $k = 0$. This gives the start values.</li><li>Ask what one more item changes. This gives the body.</li><li>Ask what is false when the loop stops. This must give the goal.</li><li>Name the whole number that shrinks.</li></ol></div>` },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        { title: 'Core Task', content: 'For a loop that you did not write, find the sentence that stays true, and use it to say what the loop computes.' },
        { title: 'Method', content: 'Make a table with one row per round. Look for a combination of the columns that does not change, or for a sentence with the words "so far".' },
        { title: 'Contrasting / Limiting Case', content: 'With zero rounds, the start values are the answer. Test every loop on an empty list.' },
        { title: 'When This Method Fails', content: T`An invariant alone does not prove that a loop ends. «while True: pass» preserves every statement.` }
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        { title: 'The even case', content: T`Let $a = 2k$ with $k \gt 0$. The round gives $a' = k$, $b' = 2b$, and $t' = t$. Then $a'b' + t' = k \cdot 2b + t = ab + t$.` },
        { title: 'The odd case', content: T`Let $a = 2k + 1$. The round gives $t' = t + b$, $a' = k$, and $b' = 2b$. Then $a'b' + t' = 2kb + t + b = (2k + 1)b + t = ab + t$.` },
        { title: 'The end', content: T`While $a \gt 0$, the new value $\left\lfloor \frac{a}{2} \right\rfloor$ is smaller than $a$, so $a$ reaches $0$. Then $0 \cdot b + t$ equals the first value $a_0 b_0$, so $t = a_0 b_0$. The number of rounds is the number of binary digits of $a_0$.` }
      ]
    },
    cliffhanger: { question: 'You found a loop that works. How do you use it ten times without writing it ten times?', targetModuleId: 'python', targetTopicId: 'functions-frames', label: 'Continue to Functions and Frames' },

    codeTasks: {
      explain: {
        prompt: 'Explain what a loop invariant is, and use one to convince a doubter that the loop for the largest item is right for every list.',
        points: ['An invariant is a sentence that is true before the first round and after every round.', T`Here: «best» is the largest item seen so far.`, 'The start makes it true for one item, and each round restores it.', 'At the end all items have been seen, so the sentence is the goal.']
      },
      tasks: [
        { title: 'Digit sum', prompt: T`Return the sum of the decimal digits of a whole number «n», with «n» at least «0». Use «% 10» and «// 10».`,
          starter: 'def digit_sum(n):\n    total = 0\n    # total + (digits left in n) stays the same\n    return total\n', tests: 'digit_sum(0) == 0\ndigit_sum(7) == 7\ndigit_sum(2024) == 8\ndigit_sum(999999) == 54',
          hint: T`«n % 10» is the last digit, and «n // 10» removes it.`, solution: 'def digit_sum(n):\n    total = 0\n    while n > 0:\n        total = total + n % 10\n        n = n // 10\n    return total\n',
          explanation: T`The digit sum of «n» plus «total» never changes. «n» shrinks to «0», and then all of it is in «total».` },
        { title: 'Repair: second largest', prompt: T`The function should return the second largest of a list with at least two different numbers. It fails on some lists.`,
          starter: 'def second(items):\n    first = items[0]\n    result = items[0]\n    for x in items:\n        if x > first:\n            result = first\n            first = x\n    return result\n', tests: 'second([1, 2, 3]) == 2\nsecond([3, 1, 2]) == 2\nsecond([5, 4]) == 4\nsecond([2, 9, 9, 4]) == 4',
          hint: T`State the invariant for both names. When does an item belong in second place without beating the first? Start «result» at «None».`, solution: 'def second(items):\n    first = items[0]\n    result = None\n    for x in items:\n        if x > first:\n            result = first\n            first = x\n        elif x < first and (result is None or x > result):\n            result = x\n    return result\n',
          explanation: T`The invariant is: «first» is the largest so far, and «result» is the largest value below it, or «None» if there is none yet. The old loop ignored items between the two.` },
        { title: 'Improve: fast powers', prompt: T`This loop needs «n» multiplications. Use the idea of the puzzle to need only about as many as «n» has binary digits. The last tests are too large for the slow version.`,
          starter: 'def power(x, n, m):\n    """the remainder of x ** n for the divisor m"""\n    result = 1\n    for i in range(n):\n        result = result * x % m\n    return result\n', tests: 'power(2, 10, 1000) == 24\npower(5, 0, 7) == 1\npower(7, 100, 10) == 1\npower(3, 10 ** 18, 1000003) == pow(3, 10 ** 18, 1000003)',
          hint: T`Keep «result * x ** n» the same, up to multiples of «m». Square «x» and halve «n».`, solution: 'def power(x, n, m):\n    result = 1 % m\n    while n > 0:\n        if n % 2 == 1:\n            result = result * x % m\n        x = x * x % m\n        n = n // 2\n    return result\n',
          explanation: T`The remainder of «result * x ** n» stays the same in every round. The number «n» halves each time, so $10^{18}$ needs only $60$ rounds.` }
      ]
    },

    exercises: [
      { difficulty: 'easy', question: T`How often does the body of «for i in range(5):» run?`, options: ['4 times', '6 times', '5 times', T`Until «i» is changed to «5»`], correctIndex: 2, hint: T`<p>List the values of «range(5)».</p>`, correctExplanation: T`«i» takes the values «0, 1, 2, 3, 4».`,
        wrongExplanations: { 0: T`The count starts at «0», so there are five values up to «4».`, 1: T`«5» itself is not included.`, 3: T`A «for» loop takes its values from the range. Changing «i» in the body does not stop it.` } },
      { difficulty: 'easy', question: T`Which statement is an invariant of the loop «for x in items: count = count + 1» that starts at «count = 0»?`, options: [T`«count» is the number of items seen so far.`, T`«count» is «0».`, T`«count» is the length of «items».`, T`«count» equals «x».`], correctIndex: 0, hint: '<p>It must be true before the first round and after each one.</p>', correctExplanation: 'It holds for zero items, and each round adds one to both sides.',
        wrongExplanations: { 1: 'This is true at the start and false after one round.', 2: 'This is true at the end only. The invariant turns into this goal.', 3: T`The items can be anything, for example words.` } },
      { difficulty: 'medium', question: T`This loop should find the largest item. For which list is the result wrong?«««
def largest(items):
    best = 0
    for x in items:
        if x > best:
            best = x
    return best
»»»`, options: [T`«[3, 1, 2]»`, T`«[-4, -9]»`, T`«[0]»`, T`«[5, 5]»`], correctIndex: 1, hint: '<p>What does the start value claim about zero items?</p>', correctExplanation: T`No item beats «0», so the result is «0», which is not in the list.`,
        wrongExplanations: { 0: T`Here «3» beats «0», and the result is «3».`, 2: T`The answer «0» is right here, by luck.`, 3: T`The first «5» becomes the best, and the second does not change it.` } },
      { difficulty: 'medium', question: T`What proves that «while n > 0: n = n // 2» ends for every whole number «n»?`, options: [T`The value «n % 2» is never negative.`, T`The loop has a condition.`, 'It ended in all tests.', T`«n» gets smaller in every round and cannot go below «0».`], correctIndex: 3, hint: '<p>Look for a whole number that cannot fall forever.</p>', correctExplanation: T`For «n» at least «1», «n // 2» is smaller than «n». A falling sequence of whole numbers from «n» down to «0» is finite.`,
        wrongExplanations: { 0: 'This is true and does not show any progress.', 1: T`«while n > 0: n = n + 1» has the same condition and never ends.`, 2: 'Tests cover finitely many numbers.' } },
      { difficulty: 'hard', question: T`What is an invariant of this loop, for start values «a = m» and «b = n»?«««
def f(a, b):
    while b != 0:
        a, b = b, a % b
    return a
»»»`, options: [T`The common divisors of «a» and «b» are those of «m» and «n».`, T`«a + b» equals «m + n».`, T`«a» is larger than «b».`, T`«a * b» equals «m * n».`], correctIndex: 0, hint: T`<p>Follow the loop for $12$ and $18$.</p>`, correctExplanation: T`Since «a % b» is «a» minus a multiple of «b», a number that divides two of the three divides the third. At the end «b» is «0», so «a» is the greatest common divisor.`,
        wrongExplanations: { 1: T`For «12» and «18» the sum goes from «30» to «30» to «18».`, 2: T`It fails at the start for «12» and «18».`, 3: T`The product becomes «0» at the end.` } }
    ],
    freeResponse: [
      { difficulty: 'easy', question: T`What does this program print?«««
total = 0
for i in range(4):
    total = total + i
print(total)
»»»`, accept: [6], verify: () => 3 * 4 / 2, placeholder: 'Number', hint: T`<p>«i» starts at «0».</p>`, explanation: T`$0 + 1 + 2 + 3 = 6$.` },
      { difficulty: 'easy', question: T`What does this program print?«««
n = 100
rounds = 0
while n > 1:
    n = n // 2
    rounds = rounds + 1
print(rounds)
»»»`, accept: [6], verify: () => Math.floor(Math.log2(100)), placeholder: 'Number', hint: T`<p>Write down each «n».</p>`, explanation: T`$100, 50, 25, 12, 6, 3, 1$: six halvings.` },
      { difficulty: 'easy', question: T`What does this program print?«««
x = 7
if x > 5:
    x = x - 5
if x > 1:
    x = x * 10
print(x)
»»»`, accept: [20], verify: () => (7 - 5) * 10, placeholder: 'Number', hint: T`<p>Two separate «if» lines are both tested.</p>`, explanation: T`The first block gives «2». Then «2 > 1» holds, so the second block gives «20».` },
      { difficulty: 'medium', question: T`What does this program print?«««
count = 0
for i in range(5):
    for j in range(i):
        count = count + 1
print(count)
»»»`, accept: [10], verify: () => 5 * 4 / 2, placeholder: 'Number', hint: T`<p>For each «i», the inner loop has «i» rounds.</p>`, explanation: T`$0 + 1 + 2 + 3 + 4 = 10$, the number of pairs with «j < i».` },
      { difficulty: 'medium', question: T`What does this program print?«««
a = 252
b = 198
while b != 0:
    a, b = b, a % b
print(a)
»»»`, accept: [18], verify: () => { let best = 1; for (let d = 1; d <= 198; d++) if (252 % d === 0 && 198 % d === 0) best = d; return best; }, placeholder: 'Number', hint: '<p>The common divisors never change.</p>', explanation: T`The pairs are $(252, 198)$, $(198, 54)$, $(54, 36)$, $(36, 18)$, $(18, 0)$.` },
      { difficulty: 'medium', question: T`What does this program print?«««
found = None
for x in [3, 8, 5, 12]:
    if x > 6:
        found = x
        break
print(found)
»»»`, accept: [8], verify: () => [3, 8, 5, 12].find(x => x > 6), placeholder: 'Value', hint: T`<p>«break» leaves the loop at once.</p>`, explanation: T`The first item above «6» is «8». The loop never sees «12».` },
      { difficulty: 'medium', question: T`In the loop of the puzzle, «a = 13», «b = 20», «total = 0». What is «a * b + total» after three rounds?`, accept: [260], verify: () => { let [a, b, t] = [13, 20, 0]; for (let i = 0; i < 3; i++) { if (a % 2) t += b; a = Math.floor(a / 2); b *= 2; } return a * b + t; }, placeholder: 'Number', hint: '<p>You do not need to run the rounds.</p>', explanation: T`The value never changes, so it is $13 \cdot 20 = 260$ after any number of rounds.` },
      { difficulty: 'hard', question: T`How many rounds does the loop of the puzzle need when «a» starts at «1000»?`, accept: [10], verify: () => (1000).toString(2).length, placeholder: 'Number', hint: T`<p>How many binary digits does $1000$ have?</p>`, explanation: T`Each round removes one binary digit. Since $512 \le 1000 \lt 1024$, there are $10$.` },
      { difficulty: 'hard', question: T`What does this program print?«««
n = 27
steps = 0
while n % 3 == 0:
    n = n // 3
    steps = steps + 1
print(n, steps)
»»»`, accept: ['1 3'], placeholder: 'Two numbers', hint: T`<p>$n \cdot 3^{\text{steps}}$ stays the same.</p>`, explanation: T`$27 = 1 \cdot 3^3$. The loop splits off every factor $3$.` }
    ],
    multiPart: [{
      difficulty: 'medium', question: T`The loop «while a > 0» of the puzzle starts with «a = 6», «b = 7», «total = 0».`,
      parts: [
        { question: T`What is «total» after the first round?`, accept: [0], verify: () => (6 % 2) * 7, placeholder: 'Number', explanation: T`«6» is even, so nothing is added.` },
        { question: T`What are «a» and «b» after the first round? Write them as «a b».`, accept: ['3 14'], placeholder: 'Two numbers', explanation: T`«6 // 2» is «3», and «7 * 2» is «14».` },
        { question: T`What is «total» after the second round?`, accept: [14], verify: () => (3 % 2) * 7 * 2, placeholder: 'Number', explanation: T`«3» is odd, so the current «b», which is «14», is added.` },
        { question: T`Check: what does the invariant say that «total» is at the end?`, accept: [42], verify: () => 6 * 7, placeholder: 'Number', explanation: T`$6 \cdot 7 = 42$. The third round adds $28$ to $14$.` }
      ],
      completionMessage: 'The invariant predicted the end before you computed the last round.'
    }],
    strategySelect: [
      { difficulty: 'medium', scenario: 'A loop gives the wrong result for an empty list and the right one for all others.', options: ['Change the body of the loop', 'Look at the start values', 'Add more rounds'], correctIndex: 1,
        explanation: 'With zero rounds the start values are the whole answer.', wrongExplanations: { 0: 'The body never runs for an empty list.', 2: 'An empty list has nothing to go through.' } },
      { difficulty: 'medium', scenario: T`You ask a user for numbers until the sum passes $100$. You do not know how many that takes.`, options: [T`«for i in range(100)»`, T`Repeat the lines by hand`, T`«while total <= 100»`], correctIndex: 2,
        explanation: 'You know the condition for stopping and not the number of rounds.', wrongExplanations: { 0: 'The number of rounds is unknown. Two large numbers may be enough.', 1: 'You would have to guess the number of inputs.' } }
    ],
    fadedExamples: [{
      difficulty: 'medium', problem: T`Write a loop for the product of a list, with an invariant.`,
      steps: [
        { given: T`Invariant: «product» is the product of the items seen so far.` },
        { prompt: T`Which number must «product» start with?`, accept: [1], explanation: T`Multiplying by «1» changes nothing, so the empty product is «1».`, wrongHint: 'Try 0: what happens after the first item?' },
        { prompt: T`What is «product» after the items «2», «5», «3»?`, accept: [30], explanation: T`$1 \cdot 2 \cdot 5 \cdot 3 = 30$.`, wrongHint: 'Multiply the items seen so far.' }
      ],
      completionMessage: 'The start value of a loop is the answer for nothing: 0 for a sum, 1 for a product.'
    }],
    stepBuilder: [{
      difficulty: 'medium', question: 'Order the argument that a summing loop is right for every list.',
      steps: [{ content: 'Claim: the total is the sum of the items seen so far.' }, { content: 'Before the first round nothing has been seen, and the total is 0.' }, { content: 'If the claim holds before a round, adding the new item keeps it true.' }, { content: 'The loop ends when every item has been seen.' }, { content: 'So the total is the sum of the whole list.' }],
      explanation: 'Start, step, end: the pattern of a proof by induction.'
    }],
    flashCards: [
      { type: 'define', front: 'What is a loop invariant?', back: 'A statement that is true before the first round and that every round keeps true.' },
      { type: 'how', front: 'How do you prove that a loop stops?', back: 'Name a whole number that drops in every round and cannot go below zero.' },
      { type: 'why', front: 'Why does a sum start at 0 and a product at 1?', back: 'The start value is the answer for zero items. Adding 0 or multiplying by 1 changes nothing.' }
    ],
    verificationHabits: [
      { check: 'Try zero and one', detail: 'Run every loop on an empty list and on a list with one item. Most mistakes at the edges show up there.' },
      { check: 'Say "so far"', detail: 'Describe each changing name with a sentence that contains "so far". If you cannot, you do not know what the name is for.' },
      { check: 'Name the shrinking number', detail: 'Before you run a while loop, point to the number that falls in every round.' }
    ],
    counterexamples: [
      { claim: 'A loop that passes ten tests is right.', breaks: T`The loop with «best = 0» passes every test with positive numbers and fails for «[-1]».`, lesson: 'Tests show mistakes. An invariant covers all inputs.' },
      { claim: T`In «if» and «elif», every true condition runs its block.`, breaks: T`With «points = 95», both «points >= 90» and «points >= 75» are true, and only the first block runs.`, lesson: 'The first true condition wins. Put the narrow case before the wide one.' }
    ]
  });
})();
