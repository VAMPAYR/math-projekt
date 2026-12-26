/* ============================================================
   MODULE 1: Mathematical Foundations
   ============================================================ */
(function() {
if (!window.MATH_MODULES) window.MATH_MODULES = [];
const WHY = (title, body) => `<div class="why-box"><div class="why-box-header" onclick="MathEngine.toggleWhyBox(this)">${title}</div><div class="why-box-body">${body}</div></div>`;

window.MATH_MODULES.push({
id: 'foundations',
order: 1,
title: 'Mathematical Foundations',
description: 'Foundations of numbers, arithmetic operations, sets, logic, and proof techniques. No prior coursework is required.',
topics: [

/* TOPIC 1.0: Set Theory */
{
  id: 'set-theory',
  title: 'Set Theory: Operations & Power Sets',
  description: 'Sets provide a common language for mathematical objects, relationships, and collections.',
  prereqRecap: [
    { term: 'Set', definition: 'A well-defined collection of distinct objects, called <strong>elements</strong> or <strong>members</strong>. Notation: $A = \\{1, 2, 3\\}$. $2 \\in A$ means 2 is in $A$.' },
    { term: 'Subset', definition: '$A \\subseteq B$ means every element of $A$ is also in $B$. Example: $\\{1, 2\\} \\subseteq \\{1, 2, 3\\}$.' },
    { term: 'Empty Set', definition: '$\\emptyset = \\{\\}$, the set with no elements. $\\emptyset \\subseteq A$ for every set $A$.' }
  ],
  whyExists: { html: `
    <p><strong>Purpose of set theory.</strong> Sets provide a common language for mathematical objects. Numbers, functions, relations, geometric figures, and probability spaces can all be defined in terms of sets.</p>
    ${WHY("Cantor's diagonal argument", '<p>Cantor proved that the set of real numbers has strictly greater cardinality than the set of natural numbers, even though both sets are infinite. Suppose all real numbers could be listed as $r_1, r_2, \\ldots$ Construct a new number whose $n$-th decimal digit differs from the $n$-th digit of $r_n$. This number cannot appear anywhere on the list, contradicting the assumption that the list contains all real numbers.</p>')}
  ` },
  hook: { html: `<div class="callout callout-puzzle"><h4>Example: Counting Overlapping Groups</h4>
    <p>In a group, 30 people speak English, 20 speak Spanish, and 10 speak both languages. How many total? The total speaking at least one language is $30 + 20 - 10 = 40$. Subtracting $10$ corrects for counting the bilingual group twice. In general, the inclusion-exclusion principle states $|A \\cup B| = |A| + |B| - |A \\cap B|$.</p></div>` },
  concept: { html: `
    <div class="callout callout-key"><h4>Set Operations</h4>
    <ul>
      <li><strong>Union:</strong> $A \\cup B$ = elements in $A$, in $B$, or in both.</li>
      <li><strong>Intersection:</strong> $A \\cap B$ = elements in both $A$ and $B$.</li>
      <li><strong>Complement:</strong> $A^c$ (or $\\bar{A}$) = elements not in $A$ (relative to a universal set $U$).</li>
      <li><strong>Difference:</strong> $A \\setminus B$ = elements in $A$ and not in $B$.</li>
      <li><strong>Power Set:</strong> $\\mathcal{P}(A)$ = set of all subsets of $A$. If $|A| = n$, then $|\\mathcal{P}(A)| = 2^n$.</li>
    </ul>
    ${WHY('Counting subsets ($2^n$)', '<p>Each of the $n$ elements has 2 independent possibilities: either it belongs to the subset or it does not. By the multiplication principle, there are $2 \\times 2 \\times \\cdots \\times 2 = 2^n$ subsets.</p>')}</div>
    <div class="callout callout-key"><h4>De Morgan's Laws</h4>
    <p>$(A \\cup B)^c = A^c \\cap B^c$ and $(A \\cap B)^c = A^c \\cup B^c$.</p>
    ${WHY("Explanation of De Morgan's laws", '<p>An element outside $A \\cup B$ belongs to neither $A$ nor $B$, so it lies in $A^c \\cap B^c$. An element outside $A \\cap B$ fails to lie in at least one of the two sets, so it lies in $A^c \\cup B^c$.</p>')}</div>
  ` },
  definition: { html: `<p><strong>Set:</strong> A well-defined collection of distinct objects. <strong>Cardinality:</strong> $|A|$ = number of elements.</p>` },
  examples: [{
    title: 'Set Operations',
    problem: 'Let $A = \\{1,2,3,4\\}$, $B = \\{3,4,5,6\\}$, $U = \\{1,\\ldots,7\\}$.',
    steps: [
      { title: '$A \\cup B$', content: '$\\{1,2,3,4,5,6\\}$', why: 'Combine all elements from both sets.' },
      { title: '$A \\cap B$', content: '$\\{3,4\\}$', why: 'Intersection keeps only elements that belong to both sets.' },
      { title: '$A^c$', content: '$\\{5,6,7\\}$', why: 'Elements in $U$ not in $A$.' },
      { title: '$|\\mathcal{P}(B)|$', content: '$2^4 = 16$ subsets.', why: '$B$ has 4 elements, so $2^4 = 16$ subsets.' }
    ]
  }],
  flashCards: [
      { type: 'define', front: 'What is a set?', back: 'An unordered collection of distinct objects. {1,2,3} is a set. Order and repetition do not matter.' },
      { type: 'how', front: 'Union vs Intersection?', back: 'The union of A and B contains all elements in A, in B, or in both. The intersection of A and B contains only elements belonging to both A and B.' },
      { type: 'why', front: 'Why is the empty set important?', back: 'It is a subset of every set. Without it, many theorems need special cases. It is the identity for union.' },
      { type: 'define', front: 'What does subset mean?', back: 'A is a subset of B means every element of A is also in B. {1,2} is a subset of {1,2,3}.' }
    ],
    exercises: [
    { difficulty: 'easy', question: 'If $A = \\{a,b,c\\}$, then $|\\mathcal{P}(A)| = $?', options: ['$3$', '$6$', '$8$', '$9$'], correctIndex: 2, hint: '<p>$2^n$ where $n = |A|$.</p>', correctExplanation: '$|A| = 3$, so $|\\mathcal{P}(A)| = 2^3 = 8$.', wrongExplanations: { 0: '3 is the cardinality of $A$, not its power set.', 1: '$3! = 6$ counts permutations, not subsets.', 3: '$3^2 = 9$. The formula is $2^n$, not $n^2$.' } },
    { difficulty: 'easy', question: '$\\{1,2\\} \\cap \\{2,3\\} = $?', options: ['$\\{1,2,3\\}$', '$\\{2\\}$', '$\\{1,3\\}$', '$\\emptyset$'], correctIndex: 1, hint: '<p>The intersection consists of elements belonging to both sets.</p>', correctExplanation: 'Only 2 is in both sets.', wrongExplanations: { 0: 'That set is the union $\\{1,2,3\\}$, which combines all elements from both sets.', 2: '1 is only in the first set, 3 only in the second.', 3: 'They share the element 2.' } },
    { difficulty: 'medium', question: 'Is $\\emptyset \\subseteq \\{1,2,3\\}$?', options: ['Yes', 'No', 'Only if 0 is in the set', 'Undefined'], correctIndex: 0, hint: '<p>The empty set is a subset of every set.</p>', correctExplanation: '$\\emptyset \\subseteq A$ for every set $A$. The statement holds vacuously because $\\emptyset$ contains no elements that fail to lie in $A$.', wrongExplanations: { 1: 'By definition of subset, the empty set is a subset of every set.', 2: '0 and $\\emptyset$ are different things.', 3: 'It is well-defined and true.' } },
    { difficulty: 'medium', question: 'By De Morgan\'s law, $(A \\cup B)^c = $?', options: ['$A^c \\cup B^c$', '$A^c \\cap B^c$', '$(A \\cap B)^c$', '$A \\cup B^c$'], correctIndex: 1, hint: '<p>De Morgan swaps $\\cup$ and $\\cap$ and complements both.</p>', correctExplanation: '$(A \\cup B)^c = A^c \\cap B^c$. Lying outside the union means belonging to neither $A$ nor $B$.', wrongExplanations: { 0: 'De Morgan swaps union and intersection: $\\cup$ becomes $\\cap$.', 2: '$(A \\cap B)^c$ is different: it equals $A^c \\cup B^c$.', 3: 'Both sets must be complemented.' } },
    { difficulty: 'hard', question: 'If $|A| = 5$ and $|B| = 3$ and $A \\cap B = \\emptyset$, then $|A \\cup B| = $?', options: ['$15$', '$8$', '$2$', '$5$'], correctIndex: 1, hint: '<p>Disjoint sets: $|A \\cup B| = |A| + |B|$.</p>', correctExplanation: 'Since $A \\cap B = \\emptyset$ (disjoint), $|A \\cup B| = 5 + 3 - 0 = 8$.', wrongExplanations: { 0: '$5 \\times 3 = 15$ is the Cartesian product size, not union.', 2: '$5 - 3 = 2$ is the difference in sizes, not the union.', 3: 'The union contains all elements from both sets.' } },
    { difficulty: 'hard', question: 'Which statement holds for all sets $A$ and $B$?', options: ['$A \\cup B = A \\cap B$', '$A \\subseteq A \\cup B$', '$A \\cup B \\subseteq A$', '$A \\cap B = B$'], correctIndex: 1, hint: '<p>The union always contains at least everything in $A$.</p>', correctExplanation: 'Every element of $A$ is in $A \\cup B$ (by definition of union). So $A \\subseteq A \\cup B$ always.', wrongExplanations: { 0: 'Only if $A = B$.', 2: 'The union is at least as large as $A$, not smaller.', 3: 'Only if $B \\subseteq A$.' } }
  ,

    {
      question: 'If A = {1,2,3} and B = {2,3,4}, what is A intersect B?',
      type: 'mc',
      options: ['{2,3}', '{1,2,3,4}', '{1,4}', '{2}'],
      correctIndex: 0,
      solution: { steps: ['The intersection of A and B contains only elements belonging to both sets.', 'Common elements: 2 and 3.', 'A intersect B = {2,3}.'] }
    },
    {
      question: 'If A = {1,2,3} and B = {2,3,4}, what is A union B?',
      type: 'mc',
      options: ['{1,2,3,4}', '{2,3}', '{1,4}', '{1,2,3}'],
      correctIndex: 0,
      solution: { steps: ['The union of A and B contains every element belonging to A, to B, or to both.', 'Combine without duplicates: {1,2,3,4}.'] }
    }
    ],
  freeResponse: [
    { difficulty: 'easy', question: 'If $A = \\{1, 2, 3, 4, 5\\}$, what is $|A|$?', accept: [5, '5'], placeholder: 'Enter a number', explanation: 'The cardinality $|A|$ counts the elements. $A$ has 5 elements.' },
    { difficulty: 'easy', question: 'If $A = \\{a, b\\}$, how many subsets does $A$ have?', accept: [4, '4'], placeholder: 'Enter a number', hint: '<p>$2^n$ where $n = |A|$.</p>', explanation: '$2^2 = 4$. The subsets: $\\emptyset, \\{a\\}, \\{b\\}, \\{a,b\\}$.' },
    { difficulty: 'medium', question: 'If $|A| = 10$ and $|B| = 7$ and $|A \\cap B| = 3$, what is $|A \\cup B|$?', accept: [14], placeholder: 'Enter a number', hint: '<p>Inclusion-exclusion: $|A \\cup B| = |A| + |B| - |A \\cap B|$.</p>', explanation: '$10 + 7 - 3 = 14$.', solution: '$|A \\cup B| = |A| + |B| - |A \\cap B| = 10 + 7 - 3 = 14$.' },
    { difficulty: 'hard', question: 'How many elements are in $\\mathcal{P}(\\{1,2,3,4,5\\})$?', accept: [32], placeholder: 'Enter a number', explanation: '$2^5 = 32$.' },
    { difficulty: 'easy', question: '$A = \\{2, 5, 8, 11\\}$ and $B = \\{1, 5, 9, 11\\}$. Which two numbers lie in $A \\cap B$, the part that both sets share?', accept: ['5, 11', '11, 5', '{5,11}', '{11,5}', '5 and 11', '11 and 5'], placeholder: 'e.g. 30, 45', hint: '<p>Which numbers stand in both lists?</p>', explanation: 'Compare the two lists. Only 5 and 11 stand in both of them, so $A \\cap B = \\{5, 11\\}$.' },
    { difficulty: 'medium', question: '$U = \\{1, 2, 3, \\ldots, 40\\}$, and $A$ contains all multiples of 6 in $U$. How many numbers of $U$ do not lie in $A$?', accept: [34], placeholder: 'Number', hint: '<p>Count the multiples first.</p>', explanation: '$A$ contains 6 multiples, because the last one is $6 \\cdot 6 = 36$. So $40 - 6 = 34$ numbers are left.' },
    { difficulty: 'medium', question: '$|A| = 14$, $|B| = 11$, and $|A \\cup B| = 19$. What is $|A \\cap B|$?', accept: [6], placeholder: 'Number', hint: '<p>The sum of both sizes counts the shared elements twice.</p>', explanation: 'The sum $14 + 11 = 25$ counts the shared elements twice, and the union counts them once. So $25 - 19 = 6$ elements are shared.' },
    { difficulty: 'hard', question: 'How many subsets with exactly two elements does a set with 7 elements have?', accept: [21], placeholder: 'Number', hint: '<p>Choose a first element and then a second one. How often do you count each pair?</p>', explanation: 'There are 7 choices for the first element and 6 for the second. Each pair is counted twice this way, so the number is $\\frac{7 \\cdot 6}{2} = 21$.' },
    { difficulty: 'easy', question: '$A = \\{2, 5, 7, 11\\}$ and $B = \\{5, 7, 9\\}$. How many elements does $A \\cup B$ have?', accept: [5], placeholder: 'Number', hint: '<p>A number that stands in both lists counts once.</p>', explanation: 'The lists have $4 + 3 = 7$ entries together, and 2 numbers stand in both. So the union has $7 - 2 = 5$ elements.' },
    { difficulty: 'easy', question: 'The sets $\\{8, 3, 5\\}$ and $\\{5, 8, x\\}$ are equal. What is $x$?', accept: ['3'], placeholder: 'Number', hint: '<p>The order inside a set does not matter.</p>', explanation: 'Equal sets contain the same elements in any order. The second set still lacks 3, so $x = 3$.' },
    { difficulty: 'hard', question: 'A set has 6 elements, and one of them is the number 17. How many of its subsets contain 17?', accept: [32], placeholder: 'Number', hint: '<p>The fixed element is in. Each of the others is in or out.</p>', explanation: 'The number 17 is fixed. Each of the other 5 elements is in or out, and these choices multiply: $2^{5} = 32$.' },
    { difficulty: 'hard', question: 'Cartesian product: $|\\{1,2\\} \\times \\{a,b,c\\}| =$?', accept: [6, '6'], placeholder: 'Number', explanation: '$|A \\times B| = |A| \\cdot |B| = 2 \\times 3 = 6$.' },
    { difficulty: 'medium', question: '$|A| = 12$, $|B| = 9$, and $|A \\cap B| = 4$. How many elements lie in exactly one of the two sets?', accept: [13], placeholder: 'Number', hint: '<p>The shared elements do not count at all here.</p>', explanation: '$12 - 4 = 8$ elements lie only in $A$, and $9 - 4 = 5$ lie only in $B$. Together these are $8 + 5 = 13$ elements.' },
    { difficulty: 'medium', question: 'Is $\\emptyset$ a subset of itself?', accept: ['yes'], placeholder: 'yes/no', explanation: '$\\emptyset \\subseteq \\emptyset$ is vacuously true.' },
    { difficulty: 'hard', question: '$|\\mathbb{N}| = |\\mathbb{Z}|$? (same cardinality?)', accept: ['yes'], placeholder: 'yes/no', explanation: 'Both are countably infinite. Bijection exists: $f(n) = 0, 1, -1, 2, -2, \\ldots$' },
    { difficulty: 'hard', question: 'Of 34 students, 15 play an instrument, 20 play a sport, and 5 do neither. How many students do both?', accept: [6], placeholder: 'Number', hint: '<p>How many students do at least one of the two?</p>', explanation: '$34 - 5 = 29$ students do at least one of the two. The sum $15 + 20 = 35$ counts those who do both twice. So $35 - 29 = 6$ students do both.' },
    { difficulty: 'medium', question: 'A set $U$ has 50 elements. Inside it, $A \\cup B$ has 32 elements. How many elements lie in $A^c \\cap B^c$, that is, outside of $A$ and outside of $B$?', accept: [18], placeholder: 'Number', hint: '<p>Such an element does not lie in the union.</p>', explanation: 'An element outside of both sets is exactly an element outside of the union. So there are $50 - 32 = 18$.' },
    { difficulty: 'medium', question: 'A proper subset of a set leaves out at least one of its elements. How many proper subsets does a set with 4 elements have?', accept: [15], placeholder: 'Number', hint: '<p>Which of all the subsets leaves out nothing?</p>', explanation: 'There are $2^{4} = 16$ subsets. Only the whole set leaves out nothing, so $16 - 1 = 15$ are proper subsets.' },
    { difficulty: 'hard', question: 'How many of the numbers from 1 to 60 are multiples of 4 or of 6? Numbers that are multiples of both count, too.', accept: [20], placeholder: 'Number', hint: '<p>Which numbers are counted twice when you add both counts?</p>', explanation: 'There are 15 multiples of 4 and 10 multiples of 6. The 5 multiples of 12 are in both groups, so they count twice. The number is $15 + 10 - 5 = 20$.' },
    { difficulty: 'medium', question: '$A$ contains the integers from $-4$ to $12$, and $B$ contains the integers from $5$ to $20$. How many integers lie in $A \\cap B$?', accept: [8], placeholder: 'Number', hint: '<p>Find the first and the last integer that both sets share.</p>', explanation: 'The integers from 5 to 12 lie in both sets. Count both ends: $12 - 5 + 1 = 8$.' },
    { difficulty: 'medium', question: 'You add 3 new elements to a set. How many times as many subsets does it have now?', accept: [8], placeholder: 'Number', hint: '<p>What happens to the number of subsets when one element joins?</p>', explanation: 'Every new element can be in or out, so it doubles the number of subsets. With 3 new elements the factor is $2^{3} = 8$.' },
    { difficulty: 'medium', question: 'A set has exactly 64 subsets. How many elements does it have?', accept: [6], placeholder: 'Number', hint: '<p>Each element doubles the number of subsets.</p>', explanation: 'A set with $n$ elements has $2^n$ subsets. Since $2^{6} = 64$, the set has 6 elements.' },
    { difficulty: 'hard', question: 'Every student of a class takes art, music, or theater. 13 students take art, 10 take music, and 10 take theater. 6 students take exactly two of these courses, and 2 take all three. How many students are in the class?', accept: [23], placeholder: 'Number', hint: '<p>How often does the sum count a student with two courses, and one with three?</p>', explanation: 'The sum is $13 + 10 + 10 = 33$. It counts 6 students once too often and 2 students twice too often. So the class has $33 - 6 - 2 \\cdot 2 = 23$ students.' },
    { difficulty: 'medium', question: '$A \\times B$ contains all pairs with a first entry from $A$ and a second entry from $B$. It has 54 pairs, and $A$ has 6 elements. How many elements does $B$ have?', accept: [9], placeholder: 'Number', hint: '<p>Every element of one set forms a pair with every element of the other.</p>', explanation: 'Every element of $A$ forms a pair with every element of $B$, so $54 = 6 \\cdot |B|$. This gives $|B| = \\frac{54}{6} = 9$.' },
    { difficulty: 'medium', question: '$|A| = 8$ and $|B| = 13$. What is the smallest number of elements that $A \\cup B$ can have?', accept: [13], placeholder: 'Number', hint: '<p>The union is smallest when the sets share as much as possible.</p>', explanation: 'The union contains the larger set, so it has at least 13 elements. It has exactly 13 when the set with 8 elements lies inside the other one.' },
    { difficulty: 'medium', question: '$A \\setminus B$ contains the elements of $A$ that do not lie in $B$. How many elements does $A \\setminus B$ have for $A = \\{1, 2, \\ldots, 15\\}$ and $B = \\{7, 8, \\ldots, 24\\}$?', accept: [6], placeholder: 'Number', hint: '<p>Which numbers of A stand below the first number of B?</p>', explanation: 'The numbers from 7 to 15 also lie in $B$. The numbers below 7 remain, and there are $7 - 1 = 6$ of them.' },
    { difficulty: 'hard', question: 'A set $X$ contains all numbers from 1 to 3, and every element of $X$ lies in $\\{1, 2, \\ldots, 8\\}$. How many such sets $X$ are there?', accept: [32], placeholder: 'Number', hint: '<p>Which numbers are fixed, and which ones can be in or out?</p>', explanation: 'The numbers from 1 to 3 are fixed. Each of the other $8 - 3 = 5$ numbers is in or out, so there are $2^{5} = 32$ sets.' },
    { difficulty: 'medium', question: '$A$ has 6 elements. How many pairs $(a, b)$ in $A \\times A$ have two different entries?', accept: [30], placeholder: 'Number', hint: '<p>The first entry leaves one choice fewer for the second.</p>', explanation: 'There are 6 choices for the first entry and 5 for the second one: $6 \\cdot 5 = 30$.' },
    { difficulty: 'hard', question: 'How many subsets of a set with 5 elements have at least two elements?', accept: [26], placeholder: 'Number', hint: '<p>How many subsets have no element, and how many have exactly one?</p>', explanation: 'There are $2^{5} = 32$ subsets. One of them is empty, and 5 have exactly one element. So $32 - 1 - 5 = 26$ are left.' }
  ],
  matching: [
    { difficulty: 'easy', instruction: 'Match each set operation to its meaning:', pairs: [
      { left: '$A \\cup B$', right: 'Elements in A or B' },
      { left: '$A \\cap B$', right: 'Elements in both A and B' },
      { left: '$A^c$', right: 'Elements not in A' },
      { left: '$A \\setminus B$', right: 'Elements in A but not B' },
      { left: '$\\mathcal{P}(A)$', right: 'Set of all subsets of A' }
    ] }
  ],
  stepBuilder: [
    { difficulty: 'medium', question: 'Prove that $A \\cap (B \\cup C) = (A \\cap B) \\cup (A \\cap C)$ by showing element membership.', steps: [
      { content: 'Let $x \\in A \\cap (B \\cup C)$.' },
      { content: 'Then $x \\in A$ and $x \\in B \\cup C$.' },
      { content: 'So $x \\in A$ and ($x \\in B$ or $x \\in C$).' },
      { content: 'Case 1: $x \\in A$ and $x \\in B$, so $x \\in A \\cap B$.' },
      { content: 'Case 2: $x \\in A$ and $x \\in C$, so $x \\in A \\cap C$.' },
      { content: 'Therefore $x \\in (A \\cap B) \\cup (A \\cap C)$. $\\blacksquare$' }
    ], explanation: 'This proves the distributive law for sets by element-chasing.' },
    { difficulty: 'hard', question: 'Prove by contradiction: $\\sqrt{2}$ is irrational.', steps: [
      { content: 'Assume $\\sqrt{2} = p/q$ in lowest terms.' },
      { content: '$2 = p^2/q^2$, so $p^2 = 2q^2$. Then $p$ is even.' },
      { content: 'Let $p = 2k$. Then $4k^2 = 2q^2$, so $q^2 = 2k^2$. Then $q$ is even.' },
      { content: 'Contradiction: $p/q$ was supposed to be in lowest terms, but both are even.' }
    ], explanation: 'Proof by contradiction: assume the opposite and derive a logical impossibility.' }
  ],
  multiPart: [
    { difficulty: 'hard', question: 'In a class of 100 students: 60 take math, 45 take physics, 20 take both.', parts: [
      { question: 'How many take math or physics (or both)?', accept: [85], placeholder: 'Number', explanation: '$60 + 45 - 20 = 85$ by inclusion-exclusion.' },
      { question: 'How many take neither?', accept: [15], placeholder: 'Number', explanation: '$100 - 85 = 15$.' },
      { question: 'How many take math and do not take physics?', accept: [40], placeholder: 'Number', explanation: '$60 - 20 = 40$ (math only).' },
      { question: 'How many take physics and do not take math?', accept: [25], placeholder: 'Number', explanation: '$45 - 20 = 25$ (physics only).' }
    ], completionMessage: 'Inclusion-exclusion extends to 3 or more sets.' },
    { difficulty: 'medium', question: 'Classify these numbers.', parts: [
      { question: 'Is $-3$ an integer?', accept: ['yes'], placeholder: 'yes/no', explanation: '$-3 \\in \\mathbb{Z}$.' },
      { question: 'Is $0.333...$ rational?', accept: ['yes'], placeholder: 'yes/no', explanation: '$0.\\overline{3} = 1/3 \\in \\mathbb{Q}$.' },
      { question: 'Is $\\pi$ rational?', accept: ['no'], placeholder: 'yes/no', explanation: '$\\pi$ is irrational.' }
    ], completionMessage: 'Integers $\\subset$ Rationals $\\subset$ Reals.' }
  ],
  stuckGuide: { html: `<div class="callout callout-tip"><h4>Set Theory Strategy</h4>
    <ol><li>Union ($\\cup$) combines elements from either set. Intersection ($\\cap$) keeps shared elements. Complement ($A^c$) takes elements outside $A$.</li>
    <li>Inclusion-Exclusion: $|A \\cup B| = |A| + |B| - |A \\cap B|$.</li>
    <li>Power set: $2^n$ subsets for $n$ elements.</li></ol></div>` }
},

/* TOPIC 1.1: Number Systems */
{
  id: 'number-systems',
  title: 'Number Systems & Real Number Properties',
  description: 'From counting to the continuum: how each number system was constructed to solve problems the previous one could not.',
  prereqRecap: [
    { term: 'Number', definition: 'An abstract object used to count, measure, or label. The simplest numbers (1, 2, 3, ...) are the <strong>natural numbers</strong>.' },
    { term: 'Operation', definition: 'A rule that takes numbers and produces another number: addition (+), subtraction, multiplication, division.' },
    { term: 'Equation', definition: 'A statement that two expressions are equal, written with $=$. Example: $2 + 3 = 5$.' }
  ],
  whyExists: { html: `
    <p><strong>Extensions of the number system.</strong> Each standard number system expands the previous one so that additional classes of equations have solutions. In this lesson, the natural numbers start at $1$; some texts include $0$.</p>
    <ul>
      <li>$x + 3 = 3$: No natural number solves this equation, motivating zero and the <strong>integers</strong> $\\mathbb{Z}$.</li>
      <li>$2x = 1$: No integer solves this equation, motivating the <strong>rational numbers</strong> $\\mathbb{Q}$.</li>
      <li>$x^2 = 2$: No rational number solves this equation, motivating the <strong>irrational numbers</strong> and the complete set $\\mathbb{R}$.</li>
      <li>$x^2 = -1$: No real number solves this equation, motivating the <strong>complex numbers</strong> $\\mathbb{C}$.</li>
    </ul>
    ${WHY('Irrationality of $\\sqrt{2}$', '<p>Proof by contradiction: suppose $\\sqrt{2} = p/q$ in lowest terms, with integers $p, q$ sharing no common factor greater than $1$. Then $2q^2 = p^2$, so $p^2$ is even and $p = 2k$ for some integer $k$. Substituting gives $2q^2 = 4k^2$, so $q^2 = 2k^2$ and $q$ is also even. Having both $p$ and $q$ even contradicts the assumption that $p/q$ is in lowest terms. Therefore $\\sqrt{2}$ is irrational.</p>')}
  ` },
  hook: { html: `<div class="callout callout-puzzle"><h4>Approximating $\\sqrt{2}$ with Rational Numbers</h4>
    <p>Rational numbers can approximate $\\sqrt{2}$ arbitrarily closely: $1/1$, $3/2$, $7/5$, and $17/12$ satisfy $\\left(\\frac{17}{12}\\right)^2 = \\frac{289}{144}$, which differs from $2$ by $\\frac{1}{144}$.</p>
    <p>Despite arbitrarily close rational approximations, no ratio of integers $p/q$ satisfies $(p/q)^2 = 2$. The number $\\sqrt{2}$ is <strong>irrational</strong>, as shown by the contradiction proof in this topic.</p></div>` },
  formalDefinitions: [
      { term: 'Natural Numbers', symbol: '$\\mathbb{N}$', definition: 'The set $\\{1, 2, 3, \\ldots\\}$ (or $\\{0, 1, 2, \\ldots\\}$ in some conventions). Closed under addition and multiplication.' },
      { term: 'Integers', symbol: '$\\mathbb{Z}$', definition: 'The set $\\{\\ldots, -2, -1, 0, 1, 2, \\ldots\\}$. Extends $\\mathbb{N}$ to include additive inverses. Closed under addition, subtraction, and multiplication.' },
      { term: 'Rational Numbers', symbol: '$\\mathbb{Q}$', definition: 'Numbers expressible as $\\frac{p}{q}$ where $p, q \\in \\mathbb{Z}$ and $q \\neq 0$. All terminating and repeating decimals are rational.' },
      { term: 'Real Numbers', symbol: '$\\mathbb{R}$', definition: 'The complete ordered field. Includes all rationals and irrationals. Every Cauchy sequence of reals converges to a real number (completeness axiom).' },
      { term: 'Complex Numbers', symbol: '$\\mathbb{C}$', definition: 'Numbers of the form $a + bi$ where $a, b \\in \\mathbb{R}$ and $i^2 = -1$. Algebraically closed: every non-constant polynomial has a root in $\\mathbb{C}$.' }
    ],
    background: {
      title: 'Development of Number Systems',
      content: '<p>Counting developed before formal symbolic mathematics because people needed to track objects, time, distance, and exchange. Number systems expanded whenever an existing system could not represent a needed quantity.</p><p><strong>Zero</strong> gives place value and represents the size of an empty collection. <strong>Negative numbers</strong> represent directed quantities such as debt, temperature below a reference point, and movement in the opposite direction. <strong>Irrational numbers</strong> show that some exact lengths, such as $\\sqrt{2}$, cannot be written as ratios of integers.</p><p>The sequence of number systems is practical before it is abstract: natural numbers count, integers allow subtraction, rationals allow division by nonzero rational numbers, reals fill continuous measurement, and complex numbers solve polynomial equations that real numbers cannot solve.</p>'
    },
    mathGrammar: [
      { question: 'What does the symbol "$\\in$" mean?', answer: '"Is an element of." When we write $3 \\in \\mathbb{Z}$, we are saying "3 belongs to the set of integers." The thing on the left is a member of the set on the right.' },
      { question: 'What is a set?', answer: 'A collection of distinct objects written in curly braces. $\\{1, 2, 3\\}$ is a set; order does not matter, so $\\{3, 1, 2\\}$ is the same set, and elements are listed without repetition.' },
      { question: 'Why do we need different number sets?', answer: 'Different number systems represent different classes of quantities and provide solutions to wider families of equations. This lesson uses $\\mathbb{N}=\\{1,2,3,\\ldots\\}$; other conventions include $0$. Integers include negatives, rationals represent quotients with nonzero integer denominators, reals include irrational numbers such as $\\sqrt{2}$, and complex numbers include $i$ with $i^2=-1$.' }
    ],
    concept: { html: `

<div class="math-diagram">
<svg data-figure="real-number-line" viewBox="0 0 500 140" width="500" height="140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A number line with one half and pi over four between zero and one, and square root of two between one and two">
  <title>Place real numbers on one common scale</title>
  <desc>Each unit spans 50 drawing units. Positive one half, pi over four, and square root of two lie to the right of zero at their numerical positions.</desc>
  <g transform="translate(0,50)">
  <line x1="20" y1="40" x2="480" y2="40" stroke="#94a3b8" stroke-width="2"/>
  <polygon points="480,40 470,35 470,45" fill="#94a3b8"/>
  <line x1="80" y1="33" x2="80" y2="47" stroke="#94a3b8" stroke-width="1.5"/>
    <text x="80" y="65" fill="#e2e8f0" font-size="13" text-anchor="middle" font-family="Inter,sans-serif">-3</text><line x1="130" y1="33" x2="130" y2="47" stroke="#94a3b8" stroke-width="1.5"/>
    <text x="130" y="65" fill="#e2e8f0" font-size="13" text-anchor="middle" font-family="Inter,sans-serif">-2</text><line x1="180" y1="33" x2="180" y2="47" stroke="#94a3b8" stroke-width="1.5"/>
    <text x="180" y="65" fill="#e2e8f0" font-size="13" text-anchor="middle" font-family="Inter,sans-serif">-1</text><line x1="230" y1="33" x2="230" y2="47" stroke="#94a3b8" stroke-width="1.5"/>
    <text x="230" y="65" fill="#e2e8f0" font-size="13" text-anchor="middle" font-family="Inter,sans-serif">0</text><line x1="280" y1="33" x2="280" y2="47" stroke="#94a3b8" stroke-width="1.5"/>
    <text x="280" y="65" fill="#e2e8f0" font-size="13" text-anchor="middle" font-family="Inter,sans-serif">1</text><line x1="330" y1="33" x2="330" y2="47" stroke="#94a3b8" stroke-width="1.5"/>
    <text x="330" y="65" fill="#e2e8f0" font-size="13" text-anchor="middle" font-family="Inter,sans-serif">2</text><line x1="380" y1="33" x2="380" y2="47" stroke="#94a3b8" stroke-width="1.5"/>
    <text x="380" y="65" fill="#e2e8f0" font-size="13" text-anchor="middle" font-family="Inter,sans-serif">3</text><line x1="430" y1="33" x2="430" y2="47" stroke="#94a3b8" stroke-width="1.5"/>
    <text x="430" y="65" fill="#e2e8f0" font-size="13" text-anchor="middle" font-family="Inter,sans-serif">4</text>
  </g>
  <line x1="255" y1="85" x2="242" y2="72" stroke="#3b82f6"/>
  <circle cx="255" cy="90" r="5" fill="#3b82f6"/>
  <text x="242" y="68" fill="#3b82f6" font-size="13" text-anchor="middle" font-family="Inter,sans-serif">½</text>
  <line x1="${230 + 50 * Math.SQRT2}" y1="85" x2="332" y2="49" stroke="#10b981"/>
  <circle cx="${230 + 50 * Math.SQRT2}" cy="90" r="5" fill="#10b981"/>
  <text x="340" y="45" fill="#10b981" font-size="13" text-anchor="middle" font-family="Inter,sans-serif">√2≈1.41</text>
  <line x1="${230 + 50 * Math.PI / 4}" y1="85" x2="220" y2="30" stroke="#f59e0b"/>
  <circle cx="${230 + 50 * Math.PI / 4}" cy="90" r="5" fill="#f59e0b"/>
  <text x="210" y="25" fill="#f59e0b" font-size="13" text-anchor="middle" font-family="Inter,sans-serif">π/4≈0.79</text>
</svg>
</div>
<p class="math-diagram-label">The number line: integers at tick marks, with $\\frac{1}{2}$, $\\sqrt{2}$, and $\\frac{\\pi}{4}$ between them</p>

    <div class="callout callout-key"><h4>The Number System Hierarchy</h4>
    <p>$\\mathbb{N} \\subset \\mathbb{Z} \\subset \\mathbb{Q} \\subset \\mathbb{R} \\subset \\mathbb{C}$</p>
    <ul>
      <li>$\\mathbb{N} = \\{1, 2, 3, \\ldots\\}$ (Natural numbers in this lesson; some conventions include $0$)</li>
      <li>$\\mathbb{Z} = \\{\\ldots, -2, -1, 0, 1, 2, \\ldots\\}$ (Integers: include negatives)</li>
      <li>$\\mathbb{Q} = \\{p/q : p, q \\in \\mathbb{Z}, q \\neq 0\\}$ (Rationals: fractions)</li>
      <li>$\\mathbb{R}$ = rationals $\\cup$ irrationals (Real numbers: the complete number line)</li>
      <li>$\\mathbb{C} = \\{a + bi : a, b \\in \\mathbb{R}\\}$ where $i^2 = -1$ (Complex numbers)</li>
    </ul></div>
    <div class="callout callout-key"><h4>Field Axioms (Properties of $\\mathbb{R}$)</h4>
    <p>For all $a, b, c \\in \\mathbb{R}$:</p>
    <ul>
      <li><strong>Commutativity:</strong> $a + b = b + a$ and $a \\cdot b = b \\cdot a$</li>
      <li><strong>Associativity:</strong> $(a + b) + c = a + (b + c)$</li>
      <li><strong>Distributivity:</strong> $a(b + c) = ab + ac$</li>
      <li><strong>Identity:</strong> $a + 0 = a$ and $a \\cdot 1 = a$</li>
      <li><strong>Inverse:</strong> $a + (-a) = 0$ and $a \\cdot (1/a) = 1$ (for $a \\neq 0$)</li>
    </ul>
    ${WHY('Role of the field axioms', '<p>Standard algebraic steps such as factoring, distributing, and adding equal quantities to both sides follow directly from these axioms. Together with closure and associativity of multiplication, these properties define the algebraic structure of a field.</p>')}</div>
  
    ${WHY('Role of zero', '<p>Zero represents an empty quantity and serves as a placeholder in positional notation, distinguishing numerals such as 13, 103, and 130. The identities $a + 0 = a$ and $a \\cdot 0 = 0$ integrate zero into arithmetic operations.</p>')}
    ${WHY('Motivation for complex numbers', '<p>The equation $x^2 + 1 = 0$ has no real solution because the square of every real number is nonnegative. Introducing the imaginary unit $i$ satisfying $i^2 = -1$ yields solutions $x = i$ and $x = -i$. Over the complex numbers, every polynomial of degree $n$ has $n$ roots counted with multiplicity.</p>')}` },
  definition: { html: `<p><strong>Field:</strong> A set with two operations (+, $\\cdot$) satisfying commutativity, associativity, distributivity, identity, and inverse axioms.</p>` },
  examples: [{
    title: 'Classifying Numbers',
    problem: 'Classify each number: $-3$, $\\frac{2}{7}$, $\\sqrt{5}$, $3 + 4i$.',
    steps: [
      { title: '$-3$', content: '$-3 \\in \\mathbb{Z} \\subset \\mathbb{Q} \\subset \\mathbb{R}$. Integer, rational, real.', why: '$-3 = -3/1$, so it is also rational.' },
      { title: '$2/7$', content: '$2/7 \\in \\mathbb{Q} \\subset \\mathbb{R}$. Rational, real. Not an integer.', why: 'It is a ratio of integers with $q \\neq 0$.' },
      { title: '$\\sqrt{5}$', content: '$\\sqrt{5} \\in \\mathbb{R} \\setminus \\mathbb{Q}$. Irrational, real.', why: 'By the same proof technique as $\\sqrt{2}$, $\\sqrt{5}$ cannot be expressed as $p/q$.' },
      { title: '$3 + 4i$', content: '$3 + 4i \\in \\mathbb{C}$. Complex. Not real (since $b = 4 \\neq 0$).', why: 'A complex number with nonzero imaginary part is not a real number.' }
    ]
  },
  {
    title: 'Using Field Axioms to Simplify',
    problem: 'Simplify $3(x + 4) - 2(x - 1)$ and justify each step with the appropriate axiom.',
    steps: [
      { title: 'Distribute (Distributive Property)', content: '$3 \\cdot x + 3 \\cdot 4 - 2 \\cdot x - 2 \\cdot (-1) = 3x + 12 - 2x + 2$.', why: 'The distributive law $a(b + c) = ab + ac$ applies to both $3(x+4)$ and $-2(x-1)$, and $(-a)(-b) = ab$ gives $-2 \\cdot (-1) = 2$.' },
      { title: 'Combine like terms (Commutativity + Associativity)', content: '$(3x - 2x) + (12 + 2) = x + 14$.', why: 'Commutativity permits reordering to $3x - 2x + 12 + 2$, and associativity permits grouping the $x$-terms and the constants.' },
      { title: 'Result', content: '$3(x + 4) - 2(x - 1) = x + 14$.', why: 'Each simplification step follows directly from the field axioms of the real numbers.' }
    ]
  }],
  flashCards: [
      { type: 'define', front: 'What are Natural Numbers?', back: 'N = {1, 2, 3, ...}. The counting numbers, starting from 1.' },
      { type: 'define', front: 'What are Integers?', back: 'Z = {..., -2, -1, 0, 1, 2, ...}. Naturals plus zero plus negatives.' },
      { type: 'why', front: 'Why were negative numbers invented?', back: 'To make subtraction always possible. Without negatives, 3 - 5 has no answer.' },
      { type: 'why', front: 'Why do irrational numbers exist?', back: 'The diagonal of a unit square is $\\sqrt{2}$, which cannot be written as any fraction $a/b$.' },
      { type: 'define', front: 'What is a real number?', back: 'Any point on the number line. Includes all rationals and irrationals. Denoted R.' }
    ],
    exercises: [
    { difficulty: 'easy', question: 'Which set does $\\frac{7}{3}$ belong to?', options: ['$\\mathbb{N}$', '$\\mathbb{Z}$', '$\\mathbb{Q}$', '$\\mathbb{R} \\setminus \\mathbb{Q}$'], correctIndex: 2, hint: '<p>Is it a ratio of two integers?</p>', correctExplanation: '$7/3$ is a ratio of integers ($7$ and $3$), so it belongs to $\\mathbb{Q}$ (rationals).', wrongExplanations: { 0: '$7/3 \\approx 2.33$ is not a counting number.', 1: '$7/3$ is not a whole number.', 3: 'Because $\\frac{7}{3}$ is a ratio of two integers with nonzero denominator, it is rational.' } },
    { difficulty: 'easy', question: 'The additive identity is:', options: ['$1$', '$0$', '$-1$', '$\\infty$'], correctIndex: 1, hint: '<p>What number, when added to any $a$, gives $a$ back?</p>', correctExplanation: '$a + 0 = a$ for all $a$. Zero is the additive identity.', wrongExplanations: { 0: '1 is the multiplicative identity ($a \\cdot 1 = a$).', 2: '$-1$ is the additive inverse of 1, not an identity.', 3: '$\\infty$ is not a real number.' } },
    { difficulty: 'medium', question: 'Which property justifies: $3(x + 5) = 3x + 15$?', options: ['Associativity', 'Commutativity', 'Distributivity', 'Identity'], correctIndex: 2, hint: '<p>$a(b + c) = ab + ac$.</p>', correctExplanation: 'Distributive property: $3(x + 5) = 3 \\cdot x + 3 \\cdot 5 = 3x + 15$.', wrongExplanations: { 0: 'Associativity changes grouping: $(a+b)+c = a+(b+c)$.', 1: 'Commutativity changes order: $a + b = b + a$.', 3: 'Identity involves adding 0 or multiplying by 1.' } },
    { difficulty: 'medium', question: '$\\sqrt{4}$ is:', options: ['Irrational', 'Rational', 'Complex', 'Undefined'], correctIndex: 1, hint: '<p>$\\sqrt{4} = ?$</p>', correctExplanation: '$\\sqrt{4} = 2$, which is an integer (and therefore rational).', wrongExplanations: { 0: 'Not all square roots are irrational. $\\sqrt{4} = 2$ is rational.', 2: 'It is real, and all reals are complex ($2 = 2 + 0i$), but "rational" is more specific.', 3: '$\\sqrt{4}$ is perfectly defined as 2.' } },
    { difficulty: 'hard', question: 'Is $\\pi + e$ rational or irrational?', options: ['Rational', 'Irrational', 'Unknown (open problem)', 'Complex'], correctIndex: 2, hint: '<p>Both $\\pi$ and $e$ are individually irrational, but does their sum have to be?</p>', correctExplanation: 'It is an open problem in mathematics. While $\\pi$ and $e$ are each irrational, whether $\\pi + e$ is irrational is unproven as of 2024.', wrongExplanations: { 0: 'No proof exists that $\\pi + e$ is rational.', 1: 'While widely believed to be irrational, no proof exists.', 3: '$\\pi + e$ is a real number, not complex with nonzero imaginary part.' } },
    { difficulty: 'hard', question: 'The set $\\mathbb{Q}$ is closed under which operation?', options: ['Square root', 'Addition', 'Both', 'Neither'], correctIndex: 1, hint: '<p>Is the sum of two rationals always rational? Is $\\sqrt{p/q}$ always rational?</p>', correctExplanation: 'For any rationals $\\frac{a}{b}$ and $\\frac{c}{d}$, the sum $\\frac{ad + bc}{bd}$ belongs to $\\mathbb{Q}$, whereas $\\sqrt{1/2} = \\frac{1}{\\sqrt{2}}$ is irrational.', wrongExplanations: { 0: '$\\sqrt{2/1} = \\sqrt{2}$ is irrational. Not closed under square root.', 2: 'Only addition (and subtraction, multiplication, division by nonzero).', 3: 'The sum of any two rational numbers is rational, so $\\mathbb{Q}$ is closed under addition.' } }
  ],
  freeResponse: [
    { difficulty: 'easy', question: 'What is the additive inverse of $-7$?', accept: [7, '7'], placeholder: 'Enter a number', hint: '<p>The additive inverse of $a$ is $-a$, the number that gives 0 when added to $a$.</p>', explanation: '$-7 + 7 = 0$, so the additive inverse of $-7$ is $7$.', solution: '$-(-7) = 7$. Verify: $-7 + 7 = 0$. ' },
    { difficulty: 'easy', question: 'What is the multiplicative identity?', accept: [1, '1'], placeholder: 'Enter a number', explanation: '$a \\cdot 1 = a$ for all $a$.' },
    { difficulty: 'medium', question: 'Simplify using the distributive property: $5(x + 3) - 2x$', accept: ['3x+15', '3x + 15'], placeholder: 'e.g. 4x+7', inputHelp: 'Write as ax+b', hint: '<p>Distribute: $5 \\cdot x + 5 \\cdot 3 = 5x + 15$. Then subtract $2x$.</p>', explanation: '$5x + 15 - 2x = 3x + 15$.', solution: '$5(x+3) - 2x = 5x + 15 - 2x = 3x + 15$' },
    { difficulty: 'medium', question: 'Is $\\sqrt{9}$ rational or irrational? Type "rational" or "irrational".', accept: ['rational'], placeholder: 'rational or irrational', explanation: '$\\sqrt{9} = 3$, which is an integer and therefore rational.' },
    { difficulty: 'hard', question: 'The multiplicative inverse of $\\frac{3}{5}$ is $\\frac{a}{b}$. What is $a + b$?', accept: [8], placeholder: 'Enter a number', hint: '<p>The multiplicative inverse of $\\frac{p}{q}$ is $\\frac{q}{p}$.</p>', explanation: 'Inverse of $\\frac{3}{5}$ is $\\frac{5}{3}$. So $a + b = 5 + 3 = 8$.', solution: '$\\frac{3}{5} \\cdot \\frac{5}{3} = 1$. Answer: $5 + 3 = 8$.' },
    { difficulty: 'hard', question: 'If $a \\cdot b = 0$, and $a \\neq 0$, what is $b$?', accept: [0, '0'], placeholder: 'Enter a number', explanation: 'By the zero product property, if $ab = 0$ and $a \\neq 0$, then $b = 0$.' },
    { difficulty: 'easy', question: 'Is $\\pi$ rational or irrational?', accept: ['irrational'], placeholder: 'rational/irrational', explanation: '$\\pi$ cannot be expressed as a fraction. It is irrational.' },
    { difficulty: 'medium', question: '$|-7| =$?', accept: [7, '7'], placeholder: 'Number', explanation: 'Absolute value strips the sign: $|-7| = 7$.' },
    { difficulty: 'medium', question: 'How far apart are $-8$ and $5$ on the number line?', accept: [13], placeholder: 'Number', hint: '<p>Subtract the smaller number from the larger one.</p>', explanation: 'It is 8 steps from $-8$ to 0 and 5 steps from 0 to $5$. The distance is $8 + 5 = 13$.' },
    { difficulty: 'hard', question: 'On the integers, define a new operation by $a \\star b = a + b - 5$. Which number $e$ is its identity, so that $a \\star e = a$ for every $a$?', accept: [5, '5'], placeholder: 'Number', explanation: 'You need $a + e - 5 = a$, so $e = 5$. An identity depends on the operation: ordinary addition has identity $0$.' },
    { difficulty: 'medium', question: '$7 \\cdot 96 = 7 \\cdot 100 - d$. What is $d$?', accept: [28], placeholder: 'Number', hint: '<p>Write the second factor as 100 minus a small number.</p>', explanation: '$96 = 100 - 4$, and the distributive property gives $7 \\cdot 96 = 7 \\cdot 100 - 7 \\cdot 4$. So $d = 7 \\cdot 4 = 28$.' },
    { difficulty: 'easy', question: 'Find a good order and work it out without a calculator: $4 \\cdot 17 \\cdot 25$', accept: [1700], placeholder: 'Number', hint: '<p>The order of the factors does not matter. Which two make a round number?</p>', explanation: '$4 \\cdot 25 = 100$, and then $100 \\cdot 17 = 1700$.' },
    { difficulty: 'hard', question: 'Write $0.\\overline{36}$ as a fraction in lowest terms. The line means that both digits repeat without end.', accept: ['4/11'], placeholder: 'e.g. 5/7', hint: '<p>Compare the number with 100 times the number.</p>', explanation: 'Call the number $x$. In $100x - x$ the repeating digits cancel, so $99x = 36$. This gives $x = \\frac{36}{99} = \\frac{4}{11}$.' },
    { difficulty: 'medium', question: 'LCM of 12 and 18:', accept: [36, '36'], placeholder: 'Number', explanation: '$12 = 2^2 \\cdot 3$, $18 = 2 \\cdot 3^2$. LCM $= 2^2 \\cdot 3^2 = 36$.' },
    { difficulty: 'easy', question: '$(-3)(-4) =$?', accept: [12, '12'], placeholder: 'Number', explanation: 'Negative times negative is positive: $12$.' },
    { difficulty: 'medium', question: 'How many integers $n$ satisfy $-4 \\le n \\lt 7$?', accept: [11], placeholder: 'Number', hint: '<p>Count the negative integers, the zero, and the positive ones.</p>', explanation: 'There are 4 negative integers, the zero, and 6 positive ones. Together these are $4 + 1 + 6 = 11$.' },
    { difficulty: 'medium', question: '$\\lfloor x \\rfloor$ is the greatest integer that is not larger than $x$. What is $\\lfloor -3.7 \\rfloor$?', accept: [-4], placeholder: 'Number', hint: '<p>Mark the number on the number line and look to its left.</p>', explanation: '$-3.7$ lies between $-4$ and $-3$. The integer $-3$ is larger than $-3.7$, so the answer is $-4$.' },
    { difficulty: 'medium', question: 'What is the greatest integer below $\\sqrt{55}$?', accept: [7], placeholder: 'Number', hint: '<p>Look for two square numbers next to the number under the root.</p>', explanation: '$7^2 = 49$ is smaller than 55, and $8^2 = 64$ is larger. So the root lies between 7 and 8.' },
    { difficulty: 'medium', question: 'On the integers, define a new operation by $a \\star b = a + b - 6$. Which number $x$ gives $4 \\star x = 6$?', accept: [8], placeholder: 'Number', hint: '<p>Put both numbers into the rule and solve.</p>', explanation: 'The rule gives $4 + x - 6 = 6$. So $x = 6 + 6 - 4 = 8$.' },
    { difficulty: 'hard', question: 'Floor function: $\\lfloor 3.7 \\rfloor =$?', accept: [3, '3'], placeholder: 'Number', explanation: 'Floor: greatest integer $\\leq 3.7$. $\\lfloor 3.7 \\rfloor = 3$.' },
    { difficulty: 'easy', question: 'A number times its reciprocal is 1. What is the reciprocal of $0.25$?', accept: [4], placeholder: 'Number', hint: '<p>Which number times this one gives 1?</p>', explanation: '$0.25 \\cdot 4 = 1$, so the reciprocal of $0.25$ is $4$.' },
    { difficulty: 'medium', question: 'A clock with 12 hours shows 9 o\'clock. Which hour does it show 40 hours later?', accept: [1], placeholder: 'Number', hint: '<p>After 12 hours the clock shows the same hour again.</p>', explanation: '$9 + 40 = 49$. Take away 4 full rounds of 12 hours: $49 - 4 \\cdot 12 = 1$.' },
    { difficulty: 'easy', question: 'Write $\\frac{3}{8}$ as a decimal.', accept: [0.375], placeholder: 'Number', hint: '<p>The bar in a fraction means division.</p>', explanation: '$\\frac{3}{8} = 3 \\div 8 = 0.375$.' },
    { difficulty: 'hard', question: 'The number $10101_2$ is written in base 2. Which number is it in base 10?', accept: [21], placeholder: 'Number', hint: '<p>From the right, the places are worth 1, 2, 4, 8, 16, and so on.</p>', explanation: 'From the right, the places are worth 1, 2, 4, 8, 16, and so on. The ones stand for $16 + 4 + 1 = 21$.' },
    { difficulty: 'easy', question: 'Which number lies halfway between $-4$ and $10$ on the number line?', accept: [3], placeholder: 'Number', hint: '<p>The middle has the same distance to both numbers.</p>', explanation: 'Halfway is half of the sum: $\\frac{-4 + 10}{2} = \\frac{6}{2} = 3$. It lies 7 steps from each of the two numbers.' },
    { difficulty: 'hard', question: 'Euler\'s totient: $\\phi(12) =$? (count integers $1 \\leq k \\leq 12$ coprime to 12)', accept: [4, '4'], placeholder: 'Number', explanation: 'Coprime to 12: 1, 5, 7, 11. $\\phi(12) = 4$.' },
    { difficulty: 'medium', question: 'Modular arithmetic: $17 \\mod 5 =$?', accept: [2, '2'], placeholder: 'Number', explanation: '$17 = 3(5) + 2$. Remainder is 2.' },
    { difficulty: 'hard', question: 'What is the smallest positive integer $n$ for which $\\sqrt{48 \\cdot n}$ is an integer?', accept: [3], placeholder: 'Number', hint: '<p>Split off the largest square number.</p>', explanation: '$48 = 16 \\cdot 3$, and 16 is a square number already. The factor 3 needs a second 3: $\\sqrt{48 \\cdot 3} = 4 \\cdot 3 = 12$. So $n = 3$.' },
    { difficulty: 'medium', question: 'The number $i$ has the square $i^2 = -1$. What is $i^{7}$?', accept: ['-i'], placeholder: 'i, -1, -i, or 1', hint: '<p>Write down the first powers. After four steps they repeat.</p>', explanation: 'The powers repeat in the order $i$, $-1$, $-i$, $1$. Dividing 7 by 4 leaves the remainder 3, so this is the third number in the list: $i^{7} = -i$.' },
    { difficulty: 'hard', question: 'What is the smallest positive integer that leaves the remainder 3 when you divide it by 5, and the remainder 4 when you divide it by 7?', accept: [18], placeholder: 'Number', hint: '<p>List the numbers that fit the larger divisor, and test each one with the other.</p>', explanation: 'These numbers leave the remainder 4 for 7: 4, 11, 18. Only the last one also leaves the remainder 3 for 5, because $5 \\cdot 3 + 3 = 18$.' }
  ],
  matching: [
    { difficulty: 'easy', instruction: 'Match each number to its classification:', pairs: [
      { left: '$7$', right: 'Natural number' },
      { left: '$-3$', right: 'Integer' },
      { left: '$\\frac{2}{5}$', right: 'Rational' },
      { left: '$\\sqrt{2}$', right: 'Irrational' },
      { left: '$3 + 2i$', right: 'Complex' }
    ], explanation: 'Each number system extends the previous one.' },
    { difficulty: 'medium', instruction: 'Match each property to its example:', pairs: [
      { left: 'Commutative (add)', right: '$3 + 5 = 5 + 3$' },
      { left: 'Associative (mult)', right: '$(2 \\cdot 3) \\cdot 4 = 2 \\cdot (3 \\cdot 4)$' },
      { left: 'Distributive', right: '$2(x+3) = 2x + 6$' },
      { left: 'Additive identity', right: '$a + 0 = a$' },
      { left: 'Multiplicative inverse', right: '$a \\cdot \\frac{1}{a} = 1$' }
    ] }
  ],
  fillBlanks: [
    { difficulty: 'easy', context: 'Complete the field axioms:', expression: 'Additive identity: $a +$ {{0}} $= a$. Multiplicative identity: $a \\cdot$ {{1}} $= a$.', blanks: [ { accept: [0, '0'], size: 3 }, { accept: [1, '1'], size: 3 } ], explanation: '0 is the additive identity, 1 is the multiplicative identity.' },
    { difficulty: 'medium', context: 'Fill in the number system hierarchy:', expression: '$\\mathbb{N} \\subset$ {{0}} $\\subset \\mathbb{Q} \\subset$ {{1}} $\\subset \\mathbb{C}$', blanks: [ { accept: ['Z', 'ℤ', '\\mathbb{Z}'], size: 3 }, { accept: ['R', 'ℝ', '\\mathbb{R}'], size: 3 } ], hint: '<p>Integers come after naturals. Reals come after rationals.</p>', explanation: '$\\mathbb{N} \\subset \\mathbb{Z} \\subset \\mathbb{Q} \\subset \\mathbb{R} \\subset \\mathbb{C}$.' },
    { difficulty: 'medium', context: 'Number classification:', expression: 'A number that can be written as $p/q$ where $p, q \\in \\mathbb{Z}$, $q \\neq 0$ is {{0}}.', blanks: [ { accept: ['rational', 'a rational number'], size: 10 } ], explanation: 'Rational: expressible as a ratio of integers.' }
  ],
  multiPart: [
    { difficulty: 'hard', question: 'Prove that the sum of two rational numbers is rational.', parts: [
      { question: 'Let $r_1 = \\frac{a}{b}$ and $r_2 = \\frac{c}{d}$ where $a,b,c,d \\in \\mathbb{Z}$ and $b,d \\neq 0$. What is $r_1 + r_2$ as a single fraction?', accept: ['(ad+bc)/bd', 'ad+bc/bd', '(ad+bc)/(bd)'], placeholder: 'e.g. (x+3y)/2z', explanation: '$\\frac{a}{b} + \\frac{c}{d} = \\frac{ad + bc}{bd}$.' },
      { question: 'Is the numerator $ad + bc$ an integer? (yes/no)', accept: ['yes'], placeholder: 'yes or no', explanation: 'Products and sums of integers are integers.' },
      { question: 'Is the denominator $bd$ a nonzero integer? (yes/no)', accept: ['yes'], placeholder: 'yes or no', explanation: '$b \\neq 0$ and $d \\neq 0$ implies $bd \\neq 0$.' },
      { question: 'Therefore $r_1 + r_2$ is in which number set? (Type the symbol letter)', accept: ['Q', 'ℚ'], placeholder: 'One letter', explanation: 'The sum is a ratio of integers with nonzero denominator, so it is in $\\mathbb{Q}$.' }
    ], completionMessage: 'The steps form a complete closure proof for rational addition.' }
  ],
  stuckGuide: { html: `<div class="callout callout-tip"><h4>Number Systems Strategy</h4>
    <ol><li><strong>Classification:</strong> Can it be written as $p/q$? Yes = rational. No = irrational.</li>
    <li><strong>Closure:</strong> Does performing the operation on two elements of the set always produce another element of the set?</li>
    <li><strong>Hierarchy:</strong> $\\mathbb{N} \\subset \\mathbb{Z} \\subset \\mathbb{Q} \\subset \\mathbb{R} \\subset \\mathbb{C}$.</li></ol></div>` }
},

/* TOPIC 1.2: Basic Arithmetic */
{
  id: 'basic-arithmetic',
  title: 'Basic Arithmetic: Operations, Fractions \u0026 Decimals',
  description: 'The four fundamental operations on whole numbers, fractions, and decimals. Arithmetic underlies many quantitative calculations across mathematics.',
  prereqRecap: [],
  whyExists: { html: `
    <p><strong>Role of arithmetic.</strong> Arithmetic establishes the operations used across algebra, calculus, and statistics. Fluency with whole numbers, fractions, and decimals supports setting up and verifying calculations in all later topics.</p>
    ${WHY('Definition of number', '<p>A number is an abstract representation of quantity. The numeral $3$ denotes the shared cardinality of any collection of three objects, independent of the objects counted.</p>')}
  ` },
  formalDefinitions: [
      { term: 'Commutative Property', symbol: '$a + b = b + a$', definition: 'The order of operands does not affect the result. This property holds for addition and multiplication over $\\mathbb{R}$ and fails for subtraction and division.' },
      { term: 'Associative Property', symbol: '$(a + b) + c = a + (b + c)$', definition: 'Grouping of operands does not affect the result. Holds for addition and multiplication. Allows omission of parentheses in chains.' },
      { term: 'Distributive Property', symbol: '$a(b + c) = ab + ac$', definition: 'Multiplication distributes over addition, linking the two operations in algebraic expansion and defining a core ring axiom.' },
      { term: 'Additive Identity', symbol: '$a + 0 = a$', definition: 'Zero is the unique element such that adding it to any number leaves the number unchanged.' },
      { term: 'Multiplicative Identity', symbol: '$a \\cdot 1 = a$', definition: 'One is the unique element such that multiplying any number by it leaves the number unchanged.' }
    ],
    background: {
      title: 'The Four Arithmetic Operations',
      content: '<p><strong>Addition</strong> combines compatible quantities and models changes in position, volume, and related measurements.</p><p><strong>Subtraction</strong> finds the difference between two quantities and acts as the inverse of addition.</p><p><strong>Multiplication</strong> equals repeated addition for nonnegative integer factors and scales quantities in general. Multiplying the length and width of a rectangle gives its area, connecting arithmetic directly to geometric measurement.</p><p><strong>Division</strong> determines either the size of each equal share or the number of equal groups of a given size, acting as the inverse of multiplication. Division by zero is undefined because no real number multiplied by zero yields a nonzero dividend.</p>'
    },
    mathGrammar: [
      { question: 'What does the symbol "$=$" mean?', answer: 'The equals sign states that the left expression and the right expression represent the same mathematical value. For example, $2 + 3 = 5$ states that $2 + 3$ and $5$ denote the same number.' },
      { question: 'Why do we subtract?', answer: 'Subtraction answers "how much more?" or "what remains?" $7 - 3 = 4$ means: starting from 7, if you remove 3, you have 4 left. It is the inverse of addition: it undoes what addition does.' },
      { question: 'Why do we multiply instead of adding repeatedly?', answer: '$5 \\times 4$ means "add five copies of 4": $4 + 4 + 4 + 4 + 4 = 20$. For a nonnegative integer factor, multiplication expresses repeated addition. It also describes scaling and has a geometric meaning: the area of a $5 \\times 4$ rectangle is $20$ square units.' },
      { question: 'Why is division by zero undefined?', answer: 'Division asks "what times the divisor gives the dividend?" $12 \\div 3 = 4$ because $4 \\times 3 = 12$. For $12 \\div 0 = ?$, we need $? \\times 0 = 12$. No number times zero gives 12. There is no number that works, so the operation has no answer. That is what undefined means.' },
      { question: 'What is PEMDAS/BODMAS and why?', answer: 'The order of operations evaluates parentheses, then exponents, then multiplication and division from left to right, and finally addition and subtraction from left to right. This shared convention removes ambiguity so that $2 + 3 \\times 4$ evaluates uniquely to $14$.' }
    ],
    concept: { html: `
    <div class="callout callout-key"><h4>Whole Number Operations</h4>
    <ul>
      <li><strong>Addition (+):</strong> Combining quantities. $3 + 5 = 8$. <em>Commutative</em>: $a + b = b + a$. <em>Associative</em>: $(a + b) + c = a + (b + c)$. Identity: $a + 0 = a$.</li>
      <li><strong>Subtraction (-):</strong> Finding the difference. $8 - 3 = 5$. Subtraction is <em>adding the opposite</em>: $a - b = a + (-b)$. Subtraction is non-commutative: $3 - 5 \\neq 5 - 3$.</li>
      <li><strong>Multiplication ($\\times$):</strong> With a nonnegative integer factor, repeated addition applies: $4 \\times 3 = 3 + 3 + 3 + 3 = 12$. Commutative: $a \\times b = b \\times a$. Identity: $a \\times 1 = a$. Zero property: $a \\times 0 = 0$.</li>
      <li><strong>Division ($\\div$):</strong> Splitting into equal groups. $12 \\div 4 = 3$ means 12 split into 4 equal groups of 3. Division is <em>multiplication by the reciprocal</em>: $a \\div b = a \\times \\frac{1}{b}$.</li>
    </ul>
    ${WHY('Division by zero', '<p>If $6 \\div 0 = x$, then $0 \\times x = 6$. Because $0 \\times x = 0$ for every real number $x$, the equation has no solution. Division by zero is undefined in the real numbers, and $\\infty$ is excluded because $0 \\times \\infty$ has no assigned value.</p>')}</div>

    <div class="callout callout-key"><h4>Fractions</h4>
    <p>For $b \\ne 0$, $\\frac{a}{b}$ is the quotient of $a$ by $b$. If $a$ is a nonnegative integer and $b$ is a positive integer, it can count $a$ pieces of size $1/b$, where $b$ is the number of equal pieces in one whole.</p>
    <ul>
      <li><strong>Equivalent fractions:</strong> $\\frac{a}{b} = \\frac{a \\times k}{b \\times k}$ for any $k \\neq 0$. Example: $\\frac{1}{2} = \\frac{2}{4} = \\frac{3}{6} = \\frac{50}{100}$.</li>
      <li><strong>Simplifying:</strong> Divide numerator and denominator by their GCF. $\\frac{12}{18} = \\frac{12 \\div 6}{18 \\div 6} = \\frac{2}{3}$.</li>
      <li><strong>Addition/Subtraction:</strong> Requires a <em>common denominator</em>. $\\frac{1}{3} + \\frac{1}{4} = \\frac{4}{12} + \\frac{3}{12} = \\frac{7}{12}$.</li>
      <li><strong>Multiplication:</strong> Multiply straight across. $\\frac{2}{3} \\times \\frac{5}{7} = \\frac{10}{21}$.</li>
      <li><strong>Division:</strong> Multiply by the reciprocal. $\\frac{2}{3} \\div \\frac{4}{5} = \\frac{2}{3} \\times \\frac{5}{4} = \\frac{10}{12} = \\frac{5}{6}$.</li>
    </ul>
    ${WHY('Common denominators for fraction addition', '<p>The fractions $\\frac{1}{3}$ and $\\frac{1}{4}$ measure parts of different sizes. Converting both to a common denominator expresses them in equal units, such as twelfths, so their numerators can be added directly.</p>')}
    ${WHY('Division by a fraction via the reciprocal', '<p>Write $\\frac{2}{3} \\div \\frac{4}{5}$ as the complex fraction $\\frac{\\frac{2}{3}}{\\frac{4}{5}}$. Multiplying numerator and denominator by the reciprocal $\\frac{5}{4}$ gives $\\frac{\\frac{2}{3} \\times \\frac{5}{4}}{\\frac{4}{5} \\times \\frac{5}{4}} = \\frac{\\frac{10}{12}}{1} = \\frac{5}{6}$.</p>')}</div>

    <div class="callout callout-key"><h4>Decimals</h4>
    <p>Terminating decimals represent fractions with powers of 10 as denominators. Repeating decimals are also rational; an infinite nonrepeating decimal represents an irrational number.</p>
    <ul>
      <li><strong>Place value:</strong> $3.75 = 3 + \\frac{7}{10} + \\frac{5}{100} = 3\\frac{75}{100} = 3\\frac{3}{4}$.</li>
      <li><strong>Fraction to decimal:</strong> Divide numerator by denominator. $\\frac{3}{8} = 3 \\div 8 = 0.375$.</li>
      <li><strong>Decimal to fraction:</strong> $0.6 = \\frac{6}{10} = \\frac{3}{5}$. $0.125 = \\frac{125}{1000} = \\frac{1}{8}$.</li>
      <li><strong>Percent:</strong> "Per hundred." $45\\% = \\frac{45}{100} = 0.45$.</li>
    </ul></div>

    <div class="callout callout-key"><h4>Order of Operations (PEMDAS/BODMAS)</h4>
    <p>When an expression has multiple operations, evaluate in this order:</p>
    <ol>
      <li><strong>P</strong>arentheses (innermost first)</li>
      <li><strong>E</strong>xponents (powers and roots)</li>
      <li><strong>M</strong>ultiplication and <strong>D</strong>ivision (left to right)</li>
      <li><strong>A</strong>ddition and <strong>S</strong>ubtraction (left to right)</li>
    </ol>
    <p>Example: $3 + 4 \\times 2 = 3 + 8 = 11$, whereas $(3 + 4) \\times 2 = 7 \\times 2 = 14$.</p>
    ${WHY('Precedence convention', '<p>Multiplication has higher precedence than addition by standard mathematical convention, so $3 + 4 \\times 2$ evaluates as $3 + (4 \\times 2) = 11$. Fixed precedence rules eliminate ambiguity in expressions written without full parentheses.</p>')}</div>
  ` },
  definition: { html: '<p><strong>Natural Numbers:</strong> $\\mathbb{N} = \\{1, 2, 3, \\ldots\\}$ (counting numbers).</p><p><strong>Whole Numbers:</strong> $\\{0, 1, 2, 3, \\ldots\\}$ (naturals plus zero).</p><p><strong>GCF:</strong> Greatest Common Factor: the largest number dividing both $a$ and $b$.</p><p><strong>LCD:</strong> Least Common Denominator: the smallest number that both denominators divide evenly into.</p>' },
  abstraction: { html: String.raw`
    <p><strong>Division relates a value, a nonzero divisor, and a quotient. Fractions express that quotient exactly.</strong></p>
    <p>Take $12 \div 3$. The single answer $4$ replies to four different questions:</p>
    <ul>
      <li><strong>Sharing:</strong> split $12$ into $3$ equal shares, giving $4$ in each. ("how much per group")</li>
      <li><strong>Grouping / measuring:</strong> how many groups of $3$ fit inside $12$, giving $4$ groups. ("how many fit")</li>
      <li><strong>Rate / per one:</strong> $12$ for every $3$ is $4$ for every $1$, the unit rate. ("per one")</li>
      <li><strong>Undoing multiplication:</strong> the number that times $3$ gives $12$, namely $4$. ("the inverse")</li>
    </ul>
    <p>All four interpretations satisfy the same equation: if $b\ne0$, $a/b=q$ exactly when $bq=a$. When $a$ and $b$ measure the same kind of quantity, the quotient can count how many units of size $b$ fit into $a$. With different units, the quotient can instead describe a rate or density.</p>
    <p><strong>A fraction represents an exact number.</strong> For $b\ne0$, $\frac{a}{b}$ equals $a\div b$. For example, $\frac{3}{4}$ denotes three units of size one quarter, or the share when $3$ units are divided equally into $4$. The equivalent forms $\frac34$, $\frac68$, and $0.75$ denote the same number in different representations.</p>
    <div class="callout callout-key"><h4>Three interpretations of a fraction</h4>
    <ul>
      <li><strong>A point:</strong> $\frac{3}{4}$ sits three-quarters of the way from $0$ to $1$.</li>
      <li><strong>A division:</strong> $\frac{3}{4} = 3 \div 4$.</li>
      <li><strong>An operator:</strong> "$\frac{3}{4}$ of $12$" scales $12$ by $\frac{3}{4}$: cut into $4$, keep $3$, giving $9$.</li>
    </ul></div>
    <p>The grouping interpretation explains two standard properties of fraction division:</p>
    <ul>
      <li>Dividing a positive amount by a positive fraction less than $1$ yields a larger quotient because a smaller unit fits more times; for example, six $\frac{1}{2}$-cups make $3$ cups.</li>
      <li>Multiplying by the reciprocal follows from the grouping definition: finding how many $\frac{2}{3}$-units fit in a quantity equals multiplying that quantity by $\frac{3}{2}$.</li>
    </ul>
    <p><strong>Connecting phrasing to operations:</strong> Terms such as <em>per</em>, <em>split</em>, and <em>rate</em> frequently indicate division, while <em>of</em> can indicate multiplication, as in three quarters of twelve. Identifying the quantities and their units determines the operation across rate problems, mixtures, tiling, scaling, and probability.</p>
  ` },
  examples: [{
    title: 'Adding Fractions with Unlike Denominators',
    problem: 'Compute $\\frac{2}{5} + \\frac{3}{4}$.',
    steps: [
      { title: 'Find the LCD', content: 'LCD of 5 and 4 is 20.', why: 'The smallest number divisible by both 5 and 4 is $5 \\times 4 = 20$ (since 5 and 4 share no common factors).' },
      { title: 'Convert each fraction', content: '$\\frac{2}{5} = \\frac{2 \\times 4}{5 \\times 4} = \\frac{8}{20}$. $\\quad \\frac{3}{4} = \\frac{3 \\times 5}{4 \\times 5} = \\frac{15}{20}$.', why: 'Multiply numerator and denominator by the same factor. The value does not change.' },
      { title: 'Add numerators', content: '$\\frac{8}{20} + \\frac{15}{20} = \\frac{23}{20} = 1\\frac{3}{20}$.', why: 'Same denominator: add the numerators. $23/20 \\gt 1$, so convert to mixed number.' }
    ]
  },
  {
    title: 'Order of Operations',
    problem: 'Evaluate $2 + 3 \\times (4 - 1)^2 \\div 9$.',
    steps: [
      { title: 'Parentheses', content: '$4 - 1 = 3$. Expression becomes $2 + 3 \\times 3^2 \\div 9$.', why: 'Evaluate innermost parentheses first.' },
      { title: 'Exponents', content: '$3^2 = 9$. Expression becomes $2 + 3 \\times 9 \\div 9$.', why: 'Exponents before multiplication.' },
      { title: 'Multiplication and division (left to right)', content: '$3 \\times 9 = 27$. Then $27 \\div 9 = 3$. Expression becomes $2 + 3$.', why: 'Multiplication and division have equal precedence: evaluate left to right.' },
      { title: 'Addition', content: '$2 + 3 = 5$.', why: 'Final operation.' }
    ]
  },
  {
    title: 'Why dividing by a fraction makes the answer bigger',
    problem: String.raw`How many $\frac{3}{4}$-cup scoops are in $6$ cups of flour?`,
    steps: [
      { title: 'Predict the size of the answer', content: String.raw`More than $6$. Each scoop holds less than a cup, so more than six of them fit. Dividing a positive quantity by a positive number below $1$ makes the numerical result larger.`, why: 'In the grouping interpretation, division counts how many smaller units fit inside the whole.', predict: String.raw`Before any arithmetic: will the answer be more than $6$ or fewer than $6$? Say why in one sentence.` },
      { title: 'Turn the division into a multiplication', content: String.raw`$6 \div \frac{3}{4} = 6 \times \frac{4}{3}$. Asking "how many $\frac{3}{4}$-units fit" is the same as scaling $6$ by the reciprocal $\frac{4}{3}$.`, why: 'Multiplying by the reciprocal $\\frac{4}{3}$ counts how many $\\frac{3}{4}$-cup units fit in $6$ cups.', predict: String.raw`Rewrite $6 \div \frac{3}{4}$ as a multiplication. What do you multiply $6$ by, and why that number?` },
      { title: 'Compute and check', content: String.raw`$6 \times \frac{4}{3} = \frac{24}{3} = 8$ scoops. Check by undoing it: $8 \times \frac{3}{4} = 6$ cups.` }
    ]
  }],
  flashCards: [
      { type: 'define', front: 'What is a number?', back: 'An abstraction for quantity. "3" represents three of anything. Mathematics studies properties of these abstractions.' },
      { type: 'why', front: 'Why is division by zero undefined?', back: 'If $6 / 0 = x$, then $0 \\cdot x = 6$. No x satisfies this. Zero times anything is zero, never 6.' },
      { type: 'why', front: 'Why do fractions need a common denominator for addition?', back: '$1/3$ and $1/4$ are different-sized pieces. Convert to same-sized pieces (twelfths) before combining.' },
      { type: 'how', front: 'How do you divide fractions?', back: 'Multiply by the reciprocal: $(a/b) / (c/d) = (a/b) \\cdot (d/c)$. Flipping and multiplying eliminates the complex fraction.' },
      { type: 'why', front: 'Why does PEMDAS exist?', back: 'The convention makes grouping unambiguous: multiplication precedes addition, so $3 + 4 \\cdot 2 = 3 + 8 = 11$.' },
      { type: 'define', front: 'What is a fraction?', back: '$a/b$ is the quotient of a by nonzero b. For positive integers, b counts the equal parts in one whole and each part has size $1/b$.' }
    ],
    exercises: [
    { difficulty: 'easy', question: '$8 + 6 \\times 3 =$?', options: ['$42$', '$26$', '$30$', '$14$'], correctIndex: 1, hint: '<p>Multiplication before addition.</p>', correctExplanation: '$6 \\times 3 = 18$. $8 + 18 = 26$. Multiplication first (PEMDAS).', wrongExplanations: { 0: '$(8 + 6) \\times 3 = 42$, but without parentheses, multiply first.', 2: 'Check order of operations: $6 \\times 3 = 18$, then $8 + 18 = 26$.', 3: 'Recheck: $6 \\times 3 = 18$, not 6.' } },
    { difficulty: 'easy', question: '$\\frac{1}{3} + \\frac{1}{6} =$?', options: ['$\\frac{2}{9}$', '$\\frac{1}{2}$', '$\\frac{2}{6}$', '$\\frac{1}{9}$'], correctIndex: 1, hint: '<p>Find LCD of 3 and 6.</p>', correctExplanation: 'LCD = 6. $\\frac{2}{6} + \\frac{1}{6} = \\frac{3}{6} = \\frac{1}{2}$.', wrongExplanations: { 0: 'Adding denominators gives $\\frac{1+1}{3+6}$. Convert both fractions to the LCD first, then add the numerators.', 2: '$\\frac{2}{6} = \\frac{1}{3}$, which is just the first fraction. You need to add $\\frac{1}{6}$ too.', 3: '$\\frac{1}{9}$ adds the denominators. Find the LCD instead.' } },
    { difficulty: 'medium', question: '$\\frac{3}{4} \\times \\frac{2}{5} =$?', options: ['$\\frac{5}{9}$', '$\\frac{6}{10}$', '$\\frac{3}{10}$', '$\\frac{6}{9}$'], correctIndex: 2, hint: '<p>Multiply numerators, multiply denominators, then simplify.</p>', correctExplanation: '$\\frac{3 \\times 2}{4 \\times 5} = \\frac{6}{20} = \\frac{3}{10}$.', wrongExplanations: { 0: 'You added instead of multiplied.', 1: 'The denominator is $4 \\times 5 = 20$, not 10.', 3: 'Check your multiplication: $3 \\times 2 = 6$, $4 \\times 5 = 20$.' } },
    { difficulty: 'medium', question: '$\\frac{5}{6} \\div \\frac{2}{3} =$?', options: ['$\\frac{5}{9}$', '$\\frac{5}{4}$', '$\\frac{15}{8}$', '$\\frac{5}{12}$'], correctIndex: 1, hint: '<p>Multiply by the reciprocal: $\\frac{5}{6} \\times \\frac{3}{2}$.</p>', correctExplanation: '$\\frac{5}{6} \\times \\frac{3}{2} = \\frac{15}{12} = \\frac{5}{4} = 1\\frac{1}{4}$.', wrongExplanations: { 0: 'This multiplies by the second fraction instead of its reciprocal.', 2: 'The denominator should be $6 \\times 2 = 12$, not 8.', 3: 'The numerator should be $5 \\times 3 = 15$, not 5.' } },
    { difficulty: 'hard', question: 'Evaluate: $\\frac{2}{3} + \\frac{3}{4} - \\frac{1}{6}$', options: ['$\\frac{5}{12}$', '$\\frac{15}{12}$', '$\\frac{4}{12}$', '$\\frac{1}{4}$'], correctIndex: 1, hint: '<p>LCD of 3, 4, and 6 is 12.</p>', correctExplanation: '$\\frac{8}{12} + \\frac{9}{12} - \\frac{2}{12} = \\frac{15}{12} = \\frac{5}{4} = 1\\frac{1}{4}$.', wrongExplanations: { 0: '$\\frac{5}{12}$ would be $8 + 9 - 12$, but it should be $8 + 9 - 2 = 15$.', 2: 'Check: $\\frac{2}{3} = \\frac{8}{12}$, $\\frac{3}{4} = \\frac{9}{12}$, $\\frac{1}{6} = \\frac{2}{12}$. $8 + 9 - 2 = 15$.', 3: '$\\frac{3}{12} = \\frac{1}{4}$. But $8 + 9 - 2 = 15$, not 3.' } },
    { difficulty: 'hard', question: '$5 - 2 \\times 3 + 4^2 \\div 8 =$?', options: ['$7$', '$1$', '$3$', '$-2$'], correctIndex: 1, hint: '<p>PEMDAS: exponents, then multiplication/division (L to R), then addition/subtraction (L to R).</p>', correctExplanation: '$4^2 = 16$. $2 \\times 3 = 6$. $16 \\div 8 = 2$. $5 - 6 + 2 = 1$.', wrongExplanations: { 0: '$5 - 6 + 2 = 1$, not 7. Addition and subtraction have equal precedence, so evaluate from left to right.', 2: 'Check each step: $4^2 = 16$, $16 \\div 8 = 2$, $2 \\times 3 = 6$. Then $5 - 6 + 2$.', 3: '$5 - 6 = -1$, then $-1 + 2 = 1$.' } }
  ],
  freeResponse: [
    { difficulty: 'medium', question: String.raw`<strong>Apply it (rate):</strong> A printer prints $90$ pages in $4$ minutes at a steady rate. How many pages per minute?`, accept: [22.5, '22.5', '45/2'], placeholder: 'pages per minute', explanation: String.raw`Division as "per one": $90 \div 4 = 22.5$ pages each minute.` },
    { difficulty: 'medium', question: String.raw`<strong>Apply it (measuring):</strong> How many $\frac{2}{3}$-meter ribbons can be cut from a $6$-meter roll?`, accept: [9, '9'], placeholder: 'number of ribbons', explanation: String.raw`Dividing by the unit length gives $6 \div \frac{2}{3} = 6 \times \frac{3}{2} = 9$ ribbons.` },
    { difficulty: 'medium', question: String.raw`<strong>Apply it (fraction as operator):</strong> A recipe uses $\frac{3}{4}$ of a $200$-gram bag of sugar. How many grams?`, accept: [150, '150'], placeholder: 'grams', explanation: String.raw`"$\frac{3}{4}$ of $200$": divide first, $200 \div 4 = 50$, then $\times 3 = 150$.` },
    { difficulty: 'hard', question: String.raw`<strong>Apply it (undo an operator):</strong> $\frac{3}{4}$ of a number is $18$. What is the number?`, accept: [24, '24'], placeholder: 'the number', explanation: String.raw`Undo the scaling by dividing: $18 \div \frac{3}{4} = 18 \times \frac{4}{3} = 24$. Check: $\frac{3}{4}\times 24 = 18$.` },
    { difficulty: 'hard', question: String.raw`<strong>Apply it (GCF in the wild):</strong> A $48$ cm by $36$ cm board is tiled with identical squares and no cutting. What is the largest square side, in cm?`, accept: [12, '12'], placeholder: 'cm', explanation: String.raw`The side must divide both $48$ and $36$, so take the GCF. Euclid: $48 \bmod 36 = 12$, then $36 \bmod 12 = 0$, so $\gcd = 12$ cm.` },
    { difficulty: 'hard', question: String.raw`<strong>Apply it (LCM in the wild):</strong> Two buses leave together; one departs every $12$ minutes, the other every $15$. After how many minutes do they next leave together?`, accept: [60, '60'], placeholder: 'minutes', explanation: String.raw`The next shared time is the LCM: $\operatorname{lcm}(12,15) = \frac{12 \times 15}{\gcd(12,15)} = \frac{180}{3} = 60$ minutes.` },
    { difficulty: 'easy', question: '$7 \\times 8 =$?', accept: [56, '56'], placeholder: 'Number', explanation: '$7 \\times 8 = 56$.' },
    { difficulty: 'easy', question: 'Simplify: $\\frac{12}{18}$', accept: ['2/3'], placeholder: 'Fraction', explanation: 'GCF of 12 and 18 is 6. $\\frac{12 \\div 6}{18 \\div 6} = \\frac{2}{3}$.' },
    { difficulty: 'medium', question: 'Convert 0.75 to a fraction:', accept: ['3/4'], placeholder: 'Fraction', explanation: '$0.75 = \\frac{75}{100} = \\frac{3}{4}$.' },
    { difficulty: 'medium', question: '$\\frac{2}{7} + \\frac{3}{7} =$?', accept: ['5/7'], placeholder: 'Fraction', explanation: 'Same denominator: $\\frac{2+3}{7} = \\frac{5}{7}$.' },
    { difficulty: 'hard', question: 'Evaluate: $(2 + 3)^2 - 4 \\times 3 =$?', accept: [13, '13'], placeholder: 'Number', explanation: '$(5)^2 - 12 = 25 - 12 = 13$. Parentheses, exponents, multiplication, subtraction.' },
    { difficulty: 'easy', question: '$\\frac{1}{4} + \\frac{2}{3} =$?', accept: ['11/12'], placeholder: 'e.g. 5/7', hint: '<p>Find a number that both denominators divide.</p>', explanation: 'Both denominators divide 12: $\\frac{3}{12} + \\frac{8}{12} = \\frac{11}{12}$.' },
    { difficulty: 'medium', question: 'Write the mixed number $3\\frac{2}{5}$ as a single fraction.', accept: ['17/5'], placeholder: 'e.g. 50/9', hint: '<p>How many parts of this size fit into the wholes?</p>', explanation: 'The 3 wholes are $\\frac{15}{5}$, because each one has 5 parts. With the other 2 that is $\\frac{15}{5} + \\frac{2}{5} = \\frac{17}{5}$.' },
    { difficulty: 'medium', question: '$50 - 24 \\div 4 \\cdot 3 =$?', accept: [32], placeholder: 'Number', hint: '<p>Division and multiplication come first, from left to right.</p>', explanation: 'From left to right, $24 \\div 4 = 6$ and $6 \\cdot 3 = 18$. The subtraction comes last: $50 - 18 = 32$.' },
    { difficulty: 'medium', question: '75 students travel in vans with 9 seats each. How many vans do they need?', accept: [9], placeholder: 'Number', hint: '<p>How many vans are full, and who is left over?</p>', explanation: '8 full vans carry $8 \\cdot 9 = 72$ students. The other 3 students need one more van, so the number is $8 + 1 = 9$.' },
    { difficulty: 'hard', question: 'The average of four numbers is 15. Three of them are 12, 9, and 20. What is the fourth one?', accept: [19], placeholder: 'Number', hint: '<p>What do all four numbers add to?</p>', explanation: 'All four numbers add to $4 \\cdot 15 = 60$. The three known ones add to 41, so the fourth is $60 - 41 = 19$.' },
    { difficulty: 'medium', question: '$0.6 \\cdot 0.07 =$?', accept: [0.042], placeholder: 'Number', hint: '<p>Multiply the whole numbers first, and then place the decimal point.</p>', explanation: '$6 \\cdot 7 = 42$. The two factors have three decimal places together, so the result is $0.042$.' },
    { difficulty: 'hard', question: 'You spend $\\frac{1}{3}$ of your money on a book. Then you spend $\\frac{1}{4}$ of the rest on lunch. Now you have 30 dollars. How many dollars did you have at first?', accept: [60], placeholder: 'Number', hint: '<p>Go back from the end. How much money was there before lunch?</p>', explanation: 'Lunch left $\\frac{3}{4}$ of the rest, so before lunch you had $30 \\cdot \\frac{4}{3} = 40$ dollars. The book left $\\frac{2}{3}$ of all your money, so at first you had $40 \\cdot \\frac{3}{2} = 60$ dollars.' }
  ],
  stepBuilder: [
    { difficulty: 'medium', question: 'Add: $\\frac{3}{8} + \\frac{1}{6}$', steps: [
      { content: 'Find LCD of 8 and 6: $\\text{LCM}(8, 6) = 24$.' },
      { content: '$\\frac{3}{8} = \\frac{3 \\times 3}{8 \\times 3} = \\frac{9}{24}$.' },
      { content: '$\\frac{1}{6} = \\frac{1 \\times 4}{6 \\times 4} = \\frac{4}{24}$.' },
      { content: '$\\frac{9}{24} + \\frac{4}{24} = \\frac{13}{24}$.' }
    ], explanation: 'LCD = 24. Convert both fractions, then add numerators.' }
  ],
  matching: [
    { difficulty: 'easy', instruction: 'Match each operation to its property:', pairs: [
      { left: '$a + b = b + a$', right: 'Commutative (addition)' },
      { left: '$a \\times 1 = a$', right: 'Multiplicative identity' },
      { left: '$a + 0 = a$', right: 'Additive identity' },
      { left: '$a \\times 0 = 0$', right: 'Zero property' }
    ] }
  ],
  fillBlanks: [
    { difficulty: 'easy', context: 'Order of operations:', expression: 'In PEMDAS, the E stands for {{0}} and the M stands for {{1}}.', blanks: [ { accept: ['exponents'], size: 10 }, { accept: ['multiplication'], size: 14 } ], explanation: 'P-E-M-D-A-S: Parentheses, Exponents, Multiplication, Division, Addition, Subtraction.' },
    { difficulty: 'medium', context: 'Fraction division:', expression: 'To divide by a fraction, multiply by its {{0}}.', blanks: [ { accept: ['reciprocal', 'inverse'], size: 10 } ], explanation: '$\\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\times \\frac{d}{c}$.' }
  ],
  stuckGuide: { html: String.raw`<div class="callout callout-tip"><h4>Arithmetic Methods</h4>
    <ol>
      <li><strong>Compare two positive fractions by cross-multiplying.</strong> For $\frac{a}{b}$ and $\frac{c}{d}$ with positive denominators, compare $a\cdot d$ with $b\cdot c$; the larger product corresponds to the larger fraction. For $\frac{5}{8}$ and $\frac{7}{11}$, $5\cdot 11 = 55$ and $8\cdot 7 = 56$, so $\frac{7}{11}$ is larger.</li>
      <li><strong>Compare to one half.</strong> Double the numerator: if $2a \gt b$, then $\frac{a}{b} \gt \frac{1}{2}$. For $\frac{5}{9}$, $10 \gt 9$, so $\frac{5}{9} \gt \frac{1}{2}$.</li>
      <li><strong>Find the GCF with Euclid's algorithm.</strong> Replace $(a, b)$ with $(b, a \bmod b)$ until the remainder is $0$; the last nonzero value is the GCF. For $\gcd(48, 18)$, $48 \bmod 18 = 12$, $18 \bmod 12 = 6$, and $12 \bmod 6 = 0$, so $\gcd(48, 18) = 6$.</li>
      <li><strong>Compute the LCM from the GCF.</strong> Use $\operatorname{lcm}(a,b) = \dfrac{a \cdot b}{\gcd(a,b)}$. For example, $\operatorname{lcm}(8, 6) = \frac{48}{2} = 24$.</li>
      <li><strong>Reduce fractions in one division.</strong> Divide numerator and denominator by their GCF: with $\gcd(12, 18) = 6$, $\frac{12}{18} = \frac{2}{3}$.</li>
      <li><strong>Divide before multiplying when taking a fraction of an integer.</strong> For $\frac{3}{8}$ of $40$, compute $40 \div 8 = 5$, then $5 \times 3 = 15$.</li>
      <li><strong>Order of operations (PEMDAS):</strong> Parentheses, exponents, multiplication and division left to right, then addition and subtraction left to right.</li>
    </ol></div>` }
},

/* TOPIC 1.3: Propositional Logic */
{
  id: 'propositional-logic',
  title: 'Propositional Logic & Truth Tables',
  description: 'Propositions, logical connectives, truth tables, and equivalence rules for valid mathematical deduction.',
  prereqRecap: [
    { term: 'Statement', definition: 'A declarative sentence with a definite truth value, either true or false, and never both. For example, "$2 + 3 = 5$" is true and "$7 \\lt 3$" is false.' },
    { term: 'Set Operations', definition: 'Union ($\\cup$), intersection ($\\cap$), complement ($A^c$) from Topic 1.2.' }
  ],
  whyExists: { html: `
    <p><strong>Role of propositional logic.</strong> Mathematical proofs consist of deductive steps built from statements. Propositional logic defines the rules for combining statements and testing whether an inference is valid.</p>
  ` },
  concept: { html: `
    <div class="callout callout-key"><h4>Logical Connectives</h4>
    <ul>
      <li><strong>Negation:</strong> $\\neg P$ ("not $P$"). True when $P$ is false.</li>
      <li><strong>Conjunction:</strong> $P \\wedge Q$ ("$P$ and $Q$"). True only when both are true.</li>
      <li><strong>Disjunction:</strong> $P \\vee Q$ ("$P$ or $Q$"). True when at least one is true.</li>
      <li><strong>Conditional:</strong> $P \\to Q$ ("if $P$ then $Q$"). False only when $P$ is true and $Q$ is false.</li>
      <li><strong>Biconditional:</strong> $P \\leftrightarrow Q$ ("$P$ if and only if $Q$"). True when both have the same truth value.</li>
    </ul>
    ${WHY('Truth table of the conditional when $P$ is false', '<p>Consider the statement "If it rains, I carry an umbrella." When $P$ is false (no rain), the conditional is not falsified regardless of $Q$. The statement $P \\to Q$ is false only when $P$ is true and $Q$ is false.</p>')}</div>
    <div class="callout callout-key"><h4>Logical Equivalences</h4>
    <p>$P \\to Q \\equiv \\neg P \\vee Q$ (conditional expressed as a disjunction).</p>
    <p><strong>Contrapositive:</strong> $P \\to Q \\equiv \\neg Q \\to \\neg P$ (always equivalent).</p>
    <p><strong>Converse:</strong> $Q \\to P$ (not logically equivalent to $P \\to Q$).</p></div>
  ` },
  definition: { html: `<p><strong>Tautology:</strong> A statement that is always true regardless of truth values. <strong>Contradiction:</strong> Always false.</p>` },
  examples: [{
    title: 'Truth Table for Conditional',
    problem: 'Build the truth table for $P \\to Q$.',
    steps: [
      { title: 'Four rows', content: '$P=T, Q=T \\Rightarrow T$. $P=T, Q=F \\Rightarrow F$. $P=F, Q=T \\Rightarrow T$. $P=F, Q=F \\Rightarrow T$.', why: '$P \\to Q$ is false only when $P$ is true and $Q$ is false.' }
    ]
  }],
  flashCards: [
      { type: 'define', front: 'What is a proposition?', back: 'A declarative statement that is either true or false, never both. For example, "2+3=5" is a proposition, whereas "Is it raining?" is a question.' },
      { type: 'why', front: 'Why is "if p then q" true when p is false?', back: 'A conditional $p \\to q$ is false only when $p$ is true and $q$ is false. Whenever $p$ is false, the conditional evaluates to true.' },
      { type: 'how', front: 'How do you negate "All X are Y"?', back: 'The negation of "for all $x$, $P(x)$" is "there exists $x$ such that not $P(x)$." One counterexample disproves a universal claim.' },
      { type: 'define', front: 'What is a tautology?', back: 'A compound statement that is true under every truth assignment. For example, $p \\vee \\neg p$ is always true.' }
    ],
    exercises: [
    { difficulty: 'easy', question: 'If $P$ is true and $Q$ is false, then $P \\wedge Q$ is:', options: ['True', 'False', 'Undefined', 'Both'], correctIndex: 1, hint: '<p>Conjunction ($\\wedge$) requires both operands to be true.</p>', correctExplanation: '$P \\wedge Q$ is true only when both are true. Since $Q$ is false, the conjunction is false.', wrongExplanations: { 0: 'Conjunction requires both operands to be true.', 2: 'Every compound statement has a definite truth value.', 3: 'A statement is either true or false, never both.' } },
    { difficulty: 'easy', question: '$P \\to Q$ is false only when:', options: ['$P$ is false and $Q$ is true', '$P$ is true and $Q$ is false', 'Both are false', 'Both are true'], correctIndex: 1, hint: '<p>A conditional fails only when the hypothesis is true and the conclusion is false.</p>', correctExplanation: '$P \\to Q$ is false exclusively when $P$ is true and $Q$ is false.', wrongExplanations: { 0: 'When $P$ is false, the conditional is vacuously true.', 2: 'Both false makes $P \\to Q$ true (vacuously).', 3: 'Both true makes $P \\to Q$ true.' } },
    { difficulty: 'medium', question: 'The contrapositive of $P \\to Q$ is:', options: ['$Q \\to P$', '$\\neg P \\to \\neg Q$', '$\\neg Q \\to \\neg P$', '$P \\wedge \\neg Q$'], correctIndex: 2, hint: '<p>Negate both and reverse.</p>', correctExplanation: 'Contrapositive: negate both parts and reverse the direction. $\\neg Q \\to \\neg P$.', wrongExplanations: { 0: '$Q \\to P$ is the converse, which reverses the implication without negating either part.', 1: 'That is the inverse.', 3: 'That is the negation of $P \\to Q$.' } },
    { difficulty: 'medium', question: 'Is $P \\vee \\neg P$ a tautology?', options: ['Yes', 'No', 'Only when $P$ is true', 'It depends'], correctIndex: 0, hint: '<p>Check both cases: $P$ true and $P$ false.</p>', correctExplanation: 'If $P$ true: $T \\vee F = T$. If $P$ false: $F \\vee T = T$. Always true: tautology (Law of Excluded Middle).', wrongExplanations: { 1: 'It evaluates to true in every case, which satisfies the definition of a tautology.', 2: 'It evaluates to true both when $P$ is true and when $P$ is false.', 3: 'It does not depend: it is always true.' } },
    { difficulty: 'hard', question: 'Which is logically equivalent to $\\neg(P \\wedge Q)$?', options: ['$\\neg P \\wedge \\neg Q$', '$\\neg P \\vee \\neg Q$', '$P \\vee Q$', '$\\neg P \\to \\neg Q$'], correctIndex: 1, hint: '<p>De Morgans law for logic.</p>', correctExplanation: '$\\neg(P \\wedge Q) \\equiv \\neg P \\vee \\neg Q$ (De Morgans Law).', wrongExplanations: { 0: 'That would be $\\neg(P \\vee Q)$.', 2: 'No logical equivalence between these.', 3: '$\\neg P \\to \\neg Q \\equiv P \\vee \\neg Q$, different from $\\neg P \\vee \\neg Q$.' } },
    { difficulty: 'hard', question: 'A conditional and its converse:', options: ['Are always equivalent', 'Are never equivalent', 'Are equivalent only sometimes', 'Are contradictory'], correctIndex: 2, hint: '<p>$P \\to Q$ and $Q \\to P$ have different truth tables in general.</p>', correctExplanation: 'They agree when $P$ and $Q$ share the same truth value, and differ in general. For example, "if a figure is a square then it is a rectangle" is true, whereas its converse is false.', wrongExplanations: { 0: 'The converse $Q \\to P$ is not logically equivalent to $P \\to Q$.', 1: 'There exist statements where both happen to be true.', 3: 'They can both be true at the same time.' } }
  ],
  freeResponse: [
    { difficulty: 'easy', question: 'If $P$ is TRUE, what is $\\neg P$?', accept: ['false', 'f', 'FALSE'], placeholder: 'true or false', explanation: 'Negation flips the truth value.' },
    { difficulty: 'medium', question: 'Rewrite $P \\to Q$ using only $\\neg$ and $\\vee$:', accept: ['~p v q', '~pvq', 'not p or q', '¬p∨q', '\\neg P \\vee Q', 'negpvq'], placeholder: 'e.g. ~r v s', hint: '<p>$P \\to Q \\equiv \\neg P \\vee Q$.</p>', explanation: '$P \\to Q \\equiv \\neg P \\vee Q$, expressing the conditional as a disjunction.' },
    { difficulty: 'hard', question: 'How many rows does a truth table with 4 variables have?', accept: [16], placeholder: 'Enter a number', explanation: '$2^4 = 16$. Each variable has 2 possible values.' },
    { difficulty: 'easy', question: 'If $p$ is true and $q$ is false, then $p \\land q$ is:', accept: ['false', 'F'], placeholder: 'true/false', explanation: 'Conjunction requires both operands to be true; a single false operand makes it false.' },
    { difficulty: 'medium', question: 'The contrapositive of "if $p$ then $q$" is:', accept: ['if not q then not p', 'if ~q then ~p'], placeholder: 'Statement', explanation: 'Contrapositive: $\\neg q \\to \\neg p$. Logically equivalent to $p \\to q$.' },
    { difficulty: 'hard', question: 'If $p \\to q$ is true and $q$ is false, then $p$ is:', accept: ['false', 'F'], placeholder: 'true/false', explanation: 'Modus Tollens: $p \\to q$ and $\\neg q$ implies $\\neg p$.' },
    { difficulty: 'medium', question: 'Truth table: $T \\land F =$?', accept: ['F', 'false'], placeholder: 'T/F', explanation: 'Conjunction ($\\land$) is true only when both operands are true, so $T \\land F = F$.' },
    { difficulty: 'easy', question: '$T \\lor F =$?', accept: ['T', 'true'], placeholder: 'T/F', explanation: 'Disjunction ($\\lor$) is true when at least one operand is true.' },
    { difficulty: 'medium', question: 'The rows of a truth table are TT, TF, FT, and FF, with $p$ first and $q$ second. Which column belongs to $p \\land \\neg q$? Type its four letters from top to bottom.', accept: ['FTFF', 'F,T,F,F'], placeholder: 'e.g. TTFF', hint: '<p>Go through the four rows one at a time.</p>', explanation: 'It is true only when $p$ is true and $q$ is false. Going through the rows gives the column FTFF.' },
    { difficulty: 'hard', question: 'Biconditional $p \\iff q$ is true when both have the _____ truth value.', accept: ['same', 'equal'], placeholder: 'Property', explanation: '$p \\iff q$ is true when both are true or both are false.' },
    { difficulty: 'medium', question: 'Negation of $\\forall x: P(x)$ is:', accept: ['exists x: not P(x)', '\\exists x: \\neg P(x)'], placeholder: 'Statement', explanation: 'Negate universal: $\\exists x: \\neg P(x)$.' },
    { difficulty: 'medium', question: 'A truth table for $p$, $q$, and $r$ has 8 rows. In how many of them is $(p \\lor q) \\land r$ true?', accept: [3], placeholder: 'Number', hint: '<p>Count the good rows for p and q first. Each of them occurs with r true and with r false.</p>', explanation: 'Both parts must be true. The bracket is true in $3$ of the 4 rows for $p$ and $q$, and $r$ must be true as well. So the number is $3 \\cdot 1 = 3$.' },
    { difficulty: 'medium', question: 'Modus ponens: from $p \\to q$ and $p$, conclude:', accept: ['q'], placeholder: 'Conclusion', explanation: 'Modus ponens: if $p \\to q$ is true and $p$ is true, then $q$ is true.' },
    { difficulty: 'easy', question: 'A truth table has 32 rows, one for every combination of true and false. How many variables does it have?', accept: [5], placeholder: 'Number', hint: '<p>Each new variable doubles the number of rows.</p>', explanation: 'With $n$ variables there are $2^n$ rows. Since $2^{5} = 32$, there are 5 variables.' },
    { difficulty: 'easy', question: 'Let $n = 12$. How many of these three statements are true? (1) $n$ is even and larger than 15. (2) $n$ is a multiple of 3 or of 5. (3) If $n$ is odd, then $n$ is smaller than 20.', accept: [2], placeholder: 'Number', hint: '<p>Test each statement on its own.</p>', explanation: 'Statement (1) is false. Statement (2) is true. Statement (3) is true, because its first part is false. So the number is 2.' },
    { difficulty: 'hard', question: 'A tautology is a proposition that is always:', accept: ['true'], placeholder: 'Value', explanation: 'Tautology: true in every possible interpretation.' },
    { difficulty: 'medium', question: 'Write the negation of $x \\gt 5$ with one of the signs <, >, <=, and >=.', accept: ['x<=5', 'x≤5', 'x\\le 5', 'x\\leq 5', '5>=x', '5≥x'], placeholder: 'e.g. x>100', hint: '<p>Which numbers do not satisfy the condition? Think about the number in the condition itself, too.</p>', explanation: 'The negation is true exactly when the condition is false. The number $5$ does not satisfy it, so it belongs to the negation. This gives $x \\le 5$.' },
    { difficulty: 'hard', question: 'Let $p$ say that a number is even, and let $q$ say that it is larger than 11. How many of the numbers from 1 to 30 satisfy $\\neg(p \\lor q)$?', accept: [6], placeholder: 'Number', hint: '<p>The negation of "or" says that both parts are false.</p>', explanation: 'Both parts must be false: $\\neg p \\land \\neg q$. The number is odd, and it is at most 11. There are 6 such numbers.' },
    { difficulty: 'medium', question: 'The statement $p_1 \\lor p_2 \\lor \\ldots \\lor p_{5}$ joins 5 variables. In how many rows of its truth table is it true?', accept: [31], placeholder: 'Number', hint: '<p>When is a long chain of "or" false?</p>', explanation: 'The table has $2^{5} = 32$ rows. The statement is false only in the one row where all variables are false. So it is true in $32 - 1 = 31$ rows.' },
    { difficulty: 'hard', question: 'On an island, knights always tell the truth, and liars always lie. 10 islanders stand in a row. The first one says "Exactly one of us is a liar", the second one says "Exactly two of us are liars", and so on. The last one says "All 10 of us are liars". How many liars stand in the row?', accept: [9], placeholder: 'Number', hint: '<p>Can two of these statements be true at the same time?</p>', explanation: 'The statements contradict each other, so at most one is true. If none were true, all 10 would be liars, and the last statement would be true after all. So exactly one is true, and $10 - 1 = 9$ islanders are liars.' },
    { difficulty: 'medium', question: 'A truth table has 5 variables, and $p$ and $q$ are two of them. In how many of its rows is $p \\to q$ false?', accept: [8], placeholder: 'Number', hint: '<p>In which case is an implication false? The other variables are free.</p>', explanation: '$p \\to q$ is false only when $p$ is true and $q$ is false. The other $5 - 2 = 3$ variables are free, so there are $2^{3} = 8$ rows.' },
    { difficulty: 'hard', question: 'A truth table for $p$, $q$, $r$, and $s$ has 16 rows. In how many of them is $(p \\lor q) \\land (r \\to s)$ true?', accept: [9], placeholder: 'Number', hint: '<p>The two brackets share no variable. Count the good rows of each one.</p>', explanation: 'The first bracket is true in 3 of the 4 rows for $p$ and $q$. The second one is true in 3 of the 4 rows for $r$ and $s$. Every such pair of rows works: $3 \\cdot 3 = 9$.' },
    { difficulty: 'hard', question: 'The rows of a truth table are TT, TF, FT, and FF, with $p$ first and $q$ second. Which column belongs to $(p \\to q) \\land \\neg q$? Type its four letters from top to bottom.', accept: ['FFFT', 'F,F,F,T'], placeholder: 'e.g. TTFF', hint: '<p>Write down the columns of both parts, and then join them row by row.</p>', explanation: 'The bracket has the column TFTT, and $\\neg q$ has the column FTFT. Both parts must be true. Row by row this gives FFFT.' },
    { difficulty: 'hard', question: 'Each card on a table has a letter on one side and a number on the other. You see 3 vowels, 4 consonants, 6 even numbers, and 2 odd numbers. A rule says: If a card has a vowel, then its number is even. How many cards must you turn over to test the rule for all cards?', accept: [5], placeholder: 'Number', hint: '<p>Which two sides together would break the rule?</p>', explanation: 'Only a vowel together with an odd number breaks the rule. So turn over the cards that show a vowel and the cards that show an odd number: $3 + 2 = 5$.' },
    { difficulty: 'medium', question: 'De Morgan\'s law: $\\neg(p \\wedge q) \\equiv \\neg p \\vee \\neg $ ?', accept: ['q'], placeholder: 'Variable', explanation: '$\\neg(p \\wedge q) \\equiv \\neg p \\vee \\neg q$.' },
    { difficulty: 'hard', question: 'Two wires lead to a lamp. The first wire has 2 switches, and the second one has 3. A wire works only when all of its switches are on, and the lamp needs at least one working wire. In how many settings of all 5 switches is the lamp on?', accept: [11], placeholder: 'Number', hint: '<p>Count the settings for each wire. Which setting is in both counts?</p>', explanation: 'When the first wire works, the other 3 switches are free: $2^{3} = 8$ settings. When the second wire works, the first 2 switches are free: $2^{2} = 4$ settings. The setting with all switches on is in both counts, so there are $8 + 4 - 1 = 11$.' }
  ],
  matching: [
    { difficulty: 'medium', instruction: 'Match each logical connective to its symbol:', pairs: [
      { left: 'Negation', right: '$\\neg$' },
      { left: 'Conjunction (and)', right: '$\\wedge$' },
      { left: 'Disjunction (or)', right: '$\\vee$' },
      { left: 'Conditional', right: '$\\to$' },
      { left: 'Biconditional', right: '$\\leftrightarrow$' }
    ] }
  ],
  stepBuilder: [
    { difficulty: 'medium', question: 'Prove that $P \\to Q$ is equivalent to $\\neg Q \\to \\neg P$ (contrapositive).', steps: [
      { content: '$P \\to Q \\equiv \\neg P \\vee Q$ (conditional as disjunction).' },
      { content: 'By commutativity: $\\neg P \\vee Q \\equiv Q \\vee \\neg P$.' },
      { content: 'Rewrite as conditional: $Q \\vee \\neg P \\equiv \\neg(\\neg Q) \\vee \\neg P$.' },
      { content: '$\\neg(\\neg Q) \\vee \\neg P \\equiv \\neg Q \\to \\neg P$.' },
      { content: 'Therefore $P \\to Q \\equiv \\neg Q \\to \\neg P$. $\\blacksquare$' },
    { difficulty: 'medium', question: 'Given $A = \\{1,2,3,4\\}$ and $B = \\{3,4,5,6\\}$, find $A \\cup B$.', steps: [
      { content: 'List all elements in $A$: $\\{1, 2, 3, 4\\}$.' },
      { content: 'Add elements from $B$ that are not already listed: $5, 6$.' },
      { content: '$A \\cup B = \\{1, 2, 3, 4, 5, 6\\}$.' }
    ], explanation: 'Union ($\\cup$): combine all elements from both sets, listing each element only once.' }
    ], explanation: 'The contrapositive equivalence is fundamental to proof technique.' }
  ],
  fillBlanks: [
    { difficulty: 'easy', context: 'Conditional truth:', expression: '$P \\to Q$ is false only when $P$ is {{0}} and $Q$ is {{1}}.', blanks: [ { accept: ['true', 'T'], size: 5 }, { accept: ['false', 'F'], size: 5 } ], explanation: 'A conditional $P \\to Q$ is false only when the hypothesis $P$ is true and the conclusion $Q$ is false.' },
    { difficulty: 'medium', context: 'De Morgan\'s Law:', expression: '$\\neg(P \\wedge Q) \\equiv \\neg P$ {{0}} $\\neg Q$', blanks: [ { accept: ['\\vee', 'or', 'v', '∨'], size: 4 } ], explanation: 'Negation of a conjunction equals the disjunction of the negations.' }
  ],
  multiPart: [
    { difficulty: 'hard', question: 'Build a truth table for $P \\to (Q \\vee \\neg P)$.', parts: [
      { question: 'When $P=T, Q=T$: result?', accept: ['T', 'true', 'TRUE'], placeholder: 'T or F', explanation: '$T \\to (T \\vee F) = T \\to T = T$.' },
      { question: 'When $P=T, Q=F$: result?', accept: ['F', 'false', 'FALSE'], placeholder: 'T or F', explanation: '$T \\to (F \\vee F) = T \\to F = F$.' },
      { question: 'When $P=F, Q=T$: result?', accept: ['T', 'true', 'TRUE'], placeholder: 'T or F', explanation: '$F \\to \\text{anything} = T$.' },
      { question: 'When $P=F, Q=F$: result?', accept: ['T', 'true', 'TRUE'], placeholder: 'T or F', explanation: '$F \\to \\text{anything} = T$.' },
      { question: 'Is this a tautology? (yes/no)', accept: ['no'], placeholder: 'yes or no', explanation: 'Row 2 is F, so it is not a tautology.' }
    ], completionMessage: 'Truth tables: evaluate from innermost connective outward.' }
  ],
  stuckGuide: { html: `<div class="callout callout-tip"><h4>Logic Strategy</h4>
    <ol><li>Build truth tables for complex expressions.</li>
    <li>$P \\to Q \\equiv \\neg Q \\to \\neg P$ (contrapositive).</li>
    <li>De Morgan: $\\neg(P \\wedge Q) = \\neg P \\vee \\neg Q$.</li></ol></div>` }
},

/* TOPIC 1.4: Quantificational Logic */
{
  id: 'quantificational-logic',
  title: 'Quantificational Logic',
  description: 'Universal ("for all") and existential ("there exists") quantifiers. The language of mathematical definitions and theorems.',
  prereqRecap: [
    { term: 'Proposition', definition: 'A statement with a definite truth value (Topic 1.3).' },
    { term: 'Predicate', definition: 'A statement containing a variable that becomes a proposition when the variable is replaced by a value. "$x > 3$" is a predicate.' },
    { term: 'Negation', definition: '$\\neg P$ reverses the truth value of $P$ (Topic 1.3).' }
  ],
  whyExists: { html: `
    <p><strong>Role of quantifiers.</strong> Propositional logic handles fixed statements and cannot express claims over variables such as "every integer is even" or "there exists a prime larger than 100." Quantifiers extend logic to express universal and existential statements over a domain.</p>
  ` },
  concept: { html: `
    <div class="callout callout-key"><h4>Quantifiers</h4>
    <ul>
      <li><strong>Universal:</strong> $\\forall x, P(x)$ means "$P(x)$ is true for every $x$ in the domain."</li>
      <li><strong>Existential:</strong> $\\exists x, P(x)$ means "there is at least one $x$ for which $P(x)$ is true."</li>
    </ul></div>
    <div class="callout callout-key"><h4>Negation Rules</h4>
    <p>$\\neg(\\forall x, P(x)) \\equiv \\exists x, \\neg P(x)$: "not all" = "there exists one that does not."</p>
    <p>$\\neg(\\exists x, P(x)) \\equiv \\forall x, \\neg P(x)$: "none exists" = "all fail."</p>
    ${WHY('Negating quantifiers', '<p>Saying "not every student passed" is equivalent to saying "at least one student failed," and saying "no solution exists" is equivalent to saying "every candidate fails." Negation exchanges universal and existential quantifiers while negating the predicate.</p>')}</div>
  ` },
  definition: { html: `<p><strong>$\\forall$:</strong> Universal quantifier ("for all"). <strong>$\\exists$:</strong> Existential quantifier ("there exists").</p>` },
  examples: [{
    title: 'Negating Quantified Statements',
    problem: 'Negate: "Every student passed the exam."',
    steps: [
      { title: 'Symbolize', content: '$\\forall s, \\text{Passed}(s)$.', why: 'Universal quantifier over students.' },
      { title: 'Negate', content: '$\\exists s, \\neg\\text{Passed}(s)$: "There exists a student who did not pass."', why: 'Negation flips $\\forall$ to $\\exists$ and negates the predicate.' }
    ]
  }],
  exercises: [
    { difficulty: 'easy', question: '$\\neg(\\forall x, P(x))$ is equivalent to:', options: ['$\\forall x, \\neg P(x)$', '$\\exists x, \\neg P(x)$', '$\\neg \\exists x, P(x)$', '$\\forall x, P(x)$'], correctIndex: 1, hint: '<p>Negation of "for all" becomes "there exists... not."</p>', correctExplanation: '$\\neg(\\forall x, P(x)) \\equiv \\exists x, \\neg P(x)$.', wrongExplanations: { 0: 'That statement claims every $x$ fails $P(x)$, which is stronger than negating "all succeed."', 2: 'That statement claims no $x$ satisfies $P(x)$, which is stronger than the negation of $\\forall x, P(x)$.', 3: 'That is the original, not its negation.' } },
    { difficulty: 'easy', question: '"There exists a prime number greater than 100" uses which quantifier?', options: ['$\\forall$', '$\\exists$', 'Both', 'Neither'], correctIndex: 1, hint: '<p>"There exists" signals $\\exists$.</p>', correctExplanation: '"There exists" is the existential quantifier $\\exists$.', wrongExplanations: { 0: '$\\forall$ means "for all." The claim is about existence.', 2: 'Only one quantifier is used here.', 3: 'The phrase "there exists" is the existential quantifier.' } },
    { difficulty: 'medium', question: 'Negate: $\\exists x \\in \\mathbb{R}, x^2 \\lt 0$', options: ['$\\exists x, x^2 \\geq 0$', '$\\forall x, x^2 \\geq 0$', '$\\forall x, x^2 \\lt 0$', '$\\neg x^2 \\lt 0$'], correctIndex: 1, hint: '<p>$\\neg \\exists \\equiv \\forall \\neg$.</p>', correctExplanation: '$\\neg(\\exists x, x^2 \\lt 0) \\equiv \\forall x, \\neg(x^2 \\lt 0) \\equiv \\forall x, x^2 \\geq 0$.', wrongExplanations: { 0: 'Must also flip $\\exists$ to $\\forall$.', 2: 'Must negate the predicate: $ \\lt 0$ becomes $\\geq 0$.', 3: 'Negating a quantified statement flips the quantifier in addition to negating the predicate.' } },
    { difficulty: 'medium', question: 'Does order matter in $\\forall x, \\exists y, x + y = 0$?', options: ['No', 'Yes: this says for each $x$ there is a $y$', 'Yes: this says there is one $y$ that works for all $x$', 'It is undefined'], correctIndex: 1, hint: '<p>Read left to right. The $y$ can depend on $x$.</p>', correctExplanation: '$\\forall x, \\exists y$ allows $y$ to depend on $x$; here $y = -x$ satisfies $x + y = 0$. Reversing the order to $\\exists y, \\forall x$ claims that a single $y$ works for every $x$, which is false.', wrongExplanations: { 0: 'Order matters: $\\forall x \\exists y$ is very different from $\\exists y \\forall x$.', 2: 'That would be $\\exists y, \\forall x$, which has the opposite meaning.', 3: 'It is well-defined.' } },
    { difficulty: 'hard', question: 'Which is the correct negation of $\\forall \\epsilon \\gt 0, \\exists \\delta \\gt 0, |x-a| < \\delta \\Rightarrow |f(x)-L| < \\epsilon$?', options: ['$\\exists \\epsilon \\gt 0, \\forall \\delta \\gt 0, \\exists x, |x-a| < \\delta \\wedge |f(x)-L| \\geq \\epsilon$', '$\\forall \\epsilon \\gt 0, \\exists \\delta \\gt 0, |f(x)-L| \\geq \\epsilon$', '$\\exists \\epsilon \\leq 0, \\forall \\delta \\leq 0, |f(x)-L| < \\epsilon$', '$\\forall \\epsilon, \\forall \\delta, |f(x)-L| \\geq \\epsilon$'], correctIndex: 0, hint: '<p>Negate each quantifier left to right, then negate the predicate.</p>', correctExplanation: 'Flip each quantifier ($\\forall \\to \\exists$, $\\exists \\to \\forall$) and negate the final predicate. The implication $P \\Rightarrow Q$ negates to $P \\wedge \\neg Q$.', wrongExplanations: { 1: 'Every quantifier must be flipped when negating, including the leading $\\forall$.', 2: 'The bounds on $\\epsilon$ and $\\delta$ (being positive) are part of the domain restriction, not negated.', 3: 'Each quantifier must be flipped individually.' } },
    { difficulty: 'hard', question: 'Is this true: $\\forall n \\in \\mathbb{N}, \\exists m \\in \\mathbb{N}, m > n$?', options: ['Yes', 'No', 'Only for finite $n$', 'Undecidable'], correctIndex: 0, hint: '<p>For any natural number $n$, can you find a larger one?</p>', correctExplanation: 'For any $n$, choose $m = n + 1 > n$. This says there is no largest natural number, which is true.', wrongExplanations: { 1: 'Every natural number has a successor.', 2: 'All natural numbers are finite.', 3: 'This is provable from the Peano axioms.' } }
  ],
  freeResponse: [
    { difficulty: 'easy', question: 'Negate: "All dogs are friendly." Start with "There exists..."', accept: ['there exists a dog that is not friendly', 'there exists a dog that is unfriendly'], placeholder: 'There exists...', explanation: '$\\neg(\\forall x, F(x)) \\equiv \\exists x, \\neg F(x)$.' },
    { difficulty: 'medium', question: 'Write the negation of $\\exists x, x^2 = 5$ using $\\forall$.', accept: ['forall x, x^2 != 5', 'for all x, x squared is not 5'], placeholder: 'For all x,...', explanation: '$\\neg(\\exists x, x^2 = 5) \\equiv \\forall x, x^2 \\neq 5$.' }
  ],
  matching: [
    { difficulty: 'easy', instruction: 'Match each quantified statement to its English:', pairs: [
      { left: '$\\forall x, P(x)$', right: 'For every x, P holds' },
      { left: '$\\exists x, P(x)$', right: 'There is some x where P holds' },
      { left: '$\\neg(\\forall x, P(x))$', right: 'Some x fails P' },
      { left: '$\\neg(\\exists x, P(x))$', right: 'No x satisfies P' }
    ] }
  ],
  fillBlanks: [
    { difficulty: 'easy', context: 'Quantifier negation rules:', expression: '$\\neg(\\forall x, P(x)) \\equiv$ {{0}} $x, \\neg P(x)$', blanks: [ { accept: ['\\exists', 'exists', '∃'], size: 6 } ], explanation: '"Not all" = "there exists one that does not."' },
    { difficulty: 'medium', context: 'Quantifier order:', expression: '$\\forall x, \\exists y$ means $y$ can {{0}} on $x$.', blanks: [ { accept: ['depend'], size: 8 } ], explanation: 'The quantifier order determines whether $y$ can change with $x$.' },
    { difficulty: 'medium', context: 'Modus Ponens:', expression: 'If $p \\to q$ and $p$, then {{0}}.', blanks: [ { accept: ['q'], size: 3 } ], explanation: 'Modus Ponens: given $p \\to q$ and $p$, conclude $q$.' }
  ],
  multiPart: [
    { difficulty: 'hard', question: 'Negate: $\\forall \\epsilon \\gt 0, \\exists \\delta \\gt 0, |x-a| < \\delta \\Rightarrow |f(x)-L| < \\epsilon$.', parts: [
      { question: 'First quantifier $\\forall \\epsilon \\gt 0$ becomes:', accept: ['exists epsilon \\gt 0', '\\exists \\epsilon \\gt 0'], placeholder: 'Negated quantifier', explanation: '$\\forall$ becomes $\\exists$.' },
      { question: 'Second quantifier $\\exists \\delta \\gt 0$ becomes:', accept: ['forall delta \\gt 0', '\\forall \\delta \\gt 0'], placeholder: 'Negated quantifier', explanation: '$\\exists$ becomes $\\forall$.' },
      { question: 'The implication $P \\Rightarrow Q$ negates to:', accept: ['P and not Q', 'P and ~Q'], placeholder: 'Negated predicate', explanation: '$\\neg(P \\to Q) = P \\wedge \\neg Q$.' }
    ], completionMessage: 'Negating the epsilon-delta limit definition: flip quantifiers, negate the predicate.' }
  ],
  stuckGuide: { html: `<div class="callout callout-tip"><h4>Quantifier Strategy</h4>
    <ol><li><strong>Negation:</strong> $\\neg \\forall = \\exists \\neg$. $\\neg \\exists = \\forall \\neg$.</li>
    <li><strong>Order matters:</strong> $\\forall x \\exists y$ means $y$ can depend on $x$.</li>
    <li><strong>Negate implications:</strong> $\\neg(P \\to Q) = P \\wedge \\neg Q$.</li></ol></div>` }
},

/* TOPIC 1.5: Proof Techniques */
{
  id: 'proof-techniques',
  title: 'Proof Techniques',
  description: 'Direct proof, contrapositive, contradiction, and existence proofs. How conclusions follow from stated assumptions.',
  prereqRecap: [
    { term: 'Conditional', definition: '$P \\to Q$ ("if $P$ then $Q$"). The standard form of a theorem (Topic 1.3).' },
    { term: 'Contrapositive', definition: '$\\neg Q \\to \\neg P$, logically equivalent to $P \\to Q$ (Topic 1.3).' },
    { term: 'Even/Odd', definition: 'Even: $n = 2k$ for some integer $k$. Odd: $n = 2k + 1$.' }
  ],
  whyExists: { html: `
    <p><strong>Necessity of proofs.</strong> Checking finitely many examples cannot establish a universal statement. For instance, $n^2 - n + 41$ is prime for $n = 0, 1, 2, \\ldots, 40$, yet factors as $41^2$ at $n = 41$. A proof establishes a conclusion for every case permitted by its assumptions.</p>
  ` },
  concept: { html: `
    <div class="callout callout-key"><h4>Proof Methods</h4>
    <ol>
      <li><strong>Direct Proof:</strong> Assume $P$, derive $Q$ step by step.</li>
      <li><strong>Contrapositive:</strong> Prove $\\neg Q \\to \\neg P$ instead (equivalent to $P \\to Q$).</li>
      <li><strong>Contradiction:</strong> Assume $\\neg$(statement), derive a logical impossibility.</li>
      <li><strong>Proof by Cases:</strong> Split into exhaustive cases, prove each separately.</li>
      <li><strong>Existence Proof:</strong> To prove $\\exists x, P(x)$, exhibit a specific $x$ (constructive) or show non-existence leads to contradiction (non-constructive).</li>
    </ol></div>
    <div class="callout callout-key"><h4>Proof Template (Direct)</h4>
    <p>Claim: If $n$ is even, then $n^2$ is even.</p>
    <p><em>Proof:</em> Assume $n$ is even. By definition, $n = 2k$ for some integer $k$. Then $n^2 = (2k)^2 = 4k^2 = 2(2k^2)$. Since $2k^2$ is an integer, $n^2$ is even. $\\blacksquare$</p>
    ${WHY('Starting from the definition', '<p>The definition supplies the exact algebraic condition given by the hypothesis. Writing an even integer as $n = 2k$ provides an explicit expression that can be manipulated directly toward the conclusion.</p>')}</div>
  ` },
  definition: { html: `<p><strong>Proof:</strong> A logical argument establishing that a statement is true, using axioms, definitions, and previously proven theorems.</p>` },
  examples: [{
    title: 'Proof by Contradiction',
    problem: 'Prove that $\\sqrt{2}$ is irrational.',
    steps: [
      { title: 'Assume the opposite', content: 'Suppose $\\sqrt{2}$ is rational: $\\sqrt{2} = p/q$ in lowest terms ($\\gcd(p,q) = 1$).', why: 'Contradiction proofs start by assuming the negation of the conclusion.' },
      { title: 'Square both sides', content: '$2 = p^2/q^2$, so $p^2 = 2q^2$. So $p^2$ is even, so $p$ is even: $p = 2k$.', why: 'If $p^2$ is even, $p$ must be even (odd squared is odd).' },
      { title: 'Substitute', content: '$(2k)^2 = 2q^2 \\Rightarrow 4k^2 = 2q^2 \\Rightarrow q^2 = 2k^2$. So $q$ is even.', why: 'Same reasoning: $q^2$ is even implies $q$ is even.' },
      { title: 'Contradiction', content: 'Both $p$ and $q$ are even, contradicting $\\gcd(p,q) = 1$. Therefore $\\sqrt{2}$ is irrational. $\\blacksquare$', why: 'We assumed lowest terms, but found both are even: contradiction.' }
    ]
  }],
  exercises: [
    { difficulty: 'easy', question: 'A direct proof of $P \\to Q$ starts by assuming:', options: ['$Q$', '$\\neg P$', '$P$', '$\\neg Q$'], correctIndex: 2, hint: '<p>Direct proof: assume the hypothesis, derive the conclusion.</p>', correctExplanation: 'Assume $P$ (the hypothesis), then use definitions and logic to derive $Q$ (the conclusion).', wrongExplanations: { 0: 'Assuming the conclusion is circular reasoning.', 1: 'Assuming $\\neg P$ proves nothing about $P \\to Q$.', 3: 'Assuming $\\neg Q$ is a contrapositive or contradiction approach.' } },
    { difficulty: 'easy', question: 'To disprove $\\forall x, P(x)$, you need:', options: ['A proof for all $x$', 'One counterexample', 'Two counterexamples', 'A proof by induction'], correctIndex: 1, hint: '<p>"For all" is disproved by finding one exception.</p>', correctExplanation: 'A single counterexample: one $x$ where $P(x)$ is false suffices to disprove a universal claim.', wrongExplanations: { 0: 'Establishing $P(x)$ for every $x$ proves the universal claim rather than disproving it.', 2: 'One counterexample is sufficient.', 3: 'Induction proves, not disproves.' } },
    { difficulty: 'medium', question: 'To prove $P \\to Q$ by contrapositive, you prove:', options: ['$Q \\to P$', '$\\neg P \\to \\neg Q$', '$\\neg Q \\to \\neg P$', '$P \\wedge \\neg Q$'], correctIndex: 2, hint: '<p>Contrapositive: negate both and reverse.</p>', correctExplanation: '$\\neg Q \\to \\neg P$ is logically equivalent to $P \\to Q$.', wrongExplanations: { 0: '$Q \\to P$ is the converse and is not logically equivalent to $P \\to Q$.', 1: '$\\neg P \\to \\neg Q$ is the inverse and is not logically equivalent to $P \\to Q$.', 3: 'That is the negation of $P \\to Q$.' } },
    { difficulty: 'medium', question: 'Which proof technique works for "The sum of two even integers is even"?', options: ['Contradiction', 'Direct proof', 'Cases', 'Induction'], correctIndex: 1, hint: '<p>Use the definition of even: $n = 2k$.</p>', correctExplanation: 'Direct: $m = 2a, n = 2b \\Rightarrow m + n = 2(a+b)$, which is even. $\\blacksquare$', wrongExplanations: { 0: 'Contradiction is unnecessary for this straightforward claim.', 2: 'No case split is needed.', 3: 'Induction is for statements indexed by natural numbers.' } },
    { difficulty: 'hard', question: 'If $n^2$ is even, then $n$ is even. Best technique?', options: ['Direct proof', 'Contrapositive', 'Contradiction', 'Induction'], correctIndex: 1, hint: '<p>Try the contrapositive: "If $n$ is odd, then $n^2$ is odd."</p>', correctExplanation: 'Contrapositive: If $n$ is odd ($n = 2k+1$), then $n^2 = 4k^2+4k+1 = 2(2k^2+2k)+1$ is odd. $\\blacksquare$', wrongExplanations: { 0: 'Direct proof is difficult here because even $n^2$ does not directly reveal $n$.', 2: 'Contradiction works but contrapositive is more direct.', 3: 'Not an induction problem.' } },
    { difficulty: 'hard', question: 'A claim says $P(n)$ holds for every integer. You verify it for $n=1$ and $n=2$. What follows?', options: ['The claim is proved for every integer.', 'The two checked cases hold; the remaining cases are not established.', 'The claim is disproved.', 'Mathematical induction follows automatically.'], correctIndex: 1, hint: '<p>Does the stated domain contain integers beyond the two checked?</p>', correctExplanation: 'The verification establishes those two cases. It does not establish the claim for all integers.', wrongExplanations: { 0: 'Two cases do not exhaust the integers.', 2: 'A counterexample would have to make the claim false.', 3: 'Induction requires a base case and a justified inductive step.' } }
  ],
  freeResponse: [
    { difficulty: 'medium', question: 'Prove: If $n$ is even, then $n + 2$ is even. What is $n + 2$ in terms of $k$ (where $n = 2k$)?', accept: ['2k+2', '2(k+1)', '2k + 2'], placeholder: 'e.g. 5k+1', explanation: '$n = 2k \\Rightarrow n + 2 = 2k + 2 = 2(k + 1)$, which is even.' },
    { difficulty: 'hard', question: 'To prove $\\sqrt{3}$ is irrational by contradiction, you assume $\\sqrt{3} = p/q$ in lowest terms. What equation do you get after squaring?', accept: ['3q^2=p^2', 'p^2=3q^2', '3q2=p2'], placeholder: 'e.g. 5a^2=b^2', explanation: '$\\sqrt{3} = p/q \\Rightarrow 3 = p^2/q^2 \\Rightarrow p^2 = 3q^2$.' }
  ],
  stepBuilder: [
    { difficulty: 'medium', question: 'Construct a direct proof: "The product of two odd integers is odd."', steps: [
      { content: 'Let $m = 2a + 1$ and $n = 2b + 1$ for integers $a, b$.' },
      { content: '$mn = (2a+1)(2b+1) = 4ab + 2a + 2b + 1$.' },
      { content: '$= 2(2ab + a + b) + 1$.' },
      { content: 'Since $2ab + a + b$ is an integer, $mn$ has the form $2k + 1$.' },
      { content: 'Therefore $mn$ is odd. $\\blacksquare$' }
    ], explanation: 'Direct proof: assume the hypothesis, use definitions, derive the conclusion.' }
  ],
  matching: [
    { difficulty: 'easy', instruction: 'Match each proof technique to its approach:', pairs: [
      { left: 'Direct proof', right: 'Assume P, derive Q' },
      { left: 'Contrapositive', right: 'Prove ¬Q → ¬P' },
      { left: 'Contradiction', right: 'Assume ¬(statement), find impossibility' },
      { left: 'Existence proof', right: 'Exhibit a specific example' }
    ] }
  ],
  stuckGuide: { html: `<div class="callout callout-tip"><h4>Proof Strategy</h4>
    <ol><li><strong>What type of statement?</strong> $P \\to Q$: try direct first. "Not possible": try contradiction. $\\exists x$: find an example.</li>
    <li><strong>Start from definitions.</strong> Write out what the hypothesis means, word for word.</li>
    <li><strong>If direct fails:</strong> try contrapositive. If that fails: try contradiction.</li></ol></div>` }
}

] // end topics array
}); // end module push

// Connect arithmetic notation to the structures and models it describes.
// These additions are original explanations and examples, not book excerpts.
const foundations = window.MATH_MODULES[window.MATH_MODULES.length - 1];
const arithmetic = foundations.topics.find(topic => topic.id === 'basic-arithmetic');
const numberSystems = foundations.topics.find(topic => topic.id === 'number-systems');

arithmetic.concept.html += String.raw`
  <div class="callout callout-key">
    <h4>What an operation means depends on the objects</h4>
    <p><strong>Addition combines compatible quantities.</strong> If a tank contains 3 liters and receives 2 liters, its new volume is 5 liters. To add 3 meters and 40 centimeters, first express them in the same unit: $3+0.40=3.40$ meters. Adding a length to a time does not specify a physical quantity.</p>
    <p><strong>Subtraction finds a change or comparison.</strong> If position changes from 8 meters to 3 meters, final minus initial is $3-8=-5$ meters. A negative difference records direction relative to the chosen axis. Reversing the order gives the opposite change. Distance traveled needs more information about the route; it is not generally the signed change.</p>
    <p><strong>Multiplication composes scales.</strong> Scaling a directed displacement by $-2$ reverses its direction on an oriented line and doubles its magnitude. For a positive integer multiplier, multiplication agrees with repeated addition. For real multipliers, scaling and the distributive law extend the idea beyond counting copies. For a rectangle, multiplying its two side lengths gives its area: $(3\,\mathrm m)(4\,\mathrm m)=12\,\mathrm{m}^2$.</p>
    <p><strong>Division reverses multiplication by a nonzero quantity.</strong> $a/b=q$ means $bq=a$, provided $b\neq0$. The same equation can answer two different questions: $12$ liters shared among 3 containers gives 4 liters per container, while $12$ liters divided into 3-liter portions gives 4 portions. Keep the units: $12\,\mathrm m/(3\,\mathrm s)=4\,\mathrm{m/s}$, but $12\,\mathrm m/(3\,\mathrm m)=4$ is a dimensionless ratio.</p>
    <p>Division by zero has no real value. If $a\ne0$, no number $q$ satisfies $0q=a$; if $a=0$, every $q$ satisfies $0q=0$, so there is no unique quotient. A limit with a denominator approaching zero is a separate question: its behavior depends on the whole expression.</p>
    <p><strong>Read each rule with its domain.</strong> For real numbers, multiplication commutes, but subtraction and division generally do not. Even multiplication need not commute for other objects: matrix multiplication can give $AB\ne BA$. Cancellation of $c$ in $ac=bc$ requires $c\ne0$ in the real numbers. For example, canceling $x$ from $x(x-2)=0$ loses the valid solution $x=0$.</p>
  </div>
  <div class="callout callout-key">
    <h4>Powers, roots, logarithms, and sums</h4>
    <p>For an integer $n\geq1$, $a^n$ multiplies $n$ copies of $a$. When $a\ne0$, the exponent laws give $a^0=1$ and $a^{-n}=1/a^n$. A root asks for a number whose power gives the target: $\sqrt{9}=3$ is the nonnegative square root, although both $3$ and $-3$ solve $x^2=9$.</p>
    <p>For $a>0$ and real $x$, $a^x$ extends the exponent rules continuously. A logarithm reverses this operation: for $b>0$, $b\ne1$, and $y>0$, $\log_b y=x$ exactly when $b^x=y$. In $100(1.1)^t$, for example, $t$ counts periods, not necessarily years. Solving for time with logarithms is meaningful only after the growth period and units are stated.</p>
    <p>A finite sum combines a specified list. An infinite sum $\sum_{n=1}^{\infty}a_n$ means the limit of its partial sums, if that limit exists. Infinitely many shrinking terms do not automatically give a finite answer: $\sum 1/n$ diverges even though $1/n\to0$.</p>
    <p>Continue with <a href="#" onclick="MathEngine.navigateTo('precalculus','exponentials-logarithms'); return false;">exponents and logarithms</a>, <a href="#" onclick="MathEngine.navigateTo('calculus-1','derivatives'); return false;">rates of change</a>, or <a href="#" onclick="MathEngine.navigateTo('calculus-2','integration-fundamentals'); return false;">accumulation by integration</a>.</p>
  </div>`;

arithmetic.concept.html += String.raw`
  <div class="callout callout-key">
    <h4>Interpret the relationship before calculating</h4>
    <p>A mathematical operation is a rule with inputs and an output. Its meaning in a model comes from the quantities and the question: adding changes combines compatible changes; subtraction compares two values in a chosen order; multiplication scales a quantity or combines units; and division asks which factor produces a given result.</p>
    <p><strong>The same equation can describe different situations.</strong> In $rq=A$, $r$ could be a rate in meters per minute, $q$ a duration in minutes, and $A$ a distance in meters, if the rate is constant. If $r$ is instead dollars per item and $q$ a count of items, $A$ is a cost. Solving $q=A/r$ requires $r\ne0$ in either model; the units tell us what the quotient represents.</p>
    <p><strong>Check what an operation preserves.</strong> Adding the same real number to each side of an equation preserves its solutions because subtraction undoes the addition. Multiplying each side by a nonzero real number also preserves solutions; multiplying by zero turns every equality into $0=0$ and can introduce candidates. Always test a candidate in the original equation.</p>
    <p><strong>An inverse may need a restricted domain.</strong> Squaring sends both $3$ and $-3$ to $9$, so the output alone cannot identify the input over all real numbers. Restricting the input to $x\geq0$ makes the inverse $\sqrt{y}$ for $y\geq0$. Multiplying by zero similarly loses information: every real input becomes zero, so that operation has no inverse.</p>
    <p><strong>Track units and assumptions.</strong> Converting $2$ meters to $200$ centimeters changes the number used to describe the length, not the length itself. To compare two lengths, write $2\,\mathrm m/(50\,\mathrm{cm})=200\,\mathrm{cm}/(50\,\mathrm{cm})=4$. The ratio is dimensionless. A quotient of distance by time instead has units of speed; it tells an average over the stated interval.</p>
    <p>Use these ideas in <a href="#" onclick="MathEngine.navigateTo('precalculus','functions-domain-range'); return false;">functions and domains</a>, <a href="#" onclick="MathEngine.navigateTo('geometry','area-volume'); return false;">geometric measurement</a>, and <a href="#" onclick="MathEngine.navigateTo('probability-statistics','counting-probability'); return false;">probability</a>. Each link changes the objects or assumptions, while keeping the relationships explicit.</p>
  </div>`;

arithmetic.examples.push(
  {
    title: 'Build a model from a rate and an initial amount',
    problem: String.raw`A machine starts with $10$ meters of material and adds $2.5$ meters per minute at a constant rate for $6$ minutes. How much material is present at the end?`,
    steps: [
      { title: 'Name the quantities', content: String.raw`The rate is $2.5\,\mathrm{m/min}$ and the elapsed time is $6\,\mathrm{min}$. Their product has units of meters.`, why: 'The model assumes the rate applies throughout the stated time.' },
      { title: 'Combine the change and starting amount', content: String.raw`The added amount is $(2.5)(6)=15$ meters. The final amount is $10+15=25$ meters.`, why: 'Multiplication accumulates a constant rate; addition combines compatible amounts.' },
      { title: 'Check and transfer', content: String.raw`Subtract the start from the result: $25-10=15$ meters, agreeing with the calculated addition. If the rate varies, one instantaneous rate is insufficient; use the appropriate average rate or integrate the rate over time.`, why: 'The validity of the result depends on both the arithmetic and the model assumptions.' }
    ]
  },
  {
    title: 'Use a quotient and a changed denominator in probability',
    problem: String.raw`A bag contains $3$ red and $9$ blue tokens, identical except for color. Two are drawn uniformly without replacement. Find the probability that both are red.`,
    steps: [
      { title: 'Model the first draw', content: String.raw`There are $3$ favorable tokens among $12$ equally likely tokens, so the first-draw probability is $3/12=1/4$.`, why: 'A count ratio gives this probability because the individual tokens are equally likely.' },
      { title: 'Update the condition', content: String.raw`Given a red first draw, $2$ red tokens remain among $11$ total. The conditional probability of red on the second draw is $2/11$.`, why: 'Without replacement, both the favorable and total counts change.' },
      { title: 'Combine and compare', content: String.raw`The probability of both events is $(3/12)(2/11)=1/22$. With replacement it would be $(3/12)^2=1/16$, because the second draw would again use the original counts.`, why: 'Multiplication combines a first-event probability with the probability of the second given the first.' }
    ]
  },
  {
    title: 'Decide whether reversing an operation is unique',
    problem: String.raw`A rule squares a real input and produces $9$. Find the possible inputs. How does the answer change if inputs are restricted to $x\geq0$?`,
    steps: [
      { title: 'Solve the original equation', content: String.raw`Both $3$ and $-3$ satisfy $x^2=9$, so the output alone does not identify a unique real input.`, why: 'A rule that maps two different inputs to the same output cannot have a two-sided inverse on that entire domain.' },
      { title: 'Apply the restriction', content: String.raw`With $x\geq0$, only $x=3$ remains. On this restricted domain the inverse of squaring is the principal square root.`, why: 'State the domain before choosing an inverse.' },
      { title: 'Check both cases', content: String.raw`$3^2=9$ and $(-3)^2=9$; only the first input also meets $x\geq0$.`, why: 'Substitution checks the original equation and the additional condition.' }
    ]
  }
);

arithmetic.exercises.push(
  { difficulty: 'medium', question: String.raw`A liquid has a uniform concentration of $5\,\mathrm{g/L}$. How much dissolved material is in $0.4\,\mathrm L$?`, options: [String.raw`$2\,\mathrm g$`, String.raw`$12.5\,\mathrm g$`, String.raw`$5.4\,\mathrm g$`, String.raw`$2\,\mathrm{g/L}$`], correctIndex: 0, hint: '<p>Multiply amount per liter by the number of liters; cancel the units.</p>', correctExplanation: String.raw`$(5\,\mathrm{g/L})(0.4\,\mathrm L)=2\,\mathrm g$, assuming the concentration is uniform.`, wrongExplanations: { 1: 'Dividing 5 by 0.4 does not compute the amount in the given volume.', 2: 'Adding a concentration to a volume does not produce a mass.', 3: 'Multiplying by liters cancels the per-liter unit, leaving grams.' } },
  { difficulty: 'medium', question: String.raw`Why does squaring not have an inverse on the entire real line?`, options: [String.raw`Every square is negative`, String.raw`Different inputs such as $2$ and $-2$ can have the same output`, String.raw`Squaring cannot act on zero`, String.raw`Every input produces a different output`], correctIndex: 1, hint: '<p>Compare the outputs for one positive input and its negative.</p>', correctExplanation: String.raw`$2^2=(-2)^2=4$, so the output does not uniquely determine the real input. Restricting the domain to nonnegative inputs permits the inverse $\sqrt{y}$.`, wrongExplanations: { 0: 'Squares of real numbers are nonnegative.', 2: 'Squaring zero is defined and gives zero.', 3: 'The inputs 2 and -2 both produce 4.' } },
  { difficulty: 'medium', question: String.raw`A bag has $3$ red and $9$ blue tokens. After a uniformly random red draw without replacement, what is the probability that the next token is red?`, options: [String.raw`$1/4$`, String.raw`$2/11$`, String.raw`$3/11$`, String.raw`$2/12$`], correctIndex: 1, hint: '<p>Update both the red count and the total count after the first draw.</p>', correctExplanation: String.raw`After the red draw, 2 red tokens remain among 11 tokens, so the probability is $2/11$.`, wrongExplanations: { 0: 'This uses the original counts and ignores the first draw.', 2: 'One red token has already been removed.', 3: 'The total count also falls from 12 to 11.' } }
);

arithmetic.examples.push(
  {
    title: 'The same quotient, two interpretations',
    problem: String.raw`A $12$-liter supply fills containers of $\frac34$ liter each. How many containers can it fill? What is the quotient if the 12 liters are instead shared equally among 3 containers?`,
    steps: [
      { title: 'Choose the interpretation and units', content: String.raw`For portions, divide total volume by volume per container: $12\,\mathrm L/(\frac34\,\mathrm L)$. The result counts containers.`, why: 'The divisor is the size of each group, so matching units cancel.' },
      { title: 'Solve and check', content: String.raw`$12/(3/4)=12(4/3)=16$. Check: $16(3/4)=12$ liters.`, why: 'Multiplication by the reciprocal reverses multiplication by the nonzero divisor.' },
      { title: 'Change the question', content: String.raw`For 3 equal containers, $12\,\mathrm L/3=4\,\mathrm L$ per container. The divisor is a count, so the answer retains volume units.`, why: 'The equation selects the interpretation; the unit check helps distinguish it.' }
    ]
  },
  {
    title: 'A rate is a quotient of totals',
    problem: String.raw`A traveler goes $60$ km in one hour, then $60$ km in two hours. Find the average speed for the full trip.`,
    steps: [
      { title: 'Define the quantity', content: String.raw`Average speed is total distance divided by total time: $(60+60)\,\mathrm{km}/(1+2)\,\mathrm h$.`, why: 'The two legs occupy different amounts of time; their speeds do not have equal weight.' },
      { title: 'Calculate and check', content: String.raw`$120/3=40\,\mathrm{km/h}$. It lies between the two leg speeds, 60 and 30 km/h, and is closer to 30 because that speed lasted longer.`, why: 'An unweighted average of the two speeds would answer a different question.' },
      { title: 'Transfer', content: String.raw`If each leg instead lasted one hour at the same two speeds, the total would be $90$ km in 2 hours, giving $45\,\mathrm{km/h}$.`, why: 'Changing the time weights changes the average even when the two speeds are unchanged.' }
    ]
  },
  {
    title: 'When cancellation loses a solution',
    problem: String.raw`Solve $x(x-2)=0$. A student divides both sides by $x$ and concludes that $x=2$ is the only answer. What went wrong?`,
    steps: [
      { title: 'Check the restriction', content: String.raw`Dividing by $x$ is allowed only in the case $x\ne0$. The original equation also permits $x=0$.`, why: 'A transformation can narrow the domain unless its conditions are recorded.' },
      { title: 'Split the cases', content: String.raw`If $x=0$, the original equation holds. If $x\ne0$, division gives $x-2=0$, so $x=2$.`, why: 'The zero-product rule gives the same two cases directly.' },
      { title: 'Check the result', content: String.raw`Both $0(0-2)=0$ and $2(2-2)=0$. The solution set is $\{0,2\}$.`, why: 'Substitution into the original equation checks each candidate.' }
    ]
  }
);

arithmetic.exercises.push(
  { difficulty: 'medium', question: String.raw`A machine processes $18$ meters of material in $3$ seconds at a constant rate. What is its rate?`, options: [String.raw`$6\,\mathrm{m/s}$`, String.raw`$6\,\mathrm{s/m}$`, String.raw`$21\,\mathrm m$`, String.raw`$54\,\mathrm{m\,s}$`], correctIndex: 0, hint: '<p>Divide the distance by the time and carry the units.</p>', correctExplanation: String.raw`$18\,\mathrm m/(3\,\mathrm s)=6\,\mathrm{m/s}$.`, wrongExplanations: { 1: 'Seconds per meter is the reciprocal quantity, not distance per time.', 2: 'Adding time to distance does not produce a rate.', 3: 'Multiplication produces meter-seconds, not meters per second.' } },
  { difficulty: 'medium', question: String.raw`Which transformation can remove a solution when $x=0$ is permitted?`, options: [String.raw`Adding $2$ to both sides`, String.raw`Multiplying both sides by $3$`, String.raw`Dividing both sides by $x$`, String.raw`Subtracting $5$ from both sides`], correctIndex: 2, hint: '<p>Check whether the operation is defined at the permitted input.</p>', correctExplanation: String.raw`Division by $x$ excludes $x=0$, so a solution there can be lost.`, wrongExplanations: { 0: 'Adding the same value preserves equality for every real x.', 1: 'Multiplication by a nonzero constant preserves equivalent real equations.', 3: 'Subtracting the same value preserves equality for every real x.' } },
  { difficulty: 'medium', question: String.raw`Which statement about $\sqrt{9}$ and $x^2=9$ is correct over the reals?`, options: [String.raw`$\sqrt9=\pm3$`, String.raw`$\sqrt9=3$, and the equation has solutions $3$ and $-3$`, String.raw`$\sqrt9=-3$ only`, String.raw`The equation has no real solutions`], correctIndex: 1, hint: '<p>Distinguish the principal square root from all solutions of an equation.</p>', correctExplanation: String.raw`The symbol $\sqrt9$ denotes the nonnegative root, 3; both 3 and -3 square to 9.`, wrongExplanations: { 0: 'The radical symbol denotes one nonnegative value, not both solutions.', 2: 'The principal square root is nonnegative.', 3: 'Both 3 and -3 satisfy the equation.' } }
);
arithmetic.freeResponse.push(
  { difficulty: 'medium', question: String.raw`A $6$-liter quantity is divided into portions of $\frac34$ liter. How many portions are there?`, accept: [8], placeholder: 'Number of portions', hint: '<p>Divide total volume by volume per portion, then check by multiplication.</p>', explanation: String.raw`$6/(3/4)=8$ portions, and $8(3/4)=6$ liters.`, solution: String.raw`$6/(3/4)=6(4/3)=8$; multiplying 8 portions by $3/4$ liter checks the total.` },
  { difficulty: 'medium', question: String.raw`A trip covers $60$ km in one hour and $60$ km in two hours. What is its average speed in km/h?`, accept: [40], placeholder: 'km/h', hint: '<p>Use total distance divided by total time.</p>', explanation: String.raw`The trip covers $120$ km in $3$ hours, so average speed is $40\,\mathrm{km/h}$.` }
);

numberSystems.concept.html += String.raw`
  <div class="callout callout-key">
    <h4>Example: interpreting an exact expression</h4>
    <p>Start with the number $\pi$, the circumference-to-diameter ratio of a Euclidean circle. Squaring gives $\pi^2=\pi\cdot\pi$. Dividing that number by 6 gives the unique real $q$ satisfying $6q=\pi^2$. Its decimal value is approximately $1.6449340668$; the expression $\pi^2/6$ is exact, while this decimal is rounded.</p>
    <p>Geometry supplies one interpretation. A circular sector of radius $\sqrt{\pi}$ units and angle $\pi/3$ radians has area $\frac12r^2\theta=\pi^2/6$ square units. The sector area is one sixth of $\pi^2$ square units. By contrast, a full unit circle has area $\pi$ square units.</p>
    <p>The same number is also the value of the <strong>Basel series</strong>:</p>
    <p>$$\sum_{n=1}^{\infty}\frac1{n^2}=1+\frac14+\frac19+\frac1{16}+\cdots=\frac{\pi^2}{6}.$$</p>
    <p>The ellipsis denotes the limit of finite partial sums rather than a final term. The first four terms total $205/144\approx1.42361$. For $N\geq1$, comparing the decreasing function $1/x^2$ with rectangles gives $1/(N+1)\leq\sum_{n=N+1}^{\infty}1/n^2\leq1/N$. At $N=4$ this bounds the infinite sum between about $1.62361$ and $1.67361$. The bound supports convergence; it does not by itself prove the exact value.</p>
    <details><summary>Derivation of $\pi^2/6$ via Fourier series</summary>
      <p>One rigorous route uses Fourier series and Parseval's theorem. On $(-\pi,\pi)$, the function $f(x)=x$ has sine coefficients $b_n=2(-1)^{n+1}/n$ and zero cosine coefficients. Parseval equates its mean-square integral to the sum of squared coefficients:</p>
      <p>$$\frac1\pi\int_{-\pi}^{\pi}x^2\,dx=\frac{2\pi^2}{3}=\sum_{n=1}^{\infty}\frac4{n^2}.$$</p>
      <p>Dividing by 4 gives $\sum_{n=1}^{\infty}1/n^2=\pi^2/6$. Parseval is a theorem about the mean-square size of a function and its Fourier coefficients; this calculation uses it rather than proving it here. The interval endpoints and the periodic extension account for $\pi$ entering the calculation.</p>
    </details>
    <p>Use the exact expression when algebraic structure matters; use a decimal with an error bound for numerical work. See related methods in <a href="#" onclick="MathEngine.navigateTo('calculus-2','integration-fundamentals'); return false;">integration</a> and <a href="#" onclick="MathEngine.navigateTo('precalculus','exponentials-logarithms'); return false;">inverse operations</a>.</p>
  </div>`;

numberSystems.examples.push({
  title: 'Interpret and bound an exact constant',
  problem: String.raw`Explain $\pi^2/6$ as a quotient and estimate $\sum_{n=1}^{\infty}1/n^2$ using its first four terms.`,
  steps: [
    { title: 'Read the expression', content: String.raw`$\pi^2/6$ is the number that gives $\pi^2$ when multiplied by 6. It is approximately 1.644934, not 1.644934 exactly.`, why: 'Division by nonzero 6 is the inverse of scaling by 6.' },
    { title: 'Build a partial sum', content: String.raw`$1+1/4+1/9+1/16=205/144\approx1.42361$. The remaining terms are positive.`, why: 'A partial sum adds finitely many terms and approximates the infinite series.' },
    { title: 'Bound the remainder', content: String.raw`The remainder after four terms lies between $1/5$ and $1/4$, so the infinite sum lies between $205/144+1/5$ and $205/144+1/4$.`, why: 'An integral comparison controls all omitted terms at once.' },
    { title: 'Identify the theorem', content: String.raw`The Basel identity establishes that the limit is exactly $\pi^2/6$. The bounds alone do not establish that equality.`, why: 'Numerical agreement and a proof of an exact identity answer different questions.' }
  ]
});
numberSystems.exercises.push(
  { difficulty: 'medium', question: String.raw`What does $\pi^2/6$ mean as a quotient?`, options: [String.raw`The real number $q$ for which $6q=\pi^2$`, String.raw`The number $q$ for which $q^2=\pi/6$`, String.raw`The circumference of every circle`, String.raw`Exactly $1.6449$`], correctIndex: 0, hint: '<p>Translate division into its inverse multiplication equation.</p>', correctExplanation: String.raw`Since $6\ne0$, $\pi^2/6$ is the unique real $q$ satisfying $6q=\pi^2$.`, wrongExplanations: { 1: 'That equation asks for a square root, not the stated quotient.', 2: 'Circumference depends on the radius or diameter.', 3: '1.6449 is a rounded approximation, not the exact value.' } },
  { difficulty: 'hard', question: String.raw`Let $S_N=\sum_{n=1}^{N}1/n^2$. What is true for every positive integer $N$?`, options: [String.raw`$S_N=\pi^2/6$`, String.raw`$0<\pi^2/6-S_N\leq1/N$`, String.raw`$S_N>\pi^2/6$`, String.raw`The remainder equals $1/N$`], correctIndex: 1, hint: '<p>The omitted terms are positive; compare their sum with an integral.</p>', correctExplanation: String.raw`The omitted positive tail is at most $\int_N^\infty x^{-2}\,dx=1/N$.`, wrongExplanations: { 0: 'Each finite partial sum omits positive terms.', 2: 'All omitted terms are positive, so the partial sum is below the limit.', 3: 'The integral gives an upper bound, not exact equality.' } }
);
})();
