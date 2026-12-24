/* Python from First Principles, topics 4 to 6: calls, shared objects, and dictionaries. See m_python.js for the code marks. */
(function () {
  'use strict';
  if (!window.DeepenContent || !window.PyText) return;
  const T = window.PyText.write;

  /* ============================================================
     4. Functions and Frames
     ============================================================ */
  window.DeepenContent.addTopic('python', {
    id: 'functions-frames',
    title: 'Functions and Frames',
    description: 'What happens during a call: a fresh set of names, a body that runs, and one object that comes back.',
    intuitionLab: false,
    foundationRefs: [
      { moduleId: 'precalculus', topicId: 'functions-domain-range', note: 'A function in mathematics maps inputs to outputs. A Python function can also change things on the way.' },
      { moduleId: 'python', topicId: 'objects-names', note: 'Passing an argument is an assignment to a new name.' }
    ],
    prereqRecap: [
      { term: 'Binding', definition: T`«x = e» points the name «x» to the object that «e» gives.` },
      { term: 'Invariant', definition: 'A statement that stays true through every round of a loop.' }
    ],
    hook: T`<div class="callout callout-puzzle"><h4>Puzzle: The Raise That Vanished</h4>«««
def add_raise(pay):
    pay = pay + 100

pay = 2000
add_raise(pay)
print(pay)
»»»<p>The function ran, and it did add $100$. Still the program prints «2000». Where did the raise go?</p></div>`,
    whyExists: { html: T`<p>A function gives a name to a piece of work, so that you can use it without thinking about its inside. That only succeeds if calls do not disturb each other. Python guarantees this with one device, the frame: a private set of names for each call.</p>` },
    concept: { html: T`
      <h4>Defining is not running</h4>
      <p>«def» is an assignment in disguise. It builds a function object and points a name to it. The body does not run. It runs each time you <strong>call</strong> the function, with brackets after the name.</p>
      <h4>The four steps of a call</h4>
      <p>For a call such as «area(3, w + 1)», Python does this:</p>
      <ol><li>It works out the arguments, which gives objects.</li><li>It makes a new <strong>frame</strong>, an empty set of names that belongs to this call.</li><li>In that frame it points each parameter to its argument. This is plain assignment.</li><li>It runs the body. At «return e» it throws the frame away and puts the object «e» in the place of the call.</li></ol>
      <p>A body that ends without «return» gives back «None».</p>
      <h4>The puzzle, solved</h4>
      <p>The program has a name «pay», and the call has another name «pay» in its own frame. Both point to the object «2000» at first. The line «pay = pay + 100» moves the name inside the frame. Then the call ends and the frame is gone, together with the only arrow to «2100». The name outside never moved. The repair has two parts: send the result back, and bind it.</p>«««
def add_raise(pay):
    return pay + 100

pay = 2000
pay = add_raise(pay)
print(pay)
»»»
      <h4>Where Python looks for a name</h4>
      <p>When a body reads a name, Python looks in the frame of the call first. Then come the functions around it, then the names of the whole program, then the built-in names such as «len». The first hit wins. This is called the <strong>scope</strong> rule.</p>
      <p>Assigning is stricter. A name that is assigned anywhere in a function is local in the whole function. So the following body stops with an «UnboundLocalError»: the assignment makes «count» local, and the right side reads it before it points anywhere.</p>«««
count = 0

def step():
    count = count + 1

step()
»»»
      <h4>Printing and returning</h4>
      <p>«print» shows text to a person. «return» hands an object to the program. A function that prints its result is a dead end: nobody can add to it, test it, or store it. Let functions return, and print at the edge of the program.</p>
      <h4>A contract</h4>
      <p>A good function can be described without its body. Say what it needs and what it gives: "takes a list with at least one number, returns the largest". This is its <strong>contract</strong>. The caller relies on the contract, and the body has to keep it. You may then replace the body by a faster one, and no caller will notice. This is how large programs stay possible: each part is understood alone.</p>
      <p>A function whose result depends only on its arguments, and that changes nothing else, is called <strong>pure</strong>. It behaves like a function in mathematics. You can replace a call by its value anywhere, so pure functions are the easiest to test and to trust.</p>` },
    definition: { html: T`<p>A call evaluates its arguments to objects, creates a frame, binds each parameter in that frame to its argument, and runs the body. The value of the call is the object given by the first «return» that runs, or «None» if the body ends without one.</p>` },
    formalDefinitions: [
      { term: 'Frame', symbol: 'one for each call', definition: 'The set of names that belongs to a single call. It begins with the parameters.' },
      { term: 'Scope rule', symbol: 'frame, enclosing functions, program, built-in', definition: 'The order in which Python searches for a name that a body reads.' },
      { term: 'Contract', symbol: 'needs, gives', definition: 'What a function requires of its arguments and what it promises about its result.' },
      { term: 'Pure function', symbol: T`same arguments, same result`, definition: 'A function whose result depends only on its arguments, and that changes no object and prints nothing.' }
    ],
    examples: [{
      title: 'From a loop to a function',
      problem: T`A program computes the average of a list in three places. Turn the work into one function with a clear contract.`,
      steps: [
        { title: 'Write the contract', content: T`"Takes a list with at least one number, returns the average as a float."`, why: 'The empty list has no average, so the contract excludes it.' },
        { title: 'Choose the parameter', content: T`«def mean(items):» uses a name that suits every list.`, why: 'The body must not depend on names of the program outside.' },
        { title: 'Return the result', content: T`«return sum(items) / len(items)»`, why: 'A returned value can be printed, stored, or compared. A printed one cannot.' },
        { title: 'Use it', content: T`«mean([2, 4, 9])» is «5.0», and «mean(a) - mean(b)» works too.`, why: 'A call is an expression, so it fits anywhere.' }
      ]
    }],
    stuckGuide: { html: T`<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>Draw a box for each call that is still running, and write its names inside.</li><li>Draw the arrows of the parameters to the argument objects.</li><li>At «return», cross out the box and write the object where the call stood.</li><li>If a result is «None», look for a missing «return».</li></ol></div>` },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        { title: 'Core Task', content: T`Explain why «pay = pay + 100» inside a function cannot change the name «pay» outside.` },
        { title: 'Method', content: 'For each call: evaluate the arguments, draw a new frame, bind the parameters, run the body, replace the call by the returned object.' },
        { title: 'Contrasting / Limiting Case', content: T`If the function changes the object instead, for example with «append», the caller does see it. The frame protects names only.` },
        { title: 'When This Method Fails', content: 'The picture of a pure function fails when the body prints, reads outside names, or changes an argument. Then the order and number of calls matter.' }
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        { title: 'Why calls cannot disturb each other', content: T`An assignment in a body changes only the map of its own frame. Two calls have two frames, so a name in one can never move a name in the other. The only thing that calls share is objects.` },
        { title: 'Replacing a call by its value', content: T`Let «f» be pure and let «f(3)» be «10». Then «f(3) + f(3)» and «2 * f(3)» and «20» have the same meaning. If «f» also prints, the first shows two lines and the second only one, so the replacement changes the program.` },
        { title: 'Why assignment decides at once', content: T`Python reads the whole body when it runs «def» and marks every assigned name as local. So the meaning of a name does not depend on which lines have run. The price is the «UnboundLocalError» when a local name is read too early.` }
      ]
    },
    cliffhanger: { question: T`A frame protects names. What if a function changes the object that both sides share?`, targetModuleId: 'python', targetTopicId: 'mutation-aliasing', label: 'Continue to Mutation and Shared Objects' },

    codeTasks: {
      explain: {
        prompt: 'Explain what Python does from the moment it meets a call until the program goes on. Use the raise that vanished as your example.',
        points: ['The arguments are worked out to objects first.', 'The call gets its own frame, with a parameter that points to the same object.', T`Assigning in the body moves only the name in the frame, and the frame disappears at the end.`, T`«return» hands an object back, and the caller must bind it.`]
      },
      tasks: [
        { title: 'Return instead of print', prompt: 'The function shows the larger number. Change it so that the program can go on calculating with it.',
          starter: 'def larger(a, b):\n    if a > b:\n        print(a)\n    else:\n        print(b)\n', tests: 'larger(3, 8) == 8\nlarger(3, 8) + larger(5, 1) == 13\noutput == ""',
          hint: T`Without «return», a call gives «None».`, solution: 'def larger(a, b):\n    if a > b:\n        return a\n    return b\n',
          explanation: T`A call that returns can stand inside a larger expression. No «else» is needed, because the first «return» ends the call.` },
        { title: 'Build from parts', prompt: T`Write «is_leap(year)» and use it in «days(year)». A year is a leap year when 4 divides it, except for full centuries that 400 does not divide.`,
          starter: 'def is_leap(year):\n    return False\n\ndef days(year):\n    return 365\n', tests: 'is_leap(2024)\nnot is_leap(2023)\nnot is_leap(1900)\nis_leap(2000)\ndays(2024) == 366\ndays(1900) == 365',
          hint: T`The condition has the form "4 divides, and (100 does not, or 400 does)".`, solution: 'def is_leap(year):\n    return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)\n\ndef days(year):\n    if is_leap(year):\n        return 366\n    return 365\n',
          explanation: T`«days» relies only on the contract of «is_leap». The comparison already is a truth value, so «is_leap» returns it directly.` },
        { title: 'Improve: remove the hidden input', prompt: T`«price» depends on a name outside. Make it pure: give it the parameter «rate», with the default «0.2».`,
          starter: 'rate = 0.2\n\ndef price(net):\n    return net * (1 + rate)\n', tests: 'price(100) == 120\nprice(100, 0.5) == 150\nprice(80, rate=0.25) == 100',
          hint: T`A default value stands in the first line of the function: «def f(x, y=1):».`, solution: 'def price(net, rate=0.2):\n    return net * (1 + rate)\n',
          explanation: 'Now everything that the result depends on stands in the call. A test can choose each input, and a change elsewhere cannot alter the result.' }
      ]
    },

    exercises: [
      { difficulty: 'easy', question: T`What does the line «def f(x): return x + 1» do when Python reaches it?`, options: [T`It runs «x + 1» once.`, T`It prints «x + 1».`, 'It reserves a frame for later.', T`It builds a function object and points «f» to it.`], correctIndex: 3, hint: '<p>Has anybody called the function yet?</p>', correctExplanation: T`«def» binds a name. The body waits for a call.`,
        wrongExplanations: { 0: T`«x» has no object yet, so the body could not even run.`, 1: T`Nothing is shown. Only «print» shows text.`, 2: 'A frame is made by each call and is gone after it.' } },
      { difficulty: 'easy', question: T`What does this program print?«««
def f(x):
    x * 2

print(f(4))
»»»`, options: [T`«8»`, T`«None»`, T`«4»`, 'Nothing at all'], correctIndex: 1, hint: T`<p>Look for «return».</p>`, correctExplanation: T`The body computes «8» and drops it. Without «return», the call gives «None».`,
        wrongExplanations: { 0: T`That needs «return x * 2».`, 2: T`The argument is not handed back by itself.`, 3: T`«print» always shows its argument, here «None».` } },
      { difficulty: 'medium', question: T`What does this program print?«««
def swap(a, b):
    a, b = b, a

x = 1
y = 2
swap(x, y)
print(x, y)
»»»`, options: [T`«1 2»`, T`«2 1»`, T`«2 2»`, 'It stops with an error.'], correctIndex: 0, hint: '<p>In which frame do names move?</p>', correctExplanation: T`The call moves its own names «a» and «b». The names «x» and «y» stay where they are.`,
        wrongExplanations: { 1: T`For this, return «b, a» and bind the result to «x, y».`, 2: 'Nothing outside the frame moves at all.', 3: 'The program is legal. It just has no visible effect.' } },
      { difficulty: 'medium', question: T`Which function is pure?`, options: [T`One that adds its argument to a list of the program`, 'One that prints its result', T`One that returns the square of its argument`, 'One that counts how often it was called'], correctIndex: 2, hint: '<p>Which one has no effect besides its result?</p>', correctExplanation: 'The same argument always gives the same square, and nothing else happens.',
        wrongExplanations: { 0: 'It changes an object outside, so calling it twice differs from calling it once.', 1: 'Printing is an effect that the caller can observe.', 3: 'It must store the count somewhere outside its frame.' } },
      { difficulty: 'hard', question: T`What does this program do?«««
total = 10

def show():
    print(total)
    total = 0

show()
»»»`, options: [T`It prints «10».`, T`It stops with an «UnboundLocalError».`, T`It prints «0».`, T`It prints «None».`], correctIndex: 1, hint: T`<p>«total» is assigned somewhere in the function. What does that decide?</p>`, correctExplanation: T`The assignment makes «total» local in the whole body. When «print» reads it, the local name points nowhere.`,
        wrongExplanations: { 0: T`This would happen without the line «total = 0».`, 2: T`«print» runs before that line.`, 3: T`A name without an object gives an error and no value.` } }
    ],
    freeResponse: [
      { difficulty: 'easy', question: T`What does this program print?«««
def f(x):
    return x * x + 1

print(f(3) + f(1))
»»»`, accept: [12], verify: () => (3 ** 2 + 1) + (1 ** 2 + 1), placeholder: 'Number', hint: '<p>Replace each call by its value.</p>', explanation: T`«f(3)» is «10» and «f(1)» is «2».` },
      { difficulty: 'easy', question: T`What does this program print?«««
def f(n):
    if n > 2:
        return 1
    return 2

print(f(5))
»»»`, accept: [1], verify: () => (5 > 2 ? 1 : 2), placeholder: 'Number', hint: T`<p>What does the first «return» do to the call?</p>`, explanation: T`The first «return» ends the call, so the last line never runs.` },
      { difficulty: 'easy', question: T`What does this program print?«««
def f(a, b=10):
    return a - b

print(f(3), f(3, 1))
»»»`, accept: ['-7 2'], placeholder: 'Two numbers', hint: '<p>The default counts only when the argument is missing.</p>', explanation: T`$3 - 10 = -7$ and $3 - 1 = 2$.` },
      { difficulty: 'medium', question: T`What does this program print?«««
def f(x):
    return 2 * x

def g(x):
    return f(x) + 1

print(g(f(3)))
»»»`, accept: [13], verify: () => 2 * (2 * 3) + 1, placeholder: 'Number', hint: '<p>Start with the innermost call.</p>', explanation: T`«f(3)» is «6». Then «g(6)» is «f(6) + 1», which is «13».` },
      { difficulty: 'medium', question: T`What does this program print?«««
x = 1

def f():
    x = 5
    return x

y = f()
print(x + y)
»»»`, accept: [6], verify: () => 1 + 5, placeholder: 'Number', hint: T`<p>There are two names «x».</p>`, explanation: T`The «x» of the call is «5». The «x» of the program stays «1».` },
      { difficulty: 'medium', question: T`How many frames, besides the program itself, exist while the body of «h» runs?«««
def h(x):
    return x

def g(x):
    return h(x) + 1

def f(x):
    return g(x) + 1

f(0)
»»»`, accept: [3], verify: () => ['f', 'g', 'h'].length, placeholder: 'Number', hint: '<p>Which calls are waiting for a result?</p>', explanation: T`«f» waits for «g», which waits for «h». Each has its own frame with its own «x».` },
      { difficulty: 'medium', question: T`What does this program print?«««
def f(items):
    items = items + [9]
    return len(items)

data = [1, 2]
print(f(data), len(data))
»»»`, accept: ['3 2'], placeholder: 'Two numbers', hint: T`<p>Does «items + [9]» change the list of the caller?</p>`, explanation: T`«+» builds a new list, and only the name inside the frame moves to it.` },
      { difficulty: 'hard', question: T`What does this program print?«««
def f(x):
    print(x)
    return x + 1

print(f(1) + f(5))
»»»`, accept: ['1 5 8'], placeholder: 'Three numbers', hint: '<p>Python evaluates the left call before the right one.</p>', explanation: T`The calls print «1» and «5». Then the sum «2 + 6» is printed.` },
      { difficulty: 'hard', question: T`What does this program print?«««
n = 3

def f():
    return n * 2

def g(n):
    return f() + n

print(g(10))
»»»`, accept: [16], verify: () => 3 * 2 + 10, placeholder: 'Number', hint: T`<p>«f» looks in its own frame, then in the program. Does it look in the frame of «g»?</p>`, explanation: T`«f» was defined in the program, so it finds «n = 3» there. The frame of the caller does not count. The result is $6 + 10$.` }
    ],
    multiPart: [{
      difficulty: 'medium', question: T`Follow the call «f(4)».«««
def half(x):
    return x // 2

def f(n):
    a = half(n)
    b = half(a)
    return n + a + b
»»»`,
      parts: [
        { question: T`What does «half(4)» return?`, accept: [2], verify: () => Math.floor(4 / 2), placeholder: 'Number', explanation: T`«4 // 2» is «2», and «a» points to it.` },
        { question: T`What is «b»?`, accept: [1], verify: () => Math.floor(Math.floor(4 / 2) / 2), placeholder: 'Number', explanation: T`«half(2)» is «1».` },
        { question: T`What does «f(4)» return?`, accept: [7], verify: () => 4 + 2 + 1, placeholder: 'Number', explanation: T`$4 + 2 + 1 = 7$.` },
        { question: T`How many frames were made in total for this call?`, accept: [3], verify: () => 1 + 2, placeholder: 'Number', explanation: T`One for «f» and one for each of the two calls of «half».` }
      ],
      completionMessage: T`Each call of «half» had its own «x». The two never met.`
    }],
    strategySelect: [
      { difficulty: 'medium', scenario: T`A function that computes a tax always returns the right number at home and a wrong one in the office program.`, options: ['Look for names that the body reads from outside', 'Rename the function', 'Call it twice and compare'], correctIndex: 0,
        explanation: 'Equal arguments with different results mean that the result depends on something else, such as an outside name.', wrongExplanations: { 1: 'The name of a function has no effect on its result.', 2: 'Both calls run in the same office program and will agree with each other.' } },
      { difficulty: 'medium', scenario: 'You want to test the part of a program that computes the final grade.', options: ['Read the printed output of the whole program', 'Put the computation into a function that returns the grade', 'Add more print lines'], correctIndex: 1,
        explanation: 'A returned value can be compared with the expected one automatically.', wrongExplanations: { 0: 'You would need to run everything and compare text by eye.', 2: 'This gives more text to read, and still nothing to compare.' } }
    ],
    fadedExamples: [{
      difficulty: 'medium', problem: T`Find the value of «f(g(2), 3)» for «f(a, b)» returning «a * b» and «g(a)» returning «a + 5».`,
      steps: [
        { given: T`The arguments come first, so «g(2)» runs before «f».` },
        { prompt: T`What is the first argument of «f»?`, accept: [7], explanation: T`«g(2)» returns «7».`, wrongHint: T`Add 5 to the argument of «g».` },
        { prompt: 'What is the value of the whole expression?', accept: [21], explanation: T`«7 * 3» is «21».`, wrongHint: T`The parameters of «f» are now «7» and «3».` }
      ],
      completionMessage: T`Both functions use the name «a», in two separate frames.`
    }],
    stepBuilder: [{
      difficulty: 'easy', question: T`Order the steps of the call «f(2 + 3)».`,
      steps: [{ content: T`Work out «2 + 3» to the object «5».` }, { content: 'Make a new frame.' }, { content: T`Point the parameter to «5».` }, { content: T`Run the body up to «return».` }, { content: 'Throw the frame away and put the result in the place of the call.' }],
      explanation: 'Every call, however complex, follows these five steps.'
    }],
    flashCards: [
      { type: 'define', front: 'What is a frame?', back: 'The private set of names of one call. It starts with the parameters and disappears when the call ends.' },
      { type: 'contrast', front: T`«print» or «return»?`, back: T`«print» shows text to a person. «return» gives an object to the program.` },
      { type: 'how', front: 'In which order does Python look up a name?', back: 'Frame of the call, enclosing functions, program, built-in names.' },
      { type: 'define', front: 'When is a function pure?', back: 'When its result depends only on its arguments and it changes nothing else.' }
    ],
    verificationHabits: [
      { check: 'Read the result', detail: T`If a result is «None», the call reached the end of the body. Look for a path without «return».` },
      { check: 'List the inputs', detail: 'Write down everything the body reads. Each item should be a parameter or a constant.' },
      { check: 'Hide the body', detail: 'Can you say what the function does from its name, its parameters, and one sentence? If not, it does too much.' }
    ],
    counterexamples: [
      { claim: 'A function can never affect its caller except by its result.', breaks: T`«def f(items): items.append(1)» changes the list of the caller.`, lesson: 'A frame protects names. Objects are shared.' },
      { claim: T`A name in a function has the value that it had when «def» ran.`, breaks: T`With «n = 1», then «def f(): return n», then «n = 2», the call «f()» gives «2».`, lesson: 'Outside names are looked up at the time of the call.' }
    ]
  });

  /* ============================================================
     5. Mutation and Shared Objects
     ============================================================ */
  window.DeepenContent.addTopic('python', {
    id: 'mutation-aliasing',
    title: 'Mutation and Shared Objects',
    description: 'When two names lead to one object, a change has two witnesses. Learn to use that and to avoid it.',
    intuitionLab: false,
    foundationRefs: [
      { moduleId: 'python', topicId: 'objects-names', note: 'Rebinding moves a name. Mutation changes an object.' },
      { moduleId: 'python', topicId: 'functions-frames', note: 'A parameter is a second name for the object of the caller.' }
    ],
    prereqRecap: [
      { term: 'Mutation', definition: T`A change to an existing object, such as «items.append(4)».` },
      { term: 'Frame', definition: 'The private names of one call.' }
    ],
    hook: T`<div class="callout callout-puzzle"><h4>Puzzle: One Click, Three Changes</h4><p>A game starts with an empty board of three rows. The player marks one square.</p>«««
board = [["."] * 3] * 3
board[0][0] = "X"
for row in board:
    print(row)
»»»<p>Every row now starts with «X». The player touched only the first one. How many rows does this board have in memory?</p></div>`,
    whyExists: { html: T`<p>Sharing is the source of the strangest mistakes in Python: a value changes although no line near it touches it. Sharing is also useful, since a large list can be handed around without copying it. You need to know at every moment who else holds the object that you are about to change.</p>` },
    concept: { html: T`
      <h4>Aliases</h4>
      <p>Two names that lead to one object are <strong>aliases</strong>. Aliases arise in four ways: by assignment («b = a»), by a call (the parameter), by storing an object in a list or dictionary, and by repeating a list with «*». None of them copies anything.</p>
      <p>The puzzle uses the last way. «["."] * 3» builds a list with three arrows to one string. That is harmless, because a string cannot change. The outer «* 3» builds a list with three arrows to one <em>row</em>. So the board has a single row in memory, seen three times. The repair builds a new row in every round:</p>«««
board = [["."] * 3 for i in range(3)]
board[0][0] = "X"
print(board[0][0], board[1][0])
»»»<p>This prints «X .». The brackets inside a comprehension run once for each item, so there are three rows now.</p>
      <h4>Which operations change an object</h4>
      <p>For a list «a», these change the object: «a.append(x)», «a.extend(b)», «a.pop()», «a.sort()», «a[i] = x», «del a[i]», and «a += b». These build a new one: «a + b», «a[1:3]», «sorted(a)», «list(a)».</p>
      <p>Most methods that change an object return «None», as a reminder. So «a = a.sort()» sorts the list and then points «a» to «None», and the list is lost.</p>
      <p>Look twice at «+=». For numbers and strings «x += 1» can only rebind the name. For lists «a += [1]» changes the object in place, and then binds the name to it again. All aliases see the change.</p>
      <h4>Copies: shallow and deep</h4>
      <p>«list(a)» and «a[:]» build a new outer list whose places hold the same arrows. This is a <strong>shallow</strong> copy. It protects against «append». It does not protect the inner objects:</p>«««
a = [[1], [2]]
b = list(a)
b.append([3])
b[0].append(9)
print(a)
»»»<p>This prints «[[1, 9], [2]]». The new entry «[3]» did not reach «a», because the outer lists differ. The «9» did, because the inner list is shared. A <strong>deep</strong> copy also copies what is inside, at every level. In full Python the module «copy» offers «deepcopy» for this. For one level, «[list(row) for row in a]» is enough.</p>
      <h4>The default that remembers</h4>
      <p>Default values are worked out once, when «def» runs. A list as a default is one object for all calls.</p>«««
def add(item, bag=[]):
    bag.append(item)
    return bag

add(1)
print(add(2))
»»»<p>It prints «[1, 2]». The standard repair is a default of «None» and a new list in the body: «if bag is None: bag = []».</p>
      <h4>Two honest styles</h4>
      <p>A function may change its argument and return «None», as «sort» does. Or it may leave the argument alone and return a new object, as «sorted» does. Choose one and say so in the contract. A function that does both surprises its callers.</p>
      <p>Never change a list while a loop walks through it. The loop counts positions, and removing an item shifts the rest, so the loop skips the next one. Build a new list with the items you keep.</p>` },
    definition: { html: T`<p>Two expressions are aliases if they lead to the same object, that is, if «a is b» is «True». A mutation through one alias is visible through all of them. A shallow copy is a new outer object with the same inner objects. A deep copy shares no mutable object with the original.</p>` },
    formalDefinitions: [
      { term: 'Alias', symbol: T`«a is b»`, definition: 'Another way to reach the same object: a second name, a parameter, or a place in a container.' },
      { term: 'Mutable and immutable', symbol: T`«list», «dict», «set» / «int», «str», «tuple»`, definition: 'Objects of the first kind can change their value. Objects of the second kind never do.' },
      { term: 'Shallow copy', symbol: T`«list(a)», «a[:]»`, definition: 'A new outer object. Its places hold the same arrows as the original.' },
      { term: 'Deep copy', symbol: T`«[list(row) for row in a]» for one level`, definition: 'A copy in which every mutable object at every level is new.' }
    ],
    examples: [{
      title: 'Remove the negative numbers',
      problem: T`The loop «for x in a:» calls «a.remove(x)» for each negative «x». It turns «[3, -1, -2, 4]» into «[3, -2, 4]». Explain it and repair it.`,
      steps: [
        { title: 'Follow the positions', content: T`The loop looks at place «0», then «1». There it finds «-1» and removes it.`, why: 'A for loop over a list keeps a position, and the position grows by one each round.' },
        { title: 'See the shift', content: T`The list is now «[3, -2, 4]», so «-2» moved to place «1». The loop goes on to place «2».`, why: 'Removing an item moves every later item one place to the left.' },
        { title: 'Build a new list', content: T`«a = [x for x in a if x >= 0]» keeps the wanted items.`, why: 'The list under the loop stays the same, so no item is skipped.' },
        { title: 'Decide about aliases', content: T`If others hold the old list and should see the change, write «a[:] = [x for x in a if x >= 0]».`, why: T`Assigning to «a» moves one name. Assigning to the slice «a[:]» changes the contents of the object.` }
      ]
    }],
    stuckGuide: { html: T`<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>Ask which line built the object. Look for brackets and for calls such as «list».</li><li>List every way to reach it: names, parameters, places in containers.</li><li>Mark the first line that changes it.</li><li>Decide: should the others see this change? If not, copy before the change.</li></ol></div>` },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        { title: 'Core Task', content: T`Explain why «[[0] * 2] * 2» behaves differently from «[[0] * 2 for i in range(2)]».` },
        { title: 'Method', content: 'Count constructions to find the objects. Then find all arrows to the object that changes.' },
        { title: 'Contrasting / Limiting Case', content: T`A tuple cannot change its places, but it can hold a list: with «t = ([],)», the call «t[0].append(1)» works.` },
        { title: 'When This Method Fails', content: 'A shallow copy is not enough when the inner objects can change as well. Ask how many levels you must copy.' }
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        { title: 'When a copy is needed', content: 'A copy is needed exactly when three things meet: two aliases exist, one side mutates, and the other side relies on the old value. Remove any one of them and sharing is safe. This is why programs that never mutate need no copies.' },
        { title: 'What += means', content: T`«a += b» asks the object for a way to add in place. A list has one, so the object changes and «a» keeps its identity. An «int» has none, so Python falls back to «a = a + b».` },
        { title: 'The cost of a copy', content: T`Copying a list of $n$ items takes about $n$ steps, and a function that copies its argument in each of $n$ calls takes about $n^2$ steps in total. Sharing costs one step. So the two styles are a trade between safety and speed, and the contract should tell which one you chose.` }
      ]
    },
    cliffhanger: { question: 'Python finds a word among a million entries in one step. How, without looking through them?', targetModuleId: 'python', targetTopicId: 'dictionaries-hashing', label: 'Continue to Dictionaries and Hashing' },

    codeTasks: {
      explain: {
        prompt: T`Explain why marking one square of «[["."] * 3] * 3» marks a whole column, and what the repair changes in memory.`,
        points: [T`«*» repeats arrows. It copies no object.`, 'The outer list holds three arrows to one row.', 'The mark changes that single row, and all three places show it.', 'A comprehension builds a new row in each round, so there are three rows.']
      },
      tasks: [
        { title: 'Repair: the default that remembers', prompt: 'Make each call without a bag start with a new, empty one.',
          starter: 'def add(item, bag=[]):\n    bag.append(item)\n    return bag\n', tests: 'add(1) == [1]\nadd(2) == [2]\nadd(3, [1, 2]) == [1, 2, 3]',
          hint: T`Use «None» as the default and build the list in the body.`, solution: 'def add(item, bag=None):\n    if bag is None:\n        bag = []\n    bag.append(item)\n    return bag\n',
          explanation: T`The brackets «[]» now run in every call that needs them, so each gets its own object.` },
        { title: 'Leave the argument alone', prompt: T`Return a new grid in which the place «(r, c)» holds «value». The grid of the caller must stay the same.`,
          starter: 'def placed(grid, r, c, value):\n    grid[r][c] = value\n    return grid\n', tests: 'placed([[0, 0], [0, 0]], 0, 1, 5) == [[0, 5], [0, 0]]\nold = [[1, 2], [3, 4]]\nnew = placed(old, 1, 0, 9)\nnew == [[1, 2], [9, 4]]\nold == [[1, 2], [3, 4]]',
          hint: 'Copy every row, then change the copy.', solution: 'def placed(grid, r, c, value):\n    new = [list(row) for row in grid]\n    new[r][c] = value\n    return new\n',
          explanation: T`«list(grid)» alone would copy only the outer list, and the change to a row would reach the caller.` },
        { title: 'Improve: copy only what changes', prompt: T`The task before copies every row, although only one row changes. Return a new grid that shares the other rows with the old one.`,
          starter: 'def placed(grid, r, c, value):\n    new = [list(row) for row in grid]\n    new[r][c] = value\n    return new\n', tests: 'old = [[1, 2], [3, 4], [5, 6]]\nnew = placed(old, 1, 0, 9)\nnew == [[1, 2], [9, 4], [5, 6]]\nold == [[1, 2], [3, 4], [5, 6]]\nnew[0] is old[0]\nnew[2] is old[2]',
          hint: T`Copy the outer list first. Then replace one place of it by a copied row.`, solution: 'def placed(grid, r, c, value):\n    new = list(grid)\n    new[r] = list(grid[r])\n    new[r][c] = value\n    return new\n',
          explanation: 'Sharing is safe as long as nobody mutates a shared row. Programs that keep many versions of large data rely on this idea.' }
      ]
    },

    exercises: [
      { difficulty: 'easy', question: T`Which line changes the list object that «a» leads to?`, options: [T`«a = a + [1]»`, T`«b = a[:]»`, T`«a.pop()»`, T`«sorted(a)»`], correctIndex: 2, hint: '<p>Three of the lines build a new list.</p>', correctExplanation: T`«pop» removes the last item from the object itself.`,
        wrongExplanations: { 0: T`This builds a new list and moves the name «a».`, 1: 'A slice is a new list.', 3: T`«sorted» returns a new list and leaves its argument alone.` } },
      { difficulty: 'easy', question: T`What does this program print?«««
a = [3, 1, 2]
a = a.sort()
print(a)
»»»`, options: [T`«None»`, T`«[1, 2, 3]»`, T`«[3, 1, 2]»`, 'It stops with an error.'], correctIndex: 0, hint: T`<p>What does a method return that changes its object?</p>`, correctExplanation: T`«sort» works in place and returns «None». The assignment then points «a» to it.`,
        wrongExplanations: { 1: T`For this, write «a.sort()» on its own line, or «a = sorted(a)».`, 2: 'The list was sorted, but no name leads to it any more.', 3: T`Every line is legal. The error comes later, when you use «a» as a list.` } },
      { difficulty: 'medium', question: T`What does this program print?«««
def clear(items):
    items = []

data = [1, 2]
clear(data)
print(data)
»»»`, options: [T`«[]»`, T`«None»`, 'It stops with an error.', T`«[1, 2]»`], correctIndex: 3, hint: T`<p>Does the body move a name or change an object?</p>`, correctExplanation: T`«items = []» moves the name in the frame. To empty the shared list, use «items.clear()».`,
        wrongExplanations: { 0: 'This would need a change to the object itself.', 1: T`«print» shows «data», which nobody rebound.`, 2: 'The function is legal and has no visible effect.' } },
      { difficulty: 'medium', question: T`«b = list(a)» was run with «a = [[1], [2]]». Which line then changes what «a» shows?`, options: [T`«b.append([3])»`, T`«b[0].append(5)»`, T`«b[0] = [5]»`, T`«b.pop()»`], correctIndex: 1, hint: '<p>Which objects do the two outer lists share?</p>', correctExplanation: 'The copy is shallow, so the inner lists are shared.',
        wrongExplanations: { 0: T`This changes only the new outer list.`, 2: T`This moves one arrow in the new outer list.`, 3: 'The new outer list loses a place. The old one keeps it.' } },
      { difficulty: 'hard', question: T`What does this program print?«««
a = [1, 2]
b = a
a += [3]
a = a + [4]
print(b)
»»»`, options: [T`«[1, 2]»`, T`«[1, 2, 3, 4]»`, T`«[1, 2, 3]»`, T`«[1, 2, 4]»`], correctIndex: 2, hint: T`<p>«+=» and «+» treat a list differently.</p>`, correctExplanation: T`«+=» changes the shared list. «a + [4]» builds a new one, and «a» leaves «b» behind.`,
        wrongExplanations: { 0: T`For lists «+=» works in place, so «b» sees the «3».`, 1: T`The «4» goes into a new list.`, 3: T`The order is the other way round: «3» is shared and «4» is not.` } }
    ],
    freeResponse: [
      { difficulty: 'easy', question: T`What does this program print?«««
a = [1, 2, 3]
b = a[:]
b[0] = 9
print(a[0])
»»»`, accept: [1], verify: () => { const a = [1, 2, 3]; const b = a.slice(); b[0] = 9; return a[0]; }, placeholder: 'Number', hint: '<p>A slice builds a new list.</p>', explanation: T`«b» leads to a copy, so «a» keeps its first item.` },
      { difficulty: 'easy', question: T`What does this program print?«««
def f(items):
    items.append(0)

data = [5]
f(data)
f(data)
print(len(data))
»»»`, accept: [3], verify: () => 1 + 2, placeholder: 'Number', hint: T`<p>The parameter is an alias of «data».</p>`, explanation: 'Each call adds one item to the same list.' },
      { difficulty: 'easy', question: T`What does this program print?«««
s = "abc"
s.upper()
print(s)
»»»`, accept: ['abc'], placeholder: 'Text', hint: '<p>Strings cannot change.</p>', explanation: T`«upper» returns a new string, and the program drops it. Write «s = s.upper()» to keep it.` },
      { difficulty: 'medium', question: T`What does this program print?«««
grid = [[0] * 2] * 3
grid[1][0] = 7
print(sum(row[0] for row in grid))
»»»`, accept: [21], verify: () => 3 * 7, placeholder: 'Number', hint: '<p>How many different rows exist?</p>', explanation: T`All three places lead to one row, so each of them shows «7».` },
      { difficulty: 'medium', question: T`What does this program print?«««
def add(x, seen=[]):
    seen.append(x)
    return len(seen)

add("a")
add("b")
print(add("c"))
»»»`, accept: [3], verify: () => ['a', 'b', 'c'].length, placeholder: 'Number', hint: '<p>When is the default list built?</p>', explanation: 'One list serves all calls, because the default is worked out once.' },
      { difficulty: 'medium', question: T`What does this program print?«««
a = [1, 2, 3, 4]
for x in a:
    if x < 3:
        a.remove(x)
print(a)
»»»`, accept: ['[2, 3, 4]'], placeholder: '[...]', hint: T`<p>After «1» is removed, which place does «2» have?</p>`, explanation: T`Removing «1» moves «2» to place «0». The loop goes on to place «1» and never sees it.` },
      { difficulty: 'medium', question: T`What does this program print?«««
a = [1]
t = (a, a)
a.append(2)
print(t)
»»»`, accept: ['([1, 2], [1, 2])'], placeholder: '([...], [...])', hint: '<p>A tuple fixes its arrows, not the objects at their ends.</p>', explanation: 'Both places lead to the same list, which may still change.' },
      { difficulty: 'hard', question: T`What does this program print?«««
a = [[1], [2]]
b = [list(row) for row in a]
c = list(a)
a[0].append(5)
print(len(b[0]), len(c[0]))
»»»`, accept: ['1 2'], placeholder: 'Two numbers', hint: '<p>Which copy has its own inner lists?</p>', explanation: T`«b» copied the rows as well. «c» shares them with «a».` },
      { difficulty: 'hard', question: T`How many list objects does «[[0] * 4 for i in range(5)]» build and keep, counting the outer one?`, accept: [6], verify: () => 1 + Array.from({ length: 5 }).length, placeholder: 'Number', hint: '<p>The inner brackets run once in each round.</p>', explanation: 'Five rows and one outer list.' }
    ],
    multiPart: [{
      difficulty: 'hard', question: T`Follow the lists.«««
row = [1, 2]
table = [row, row[:]]
row.append(3)
table[1].append(8)
table.append(row)
»»»`,
      parts: [
        { question: T`How many different row objects exist after line 2?`, accept: [2], verify: () => new Set(['row', 'copy']).size, placeholder: 'Number', explanation: T`«row» itself and the copy made by the slice.` },
        { question: T`What is «table[0]» after line 3?`, accept: ['[1, 2, 3]'], placeholder: '[...]', explanation: T`«table[0]» is an alias of «row».` },
        { question: T`What is «row» after line 4?`, accept: ['[1, 2, 3]'], placeholder: '[...]', explanation: T`The «8» went into the copy.` },
        { question: T`Check: is «table[2] is table[0]» true at the end? Answer «True» or «False».`, accept: ['True'], placeholder: 'True or False', explanation: T`Both places lead to the object of «row».` }
      ],
      completionMessage: 'Two rows, four ways to reach them. You kept them apart.'
    }],
    strategySelect: [
      { difficulty: 'medium', scenario: 'A list of settings changes during a run, and nobody knows which function does it.', options: ['Search for all lines that contain the name of the list', 'Find every function that receives the list, and look for operations that change it', 'Copy the list at the end of the program'], correctIndex: 1,
        explanation: 'The change can come through any alias, and parameters have other names.', wrongExplanations: { 0: 'Inside a function the list has the name of the parameter.', 2: 'By then the change has happened.' } },
      { difficulty: 'medium', scenario: T`You need a grid of $100$ rows, and each cell will change on its own.`, options: [T`«[[0] * 100] * 100»`, T`«[0] * 10000» and hope`, T`«[[0] * 100 for i in range(100)]»`], correctIndex: 2,
        explanation: 'Each round builds a row of its own.', wrongExplanations: { 0: 'This gives one row with a hundred arrows to it.', 1: T`One flat list can work, but then you must compute places such as «100 * r + c» yourself.` } }
    ],
    fadedExamples: [{
      difficulty: 'medium', problem: T`Predict the output: «a = [1]», «b = [a, a]», «b[0] = [7]», «b[1].append(4)», «print(a, b)».`,
      steps: [
        { given: T`At first both places of «b» lead to the list of «a».` },
        { prompt: T`What is «a» at the end?`, accept: ['[1, 4]'], explanation: T`«b[1]» still leads to the list of «a», which gets the «4».`, wrongHint: T`«b[0] = [7]» moves an arrow. Which object does «append» change?` },
        { prompt: T`What is «b» at the end?`, accept: ['[[7], [1, 4]]'], explanation: T`Place «0» leads to a new list, and place «1» to the list of «a».`, wrongHint: 'Write both inner lists between outer brackets.' }
      ],
      completionMessage: T`«b[0] = ...» moves an arrow inside the outer list. «b[1].append» changes the object at the end of an arrow.`
    }],
    flashCards: [
      { type: 'define', front: 'What is an alias?', back: 'A second way to reach the same object: another name, a parameter, or a place in a container.' },
      { type: 'contrast', front: 'Shallow or deep copy?', back: 'A shallow copy has a new outer object and shares the inner ones. A deep copy shares no mutable object.' },
      { type: 'why', front: T`Why is «def f(x, bag=[])» risky?`, back: 'The default list is built once, so all calls share it.' },
      { type: 'why', front: T`Why must you not remove items from a list inside a loop over it?`, back: 'The later items shift to the left while the position moves on, so the loop skips items.' }
    ],
    verificationHabits: [
      { check: 'Ask who else holds it', detail: 'Before a line that changes an object, name every other way to reach that object.' },
      { check: 'Test the argument afterwards', detail: 'In a test, check the result and also that the argument still has its old value, if the contract says so.' },
      { check: 'Watch for None', detail: T`If a list turns into «None», look for an assignment of «sort», «append», or «reverse».` }
    ],
    counterexamples: [
      { claim: T`«b = a[:]» protects «a» from every change through «b».`, breaks: T`With «a = [[1]]», the line «b[0].append(2)» still shows in «a».`, lesson: 'A slice copies one level.' },
      { claim: T`«x += y» is the same as «x = x + y».`, breaks: T`With «b = a» and lists, «a += [1]» changes «b» as well, and «a = a + [1]» does not.`, lesson: T`For mutable objects «+=» works in place.` }
    ]
  });

  /* ============================================================
     6. Dictionaries and Hashing
     ============================================================ */
  window.DeepenContent.addTopic('python', {
    id: 'dictionaries-hashing',
    title: 'Dictionaries and Hashing',
    description: 'Compute where to look instead of searching: the idea behind fast lookup.',
    intuitionLab: false,
    foundationRefs: [
      { moduleId: 'foundations', topicId: 'functions-as-maps', note: 'A dictionary is a finite map that you can store and change.' },
      { moduleId: 'foundations', topicId: 'set-theory', note: T`Python sets support union, intersection, and difference.` }
    ],
    prereqRecap: [
      { term: 'Mutable', definition: 'An object whose value can change, such as a list.' },
      { term: 'Remainder', definition: T`«n % 8» is always one of the numbers «0» to «7».` }
    ],
    hook: T`<div class="callout callout-puzzle"><h4>Puzzle: A Million Names, One Look</h4><p>A list holds a million names. To test whether one name is in it, Python compares up to a million entries. A set with the same names answers after about one comparison. It is no better sorted, and it does not guess. What does it do?</p></div>`,
    whyExists: { html: T`<p>Programs spend much of their time finding things: the price of an article, the visits of a page, the page for a word. A dictionary answers such questions in about the same time whether it holds ten entries or ten million. It is the most used data structure in Python, and the language itself keeps its names in dictionaries.</p>` },
    concept: { html: T`
      <h4>Keys and values</h4>
      <p>A dictionary maps <strong>keys</strong> to <strong>values</strong>. You ask with a key in square brackets.</p>«««
ages = {"Ada": 36, "Alan": 41}
ages["Grace"] = 85
print(ages["Alan"], len(ages), "Bob" in ages)
print(ages.get("Bob", 0))
»»»<p>This prints «41 3 False» and then «0». A missing key in brackets stops the program with a «KeyError». The method «get» returns a value of your choice instead.</p>
      <h4>Compute the place</h4>
      <p>Here is the trick. Keep a row of numbered <strong>buckets</strong>. For each key, compute a whole number from the key itself, its <strong>hash</strong>. The hash divided by the number of buckets leaves a remainder, and that is the bucket. To store a key, put it there. To find it, do the same calculation again and look in that one bucket.</p>
      <p>As a model that you can do by hand, let the hash of a word be the sum of the places of its letters in the alphabet. For «"fig"» this is $6 + 9 + 7 = 22$. With $4$ buckets, $22$ leaves the remainder $2$, so «"fig"» lives in bucket $2$. Nobody has to look at the other buckets, however full they are.</p>
      <h4>When two keys meet</h4>
      <p>Different keys can land in one bucket. This is a <strong>collision</strong>, and it is normal. The lookup then compares the few keys in that bucket with «==». A collision costs a little time and never gives a wrong answer.</p>
      <p>The time stays short only while the buckets stay nearly empty. So Python makes the table larger when it fills up, and sorts all keys into the new buckets. That is a lot of work, but it happens rarely. Doubling the table after $n$ insertions costs about $n$ steps, and the next $n$ insertions are free of it. Averaged over all insertions, each costs a fixed amount.</p>
      <h4>Why a key must not change</h4>
      <p>Suppose a list could be a key, and someone appended to it after it was stored. Its hash would change, the lookup would go to another bucket, and the entry could not be found although it is there. Python prevents this: a list as a key gives a «TypeError». Numbers, strings, and tuples of such objects are allowed.</p>
      <p>One rule must hold for every key type: <em>equal keys have equal hashes</em>. The opposite is not needed, and collisions are the proof.</p>
      <h4>Sets, and the art of the right key</h4>
      <p>A <strong>set</strong> is a dictionary with keys only. It answers "have I seen this?" and drops repeats. Many hard-looking tasks become short once you choose the right key. To count, map each item to its number so far. To group, map a property to the list of items that have it.</p>«««
groups = {}
for word in ["tea", "eat", "tan", "ate"]:
    key = "".join(sorted(word))
    groups.setdefault(key, []).append(word)
print(groups["aet"])
»»»<p>This prints «['tea', 'eat', 'ate']». Words with the same letters get the same key, so the dictionary groups them without comparing any two words directly.</p>` },
    definition: { html: T`<p>A hash function $h$ sends each key to an integer so that $k_1 = k_2$ implies $h(k_1) = h(k_2)$. A table with $m$ buckets stores the key $k$ in bucket $h(k) \bmod m$, or in a place found from it by a fixed rule. A lookup compares only the keys on that path.</p>` },
    formalDefinitions: [
      { term: 'Dictionary', symbol: T`«{"a": 1}»`, definition: 'A finite map from keys to values. Each key occurs once.' },
      { term: 'Hash', symbol: T`«hash(k)»`, definition: 'An integer computed from a key. Equal keys must have equal hashes.' },
      { term: 'Collision', symbol: T`$h(k_1) \equiv h(k_2) \pmod{m}$`, definition: 'Two different keys that lead to the same bucket. Comparing with == tells them apart.' },
      { term: 'Load', symbol: T`$\frac{n}{m}$`, definition: 'Entries per bucket. The table grows before this number gets large.' }
    ],
    examples: [{
      title: 'Two numbers with a given sum',
      problem: T`Does a list contain two entries, at different places, that add up to a target? Answer without testing every pair.`,
      steps: [
        { title: 'Turn the question round', content: T`For each «x», ask: did «target - x» come before?`, why: 'The partner of a number is known. It needs a lookup and no search.' },
        { title: 'Choose the structure', content: T`Keep a set «seen» of the numbers so far.`, why: 'A set answers "is it there?" in about one step.' },
        { title: 'State the invariant', content: T`«seen» holds exactly the items before the present one, and no two of them have the right sum.`, why: 'It says why no pair is missed: each pair is found when its second member arrives.' },
        { title: 'Write it', content: T`«««
def has_pair(items, target):
    seen = set()
    for x in items:
        if target - x in seen:
            return True
        seen.add(x)
    return False
»»»`, why: T`Ask before you add, so that a number is not paired with itself.` },
        { title: 'Compare the cost', content: T`For $10\,000$ items this takes $10\,000$ rounds. Testing all pairs takes about $50$ million.`, why: T`The number of pairs is $\frac{n(n-1)}{2}$.` }
      ]
    }],
    stuckGuide: { html: T`<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>Finish the sentence "for a given ... I want to know ...". The first gap is the key, and the second is the value.</li><li>Decide what a missing key means, and use «get» or test with «in».</li><li>State what the dictionary holds after the items seen so far.</li><li>If a list should be a key, turn it into a tuple.</li></ol></div>` },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        { title: 'Core Task', content: 'Explain how a dictionary finds a key without searching, and why its keys must not change.' },
        { title: 'Method', content: 'Hash the key, take the remainder for the number of buckets, compare the few keys in that bucket.' },
        { title: 'Contrasting / Limiting Case', content: 'If every key had the same hash, all keys would share one bucket, and a lookup would be as slow as in a list.' },
        { title: 'When This Method Fails', content: 'A dictionary cannot answer "which key comes next in order?" or "which key is closest?". Sorted data can.' }
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        { title: 'Expected chain length', content: T`Put $n$ keys into $m$ buckets, each independently and evenly at random. The number of keys in one bucket has mean $\frac{n}{m}$. So an unsuccessful lookup compares $\frac{n}{m}$ keys on average. If the table keeps $m$ at least as large as $n$, this is at most $1$ for every $n$.` },
        { title: 'Why growing is cheap on average', content: T`Start with one place and double when full. For $n$ insertions the copying steps add up to $1 + 2 + 4 + \cdots + 2^k$ with $2^k \lt n$, which is less than $2n$. So $n$ insertions cost less than $3n$ steps in total, which is a fixed amount for each.` },
        { title: 'Why equal keys need equal hashes', content: T`Suppose $k_1 = k_2$ but the hashes lead to different buckets. After storing under $k_1$, a lookup with $k_2$ searches the wrong bucket and reports a missing key. In Python «1 == 1.0» is «True», so both have the same hash, and «{1: "a"}[1.0]» gives «"a"».` }
      ]
    },
    cliffhanger: { question: 'A folder contains folders that contain folders. How do you write a loop when you do not know how deep it goes?', targetModuleId: 'python', targetTopicId: 'recursion-stack', label: 'Continue to Recursion and the Call Stack' },

    codeTasks: {
      explain: {
        prompt: 'Explain to a librarian how a dictionary finds an entry among a million in about one step.',
        points: ['The place is computed from the key itself. Nothing is searched.', 'Equal keys give the same number, so the lookup goes to the bucket where the entry was put.', 'Different keys can share a bucket, and then a comparison decides.', 'The table grows so that buckets stay nearly empty, and keys must not change after they are stored.']
      },
      tasks: [
        { title: 'Count the letters', prompt: T`Return a dictionary that maps each character of «text» to the number of times it occurs.`,
          starter: 'def counts(text):\n    result = {}\n    return result\n', tests: 'counts("") == {}\ncounts("aba") == {"a": 2, "b": 1}\nsum(counts("mississippi").values()) == 11\ncounts("mississippi")["s"] == 4',
          hint: T`«result.get(c, 0)» is the count so far.`, solution: 'def counts(text):\n    result = {}\n    for c in text:\n        result[c] = result.get(c, 0) + 1\n    return result\n',
          explanation: T`Invariant: «result» holds the counts of the characters seen so far. «get» with «0» treats a new character like one seen zero times.` },
        { title: 'First repeated item', prompt: T`Return the first item that has already occurred before, or «None». The last test is too large for a search through a list.`,
          starter: 'def first_repeat(items):\n    seen = []\n    for x in items:\n        if x in seen:\n            return x\n        seen.append(x)\n    return None\n', tests: 'first_repeat([3, 1, 4, 1, 3]) == 1\nfirst_repeat([1, 2, 3]) is None\nfirst_repeat([]) is None\nfirst_repeat(list(range(20000)) + [7]) == 7',
          hint: T`Only two lines have to change. A set is built with «set()» and grows with «add».`, solution: 'def first_repeat(items):\n    seen = set()\n    for x in items:\n        if x in seen:\n            return x\n        seen.add(x)\n    return None\n',
          explanation: T`The list version compares «x» with every earlier item. The set computes where to look. The logic stayed the same, and only the structure changed.` },
        { title: 'Build your own table', prompt: T`Complete a small hash table. «put» stores or replaces, and «get» returns the value or «None». Use «hash(key) % len(buckets)».`,
          starter: 'def new_table(size):\n    return [[] for i in range(size)]\n\ndef put(buckets, key, value):\n    pass\n\ndef get(buckets, key):\n    return None\n', tests: 't = new_table(4)\nput(t, "a", 1);\nput(t, "b", 2);\nput(t, "a", 5);\nget(t, "a") == 5\nget(t, "b") == 2\nget(t, "zzz") is None\nsum(len(b) for b in t) == 2',
          hint: T`Each bucket is a list of pairs «[key, value]». Look for the key there before you append.`, solution: 'def new_table(size):\n    return [[] for i in range(size)]\n\ndef put(buckets, key, value):\n    bucket = buckets[hash(key) % len(buckets)]\n    for pair in bucket:\n        if pair[0] == key:\n            pair[1] = value\n            return\n    bucket.append([key, value])\n\ndef get(buckets, key):\n    for k, value in buckets[hash(key) % len(buckets)]:\n        if k == key:\n            return value\n    return None\n',
          explanation: 'You have built the idea behind every dictionary. To improve it, count the entries and move them to twice as many buckets when there are more entries than buckets.' }
      ]
    },

    exercises: [
      { difficulty: 'easy', question: T`«d = {"x": 1}». What does «d["y"]» do?`, options: [T`It gives «None».`, T`It gives «0».`, T`It adds «"y"» to the dictionary.`, T`It stops with a «KeyError».`], correctIndex: 3, hint: '<p>Brackets insist on an answer.</p>', correctExplanation: T`Reading a missing key with brackets is an error. Use «d.get("y")» for «None».`,
        wrongExplanations: { 0: T`That is what «d.get("y")» gives.`, 1: T`That is what «d.get("y", 0)» gives.`, 2: T`Only an assignment such as «d["y"] = 2» adds a key.` } },
      { difficulty: 'easy', question: T`Which object can be a key of a dictionary?`, options: [T`«(2, 5)»`, T`«[2, 5]»`, T`«{2: 5}»`, T`«{2, 5}»`], correctIndex: 0, hint: '<p>Which of the four can never change?</p>', correctExplanation: 'A tuple of numbers is immutable, so its hash stays the same.',
        wrongExplanations: { 1: 'A list can change, and its hash would change with it.', 2: 'A dictionary can change.', 3: T`A set can change. Python has «frozenset» for this purpose.` } },
      { difficulty: 'medium', question: 'Two different keys fall into the same bucket. What happens?', options: ['The second key replaces the first.', T`The lookup compares the keys in that bucket with «==».`, T`Python reports an error.`, 'The lookup may return the wrong value.'], correctIndex: 1, hint: '<p>The bucket stores the keys along with the values.</p>', correctExplanation: 'The comparison finds the right entry, so a collision costs time only.',
        wrongExplanations: { 0: 'Only an equal key replaces an entry.', 2: 'Collisions are expected and handled.', 3: 'The stored key is compared before a value is returned.' } },
      { difficulty: 'medium', question: T`You must often ask whether an order number is among $500\,000$ known ones. What suits best?`, options: ['A list, in order of arrival', 'A string with all numbers', T`A set of the numbers`, 'A list of lists'], correctIndex: 2, hint: '<p>The question is "is it there?".</p>', correctExplanation: 'A set computes the place and needs about one comparison.',
        wrongExplanations: { 0: 'Each question would compare up to half a million entries.', 1: T`A search in the text is slow, and «12» would be found inside «3124».`, 3: 'This is still a search through all entries.' } },
      { difficulty: 'hard', question: T`Which rule must every hash function obey?`, options: ['Different keys have different hashes.', 'Equal keys have equal hashes.', 'Larger keys have larger hashes.', 'Hashes are always positive.'], correctIndex: 1, hint: '<p>What would go wrong when a key is looked up again?</p>', correctExplanation: 'The lookup must arrive at the bucket where an equal key was stored.',
        wrongExplanations: { 0: 'This is impossible when there are more keys than hash values. Collisions are allowed.', 2: 'Order plays no role in the choice of a bucket.', 3: 'The remainder turns any integer into a bucket number.' } }
    ],
    freeResponse: [
      { difficulty: 'easy', question: T`What does this program print?«««
d = {"a": 1, "b": 2}
d["a"] = 5
d["c"] = 7
print(len(d), d["a"])
»»»`, accept: ['3 5'], placeholder: 'Two numbers', hint: '<p>A key occurs only once.</p>', explanation: T`The first assignment replaces the value of «"a"». The second adds a key.` },
      { difficulty: 'easy', question: T`What does «print(len(set("banana")))» print?`, accept: [3], verify: () => new Set('banana').size, placeholder: 'Number', hint: '<p>A set keeps each letter once.</p>', explanation: T`The letters are «b», «a», and «n».` },
      { difficulty: 'easy', question: T`The hash of a word is the sum of the places of its letters in the alphabet. What is the hash of «"cab"»?`, accept: [6], verify: () => [...'cab'].reduce((s, c) => s + c.charCodeAt(0) - 96, 0), placeholder: 'Number', hint: T`<p>«a» has place $1$.</p>`, explanation: T`$3 + 1 + 2 = 6$.` },
      { difficulty: 'medium', question: T`With the letter sum as the hash and $8$ buckets, in which bucket does «"fig"» live?`, accept: [6], verify: () => (6 + 9 + 7) % 8, placeholder: 'Number from 0 to 7', hint: T`<p>The hash is $22$.</p>`, explanation: T`$22 = 2 \cdot 8 + 6$.` },
      { difficulty: 'medium', question: T`What does this program print?«««
count = {}
for c in "aabac":
    count[c] = count.get(c, 0) + 1
print(count)
»»»`, accept: ["{'a': 3, 'b': 1, 'c': 1}"], placeholder: "{'a': ...}", hint: '<p>A dictionary shows its keys in the order in which they arrived.</p>', explanation: T`«a» occurs three times, and «b» and «c» once each.` },
      { difficulty: 'medium', question: T`What does this program print?«««
a = {1, 2, 3, 4}
b = {3, 4, 5}
print(len(a & b), len(a | b), len(a - b))
»»»`, accept: ['2 5 2'], placeholder: 'Three numbers', hint: T`<p>«&» is the intersection, «|» the union, and «-» the difference.</p>`, explanation: T`Common: «3, 4». Together: «1» to «5». Only in «a»: «1, 2».` },
      { difficulty: 'medium', question: T`What does this program print?«««
price = {"tea": 3, "cake": 5}
total = 0
for item, n in [("tea", 2), ("cake", 1)]:
    total += price[item] * n
print(total)
»»»`, accept: [11], verify: () => 3 * 2 + 5, placeholder: 'Number', hint: '<p>Each round looks up one price.</p>', explanation: T`$2 \cdot 3 + 1 \cdot 5 = 11$.` },
      { difficulty: 'hard', question: T`A table holds $n = 1200$ keys in $m = 400$ buckets, spread evenly at random. How many keys does a bucket hold on average?`, accept: [3], verify: () => 1200 / 400, placeholder: 'Number', hint: '<p>Share the keys among the buckets.</p>', explanation: T`The load is $\frac{1200}{400} = 3$. A lookup for a missing key compares $3$ keys on average.` },
      { difficulty: 'hard', question: T`A table starts with $1$ place and doubles each time it is full. How many copying steps do $1000$ insertions cause in total?`, accept: [1023], verify: () => { let size = 1; let used = 0; let copies = 0; for (let i = 0; i < 1000; i++) { if (used === size) { copies += used; size *= 2; } used++; } return copies; }, placeholder: 'Number', hint: T`<p>Copies happen at sizes $1, 2, 4, \ldots, 512$.</p>`, explanation: T`$1 + 2 + 4 + \cdots + 512 = 1023$, which is about one step for each insertion.` }
    ],
    multiPart: [{
      difficulty: 'medium', question: T`Find two entries of «[8, 3, 11, 5]» that add to $14$, with a set of the numbers seen so far.`,
      parts: [
        { question: T`At «x = 8», which partner do you look for?`, accept: [6], verify: () => 14 - 8, placeholder: 'Number', explanation: T`$14 - 8 = 6$, which is not in the empty set. Then «8» is added.` },
        { question: T`At «x = 3», which partner do you look for?`, accept: [11], verify: () => 14 - 3, placeholder: 'Number', explanation: T`«11» has not been seen yet, so «3» is added.` },
        { question: T`How many numbers are in the set when «x = 11» arrives?`, accept: [2], verify: () => new Set([8, 3]).size, placeholder: 'Number', explanation: T`The set holds «8» and «3».` },
        { question: T`Which partner of «11» is found in the set?`, accept: [3], verify: () => 14 - 11, placeholder: 'Number', explanation: T`$14 - 11 = 3$ is there, so the answer is yes. Check: $3 + 11 = 14$.` }
      ],
      completionMessage: 'The pair was found when its second member arrived, as the invariant promised.'
    }],
    strategySelect: [
      { difficulty: 'medium', scenario: 'You have a list of 50 000 sales, each with a city and an amount. You want the total for each city.', options: ['For each city, go through all sales again', 'Sort the sales by amount', 'Go through the sales once and add to a dictionary with the city as the key'], correctIndex: 2,
        explanation: 'One pass is enough, because the dictionary finds the right total at once.', wrongExplanations: { 0: 'With 200 cities this takes 200 passes.', 1: 'This order does not bring the sales of one city together.' } },
      { difficulty: 'medium', scenario: 'You need all names between Karl and Lena in alphabetical order.', options: ['A sorted list', 'A dictionary with the names as keys', 'A set of the names'], correctIndex: 0,
        explanation: 'Neighbors in the alphabet are neighbors in a sorted list.', wrongExplanations: { 1: 'Hashes scatter the keys, so the dictionary knows nothing about neighbors.', 2: 'A set scatters its entries as well.' } }
    ],
    fadedExamples: [{
      difficulty: 'medium', problem: T`Store «"ace"» in a table with $5$ buckets, with the letter sum as the hash.`,
      steps: [
        { given: T`The letters «a», «c», «e» have the places $1$, $3$, $5$.` },
        { prompt: 'What is the hash?', accept: [9], explanation: T`$1 + 3 + 5 = 9$.`, wrongHint: 'Add the three places.' },
        { prompt: 'Which bucket is it?', accept: [4], explanation: T`$9 = 1 \cdot 5 + 4$.`, wrongHint: T`Take the remainder for the divisor $5$.` }
      ],
      completionMessage: 'A later lookup repeats the same two steps and arrives at the same bucket.'
    }],
    flashCards: [
      { type: 'how', front: 'How does a dictionary find a key?', back: 'It computes the hash, takes the remainder for the number of buckets, and compares the few keys there.' },
      { type: 'why', front: 'Why can a list not be a key?', back: 'It can change. Then its hash would change, and the entry could not be found again.' },
      { type: 'define', front: 'Which rule links equality and hashes?', back: 'Equal keys must have equal hashes. Different keys may share a hash.' },
      { type: 'how', front: T`How do you count items with a dictionary «d»?`, back: T`«d[x] = d.get(x, 0) + 1» for each item «x».` }
    ],
    verificationHabits: [
      { check: 'Say the sentence', detail: 'For a given key, the dictionary tells me this value. If you cannot fill both gaps, the design is not finished.' },
      { check: 'Test a missing key', detail: 'Decide what should happen, and write a test for it.' },
      { check: 'Add up the counts', detail: 'After counting, the values must add up to the number of items.' }
    ],
    counterexamples: [
      { claim: 'A good hash function has no collisions.', breaks: T`Nine keys in eight buckets must put two keys into one bucket.`, lesson: 'Collisions cannot be avoided. A good hash spreads the keys evenly.' },
      { claim: 'A dictionary is always the fastest choice.', breaks: T`Finding the smallest key means looking at every key, while a sorted list has it at place «0».`, lesson: 'A dictionary is fast for exact keys only.' }
    ]
  });
})();
