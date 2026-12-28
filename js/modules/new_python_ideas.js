/* Python from First Principles, topics 7 to 9: recursion, cost, and functions as values. See m_python.js for the code marks. */
(function () {
  'use strict';
  if (!window.DeepenContent || !window.PyText) return;
  const T = window.PyText.write;

  /* ============================================================
     7. Recursion and the Call Stack
     ============================================================ */
  window.DeepenContent.addTopic('python', {
    id: 'recursion-stack',
    title: 'Recursion and the Call Stack',
    description: 'Define functions recursively using a base case and inductive step, and trace active frames on the call stack.',
    intuitionLab: false,
    foundationRefs: [
      { moduleId: 'foundations', topicId: 'induction-recursion', note: 'A recursive function is right for the same reason that a proof by induction works.' },
      { moduleId: 'python', topicId: 'functions-frames', note: 'Each call has a frame of its own, also when a function calls itself.' }
    ],
    prereqRecap: [
      { term: 'Frame', definition: 'The private names of one call.' },
      { term: 'Contract', definition: 'What a function needs and what it gives, without a word about how.' }
    ],
    hook: T`<div class="callout callout-puzzle"><h4>Example: A Self-Referential Function</h4>«««
def total(items):
    if not items:
        return 0
    return items[0] + total(items[1:])

print(total([4, 1, 7]))
»»»<p>The function «total» calls «total» inside its own body, yet «total([4, 1, 7])» terminates and prints «12». Identify the mechanism that ends the sequence of calls.</p></div>`,
    whyExists: { html: T`<p>Hierarchical structures such as directories, arithmetic expressions, and trees contain substructures of the same type at arbitrary nesting depth. A fixed number of nested loops cannot traverse arbitrary depth, whereas a recursive function mirrors the inductive definition of the structure directly.</p>` },
    concept: { html: T`
      <h4>Base case and recursive step</h4>
      <p>Every recursive definition consists of two parts: the <strong>base case</strong> gives the result directly for the smallest input, and the <strong>recursive step</strong> constructs the result for a larger input from the result for a smaller input.</p>
      <p>For the sum of a list: the empty list has sum «0». Any other list has a first item and a rest, and its sum is the first item plus the sum of the rest. The rest is shorter, so after finitely many steps the list is empty. Therefore the call chain terminates for every finite list.</p>
      <h4>Trust the contract</h4>
      <p>Do not trace every nested call manually. Instead, verify a recursive function using its contract: assume that «total» returns the correct sum for every shorter list, and verify one level of the step. If the base case is correct and the step holds whenever the recursive call satisfies its contract, then the function is correct for all finite inputs by mathematical induction.</p>
      <h4>Where the calls wait</h4>
      <p>The call «total([4, 1, 7])» cannot finish until «total([1, 7])» has returned. So its frame stays and waits, with its own «items». The next call waits too. The waiting frames form the <strong>call stack</strong>: the newest call is on top, and it finishes first.</p>«««
def countdown(n):
    if n == 0:
        return
    print("in", n)
    countdown(n - 1)
    print("out", n)

countdown(3)
»»»<p>It prints «in 3», «in 2», «in 1», and then «out 1», «out 2», «out 3». The lines before the inner call run on the way down. The lines after it run on the way back, in the opposite order. Each frame remembers where it stopped and which «n» it had.</p>
      <p>Frames need memory, so Python stops with a «RecursionError» when about a thousand calls wait. A missing base case runs into this wall at once. For a long flat list a loop is the better tool.</p>
      <h4>Traversing nested lists</h4>
      <p>Consider a list that may contain nested lists to arbitrary depth, and compute the total count of numbers it contains.</p>«««
def count(item):
    if not isinstance(item, list):
        return 1
    return sum(count(part) for part in item)

print(count([1, [2, 3], [[4], 5]]))
»»»<p>A number counts as one. A list counts as much as its parts together. The two lines follow the two kinds of data, and the depth never appears.</p>
      <h4>One problem, two smaller ones</h4>
      <p>The Tower of Hanoi moves $n$ discs from one peg to another, one at a time, with never a larger disc on a smaller one. To move $n$ discs, first move the upper $n - 1$ out of the way, then move the largest, then move the $n - 1$ back on top. So the number of moves satisfies $M(0) = 0$ and $M(n) = 2M(n - 1) + 1$. This gives $M(n) = 2^n - 1$. The recursive function implements these three steps directly, generating the complete move sequence from the recurrence.</p>
      <h4>Doing the same work twice</h4>
      <p>«fib(n) = fib(n - 1) + fib(n - 2)» also makes two smaller calls, but here they overlap. «fib(5)» asks for «fib(3)» twice and for «fib(2)» three times. The number of calls grows like $1.6^n$. The cure is to remember each result the first time. This is called <strong>memoization</strong>, and it brings the number of calls down to about $2n$.</p>` },
    definition: { html: T`<p>A function is defined recursively if its body calls it on a smaller problem. "Smaller" is measured by a whole number that is never negative and falls with every such call, such as the length of a list. Each chain of calls then reaches a base case, which is answered without a further call.</p>` },
    formalDefinitions: [
      { term: 'Base case', symbol: T`«if not items: return 0»`, definition: 'An input that the function answers directly.' },
      { term: 'Recursive step', symbol: T`«items[0] + total(items[1:])»`, definition: 'The rule that builds the answer from answers to smaller problems.' },
      { term: 'Call stack', symbol: 'last in, first out', definition: 'The frames of all calls that have begun and not yet finished. The newest finishes first.' },
      { term: 'Memoization', symbol: T`«memo[n] = result»`, definition: 'Storing the result for each argument, so that every subproblem is solved once.' }
    ],
    examples: [{
      title: 'All orders of a word',
      problem: T`Return every arrangement of the letters of a word with different letters.`,
      steps: [
        { title: 'Smallest case', content: T`The empty word has one arrangement: the empty word. So return «[""]».`, why: T`An empty list would mean "no arrangement at all", and then every larger answer would be empty too.` },
        { title: 'Trust the smaller call', content: T`Suppose «orders» gives all arrangements of any shorter word.`, why: 'This is the contract. We do not look inside.' },
        { title: 'Step', content: T`Each arrangement begins with one of the letters. For each letter «c» at place «i», put it in front of every arrangement of «word[:i] + word[i+1:]».`, why: 'Every arrangement has exactly one first letter, so none is missed and none appears twice.' },
        { title: 'Count as a check', content: T`Three letters give $3 \cdot 2 \cdot 1 \cdot 1 = 6$ arrangements.`, why: T`The number satisfies $A(n) = n \cdot A(n-1)$ with $A(0) = 1$, which is $n!$.` }
      ]
    }],
    stuckGuide: { html: T`<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>Write the contract in one sentence.</li><li>Answer the smallest input by hand.</li><li>Assume the recursive call returns the correct answer for the smaller input, and write the remaining step needed to produce the full answer.</li><li>Name the number that shrinks.</li><li>Test the smallest case, then the next one.</li></ol></div>` },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        { title: 'Core Task', content: 'Explain why a function may call itself, why it ends, and why its answer is right.' },
        { title: 'Method', content: 'Contract, base case, smaller problem, combination. Check one level and trust the rest.' },
        { title: 'Contrasting / Limiting Case', content: T`A loop with a total and a recursion with a waiting addition do the same work. The loop keeps one frame, and the recursion keeps one for each item.` },
        { title: 'When This Method Fails', content: 'It fails when the problem does not shrink, when subproblems repeat without being remembered, or when the depth passes about a thousand.' }
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        { title: 'Correctness by induction', content: T`Let $P(n)$ mean: «total» returns the sum of every list of length $n$. $P(0)$ holds by the base case. Assume $P(n)$. A list of length $n + 1$ has a first item $x$ and a rest of length $n$. The inner call returns the sum of the rest by $P(n)$, and adding $x$ gives the sum of the whole. So $P(n + 1)$ holds.` },
        { title: 'Counting the calls of fib', content: T`Let $C(n)$ be the number of calls for «fib(n)», with $C(0) = C(1) = 1$ and $C(n) = 1 + C(n-1) + C(n-2)$. Then $C(n) + 1$ satisfies the Fibonacci rule, and $C(n) = 2F(n+1) - 1$. For $n = 30$ this is $2\,692\,537$ calls.` },
        { title: 'The moves of Hanoi', content: T`From $M(n) = 2M(n-1) + 1$ we get $M(n) + 1 = 2(M(n-1) + 1)$. So $M(n) + 1$ doubles each time and starts at $1$. That gives $M(n) = 2^n - 1$. No method is faster: before the largest disc can move, all others must stand on the third peg, and afterwards they must move again.` }
      ]
    },
    cliffhanger: { question: 'How can the asymptotic step count of a program be analyzed from its code before execution?', targetModuleId: 'python', targetTopicId: 'counting-cost', label: 'Continue to Counting the Cost' },

    codeTasks: {
      explain: {
        prompt: T`Explain why a function may call itself without going round in a circle, and why you may trust the inner call while you write the outer one.`,
        points: ['There is a base case, which is answered without a further call.', 'Every inner call gets a smaller problem, and it cannot shrink forever.', 'Each call has its own frame, and the waiting frames form a stack.', 'If the base case and one step are right, all cases are right. This is induction.']
      },
      tasks: [
        { title: 'Flatten a nested list', prompt: T`Return a flat list with all items of a list that may contain lists to any depth, in the same order.`,
          starter: 'def flatten(items):\n    result = []\n    for item in items:\n        result.append(item)\n    return result\n', tests: 'flatten([]) == []\nflatten([1, [2, 3]]) == [1, 2, 3]\nflatten([[[1]], 2, [3, [4, [5]]]]) == [1, 2, 3, 4, 5]',
          hint: T`Test with «isinstance(item, list)». For a list, «extend» the result by its flat version.`, solution: 'def flatten(items):\n    result = []\n    for item in items:\n        if isinstance(item, list):\n            result.extend(flatten(item))\n        else:\n            result.append(item)\n    return result\n',
          explanation: 'The loop handles one level, and the recursion handles the depth. An item that is no list is the base case.' },
        { title: 'All subsets', prompt: T`Return a list of all subsets of «items», each as a list that keeps the order of the items. The order of the subsets does not matter.`,
          starter: 'def subsets(items):\n    return []\n', tests: 'subsets([]) == [[]]\nsorted(subsets([1, 2])) == [[], [1], [1, 2], [2]]\nlen(subsets([1, 2, 3, 4, 5])) == 32\nsorted(subsets(["a"])) == [[], ["a"]]',
          hint: 'Partition the subsets into those that omit the first item and those that include it; both groups are formed from the subsets of items[1:].', solution: 'def subsets(items):\n    if not items:\n        return [[]]\n    first = items[0]\n    rest = subsets(items[1:])\n    return rest + [[first] + s for s in rest]\n',
          explanation: T`The subsets of the rest appear twice, once without and once with the first item. So their number doubles with each item: $2^n$.` },
        { title: 'Improve: remember results', prompt: T`This function counts the ways to climb «n» stairs with steps of one or two. Give it a memory so that «ways(90)» finishes.`,
          starter: 'def ways(n):\n    if n <= 1:\n        return 1\n    return ways(n - 1) + ways(n - 2)\n', tests: 'ways(1) == 1\nways(4) == 5\nways(10) == 89\nways(90) == 4660046610375530309',
          hint: T`Keep a dictionary from «n» to the result. Look there first, and store before you return.`, solution: 'memo = {}\n\ndef ways(n):\n    if n <= 1:\n        return 1\n    if n not in memo:\n        memo[n] = ways(n - 1) + ways(n - 2)\n    return memo[n]\n',
          explanation: T`Each «n» is worked out once, so about $180$ calls replace more than $10^{18}$. A loop that keeps the last two numbers would do as well.` }
      ]
    },

    exercises: [
      { difficulty: 'easy', question: 'What does a recursive function need so that it ends?', options: ['A loop inside', T`A base case that every chain of calls reaches`, T`A «return» in the first line`, 'At most ten calls'], correctIndex: 1, hint: '<p>What happens when the problem cannot shrink any more?</p>', correctExplanation: 'The problem shrinks with each call until the base case answers it directly.',
        wrongExplanations: { 0: T`«total» in the puzzle has no loop and ends.`, 2: 'The position of the line does not matter, as long as the base case is tested before the inner call.', 3: 'The number of calls may be large. It only has to be finite.' } },
      { difficulty: 'easy', question: T`What does this program print?«««
def f(n):
    if n == 0:
        return 0
    return n + f(n - 1)

print(f(4))
»»»`, options: [T`«4»`, T`«24»`, T`«10»`, 'It never ends.'], correctIndex: 2, hint: '<p>Write out the sum that the calls build.</p>', correctExplanation: T`$4 + 3 + 2 + 1 + 0 = 10$.`,
        wrongExplanations: { 0: 'This ignores the results of the inner calls.', 1: T`This is the product $4 \cdot 3 \cdot 2 \cdot 1$. The function adds.`, 3: T`«n» falls by one each time and reaches «0».` } },
      { difficulty: 'medium', question: T`What happens with «f(-1)» for the function «def f(n): return 0 if n == 0 else 1 + f(n - 1)»?`, options: [T`It returns «0».`, T`It returns «-1».`, T`It returns «1».`, T`It stops with a «RecursionError».`], correctIndex: 3, hint: T`<p>Does «n» ever reach «0»?</p>`, correctExplanation: T`«n» goes $-1, -2, -3, \ldots$ and never meets the base case.`,
        wrongExplanations: { 0: T`Only «n == 0» gives «0» directly.`, 1: 'No call ever returns, so there is no result.', 2: 'The first call waits for the second, which waits for the third, without end.' } },
      { difficulty: 'medium', question: T`What does this program print?«««
def show(n):
    if n > 0:
        show(n - 1)
        print(n, end=" ")

show(3)
»»»`, options: [T`«1 2 3»`, T`«3 2 1»`, T`«3»`, T`«0 1 2 3»`], correctIndex: 0, hint: T`<p>Is «print» reached on the way down or on the way back?</p>`, correctExplanation: 'Each call prints after its inner call has finished, so the innermost prints first.',
        wrongExplanations: { 1: T`That happens when «print» stands before the inner call.`, 2: 'The inner calls print as well.', 3: T`For «0» the condition is false, so nothing is printed.` } },
      { difficulty: 'hard', question: T`A student writes «return total(items[1:]) + total(items[1:])» to double the sum of the rest. What is the main problem?`, options: ['The result is wrong.', 'Python forbids two inner calls.', 'The number of calls doubles with each item.', 'The base case is never reached.'], correctIndex: 2, hint: T`<p>Let $C(n)$ be the number of calls for $n$ items.</p>`, correctExplanation: T`$C(n) = 1 + 2C(n-1)$ gives $2^{n+1} - 1$ calls. One call and «2 *» would do.`,
        wrongExplanations: { 0: 'Both calls give the same right number, so the sum of the two is right.', 1: 'The Tower of Hanoi uses two inner calls too.', 3: 'The list still gets shorter in every call.' } }
    ],
    freeResponse: [
      { difficulty: 'easy', question: T`What does this program print?«««
def f(n):
    if n <= 1:
        return 1
    return n * f(n - 1)

print(f(5))
»»»`, accept: [120], verify: () => [1, 2, 3, 4, 5].reduce((a, b) => a * b), placeholder: 'Number', hint: '<p>Write the product that the calls build.</p>', explanation: T`$5 \cdot 4 \cdot 3 \cdot 2 \cdot 1 = 120$.` },
      { difficulty: 'easy', question: T`How many calls of «f» does «f(5)» cause in total, if «f(n)» calls «f(n - 1)» and stops at «f(0)»?`, accept: [6], verify: () => [5, 4, 3, 2, 1, 0].length, placeholder: 'Number', hint: '<p>Count the base case too.</p>', explanation: T`The arguments are $5, 4, 3, 2, 1, 0$.` },
      { difficulty: 'easy', question: T`What does this program print?«««
def f(s):
    if s == "":
        return ""
    return f(s[1:]) + s[0]

print(f("abc"))
»»»`, accept: ['cba'], placeholder: 'Text', hint: '<p>The first letter goes to the end.</p>', explanation: 'The reversed rest, followed by the first letter, is the reversed word.' },
      { difficulty: 'medium', question: T`What does this program print?«««
def f(n):
    if n < 10:
        return 1
    return 1 + f(n // 10)

print(f(70245))
»»»`, accept: [5], verify: () => String(70245).length, placeholder: 'Number', hint: T`<p>What does «// 10» remove?</p>`, explanation: 'Each step removes one digit, so the function counts digits.' },
      { difficulty: 'medium', question: T`How many moves does the Tower of Hanoi need for $6$ discs?`, accept: [63], verify: () => { let m = 0; for (let i = 0; i < 6; i++) m = 2 * m + 1; return m; }, placeholder: 'Number', hint: T`<p>Use $M(n) = 2M(n-1) + 1$.</p>`, explanation: T`$1, 3, 7, 15, 31, 63$, which is $2^6 - 1$.` },
      { difficulty: 'medium', question: T`What does this program print?«««
def depth(x):
    if not isinstance(x, list):
        return 0
    return 1 + max([depth(p) for p in x] + [0])

print(depth([1, [2, [3]], []]))
»»»`, accept: [3], verify: () => { const d = x => (Array.isArray(x) ? 1 + Math.max(0, ...x.map(d)) : 0); return d([1, [2, [3]], []]); }, placeholder: 'Number', hint: '<p>How many brackets stand around the 3?</p>', explanation: T`The number «3» lies inside three lists.` },
      { difficulty: 'medium', question: T`How many arrangements does a word with $5$ different letters have?`, accept: [120], verify: () => { let a = 1; for (let n = 1; n <= 5; n++) a *= n; return a; }, placeholder: 'Number', hint: T`<p>$A(n) = n \cdot A(n - 1)$.</p>`, explanation: T`$5! = 120$.` },
      { difficulty: 'hard', question: T`How many calls does «fib(6)» cause, if «fib(0)» and «fib(1)» answer directly and nothing is remembered?`, accept: [25], verify: () => { const c = n => (n < 2 ? 1 : 1 + c(n - 1) + c(n - 2)); return c(6); }, placeholder: 'Number', hint: T`<p>$C(n) = 1 + C(n-1) + C(n-2)$ with $C(0) = C(1) = 1$.</p>`, explanation: T`$1, 1, 3, 5, 9, 15, 25$.` },
      { difficulty: 'hard', question: T`What does this program print?«««
def f(a, b):
    if b == 0:
        return 0
    if b % 2 == 0:
        return f(a + a, b // 2)
    return a + f(a, b - 1)

print(f(9, 12))
»»»`, accept: [108], verify: () => 9 * 12, placeholder: 'Number', hint: T`<p>Which quantity do both steps keep: $a + b$, $a \cdot b$, or $a^b$?</p>`, explanation: T`Every step keeps the value $a \cdot b$ of the whole. So the result is $9 \cdot 12 = 108$.` }
    ],
    multiPart: [{
      difficulty: 'medium', question: T`Work out «total([4, 1, 7])» for the function of the puzzle, and watch the stack.`,
      parts: [
        { question: 'How many calls are waiting or running when the base case is reached?', accept: [4], verify: () => [3, 2, 1, 0].length, placeholder: 'Number', explanation: 'The lists have lengths 3, 2, 1, and 0.' },
        { question: T`What does the call with «[7]» return?`, accept: [7], verify: () => 7 + 0, placeholder: 'Number', explanation: T`$7 + 0 = 7$.` },
        { question: T`What does the call with «[1, 7]» return?`, accept: [8], verify: () => 1 + 7, placeholder: 'Number', explanation: T`$1 + 7 = 8$.` },
        { question: 'What does the first call return?', accept: [12], verify: () => [4, 1, 7].reduce((a, b) => a + b), placeholder: 'Number', explanation: T`$4 + 8 = 12$, the sum of the list.` }
      ],
      completionMessage: 'The additions happen on the way back, from the last frame to the first.'
    }],
    strategySelect: [
      { difficulty: 'medium', scenario: 'You want the total size of all files in a folder that may contain folders at any depth.', options: ['One loop inside another', 'A function that adds the files and calls itself for each inner folder', 'A list with a thousand loops'], correctIndex: 1,
        explanation: 'The program follows the shape of the data, so the depth does not matter.', wrongExplanations: { 0: 'Two loops cover two levels only.', 2: 'You would still have to know a limit for the depth.' } },
      { difficulty: 'medium', scenario: T`You want the sum of a plain list with $100\,000$ numbers.`, options: [T`A recursion on «items[1:]»`, 'A recursion with a memory', 'A loop with a total'], correctIndex: 2,
        explanation: 'The data is flat, so a loop with one frame is enough.', wrongExplanations: { 0: 'The depth passes the limit of about a thousand calls, and each slice copies the rest of the list.', 1: 'No subproblem repeats, so a memory saves nothing.' } }
    ],
    fadedExamples: [{
      difficulty: 'medium', problem: T`Count the ways to climb $5$ stairs with steps of one or two.`,
      steps: [
        { given: T`The last step is a single or a double one, so $W(n) = W(n-1) + W(n-2)$ with $W(0) = W(1) = 1$.` },
        { prompt: T`What is $W(3)$?`, accept: [3], explanation: T`$W(2) = 2$, so $W(3) = 2 + 1 = 3$.`, wrongHint: T`Work out $W(2)$ first.` },
        { prompt: T`What is $W(5)$?`, accept: [8], explanation: T`$W(4) = 3 + 2 = 5$, and $W(5) = 5 + 3 = 8$.`, wrongHint: T`You need $W(4)$ and $W(3)$.` }
      ],
      completionMessage: 'Computing values bottom-up reuses each subproblem result without recomputing it, achieving the same effect as memoization.'
    }],
    stepBuilder: [{
      difficulty: 'medium', question: T`Order what happens for «total([5])» in the puzzle.`,
      steps: [{ content: T`The call with «[5]» gets a frame and finds that the list is not empty.` }, { content: T`It calls «total([])» and waits.` }, { content: T`The call with «[]» returns «0», and its frame disappears.` }, { content: T`The first call adds «5 + 0» and returns «5».` }],
      explanation: 'The newest frame finishes first.'
    }],
    flashCards: [
      { type: 'define', front: 'Which two parts does every recursive function have?', back: 'A base case that it answers directly, and a step that uses the answer for a smaller problem.' },
      { type: 'why', front: 'Why may you trust the inner call?', back: 'By induction: if the base case is right and each step is right whenever the smaller call is, then all are right.' },
      { type: 'define', front: 'What is the call stack?', back: 'The frames of all calls that have begun and not finished. The newest finishes first.' },
      { type: 'how', front: 'How do you stop a recursion from solving the same problem again and again?', back: 'Store each result in a dictionary, and look there first.' }
    ],
    verificationHabits: [
      { check: 'Test the base case', detail: 'Call the function with the smallest input before anything else.' },
      { check: 'Point to the shrinking number', detail: 'Say which quantity falls in each inner call and why it cannot fall forever.' },
      { check: 'Count the calls', detail: 'Write the rule for the number of calls. If it has two terms, look for repeated work.' }
    ],
    counterexamples: [
      { claim: 'Recursion is always slower than a loop.', breaks: 'Fast power by halving, written as a recursion, needs about 20 calls for an exponent of a million. A plain loop needs a million rounds.', lesson: 'The number of steps matters far more than the form.' },
      { claim: 'Any function with a base case ends.', breaks: T`«def f(n): return 0 if n == 0 else f(n - 2)» never ends for «f(5)».`, lesson: 'Every chain of calls must reach the base case.' }
    ]
  });

  /* ============================================================
     8. Counting the Cost
     ============================================================ */
  window.DeepenContent.addTopic('python', {
    id: 'counting-cost',
    title: 'Counting the Cost',
    description: 'Predict how the running time grows before you run anything.',
    intuitionLab: false,
    foundationRefs: [
      { moduleId: 'precalculus', topicId: 'exponentials-logarithms', note: 'The number of halvings of n down to 1 is a logarithm.' },
      { moduleId: 'python', topicId: 'control-invariants', note: 'The number of rounds of a loop is the first thing to count.' }
    ],
    prereqRecap: [
      { term: 'Logarithm to base 2', definition: T`$\log_2 n$ is the exponent $k$ with $2^k = n$. For example, $\log_2 1024 = 10$.` },
      { term: 'Half-open range', definition: T`«range(a, b)» has «b - a» numbers.` }
    ],
    hook: T`<div class="callout callout-puzzle"><h4>Puzzle: The Faster Computer Loses</h4><p>A fast computer does a billion steps each second and runs a program that takes $n^2$ steps. An old one does a million steps each second and runs a program that takes $20n$ steps. Both process $n = 1\,000\,000$ items. Which one finishes first, and by how much?</p></div>`,
    whyExists: { html: T`<p>An algorithm that finishes quickly on ten items can become impractical on a million. Faster hardware improves runtime by a constant factor, whereas an algorithm with a lower asymptotic growth rate scales to large inputs. Counting elementary operations from the code estimates growth rate before running the program.</p>` },
    concept: { html: T`
      <h4>Counting elementary steps</h4>
      <p>Wall-clock time depends on the hardware, system load, and Python version, whereas the count of elementary steps depends only on the algorithm and the input. Complexity analysis measures how this step count grows as a function of the input size $n$.</p>
      <h4>The puzzle, solved</h4>
      <p>The fast computer needs $\frac{10^{12}}{10^9} = 1000$ seconds, about seventeen minutes. The old one needs $\frac{2 \cdot 10^7}{10^6} = 20$ seconds. Growth beats speed as soon as the input is large enough.</p>
      <h4>Reading the growth off a program</h4>
      <p>Follow the structure. Steps one after another add. A loop multiplies its body by the number of rounds.</p>«««
def has_pair(items, target):
    n = len(items)
    for i in range(n):
        for j in range(i + 1, n):
            if items[i] + items[j] == target:
                return True
    return False
»»»<p>If no pair fits, the inner comparison runs $(n-1) + (n-2) + \cdots + 0 = \frac{n(n-1)}{2}$ times. For large $n$ this is close to $\frac{n^2}{2}$. When $n$ doubles, the work grows by a factor of four. This quadratic scaling determines the growth class; the constant factor $\frac{1}{2}$ and the cost of one comparison do not affect it.</p>
      <h4>Big O</h4>
      <p>We write $O(n^2)$ and say "of order n squared". It means: from some size on, the count stays below a fixed multiple of $n^2$. Constants and smaller terms drop out. $3n^2 + 100n$ and $\frac{n(n-1)}{2}$ are both $O(n^2)$.</p>
      <p>Five kinds of growth cover most programs. For $n = 1\,000\,000$:</p>
      <ul><li>$O(1)$, a dictionary lookup on average: about $1$ step</li><li>$O(\log n)$, halving: about $20$</li><li>$O(n)$, one pass: $1\,000\,000$</li><li>$O(n \log n)$, sorting: about $20\,000\,000$</li><li>$O(n^2)$, all pairs: $1\,000\,000\,000\,000$</li></ul>
      <p>Beyond these lies $2^n$. It passes a billion at $n = 30$ and is out of reach at $n = 100$ for any computer that we can build.</p>
      <h4>Binary search</h4>
      <p>In a sorted list you can find an item by looking at the middle. If it is too small, the wanted item lies to the right, and otherwise to the left. One look removes half of the list. A million items need at most $20$ looks, and a billion need $30$.</p>«««
def find(items, wanted):
    lo = 0
    hi = len(items)
    while lo < hi:
        mid = (lo + hi) // 2
        if items[mid] < wanted:
            lo = mid + 1
        else:
            hi = mid
    return lo
»»»<p>The invariant makes it safe: every item before «lo» is smaller than «wanted», and every item from «hi» on is at least as large. When «lo» and «hi» meet, «lo» is the first place where «wanted» could stand.</p>
      <h4>Hidden loops</h4>
      <p>A short line can hide a loop. «x in items» walks through a list. So does «items.insert(0, x)», which moves every item. «items[1:]» copies. Inside a loop over $n$ items each of these turns $O(n)$ into $O(n^2)$. In contrast, «x in some_set», «d[key]», and «items.append(x)» take a fixed amount of work on average.</p>
      <h4>Paying with memory</h4>
      <p>The pair problem can be solved in one pass with a set of the numbers seen so far. The time falls from $O(n^2)$ to $O(n)$, and the price is a set with up to $n$ entries. Memory in exchange for time is the most common trade in programming. Memoization is the same trade.</p>` },
    definition: { html: T`<p>Let $T(n)$ be the largest number of steps for inputs of size $n$. We write $T(n) = O(g(n))$ if there are numbers $c$ and $N$ such that $T(n) \le c \cdot g(n)$ for all $n \ge N$.</p>` },
    formalDefinitions: [
      { term: 'Order of growth', symbol: T`$T(n) = O(g(n))$`, definition: T`From some size on, $T(n)$ stays below a fixed multiple of $g(n)$.` },
      { term: 'Worst case and average case', symbol: T`$\max$, mean`, definition: 'The largest count over all inputs of a size, or the mean over a stated distribution of inputs.' },
      { term: 'Binary search', symbol: T`$O(\log n)$`, definition: 'Finding a place in sorted data by halving the interval that can still contain it.' }
    ],
    examples: [{
      title: 'Which version can handle a million items?',
      problem: T`One function removes repeats with «if x not in result: result.append(x)», where «result» is a list. Another uses a set for the test. Compare them for $n = 1\,000\,000$ different items.`,
      steps: [
        { title: 'Find the hidden loop', content: T`«x not in result» compares «x» with up to all entries of the list.`, why: 'A list has no other way to answer.' },
        { title: 'Count', content: T`With all items different, this gives $0 + 1 + \cdots + (n - 1) = \frac{n(n-1)}{2} \approx 5 \cdot 10^{11}$ comparisons.`, why: 'The list grows by one in each round.' },
        { title: 'Compare', content: T`A set answers in about one step, so the second version takes about $n = 10^6$ lookups.`, why: 'The place is computed from the item.' },
        { title: 'Put it in time', content: T`At $5 \cdot 10^7$ steps each second, that is about $10\,000$ seconds against a fraction of a second.`, why: 'The assumed speed is rough, and the conclusion does not depend on it.' }
      ]
    }],
    stuckGuide: { html: T`<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>Say what $n$ is.</li><li>Find the line that runs most often.</li><li>Count how often it runs for $n$, as a sum if needed.</li><li>Look for hidden loops in «in», slices, and calls.</li><li>Ask by which factor the count grows when $n$ doubles.</li></ol></div>` },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        { title: 'Core Task', content: 'Explain why the order of growth matters more than the speed of the computer, with numbers.' },
        { title: 'Method', content: 'Name n, find the busiest line, count its runs, keep the fastest growing term, and drop its constant.' },
        { title: 'Contrasting / Limiting Case', content: T`For small inputs, a method with $n^2$ steps can beat one with $100n$. They meet at $n = 100$.` },
        { title: 'When This Method Fails', content: 'Order of growth does not tell seconds, and it hides constants. When two methods have the same order, you must measure.' }
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        { title: 'Why halving gives a logarithm', content: T`The interval has length $n$ at first. Each look leaves at most half of it. After $k$ looks at most $\frac{n}{2^k}$ places remain. This is below $1$ once $2^k \gt n$, so $\lfloor \log_2 n \rfloor + 1$ looks are always enough.` },
        { title: 'Why sorting by comparisons needs n log n', content: T`Each comparison has two outcomes, so $k$ comparisons can tell apart at most $2^k$ cases. There are $n!$ orders of $n$ items, and each needs a different treatment. So $2^k \ge n!$, which gives $k \ge \log_2 n!$. At least half of the factors of $n!$ are $\frac{n}{2}$ or more, so $\log_2 n! \ge \frac{n}{2} \log_2 \frac{n}{2}$.` },
        { title: 'Why merging reaches it', content: T`Split the list in halves, sort each, and merge them in $n$ steps. Then $S(n) = 2S\left(\frac{n}{2}\right) + n$. The halving has $\log_2 n$ levels, and all merges of one level together take $n$ steps, so $S(n) = n \log_2 n$ for powers of two, not counting the smallest pieces.` }
      ]
    },
    cliffhanger: { question: T`How can a program pass functions as values and wrap an existing function to modify or instrument its behavior without editing its body?`, targetModuleId: 'python', targetTopicId: 'closures', label: 'Continue to Functions as Values and Closures' },

    codeTasks: {
      explain: {
        prompt: 'A friend wants to buy a faster computer because a program that compares all pairs takes a day. Explain why that will not help for long, and what could.',
        points: [T`The number of pairs grows like $n^2$. Twice the data means four times the work.`, 'A computer that is four times as fast only pays for one doubling.', 'A method with another order of growth changes the picture.', 'A set of the items seen so far can often replace the inner loop, at the price of memory.']
      },
      tasks: [
        { title: 'Where does it belong?', prompt: T`«items» is sorted. Return the number of entries that are smaller than «limit», without looking at all of them.`,
          starter: 'def below(items, limit):\n    count = 0\n    for x in items:\n        if x < limit:\n            count += 1\n    return count\n', tests: 'below([], 5) == 0\nbelow([1, 3, 3, 8], 3) == 1\nbelow([1, 3, 3, 8], 9) == 4\nbelow(range(10 ** 12), 123456789) == 123456789',
          hint: T`The number of smaller entries is the first place that holds no smaller entry. Halve the interval from «lo» to «hi».`, solution: 'def below(items, limit):\n    lo = 0\n    hi = len(items)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if items[mid] < limit:\n            lo = mid + 1\n        else:\n            hi = mid\n    return lo\n',
          explanation: T`A range answers «items[mid]» without storing its numbers, so the last test has a trillion entries. Forty looks are enough.` },
        { title: 'Merge two sorted lists', prompt: T`Return one sorted list with all entries of the sorted lists «a» and «b», in one pass and without «sort» or «sorted».`,
          starter: 'def merge(a, b):\n    return a + b\n', tests: 'merge([], []) == []\nmerge([1, 4], [2, 3, 9]) == [1, 2, 3, 4, 9]\nmerge([5], []) == [5]\nmerge([1, 1], [1]) == [1, 1, 1]',
          hint: 'Keep one position for each list. Take the smaller of the two items there. When one list is used up, add the rest of the other.', solution: 'def merge(a, b):\n    result = []\n    i = 0\n    j = 0\n    while i < len(a) and j < len(b):\n        if a[i] <= b[j]:\n            result.append(a[i])\n            i += 1\n        else:\n            result.append(b[j])\n            j += 1\n    return result + a[i:] + b[j:]\n',
          explanation: T`Invariant: «result» holds the «i + j» smallest entries in order. Each round moves one entry, so the work is «len(a) + len(b)».` },
        { title: 'Improve: the best stretch', prompt: T`Find the largest sum of a run of neighbors in a list with at least one number. This version tries all runs. Do it in one pass.`,
          starter: 'def best_run(items):\n    best = items[0]\n    for i in range(len(items)):\n        total = 0\n        for j in range(i, len(items)):\n            total += items[j]\n            best = max(best, total)\n    return best\n', tests: 'best_run([2, -5, 3, 4, -1]) == 7\nbest_run([-3, -1, -2]) == -1\nbest_run([1, 2, 3]) == 6\nbest_run([1, -1] * 5000 + [5]) == 5',
          hint: T`Ask for the best run that ends at the present item. It is the item alone, or the item joined to the best run that ended just before it.`, solution: 'def best_run(items):\n    ending_here = items[0]\n    best = items[0]\n    for x in items[1:]:\n        ending_here = max(x, ending_here + x)\n        best = max(best, ending_here)\n    return best\n',
          explanation: T`Two invariants do the work: «ending_here» is the best run that ends at the present item, and «best» is the best run so far. The cost falls from $O(n^2)$ to $O(n)$.` }
      ]
    },

    exercises: [
      { difficulty: 'easy', question: T`A program takes $n^2$ steps. By which factor does the work grow when $n$ grows from $100$ to $300$?`, options: [T`$3$`, T`$9$`, T`$6$`, T`$200$`], correctIndex: 1, hint: T`<p>Compare $300^2$ with $100^2$.</p>`, correctExplanation: T`$\left(\frac{300}{100}\right)^2 = 9$.`,
        wrongExplanations: { 0: T`This would hold for a program with $n$ steps.`, 2: T`Multiplying the factor by $2$ gives $6$, whereas squaring the scale factor $3$ gives $9$.`, 3: 'This is the difference of the sizes, and no factor.' } },
      { difficulty: 'easy', question: T`Which term decides the growth of $5n^2 + 1000n + 7$ for large $n$?`, options: [T`$1000n$, because $1000$ is the largest coefficient`, T`$7$, because it is always there`, T`$5n^2$`, 'All three equally'], correctIndex: 2, hint: T`<p>Try $n = 10\,000$.</p>`, correctExplanation: T`At $n = 10\,000$ the terms are $500\,000\,000$, $10\,000\,000$, and $7$.`,
        wrongExplanations: { 0: T`It leads only up to $n = 200$.`, 1: 'A constant does not grow.', 3: T`The ratio of the first two terms is $\frac{n}{200}$, which grows without limit.` } },
      { difficulty: 'medium', question: T`What is the order of growth?«««
def f(items):
    result = []
    for x in items:
        if x not in result:
            result.append(x)
    return result
»»»`, options: [T`$O(n)$, because there is one loop`, T`$O(\log n)$`, T`$O(1)$`, T`$O(n^2)$, because «not in» searches a list`], correctIndex: 3, hint: '<p>How much work is the test in one round?</p>', correctExplanation: 'The test walks through a list that can grow to n entries, inside a loop with n rounds.',
        wrongExplanations: { 0: 'The second loop hides in the test.', 1: 'Nothing is halved here.', 2: 'The work clearly depends on the length of the list.' } },
      { difficulty: 'medium', question: T`A sorted list has $1000$ entries. How many looks does binary search need at most?`, options: [T`$10$`, T`$500$`, T`$1000$`, T`$32$`], correctIndex: 0, hint: T`<p>$2^{10} = 1024$.</p>`, correctExplanation: T`$\lfloor \log_2 1000 \rfloor + 1 = 10$.`,
        wrongExplanations: { 1: 'This would be the average for a search from the front.', 2: 'This is the worst case for a search from the front.', 3: T`This is about $\sqrt{1000}$. Halving is much faster.` } },
      { difficulty: 'hard', question: T`Program A takes $100n$ steps and program B takes $n^2$ steps. When is B faster?`, options: ['Never', T`For $n$ below $100$`, T`For $n$ above $100$`, 'Always'], correctIndex: 1, hint: T`<p>Solve $n^2 \lt 100n$.</p>`, correctExplanation: T`$n^2 \lt 100n$ holds for $0 \lt n \lt 100$. For small inputs the constant matters.`,
        wrongExplanations: { 0: T`At $n = 10$, B takes $100$ steps and A takes $1000$.`, 2: T`At $n = 1000$, B takes a million steps and A only $100\,000$.`, 3: 'For large inputs B takes far more steps than A.' } }
    ],
    freeResponse: [
      { difficulty: 'easy', question: T`How often does the body of the inner loop run?«««
for i in range(20):
    for j in range(30):
        pass
»»»`, accept: [600], verify: () => { let c = 0; for (let i = 0; i < 20; i++) for (let j = 0; j < 30; j++) c++; return c; }, placeholder: 'Number', hint: '<p>A loop multiplies its body by the number of rounds.</p>', explanation: T`$20 \cdot 30 = 600$.` },
      { difficulty: 'easy', question: T`How many pairs of different people are there in a group of $40$?`, accept: [780], verify: () => { let c = 0; for (let i = 0; i < 40; i++) c += i; return c; }, placeholder: 'Number', hint: T`<p>$\frac{n(n-1)}{2}$</p>`, explanation: T`$\frac{40 \cdot 39}{2} = 780$.` },
      { difficulty: 'easy', question: T`A program with $n$ steps takes $3$ seconds for $n = 1000$. How many seconds does it take for $n = 5000$?`, accept: [15], verify: () => 3 * 5000 / 1000, placeholder: 'Number', hint: '<p>The work grows by the same factor as n.</p>', explanation: T`$5 \cdot 3 = 15$.` },
      { difficulty: 'medium', question: T`A program with $n^2$ steps takes $3$ seconds for $n = 1000$. How many seconds does it take for $n = 5000$?`, accept: [75], verify: () => 3 * 5000 ** 2 / 1000 ** 2, placeholder: 'Number', hint: '<p>Square the factor.</p>', explanation: T`$5^2 \cdot 3 = 75$.` },
      { difficulty: 'medium', question: T`How many looks does binary search need at most for $1\,000\,000$ sorted entries?`, accept: [20], verify: () => { let n = 1e6; let k = 0; while (n >= 1) { n = Math.floor(n / 2); k++; } return k; }, placeholder: 'Number', hint: T`<p>$2^{20} = 1\,048\,576$.</p>`, explanation: T`$\lfloor \log_2 10^6 \rfloor + 1 = 19 + 1 = 20$.` },
      { difficulty: 'medium', question: T`What does this program print?«««
count = 0
n = 64
while n > 1:
    for i in range(3):
        count += 1
    n = n // 2
print(count)
»»»`, accept: [18], verify: () => 3 * Math.log2(64), placeholder: 'Number', hint: T`<p>How many times can you halve $64$ until $1$ is left?</p>`, explanation: T`Six rounds with three steps each.` },
      { difficulty: 'medium', question: T`At which $n \gt 0$ do $8n$ steps and $n^2$ steps take equally long?`, accept: [8], verify: () => { let n = 1; while (n * n < 8 * n) n++; return n; }, placeholder: 'Number', hint: T`<p>Divide $n^2 = 8n$ by $n$.</p>`, explanation: T`$n = 8$. Beyond it, $n^2$ is larger.` },
      { difficulty: 'hard', question: T`Merge sort takes $S(n) = 2S\left(\frac{n}{2}\right) + n$ steps with $S(1) = 0$. What is $S(16)$?`, accept: [64], verify: () => { const f = n => (n === 1 ? 0 : 2 * f(n / 2) + n); return f(16); }, placeholder: 'Number', hint: T`<p>Work upwards: $S(2)$, $S(4)$, $S(8)$, $S(16)$.</p>`, explanation: T`$2, 8, 24, 64$, which is $16 \cdot \log_2 16$.` },
      { difficulty: 'hard', question: T`A password has $n$ letters from an alphabet of $26$. A computer tests $26^5$ passwords in one second. How many seconds does it need for all passwords with $7$ letters?`, accept: [676], verify: () => 26 ** 7 / 26 ** 5, placeholder: 'Number', hint: '<p>Each further letter multiplies the work.</p>', explanation: T`$\frac{26^7}{26^5} = 26^2 = 676$ seconds.` }
    ],
    multiPart: [{
      difficulty: 'medium', question: T`Search for $70$ in the sorted list of the numbers $1$ to $100$ by halving. The interval is «lo = 0», «hi = 100» at first, and «items[mid]» is «mid + 1».`,
      parts: [
        { question: T`What is the first «mid»?`, accept: [50], verify: () => Math.floor((0 + 100) / 2), placeholder: 'Number', explanation: T`«items[50]» is «51», which is too small, so «lo» becomes «51».` },
        { question: T`What is the second «mid»?`, accept: [75], verify: () => Math.floor((51 + 100) / 2), placeholder: 'Number', explanation: T`«(51 + 100) // 2» is «75». There stands «76», so «hi» becomes «75».` },
        { question: T`How many places are left between «lo = 51» and «hi = 75»?`, accept: [24], verify: () => 75 - 51, placeholder: 'Number', explanation: T`The interval is half-open, so it has $75 - 51 = 24$ places.` },
        { question: T`At which place does the search end?`, accept: [69], verify: () => { let [lo, hi] = [0, 100]; while (lo < hi) { const m = Math.floor((lo + hi) / 2); if (m + 1 < 70) lo = m + 1; else hi = m; } return lo; }, placeholder: 'Number', explanation: T`«items[69]» is «70», since the places start at «0».` }
      ],
      completionMessage: 'Two looks left 24 of 100 places. The rest falls just as fast.'
    }],
    strategySelect: [
      { difficulty: 'medium', scenario: T`You will search the same unsorted list of a million names ten times today and never again.`, options: ['Sort the list first, then use binary search', 'Build a set once, then ask it ten times', 'Buy a faster computer'], correctIndex: 1,
        explanation: 'Building the set costs one pass, about as much as one search through the list. The ten questions are then almost free.', wrongExplanations: { 0: 'Sorting takes about twenty passes. That is more than the ten searches themselves.', 2: 'This helps by a fixed factor only.' } },
      { difficulty: 'medium', scenario: 'Two programs have the same order of growth, and you must choose the faster one.', options: ['Choose the shorter program', 'Choose the one with fewer loops', 'Measure both on realistic data'], correctIndex: 2,
        explanation: 'The order hides the constant, so only a measurement can tell.', wrongExplanations: { 0: 'The length of a program says nothing about its number of steps.', 1: 'A hidden loop costs as much as a visible one.' } }
    ],
    fadedExamples: [{
      difficulty: 'medium', problem: T`The loop «for j in range(i):» stands inside «for i in range(n):». Count the rounds of the inner loop for $n = 10$.`,
      steps: [
        { given: T`For each «i», the inner loop has «i» rounds, so the count is $0 + 1 + \cdots + 9$.` },
        { prompt: 'What is the sum?', accept: [45], explanation: T`$\frac{10 \cdot 9}{2} = 45$.`, wrongHint: T`Use $\frac{n(n-1)}{2}$.` },
        { prompt: T`What is the count for $n = 20$?`, accept: [190], explanation: T`$\frac{20 \cdot 19}{2} = 190$, about four times as much.`, wrongHint: 'Use the same formula again.' }
      ],
      completionMessage: T`Doubling $n$ made the count about four times as large. That is what $O(n^2)$ predicts.`
    }],
    flashCards: [
      { type: 'define', front: T`What does $O(n^2)$ mean?`, back: T`From some size on, the number of steps stays below a fixed multiple of $n^2$.` },
      { type: 'how', front: 'How do you find the growth of a program?', back: 'Find the line that runs most often and count its runs for size n. Look for hidden loops.' },
      { type: 'why', front: 'Why is binary search so fast?', back: T`Each look removes half of the places, so $n$ places need about $\log_2 n$ looks.` },
      { type: 'contrast', front: T`«x in items»: list or set?`, back: 'A list compares up to n entries. A set computes the place and needs about one comparison on average.' }
    ],
    verificationHabits: [
      { check: 'Double the input', detail: 'Run the program for n and for 2n and compare the times. A factor near 2 means linear growth, and near 4 quadratic.' },
      { check: 'Hunt for hidden loops', detail: T`In each loop body, check every «in», slice, «insert», «sum», and call.` },
      { check: 'Estimate first', detail: 'Before a long run, multiply the number of steps for your n by a rough time for one step.' }
    ],
    counterexamples: [
      { claim: 'One loop means linear time.', breaks: T`«items.count(x)» inside «for x in items:» walks through the list in every round. The program has one visible loop and needs about $n^2$ steps.`, lesson: 'Count the steps inside the calls too.' },
      { claim: 'The method with the better order is always faster.', breaks: T`For five items, comparing all ten pairs is faster than building a set.`, lesson: 'Order of growth speaks about large inputs.' }
    ]
  });

  /* ============================================================
     9. Functions as Values and Closures
     ============================================================ */
  window.DeepenContent.addTopic('python', {
    id: 'closures',
    title: 'Functions as Values and Closures',
    description: 'Treat functions as first-class objects, capture enclosing bindings in closures, and wrap behavior with decorators.',
    intuitionLab: false,
    foundationRefs: [
      { moduleId: 'python', topicId: 'functions-frames', note: T`«def» binds a name to a function object. The scope rule says where names are found.` },
      { moduleId: 'calculus-1', topicId: 'derivatives', note: 'The derivative takes a function and gives a function, as a decorator does.' }
    ],
    prereqRecap: [
      { term: 'Scope rule', definition: 'A name is looked up in the frame, then in the enclosing functions, then in the program, then among the built-in names.' },
      { term: 'Pure function', definition: 'A function whose result depends only on its arguments and that changes nothing else.' }
    ],
    hook: T`<div class="callout callout-puzzle"><h4>Example: Persistent State Without a Global Variable</h4>«««
def make_counter():
    count = 0
    def step():
        nonlocal count
        count += 1
        return count
    return step

tick = make_counter()
tick()
tick()
print(tick())
»»»<p>This program prints «3» even though «count» was a local variable inside «make_counter», which has already returned. Explain where the binding for «count» is stored between calls to «tick».</p></div>`,
    whyExists: { html: T`<p>Much code repeats a pattern with one changing part: sort by this, keep those that, do it and measure the time. If the changing part can be a function, you write the pattern once. This works because in Python a function is an object like any other.</p>` },
    concept: { html: T`
      <h4>A function is an object</h4>
      <p>«square» is a name that points to a function object. «square(3)» calls it. Without brackets you handle the object itself: store it, put it in a list, pass it on.</p>«««
def apply_twice(f, x):
    return f(f(x))

def square(n):
    return n * n

print(apply_twice(square, 3))
»»»<p>This prints «81». The parameter «f» points to the same object as «square».</p>
      <p>«lambda n: n * n» builds a function without giving it a name. It suits short functions that are used once, such as the key of a sort: «sorted(words, key=lambda w: len(w))» sorts by length. The call «sorted» knows how to sort. Your function tells it what to compare.</p>
      <h4>A function that remembers</h4>
      <p>A «def» inside another function runs anew in each outer call, so each time it builds a new function object. If the inner body uses a name of the outer call, the object keeps a link to that name. A function together with these links is a <strong>closure</strong>.</p>«««
def multiplier(k):
    def times(x):
        return k * x
    return times

double = multiplier(2)
triple = multiplier(3)
print(double(10), triple(10))
»»»<p>This prints «20 30». Two calls of «multiplier» made two frames, each with its own «k», and each inner function keeps its own. Usually a frame disappears after the call. Here an object still needs one of its names, so that name survives. In the opening example, «count» remains allocated in the closure cell referenced by «tick».</p>
      <h4>Changing a remembered name</h4>
      <p>An assignment makes a name local. To rebind a name of the enclosing function instead, say so with «nonlocal». Reading needs no such line.</p>
      <h4>Late binding of enclosed names</h4>
      <p>The closure looks up the name when it runs. This surprises people who build functions in a loop:</p>«««
fs = []
for i in range(3):
    fs.append(lambda: i)
print([f() for f in fs])
»»»<p>It prints «[2, 2, 2]». All three functions look up the same «i», and after the loop it is «2». To keep the value of each round, pass it through a call or a default: «lambda i=i: i». A default is worked out when the function is built.</p>
      <h4>Decorators: a pattern around a function</h4>
      <p>A <strong>decorator</strong> takes a function and returns one that does the same and something more.</p>«««
def counted(f):
    def wrapper(*args):
        wrapper.calls += 1
        return f(*args)
    wrapper.calls = 0
    return wrapper

@counted
def add(a, b):
    return a + b

add(1, 2)
add(3, 4)
print(add.calls)
»»»<p>The line «@counted» is short for «add = counted(add)». Nothing in «add» had to change. The same pattern adds a memory, a time measurement, or a check of the arguments to any function. Python ships a memory of this kind: «functools.cache».</p>
      <h4>Building with functions</h4>
      <p>Functions that accept or return functions are called <strong>higher-order functions</strong>. Standard mathematical operators have this form: differentiation maps a function to its derivative, and composition «compose(f, g)» maps two functions to the function sending «x» to «f(g(x))». Treating functions as first-class values lets Python represent these operators directly.</p>` },
    definition: { html: T`<p>A closure is a function object together with links to those names of the enclosing calls that its body uses. When the function runs, it finds these names through the links, with the objects they point to at that time.</p>` },
    formalDefinitions: [
      { term: 'Higher-order function', symbol: T`«sorted(items, key=f)»`, definition: 'A function that takes a function as an argument or returns one.' },
      { term: 'Closure', symbol: 'function + remembered names', definition: 'A function object that keeps links to names of the call in which it was built.' },
      { term: 'Decorator', symbol: T`«@d» means «f = d(f)»`, definition: 'A function that takes a function and returns a replacement for it.' },
      { term: 'Late binding', symbol: T`«lambda: i»`, definition: 'An enclosed variable is resolved at call time using its current binding in the enclosing scope.' }
    ],
    examples: [{
      title: 'A memory for any function',
      problem: T`Write «remember(f)» that returns a version of «f» which computes each result only once.`,
      steps: [
        { title: 'Choose what to keep', content: T`A dictionary «memo» from argument to result. It must survive between calls, so it belongs to the enclosing call.`, why: 'A name in the frame of the inner function would be new in every call.' },
        { title: 'Write the inner function', content: T`«««
def wrapper(x):
    if x not in memo:
        memo[x] = f(x)
    return memo[x]
»»»`, why: T`Changing the dictionary is a mutation. No name is rebound, so «nonlocal» is not needed.` },
        { title: 'Return it', content: T`«return wrapper», without brackets.`, why: 'We want the function object. With brackets we would call it at once.' },
        { title: 'Use it', content: T`After «@remember» above «def fib(n)», the inner calls «fib(n - 1)» also go through the memory.`, why: T`The name «fib» now points to the wrapper, and the body looks up the name «fib» when it runs.` },
        { title: 'Know the limits', content: T`This needs a pure function and arguments that can be keys.`, why: 'A remembered result is wrong if the function would now give another one.' }
      ]
    }],
    stuckGuide: { html: T`<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>For each name with a function, ask: do I mean the object «f», or its result «f(x)»?</li><li>Draw the frame of the outer call, and mark the names that the inner function uses.</li><li>Count the outer calls. Each one has its own set of remembered names.</li><li>Replace «@d» by the line «f = d(f)» and read again.</li></ol></div>` },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        { title: 'Core Task', content: T`Explain where «count» lives after «make_counter» has returned, and why two counters do not disturb each other.` },
        { title: 'Method', content: 'Separate three moments: the outer call, the building of the inner function, and its later runs.' },
        { title: 'Contrasting / Limiting Case', content: T`A function without outside names is an ordinary function. It has nothing to remember.` },
        { title: 'When This Method Fails', content: 'When the remembered state grows to several names with several operations, a class says the same more clearly.' }
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        { title: 'Functions of functions as mathematics', content: T`Write $A \to B$ for the functions from $A$ to $B$. A function of two arguments has type $(A \times B) \to C$. The function «multiplier» has type $A \to (B \to C)$. The two carry the same information: $f(a, b) = g(a)(b)$. So any function can take its arguments one at a time.` },
        { title: 'Composition is associative', content: T`Let $(f \circ g)(x) = f(g(x))$. Then both $((f \circ g) \circ h)(x)$ and $(f \circ (g \circ h))(x)$ are $f(g(h(x)))$. So a chain of functions needs no brackets, and a chain of decorators can be read from the inside out.` },
        { title: 'Why late binding is the consistent choice', content: T`Outside names of a function are always looked up when it runs. That allows two functions to call each other, although one is defined first. The loop example follows from the same rule: «i» is one name for all rounds.` }
      ]
    },
    cliffhanger: { question: T`How do generators suspend execution and resume from the same frame on the next call?`, targetModuleId: 'python', targetTopicId: 'iterators-generators', label: 'Continue to Iterators and Generators' },

    codeTasks: {
      explain: {
        prompt: 'Explain what a closure is to someone who knows that the names of a call normally disappear when it ends. Use the counter.',
        points: ['The inner function is an object that is built during the outer call.', T`Its body uses «count», so the object keeps a link to that name.`, 'The name survives as long as the function object does, and only this function can reach it.', T`A second call of «make_counter» has its own «count».`]
      },
      tasks: [
        { title: 'Compose two functions', prompt: T`«compose(f, g)» should return the function that sends «x» to «f(g(x))».`,
          starter: 'def compose(f, g):\n    return f(g)\n', tests: 'compose(lambda x: x + 1, lambda x: 10 * x)(3) == 31\ncompose(len, str)(12345) == 5\ncompose(abs, min)([-7, 2]) == 7',
          hint: T`Return a function: a «lambda» with one parameter.`, solution: 'def compose(f, g):\n    return lambda x: f(g(x))\n',
          explanation: T`The returned function remembers «f» and «g». Nothing is computed until somebody calls it.` },
        { title: 'Repair: three buttons', prompt: T`Each function in the list should return its own number. All of them return the last one.`,
          starter: 'def buttons(n):\n    result = []\n    for i in range(n):\n        result.append(lambda: i)\n    return result\n', tests: '[f() for f in buttons(3)] == [0, 1, 2]\nbuttons(5)[2]() == 2\nbuttons(0) == []',
          hint: T`A default value is worked out when the function is built.`, solution: 'def buttons(n):\n    result = []\n    for i in range(n):\n        result.append(lambda i=i: i)\n    return result\n',
          explanation: T`The default binds the object of this round to a parameter of this function. The alternative is an outer function «make(i)», whose call gives each button its own frame.` },
        { title: 'Improve: a memory with a limit', prompt: T`«remember» stores every result forever. Give it a second argument «size» and forget the oldest result when there are more than «size».`,
          starter: 'def remember(f, size):\n    memo = {}\n    def wrapper(x):\n        if x not in memo:\n            memo[x] = f(x)\n        return memo[x]\n    wrapper.memo = memo\n    return wrapper\n', tests: 'g = remember(lambda x: x * x, 2)\n[g(1), g(2), g(3)] == [1, 4, 9]\nlist(g.memo) == [2, 3]\ng(2) == 4\nlen(g.memo) == 2',
          hint: T`A dictionary keeps its keys in the order of arrival, so «next(iter(memo))» is the oldest one.`, solution: 'def remember(f, size):\n    memo = {}\n    def wrapper(x):\n        if x not in memo:\n            memo[x] = f(x)\n            if len(memo) > size:\n                del memo[next(iter(memo))]\n        return memo[x]\n    wrapper.memo = memo\n    return wrapper\n',
          explanation: T`This forgets the result that was stored first. To forget the one that was used least recently, remove and store an entry again each time it is used. «functools.lru_cache» does that.` }
      ]
    },

    exercises: [
      { difficulty: 'easy', question: T`What is the difference between «f» and «f()»?`, options: [T`There is none.`, T`«f» is the function object, and «f()» is the result of a call.`, T`«f» calls the function without arguments.`, T`«f()» is the function object.`], correctIndex: 1, hint: '<p>What do the brackets do?</p>', correctExplanation: 'The brackets run the body. The name alone leads to the object.',
        wrongExplanations: { 0: T`«print(f)» shows a function, and «print(f())» shows its result.`, 2: 'Without brackets nothing runs.', 3: 'The brackets call the function, so you get what it returns.' } },
      { difficulty: 'easy', question: T`What does «sorted(["bb", "a", "ccc"], key=len)» give?`, options: [T`«[1, 2, 3]»`, T`«["ccc", "bb", "a"]»`, T`«["a", "bb", "ccc"]»`, T`«["bb", "a", "ccc"]»`], correctIndex: 2, hint: '<p>The key decides the order. The items themselves are returned.</p>', correctExplanation: 'The words are ordered by their lengths 1, 2, 3.',
        wrongExplanations: { 0: 'The keys are only used for comparing. The result holds the words.', 1: T`This is the opposite order. It needs «reverse=True».`, 3: 'This is the order at the start.' } },
      { difficulty: 'medium', question: T`What does this program print?«««
def make(n):
    return lambda x: x + n

add5 = make(5)
n = 100
print(add5(1))
»»»`, options: [T`«101»`, T`«6»`, T`«105»`, T`It stops with a «NameError».`], correctIndex: 1, hint: T`<p>Which «n» does the inner function find first?</p>`, correctExplanation: T`The enclosing call has its own «n», which is «5». The «n» of the program is another name.`,
        wrongExplanations: { 0: 'The enclosing function comes before the program in the scope rule.', 2: T`Nothing adds both numbers.`, 3: T`The name survives the end of «make», because the function object needs it.` } },
      { difficulty: 'medium', question: T`Why does this counter need «nonlocal count»?`, options: [T`Because «count += 1» assigns, and an assigned name would be local`, T`Because «count» is a number`, 'Because the function has no parameters', T`Because «count» would otherwise be copied`], correctIndex: 0, hint: '<p>What does an assignment in a body do to a name?</p>', correctExplanation: T`Without the line, «count» is a local name that is read before it points anywhere.`,
        wrongExplanations: { 1: 'The value type has no effect on scope resolution; nonlocal is required because the assignment rebinds the enclosing name.', 2: 'Parameters have nothing to do with it.', 3: 'Python does not copy the variable; without nonlocal, the assignment binds a new local variable instead of updating the enclosing one.' } },
      { difficulty: 'hard', question: T`What does this program print?«««
def loud(f):
    def wrapper(x):
        return f(x) + "!"
    return wrapper

@loud
@loud
def greet(name):
    return "hi " + name

print(greet("Bo"))
»»»`, options: [T`«hi Bo!»`, T`«hi Bo»`, T`«!!hi Bo»`, T`«hi Bo!!»`], correctIndex: 3, hint: T`<p>Rewrite the two lines as «greet = loud(loud(greet))».</p>`, correctExplanation: 'Each layer adds one mark at the end.',
        wrongExplanations: { 0: 'The decorator is applied twice, so there are two layers.', 1: T`The name «greet» points to the outer wrapper, and not to the plain function.`, 2: 'The mark is added behind the text.' } }
    ],
    freeResponse: [
      { difficulty: 'easy', question: T`What does this program print?«««
def twice(f, x):
    return f(f(x))

print(twice(lambda x: x + 3, 10))
»»»`, accept: [16], verify: () => 10 + 3 + 3, placeholder: 'Number', hint: '<p>Apply the function, and then again to the result.</p>', explanation: T`$10 + 3 = 13$ and $13 + 3 = 16$.` },
      { difficulty: 'easy', question: T`What does this program print?«««
fs = [abs, len, max]
print(fs[1]("hello"))
»»»`, accept: [5], verify: () => 'hello'.length, placeholder: 'Number', hint: T`<p>Which function is at place «1»?</p>`, explanation: T`«fs[1]» is «len».` },
      { difficulty: 'easy', question: T`What does this program print?«««
words = ["pear", "fig", "apple"]
print(max(words, key=len))
»»»`, accept: ['apple'], placeholder: 'Word', hint: '<p>The key decides what is compared.</p>', explanation: T`The lengths are $4$, $3$, and $5$.` },
      { difficulty: 'medium', question: T`What does this program print?«««
def multiplier(k):
    return lambda x: k * x

f = multiplier(3)
g = multiplier(4)
print(f(g(2)))
»»»`, accept: [24], verify: () => 3 * (4 * 2), placeholder: 'Number', hint: T`<p>Each function has its own «k».</p>`, explanation: T`«g(2)» is «8», and «f(8)» is «24».` },
      { difficulty: 'medium', question: T`What does this program print?«««
def make_counter():
    count = 0
    def step():
        nonlocal count
        count += 1
        return count
    return step

a = make_counter()
b = make_counter()
a()
a()
print(a() + b())
»»»`, accept: [4], verify: () => 3 + 1, placeholder: 'Number', hint: '<p>How many frames of the outer function were made?</p>', explanation: T`«a» counts to «3», and «b» has its own count and gives «1».` },
      { difficulty: 'medium', question: T`What does this program print?«««
fs = []
for i in range(4):
    fs.append(lambda x: x + i)
print(fs[0](10))
»»»`, accept: [13], verify: () => 10 + 3, placeholder: 'Number', hint: T`<p>When does the function look up «i»?</p>`, explanation: T`The loop has ended, and «i» is «3» for all four functions.` },
      { difficulty: 'medium', question: T`What does this program print?«««
def compose(f, g):
    return lambda x: f(g(x))

h = compose(lambda x: x * x, lambda x: x + 1)
print(h(4))
»»»`, accept: [25], verify: () => (4 + 1) ** 2, placeholder: 'Number', hint: T`<p>The inner function «g» runs first.</p>`, explanation: T`$(4 + 1)^2 = 25$.` },
      { difficulty: 'hard', question: T`What does this program print?«««
def counted(f):
    def wrapper(n):
        wrapper.calls += 1
        return f(n)
    wrapper.calls = 0
    return wrapper

@counted
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

fib(5)
print(fib.calls)
»»»`, accept: [15], verify: () => { const c = n => (n < 2 ? 1 : 1 + c(n - 1) + c(n - 2)); return c(5); }, placeholder: 'Number', hint: '<p>The inner calls also go through the wrapper.</p>', explanation: T`The name «fib» leads to the wrapper, so all $15$ calls are counted: $C(n) = 1 + C(n-1) + C(n-2)$.` },
      { difficulty: 'hard', question: T`What does this program print?«««
def power_of(f, n):
    def g(x):
        for i in range(n):
            x = f(x)
        return x
    return g

double = lambda x: 2 * x
print(power_of(power_of(double, 3), 2)(1))
»»»`, accept: [64], verify: () => 2 ** (3 * 2), placeholder: 'Number', hint: '<p>The inner function doubles three times. The outer one applies that twice.</p>', explanation: T`Doubling six times gives $2^6 = 64$.` }
    ],
    multiPart: [{
      difficulty: 'medium', question: T`Follow this account.«««
def account(balance):
    def pay_in(amount):
        nonlocal balance
        balance += amount
        return balance
    return pay_in

a = account(100)
b = account(50)
»»»`,
      parts: [
        { question: T`What does «a(20)» return?`, accept: [120], verify: () => 100 + 20, placeholder: 'Number', explanation: T`The balance of the first account moves from «100» to «120».` },
        { question: T`What does «b(5)» return after that?`, accept: [55], verify: () => 50 + 5, placeholder: 'Number', explanation: T`The second call of «account» has its own «balance».` },
        { question: T`What does «a(-70)» return then?`, accept: [50], verify: () => 100 + 20 - 70, placeholder: 'Number', explanation: T`$120 - 70 = 50$.` },
        { question: T`How many names «balance» exist now?`, accept: [2], verify: () => new Set(['a', 'b']).size, placeholder: 'Number', explanation: 'One for each outer call, and each is reachable only through its own function.' }
      ],
      completionMessage: 'Each call to account creates a separate closure with its own private balance binding that external code cannot rebind directly.'
    }],
    strategySelect: [
      { difficulty: 'medium', scenario: 'You want to measure the running time of ten existing functions.', options: ['Copy the time measurement into each of the ten', 'Write one decorator that measures, and put it above each function', 'Run the program ten times'], correctIndex: 1,
        explanation: 'The pattern is written once, and the ten bodies stay as they are.', wrongExplanations: { 0: 'Ten copies must be kept in step, and each can contain a different mistake.', 2: 'That measures the whole program, and not the single functions.' } },
      { difficulty: 'medium', scenario: T`You have to sort a list of pairs «(name, age)» by age.`, options: [T`«sorted(people, key=lambda p: p[1])»`, T`«sorted(people)»`, 'Write a new sorting method for pairs'], correctIndex: 0,
        explanation: 'Passing a key function lets sorted compute the comparison value for each element without rewriting the sorting algorithm.', wrongExplanations: { 1: 'Pairs are compared by their first part, so this sorts by name.', 2: 'The method stays the same. Only the thing that is compared changes.' } }
    ],
    fadedExamples: [{
      difficulty: 'medium', problem: T`Predict «add(1)(2)» for «def add(a): return lambda b: 10 * a + b».`,
      steps: [
        { given: T`«add(1)» returns a function that remembers «a = 1».` },
        { prompt: T`What does that function return for «b = 2»?`, accept: [12], explanation: T`$10 \cdot 1 + 2 = 12$.`, wrongHint: T`Put «1» for «a» and «2» for «b» into the body.` },
        { prompt: T`What is «add(2)(1)»?`, accept: [21], explanation: T`$10 \cdot 2 + 1 = 21$.`, wrongHint: 'The first pair of brackets fills the outer parameter.' }
      ],
      completionMessage: 'The arguments arrive one at a time, and the closure keeps the first until the second comes.'
    }],
    flashCards: [
      { type: 'define', front: 'What is a closure?', back: 'A function object that keeps links to names of the call in which it was built.' },
      { type: 'how', front: T`What does «@d» above «def f» mean?`, back: T`«f = d(f)»` },
      { type: 'why', front: T`Why do functions built in a loop over «i» all see the last «i»?`, back: T`They look up the name «i» when they run, and there is one «i» for the whole loop.` },
      { type: 'contrast', front: T`When do you need «nonlocal»?`, back: 'When the inner function rebinds a name of the enclosing function. Reading it, or changing its object, needs no such line.' }
    ],
    verificationHabits: [
      { check: 'Object or result?', detail: T`Look at every function name without brackets, and every one with brackets, and ask which of the two you want.` },
      { check: 'Test the wrapper', detail: 'A decorated function must give the same results as the plain one. Compare a few.' },
      { check: 'Build two', detail: 'Make two closures from the same outer function and check that they do not disturb each other.' }
    ],
    counterexamples: [
      { claim: 'A closure stores the values of the outside names at the moment it is built.', breaks: T`«n = 1», «f = lambda: n», «n = 5»: now «f()» gives «5».`, lesson: 'It stores a link to the name. The object is looked up later.' },
      { claim: 'Memoization makes any function faster without a risk.', breaks: 'A function that reads the clock, or a list that changes, gives an outdated answer from the memory.', lesson: 'Only pure functions may be remembered.' }
    ]
  });
})();
