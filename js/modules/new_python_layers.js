/* Python from First Principles, topics 13 to 16: graphs, and the layers below and above the language. See m_python.js for the code marks. */
(function () {
  'use strict';
  if (!window.DeepenContent || !window.PyText) return;
  const T = window.PyText.write;

  /* ============================================================
     13. Graphs and Shortest Paths
     ============================================================ */
  window.DeepenContent.addTopic('python', {
    id: 'graphs-search',
    title: 'Graphs and Shortest Paths',
    description: 'Describe a map, a puzzle, or a network as places with connections, and find a shortest way through it.',
    intuitionLab: false,
    foundationRefs: [
      { moduleId: 'python', topicId: 'dictionaries-hashing', note: 'A graph is a dictionary, and a set or dictionary remembers which places are known.' },
      { moduleId: 'python', topicId: 'control-invariants', note: 'An invariant proves that the first way found is a shortest one.' }
    ],
    prereqRecap: [
      { term: 'Dictionary lookup', definition: T`«graph[place]» finds the value for a key in about one step on average.` },
      { term: 'Loop over a list', definition: T`A «for» loop goes through a list by position. An item added at the end is reached later in the same loop.` }
    ],
    hook: T`<div class="callout callout-puzzle"><h4>Puzzle: The Knight's Trip</h4><p>A knight stands in one corner of an empty chessboard. It moves two squares in one direction and one square to the side. How many moves does it need to reach the opposite corner, and how can you be sure that no shorter trip exists?</p></div>`,
    whyExists: { html: T`<p>Road maps, web links, family trees, and the positions of a puzzle look different. They share one shape: places, and steps between them. A program that understands this shape once can answer questions about all of them.</p>` },
    concept: { html: T`
      <h4>Places and connections</h4>
      <p>A <strong>graph</strong> consists of places and of connections between pairs of places. In Python a dictionary describes it well: each place is a key, and its value lists the neighbors.</p>«««
roads = {
    "A": ["B", "C"],
    "B": ["A", "D"],
    "C": ["A", "D", "E"],
    "D": ["B", "C", "F"],
    "E": ["C", "F"],
    "F": ["D", "E"],
}
print(roads["C"])
»»»<h4>Search in waves</h4>
      <p>Drop a stone at the start. The first wave touches all neighbors of the start: they have distance $1$. The second wave touches the neighbors of those that no wave has touched before: distance $2$. A place keeps the number of the first wave that reaches it.</p>«««
def distances(graph, start):
    known = {start: 0}
    queue = [start]
    for place in queue:
        for near in graph[place]:
            if near not in known:
                known[near] = known[place] + 1
                queue.append(near)
    return known

roads = {"A": ["B", "C"], "B": ["A", "D"], "C": ["A", "D"], "D": ["B", "C"]}
print(distances(roads, "A"))
»»»<p>This is <strong>breadth-first search</strong>. The list «queue» holds the places in the order in which they were found. New places join at the end, and the loop takes them from the front. Adding at the end while a loop runs is safe, because the loop counts positions. Removing items would not be.</p>
      <h4>Why the first way is a shortest one</h4>
      <p>The queue is always sorted by distance: first all places at distance $d$, then some at distance $d + 1$, and nothing else. So a place is found from a neighbor that lies as close to the start as possible. A shorter way would have to come through a place that was handled earlier, and that place would already have found it.</p>
      <h4>The cost</h4>
      <p>Each place enters the queue once. For each place the inner loop looks at its connections once. With $V$ places and $E$ two-way connections the program takes about $V + 2E$ steps, so the cost is $O(V + E)$. The test «near not in known» must be quick for this. A list in place of the dictionary would hide a loop there.</p>
      <h4>The graph that nobody writes down</h4>
      <p>For the knight, a place is a square, such as «(0, 0)». Its neighbors can be computed when they are needed, so no dictionary with all moves is necessary. The same holds for a puzzle: a place is a position of the puzzle, and a connection is one legal move. The shortest solution of the puzzle is a shortest way in that graph. The waves reach the opposite corner in the sixth round, and that is also the proof that five moves are too few.</p>
      <h4>Taking the newest place first</h4>
      <p>If the program takes the place that was added last, it follows one way to its end before it tries another. This is <strong>depth-first search</strong>, and a recursive function does it with the call stack. It also finds everything that can be reached, but the ways it finds can be long.</p>` },
    definition: { html: T`<p>A graph has a set $V$ of places and a set $E$ of connections. A <strong>path</strong> of length $k$ is a list of places $v_0, v_1, \ldots, v_k$ in which each neighboring pair is connected. The <strong>distance</strong> $d(s, v)$ is the smallest length of a path from $s$ to $v$.</p>` },
    formalDefinitions: [
      { term: 'Graph', symbol: T`$G = (V, E)$`, definition: 'A set of places together with a set of connections between pairs of them.' },
      { term: 'Distance', symbol: T`$d(s, v)$`, definition: T`The smallest number of connections on a path from $s$ to $v$. It has no value if no path exists.` },
      { term: 'Breadth-first search', symbol: T`$O(V + E)$`, definition: 'A search that handles places in the order of their distance from the start.' }
    ],
    examples: [{
      title: 'Run the search by hand',
      problem: T`The connections are A-B, A-C, B-D, C-D, C-E, D-F, and E-F. Find the distance from A to every place.`,
      steps: [
        { title: 'Start', content: T`«known» is A: $0$, and the queue is A.`, why: 'The start is reached with no step.' },
        { title: 'First wave', content: T`A finds B and C at distance $1$. The queue is A, B, C.`, why: 'They are the neighbors of A.' },
        { title: 'Second wave', content: T`B finds D at distance $2$. C finds E at distance $2$, and D is already known.`, why: 'A known place keeps its first number.' },
        { title: 'Third wave', content: T`D finds F at distance $3$. E finds nothing new.`, why: T`F is reached by a path with three connections, such as A, B, D, F.` }
      ]
    }],
    stuckGuide: { html: T`<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>Say what a place is. For a puzzle it is one complete position.</li><li>Say what one step is, and write a function that lists the neighbors.</li><li>Mark a place as known when it joins the queue, and not later.</li><li>Ask whether every step counts the same. If roads have lengths, waves of equal steps are not enough.</li></ol></div>` },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        { title: 'Core Task', content: 'Turn a question into places and steps, and find the smallest number of steps.' },
        { title: 'Method', content: 'Known places with their distance, a queue in the order of discovery, and one look at each connection.' },
        { title: 'Contrasting / Limiting Case', content: 'With the newest place first the search still reaches everything, but its ways need not be short.' },
        { title: 'When This Method Fails', content: 'If steps have different lengths, the place with the smallest total length must come next. A queue does not give that order.' }
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        { title: 'The invariant of the queue', content: T`Claim: at every moment the distances in the rest of the queue read $d, \ldots, d, d+1, \ldots, d+1$. It holds at the start with one place at $0$. A round removes a place with distance $d$ and adds places with $d + 1$ at the end, so the pattern stays.` },
        { title: 'No distance is too large', content: T`Suppose some place $v$ gets a number that is larger than its true distance, and choose such a $v$ with the smallest true distance $k$. The place $u$ before it on a shortest path has true distance $k - 1$ and the right number. When $u$ is handled, $v$ is either new and gets $k$, or it was found by a place that was handled earlier, whose number is at most $k - 1$. Both cases contradict the choice of $v$.` },
        { title: 'No distance is too small', content: T`Each number $m$ belongs to a path with $m$ connections: follow the places that found each other back to the start. The true distance is therefore at most $m$, and with the part above it is equal to $m$.` }
      ]
    },
    cliffhanger: { question: 'All your programs, this one too, run on a device that knows only two states. How can two states describe a number, a word, or a program?', targetModuleId: 'python', targetTopicId: 'bits-bytes', label: 'Continue to Bits, Numbers, and Text' },

    codeTasks: {
      explain: {
        prompt: 'Explain to a friend why a search in waves finds a shortest way, and why a search that always follows the newest place may not.',
        points: ['The waves reach all places at distance 1 before any place at distance 2, and so on.', 'A place keeps the number of the first wave that touches it.', 'A shorter way would have touched the place in an earlier wave.', 'Following the newest place goes deep first, so it can reach a near place by a long detour.']
      },
      tasks: [
        { title: 'The way itself', prompt: T`Return a shortest way from «start» to «goal» as a list of places, or an empty list if there is none.`,
          starter: 'def way(graph, start, goal):\n    known = {start}\n    queue = [start]\n    for place in queue:\n        for near in graph[place]:\n            if near not in known:\n                known.add(near)\n                queue.append(near)\n    return queue\n', tests: 'g = {1: [2, 3], 2: [1, 4], 3: [1, 4], 4: [2, 3, 5], 5: [4], 6: []}\nway(g, 1, 1) == [1]\nlen(way(g, 1, 5)) == 4\nway(g, 1, 5)[0] == 1 and way(g, 1, 5)[-1] == 5\nway(g, 5, 4) == [5, 4]\nway(g, 1, 6) == []',
          hint: T`Use a dictionary «came_from» in place of the set. It tells for each place from where it was found. At the end, walk back from the goal and reverse the list.`, solution: 'def way(graph, start, goal):\n    came_from = {start: None}\n    queue = [start]\n    for place in queue:\n        for near in graph[place]:\n            if near not in came_from:\n                came_from[near] = place\n                queue.append(near)\n    if goal not in came_from:\n        return []\n    result = [goal]\n    while result[-1] != start:\n        result.append(came_from[result[-1]])\n    return result[::-1]\n',
          explanation: T`Every place remembers one neighbor that is one step closer to the start. Going back through these neighbors gives a shortest way.` },
        { title: 'The knight', prompt: T`Return the smallest number of knight moves from «start» to «goal» on a board with 8 rows and 8 columns. Squares are pairs such as «(0, 0)». Compute the neighbors when you need them.`,
          starter: 'def knight(start, goal):\n    return 0\n', tests: 'knight((0, 0), (0, 0)) == 0\nknight((0, 0), (1, 2)) == 1\nknight((0, 0), (0, 1)) == 3\nknight((0, 0), (7, 7)) == 6',
          hint: T`The eight moves are the pairs with $1$ and $2$ in both orders and with all signs. Skip squares outside the board.`, solution: 'def knight(start, goal):\n    moves = [(1, 2), (2, 1), (2, -1), (1, -2), (-1, -2), (-2, -1), (-2, 1), (-1, 2)]\n    known = {start: 0}\n    queue = [start]\n    for row, col in queue:\n        for down, right in moves:\n            near = (row + down, col + right)\n            if near not in known and 0 <= near[0] < 8 and 0 <= near[1] < 8:\n                known[near] = known[(row, col)] + 1\n                queue.append(near)\n    return known[goal]\n',
          explanation: T`The graph has $64$ places. It is never written down, because a square is enough to compute its neighbors.` },
        { title: 'Two jugs', prompt: T`Two jugs hold «a» and «b» liters and start empty. One step fills a jug, empties a jug, or pours from one into the other until the first is empty or the second is full. Return the smallest number of steps until one jug holds exactly «target» liters, or «-1» if that is impossible.`,
          starter: 'def jugs(a, b, target):\n    if target == 0:\n        return 0\n    if target in (a, b):\n        return 1\n    return -1\n', tests: 'jugs(3, 5, 0) == 0\njugs(3, 5, 5) == 1\njugs(3, 5, 4) == 6\njugs(4, 6, 3) == -1\njugs(7, 11, 8) >= 1',
          hint: T`A place is the pair of present contents, «(x, y)». List the six possible next pairs. When you pour from «x», the amount is the smaller of «x» and the room «b - y».`, solution: 'def jugs(a, b, target):\n    known = {(0, 0): 0}\n    queue = [(0, 0)]\n    for x, y in queue:\n        if target in (x, y):\n            return known[(x, y)]\n        there = min(x, b - y)\n        back = min(y, a - x)\n        for near in [(a, y), (x, b), (0, y), (x, 0), (x - there, y + there), (x + back, y - back)]:\n            if near not in known:\n                known[near] = known[(x, y)] + 1\n                queue.append(near)\n    return -1\n',
          explanation: T`There are at most $(a + 1)(b + 1)$ pairs, so the search always ends. If the queue runs empty, no list of steps can reach the target. For jugs of $4$ and $6$ liters every amount stays even.` }
      ]
    },

    exercises: [
      { difficulty: 'easy', question: T`Connections: A-B, B-C, C-D, A-D. What is the distance from A to C?`, options: [T`$1$`, T`$2$`, T`$3$`, T`$4$`], correctIndex: 1, hint: '<p>Write down the first wave from A, then the second.</p>', correctExplanation: T`B and D are in the first wave. Both lead to C in the second.`,
        wrongExplanations: { 0: 'A and C are not connected directly.', 2: 'Three connections would be a detour.', 3: 'Four connections lead once around, back to A.' } },
      { difficulty: 'easy', question: T`Which places does the search handle first?`, options: ['Those that were found first', 'Those that were found last', 'Those with the most neighbors', 'Those that come first in the alphabet'], correctIndex: 0, hint: '<p>New places join at the end of the queue.</p>', correctExplanation: 'The queue keeps the order of discovery, so near places come before far ones.',
        wrongExplanations: { 1: 'This describes a search that goes deep first.', 2: 'The number of neighbors plays no part.', 3: 'The names of the places play no part.' } },
      { difficulty: 'medium', question: T`A program marks a place as known only when the loop handles it. What goes wrong?`, options: ['The distances become too small', 'Nothing changes', 'A place can join the queue many times', 'The search never ends'], correctIndex: 2, hint: '<p>Two neighbors in one wave can find the same place.</p>', correctExplanation: 'Between discovery and handling, every other neighbor adds the place again. The queue can grow far beyond the number of places.',
        wrongExplanations: { 0: 'The first number stays the smallest.', 1: 'The result can be the same, but the work grows.', 3: 'Each place is still marked in the end.' } },
      { difficulty: 'medium', question: T`A graph has $1000$ places and $5000$ two-way connections. How often does the inner loop run in total?`, options: [T`$1000$`, T`$5000$`, T`$5\,000\,000$`, T`$10\,000$`], correctIndex: 3, hint: '<p>A two-way connection stands in the lists of both of its ends.</p>', correctExplanation: T`Each connection is seen from both ends, so $2 \cdot 5000$ times, if every place can be reached.`,
        wrongExplanations: { 0: 'This counts the rounds of the outer loop.', 1: 'Each connection is listed twice.', 2: 'The inner loop has only as many rounds as the place has neighbors.' } },
      { difficulty: 'hard', question: T`Roads have different lengths in kilometers. The search in waves gives the way with the fewest roads. Is it also the shortest in kilometers?`, options: ['Yes, always', 'Not always: two short roads can beat one long road', 'Never', 'Only if the graph has no circle'], correctIndex: 1, hint: '<p>Compare one road of 100 km with two roads of 10 km.</p>', correctExplanation: 'The waves count roads. For kilometers, the place with the smallest total so far must be handled next.',
        wrongExplanations: { 0: 'Fewest roads and fewest kilometers are different questions.', 2: 'If all roads have the same length, the two questions agree.', 3: T`With no circle there is only one way between two places, so both agree. But they can agree in other graphs too.` } }
    ],
    freeResponse: [
      { difficulty: 'easy', question: T`Places $1$ to $10$ stand in a row, and each is connected to the next. What is the distance from $1$ to $10$?`, accept: [9], verify: () => 10 - 1, placeholder: 'Number', hint: '<p>Count the steps between the places.</p>', explanation: T`Ten places in a row have nine connections.` },
      { difficulty: 'easy', question: T`Twelve places form a circle. What is the largest distance between two of them?`, accept: [6], verify: () => Math.max(...Array.from({ length: 12 }, (_, i) => Math.min(i, 12 - i))), placeholder: 'Number', hint: '<p>You can walk either way around.</p>', explanation: T`The opposite place is $6$ steps away in both directions.` },
      { difficulty: 'easy', question: T`What does this program print?«««
queue = [1]
for x in queue:
    if x < 20:
        queue.append(2 * x)
print(len(queue))
»»»`, accept: [6], verify: () => { const q = [1]; for (const x of q) if (x < 20) q.push(2 * x); return q.length; }, placeholder: 'Number', hint: '<p>The loop also reaches the items that it adds.</p>', explanation: T`The list becomes $1, 2, 4, 8, 16, 32$. At $32$ nothing is added, and the loop ends.` },
      { difficulty: 'medium', question: T`Every place of a graph with $50$ places is connected to every other one. How many connections are there?`, accept: [1225], verify: () => { let c = 0; for (let i = 0; i < 50; i++) c += i; return c; }, placeholder: 'Number', hint: T`<p>$\frac{n(n-1)}{2}$ pairs</p>`, explanation: T`$\frac{50 \cdot 49}{2} = 1225$.` },
      { difficulty: 'medium', question: T`On an unlimited square grid you may step up, down, left, or right. How many places have distance exactly $3$ from the start?`, accept: [12], verify: () => { let c = 0; for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) if (Math.abs(x) + Math.abs(y) === 3) c++; return c; }, placeholder: 'Number', hint: T`<p>They form a square that stands on a corner. Count with $|x| + |y| = 3$.</p>`, explanation: T`Each of the four sides of the tilted square contributes $3$ places.` },
      { difficulty: 'medium', question: T`How many moves does a knight need from one corner of a chessboard to the opposite corner?`, accept: [6], verify: () => { const seen = new Map([['0,0', 0]]); const q = [[0, 0]]; for (const [r, c] of q) for (const [a, b] of [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]) { const [y, x] = [r + a, c + b]; if (y >= 0 && x >= 0 && y < 8 && x < 8 && !seen.has(`${y},${x}`)) { seen.set(`${y},${x}`, seen.get(`${r},${c}`) + 1); q.push([y, x]); } } return seen.get('7,7'); }, placeholder: 'Number', hint: T`<p>The trip covers $7 + 7 = 14$ squares, and one move covers $3$. So at least $5$ moves are needed. Now look at the colors of the squares.</p>`, explanation: T`Five moves are ruled out: each move changes the color, and opposite corners have the same color, so the number is even. The search finds a way with $6$.` },
      { difficulty: 'medium', question: T`Each person in a network knows exactly $10$ others. At most how many new people can the second wave from you contain?`, accept: [90], verify: () => 10 * (10 - 1), placeholder: 'Number', hint: '<p>One of the ten contacts of each friend is you.</p>', explanation: T`Each of your $10$ contacts adds at most $9$ others.` },
      { difficulty: 'hard', question: T`A puzzle has $6$ coins in a row, each with heads or tails up. One step turns two neighbors. How many of the $64$ positions can be reached from "all heads"?`, accept: [32], verify: () => { const seen = new Set([0]); const q = [0]; for (const p of q) for (let i = 0; i < 5; i++) { const n = p ^ (3 << i); if (!seen.has(n)) { seen.add(n); q.push(n); } } return seen.size; }, placeholder: 'Number', hint: '<p>What does a step do to the number of tails?</p>', explanation: T`Each step changes the number of tails by $-2$, $0$, or $2$, so it stays even. Half of the positions have an even number, and all of them can be reached.` },
      { difficulty: 'hard', question: T`A graph has $20$ places and $19$ two-way connections, and every place can be reached from the first. How many times does the test «near not in known» come out false?`, accept: [19], verify: () => 2 * 19 - 19, placeholder: 'Number', hint: T`<p>The test runs $2 \cdot 19$ times. How often does it find a new place?</p>`, explanation: T`$38$ tests, and $19$ of them find a new place, one for each place except the start. The other $19$ look back.` }
    ],
    multiPart: [{
      difficulty: 'medium', question: T`Run «distances(roads, "A")» by hand for the connections A-B, A-C, B-D, C-D, C-E, D-F, E-F. The lists of neighbors are in alphabetical order.`,
      parts: [
        { question: T`How many places are in the first wave?`, accept: [2], verify: () => ['B', 'C'].length, placeholder: 'Number', explanation: 'B and C are the neighbors of A.' },
        { question: T`What is the distance of E?`, accept: [2], verify: () => 1 + 1, placeholder: 'Number', explanation: 'C finds E, and C has distance 1.' },
        { question: T`How many items are in the queue at the end?`, accept: [6], verify: () => new Set('ABBCADCDCEDFEF').size - 0, placeholder: 'Number', explanation: 'Each of the six places joins the queue once.' },
        { question: T`How many times does the inner loop run in total?`, accept: [14], verify: () => 2 * 7, placeholder: 'Number', explanation: T`Seven connections, each seen from both ends.` }
      ],
      completionMessage: 'Six places and fourteen looks: the cost is the size of the graph.'
    }],
    strategySelect: [
      { difficulty: 'medium', scenario: 'You want the smallest number of moves that solves a sliding puzzle with eight tiles.', options: ['Follow one line of moves until it solves the puzzle', 'Search in waves over the positions of the puzzle', 'Try random moves and keep the best result'], correctIndex: 1,
        explanation: 'A position is a place and a move is a connection. The first wave that contains the solved position gives the smallest number.', wrongExplanations: { 0: 'The first solution found that way can be far longer than needed.', 2: 'Random tries can never show that no shorter solution exists.' } },
      { difficulty: 'medium', scenario: 'You only want to know whether one web page can be reached from another by links.', options: ['Any complete search that remembers known pages', 'Only a search in waves', 'Sort all pages first'], correctIndex: 0,
        explanation: 'For a yes or no answer the order does not matter. The memory of known pages does, because links can lead in circles.', wrongExplanations: { 1: 'Waves work, but their order is needed only for shortest ways.', 2: 'An order of the pages says nothing about links.' } }
    ],
    fadedExamples: [{
      difficulty: 'medium', problem: T`Start with the number $1$. One step either adds $1$ or doubles the number. Find the smallest number of steps to $10$.`,
      steps: [
        { given: T`The places are numbers. From $x$ there are connections to $x + 1$ and $2x$. The first wave from $1$ contains only $2$.` },
        { prompt: T`The second wave contains $3$ and one other number. Which?`, accept: [4], explanation: T`$2 + 1 = 3$ and $2 \cdot 2 = 4$.`, wrongHint: 'Double the number 2.' },
        { prompt: T`The third wave contains $5$, $6$, and $8$. Which of them is one step before $10$?`, accept: [5], explanation: T`$2 \cdot 5 = 10$.`, wrongHint: 'Which of the three can be doubled or raised by 1 to give 10?' },
        { prompt: T`How many steps are needed from $1$ to $10$?`, accept: [4], explanation: T`$1, 2, 4, 5, 10$. No earlier wave contains $10$.`, wrongHint: 'The third wave plus one step.' }
      ],
      completionMessage: 'You solved a number puzzle as a shortest way.'
    }],
    flashCards: [
      { type: 'define', front: 'What is a graph?', back: 'Places together with connections between pairs of them. In Python: a dictionary from each place to the list of its neighbors.' },
      { type: 'why', front: 'Why does a search in waves find a shortest way?', back: 'It handles all places at distance d before any at distance d + 1, so the first discovery of a place comes from as near as possible.' },
      { type: 'how', front: 'What does a search in waves cost?', back: T`Each place once and each connection twice: $O(V + E)$.` },
      { type: 'contrast', front: 'Oldest place first or newest place first?', back: 'Oldest first gives shortest ways. Newest first goes deep and only answers what can be reached.' }
    ],
    verificationHabits: [
      { check: 'Name the place', detail: 'Write down in one sentence what a place of your graph is. For a puzzle, it must contain everything that decides the next moves.' },
      { check: 'Try a place that cannot be reached', detail: 'A good program says so. It neither stops with an error nor runs without end.' },
      { check: 'Look at neighboring distances', detail: 'In a graph with two-way connections, neighbors differ by at most 1. Any larger gap is a mistake.' }
    ],
    counterexamples: [
      { claim: 'Any search that finds the goal finds a shortest way.', breaks: T`In a circle of $12$ places, a search that follows the newest place can reach the left neighbor of the start by walking $11$ steps around.`, lesson: 'The order in which places are handled decides whether the way is short.' },
      { claim: 'The way with the fewest roads is the fastest.', breaks: T`One road of $100$ kilometers loses to two roads of $10$ kilometers each.`, lesson: 'Waves count steps. When steps differ, the count is the wrong measure.' }
    ]
  }, { after: 'errors-tests' });

  /* ============================================================
     14. Bits, Numbers, and Text
     ============================================================ */
  window.DeepenContent.addTopic('python', {
    id: 'bits-bytes',
    title: 'Bits, Numbers, and Text',
    description: 'See how two states are enough for numbers, negative numbers, and every script of the world, and why bits have no meaning of their own.',
    intuitionLab: false,
    foundationRefs: [
      { moduleId: 'python', topicId: 'expressions-types', note: 'Floor division and remainder take a number apart, digit by digit.' },
      { moduleId: 'precalculus', topicId: 'exponentials-logarithms', note: T`With $n$ bits there are $2^n$ patterns.` }
    ],
    prereqRecap: [
      { term: 'Place value', definition: T`In $507$ the digits count hundreds, tens, and ones: $5 \cdot 10^2 + 0 \cdot 10 + 7$.` },
      { term: 'Quotient and remainder', definition: T`For $n = 13$: «13 // 2» is «6» and «13 % 2» is «1», and $13 = 2 \cdot 6 + 1$.` }
    ],
    hook: T`<div class="callout callout-puzzle"><h4>Puzzle: What Do These Bits Say?</h4><p>A file contains the sixteen bits $01001000\ 01101001$. One program shows the word "Hi". Another shows the number $18\,537$. Both are right. How can that be, and what is really in the file?</p></div>`,
    whyExists: { html: T`<p>A memory chip stores a small charge or none. A wire carries a high voltage or a low one. Two states are easy to tell apart, even when the parts are tiny and imperfect. Everything else in a computer is an agreement on how to read them. When you know the agreements, garbled text and impossible numbers stop being mysteries.</p>` },
    concept: { html: T`
      <h4>One choice between two</h4>
      <p>A <strong>bit</strong> is one choice between $0$ and $1$. With each further bit the number of patterns doubles, so $n$ bits have $2^n$ patterns. Eight bits form a <strong>byte</strong>, with $2^8 = 256$ patterns.</p>
      <h4>Numbers</h4>
      <p>Place value works with two digits as it does with ten. The places count $1, 2, 4, 8, \ldots$, so $1011$ in base two is $8 + 2 + 1 = 11$. To find the digits, divide by $2$ again and again. The remainders are the digits from right to left.</p>«««
def to_binary(n):
    digits = ""
    while n > 0:
        digits = str(n % 2) + digits
        n = n // 2
    return digits or "0"

print(to_binary(11), bin(11), 0b1011)
»»»<p>Long rows of bits are hard to read. <strong>Hexadecimal</strong> writes four bits as one digit from $0$ to $9$ or a to f, so a byte needs two digits: «0xff» is $255$.</p>
      <h4>Negative numbers</h4>
      <p>There is no place for a minus sign, only for more bits. The usual agreement for $n$ bits is <strong>two's complement</strong>: the first place counts as $-2^{n-1}$ in place of $+2^{n-1}$. With eight bits, $11111101$ is $-128 + 125 = -3$. The range is $-128$ to $127$.</p>
      <p>This choice has a reason. Counting with eight bits works like a clock with $256$ hours: after $255$ comes $0$. Going back three steps from $0$ gives $253$, which is the pattern $11111101$. So one adding machine serves both signs. The price is <strong>overflow</strong>: $127 + 1$ gives $-128$.</p>
      <p>A whole number in Python never overflows. Python uses as many pieces of memory as the number needs. Libraries for large tables, and most other languages, use a fixed number of bits, and there the clock is real.</p>
      <h4>Working on single bits</h4>
      <p>«a & b» keeps the bits that are $1$ in both numbers. «a | b» keeps those that are $1$ in at least one. «a ^ b» keeps those that differ. «a << 3» moves all bits three places to the left, which multiplies by $8$, and «a >> 3» divides by $8$ and rounds down.</p>«««
flags = 0b0101
print(flags & 0b0100 != 0)
print(bin(flags | 0b0010))
print(1 << 10, 1000 >> 3)
»»»<h4>Text</h4>
      <p>Characters are numbered by a worldwide list, <strong>Unicode</strong>. A is $65$, é is $233$, and the euro sign is $8364$. In Python, «ord» gives the number of a character and «chr» goes back.</p>«««
print(ord("A"), ord("é"), ord("€"))
print(chr(72) + chr(105))
»»»<p>A number above $255$ does not fit into one byte. The agreement <strong>UTF-8</strong> solves this. Numbers below $128$ take one byte that starts with $0$. Larger ones are spread over two to four bytes. The first byte shows how many there are, and each further byte starts with $10$. For é, with $233 = 3 \cdot 64 + 41$, the two bytes are $192 + 3 = 195$ and $128 + 41 = 169$.</p>
      <h4>Meaning is an agreement</h4>
      <p>The puzzle has a simple answer. The file contains $72$ and $105$. Read as text they are "Hi". Read as one number they are $72 \cdot 256 + 105 = 18\,537$. The file itself does not say which reading is meant. When a program reads the two bytes of é with an older agreement of one byte for each character, it shows "Ã©". Nothing is broken in the file. The reader used the wrong agreement.</p>` },
    definition: { html: T`<p>The bits $b_{n-1} \ldots b_1 b_0$ stand for the number $\sum_{i=0}^{n-1} b_i 2^i$ without a sign, and for $-b_{n-1} 2^{n-1} + \sum_{i=0}^{n-2} b_i 2^i$ in two's complement.</p>` },
    formalDefinitions: [
      { term: 'Binary number', symbol: T`$\sum b_i 2^i$`, definition: T`A number written with the digits $0$ and $1$, whose places count powers of two.` },
      { term: "Two's complement", symbol: T`$-b_{n-1}2^{n-1} + \sum_{i=0}^{n-2} b_i 2^i$`, definition: T`The reading of $n$ bits in which the first place is negative. It covers $-2^{n-1}$ to $2^{n-1} - 1$.` },
      { term: 'UTF-8', symbol: '1 to 4 bytes', definition: 'An agreement that writes the Unicode number of a character with one to four bytes.' }
    ],
    examples: [{
      title: 'Write é by hand',
      problem: T`The character é has the number $233$. Find its bytes in UTF-8.`,
      steps: [
        { title: 'Choose the length', content: T`$233$ is at least $128$ and below $2048$, so two bytes are needed.`, why: T`Two bytes leave $5 + 6 = 11$ free bits, and $2^{11} = 2048$.` },
        { title: 'Split the number', content: T`$233 = 3 \cdot 64 + 41$.`, why: 'The last six bits go into the second byte.' },
        { title: 'Add the marks', content: T`$192 + 3 = 195$ and $128 + 41 = 169$.`, why: T`$192$ is $11000000$, the mark of a first byte of two. $128$ is $10000000$, the mark of a following byte.` },
        { title: 'Check', content: T`$(195 - 192) \cdot 64 + (169 - 128) = 233$.`, why: 'Reading back must give the number of the character.' }
      ]
    }],
    stuckGuide: { html: T`<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>Write the place values above the bits.</li><li>Ask which agreement is meant: with a sign, without one, or text.</li><li>Ask how many bits there are. Without that number, a sign has no place.</li><li>For text, find the number of the character first and its bytes second.</li></ol></div>` },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        { title: 'Core Task', content: 'Take one pattern of bits and give three correct readings of it.' },
        { title: 'Method', content: 'Fix the number of bits and the agreement. Then use place values, or the marks of UTF-8.' },
        { title: 'Contrasting / Limiting Case', content: T`$11111111$ is $255$ without a sign and $-1$ with one.` },
        { title: 'When This Method Fails', content: 'No amount of looking at bits tells you the agreement. It must be written down somewhere else, for example in the type of a file.' }
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        { title: 'Why repeated division gives the digits', content: T`Invariant of «to_binary»: at each check, the original number equals $n \cdot 2^k$ plus the value of the $k$ digits found so far. One round replaces $n$ by $2 \lfloor n/2 \rfloor + (n \bmod 2)$, which keeps the sum. At the end $n = 0$, and the digits alone give the number.` },
        { title: "Why two's complement adds correctly", content: T`A pattern that stands for $p$ without a sign stands for $p$ or $p - 2^n$ with one. These differ by a multiple of $2^n$. Adding and dropping the carry out of the last place changes a sum only by multiples of $2^n$. So the result is right whenever the true sum lies in the range.` },
        { title: 'Why UTF-8 can be cut anywhere', content: T`Following bytes start with $10$, and no first byte does. A reader that lands in the middle of a text skips bytes that start with $10$ until the next character begins. English text needs one byte for each character, and old files with only such characters are valid UTF-8 already.` }
      ]
    },
    cliffhanger: { question: 'A row of bytes can be a number or a text. It can also be a list of commands. How do the lines that you type become such commands?', targetModuleId: 'python', targetTopicId: 'source-machine', label: 'Continue to From Source to Machine' },

    codeTasks: {
      explain: {
        prompt: 'A message arrives as "cafÃ©" in place of "café". Explain to the sender what happened, and why the data can still be saved.',
        points: ['The sender wrote é with two bytes, 195 and 169, as UTF-8 demands.', 'The receiving program read each byte as one character of an older list.', 'The bytes themselves arrived unchanged.', 'Reading them again as UTF-8 gives the right word.']
      },
      tasks: [
        { title: 'Read a binary number', prompt: T`Return the number that a text of the digits 0 and 1 stands for. Do it with a loop and without «int(text, 2)».`,
          starter: 'def from_binary(text):\n    value = 0\n    for digit in text:\n        value = value + int(digit)\n    return value\n', tests: 'from_binary("0") == 0\nfrom_binary("1011") == 11\nfrom_binary("11111111") == 255\nfrom_binary("1" + "0" * 40) == 2 ** 40',
          hint: 'A further digit on the right moves all earlier digits one place to the left. What does that do to their value?', solution: 'def from_binary(text):\n    value = 0\n    for digit in text:\n        value = 2 * value + int(digit)\n    return value\n',
          explanation: T`Invariant: «value» is the number that the digits read so far stand for.` },
        { title: 'Repair the thermometer', prompt: T`A sensor sends temperatures as one byte from $0$ to $255$ in two's complement. The program shows $253$ degrees on a cold day. Return the temperature with the right sign.`,
          starter: 'def degrees(byte):\n    return byte\n', tests: 'degrees(21) == 21\ndegrees(253) == -3\ndegrees(127) == 127\ndegrees(128) == -128\ndegrees(255) == -1',
          hint: T`Patterns whose first bit is $1$ start at $128$. For them the first place must count $-128$ in place of $+128$. How large is the difference?`, solution: 'def degrees(byte):\n    if byte >= 128:\n        return byte - 256\n    return byte\n',
          explanation: T`Changing the first place from $+128$ to $-128$ lowers the value by $256$.` },
        { title: 'Write UTF-8', prompt: T`Return the list of bytes for one character with a number below $65\,536$. Below $128$ take one byte. Below $2048$ take two, with the marks $192$ and $128$. Above that take three, with the marks $224$, $128$, and $128$.`,
          starter: 'def utf8(char):\n    n = ord(char)\n    if n < 128:\n        return [n]\n    return [192 + n // 64, 128 + n % 64]\n', tests: 'utf8("A") == [65]\nutf8("é") == [195, 169]\nutf8("س") == [216, 179]\nutf8("€") == [226, 130, 172]\nutf8("中") == [228, 184, 173]',
          hint: T`Cut the number into groups of six bits from the right: «n % 64», then «n // 64 % 64», then «n // 4096».`, solution: 'def utf8(char):\n    n = ord(char)\n    if n < 128:\n        return [n]\n    if n < 2048:\n        return [192 + n // 64, 128 + n % 64]\n    return [224 + n // 4096, 128 + n // 64 % 64, 128 + n % 64]\n',
          explanation: T`In full Python, «list("€".encode())» gives the same three bytes. Characters above $65\,535$, such as most emoji, take a fourth byte.` }
      ]
    },

    exercises: [
      { difficulty: 'easy', question: T`How many patterns do $10$ bits have?`, options: [T`$20$`, T`$100$`, T`$1024$`, T`$512$`], correctIndex: 2, hint: '<p>Each bit doubles the number of patterns.</p>', correctExplanation: T`$2^{10} = 1024$.`,
        wrongExplanations: { 0: 'The choices multiply. They do not add.', 1: T`This is $10^2$, and the base must be $2$.`, 3: T`This is $2^9$, the number for nine bits.` } },
      { difficulty: 'easy', question: T`Which number has the binary digits $10110$?`, options: [T`$22$`, T`$13$`, T`$26$`, T`$10\,110$`], correctIndex: 0, hint: T`<p>The places count $16, 8, 4, 2, 1$.</p>`, correctExplanation: T`$16 + 4 + 2 = 22$.`,
        wrongExplanations: { 1: T`This is $01101$, the digits read from the other end.`, 2: T`This is $11010$.`, 3: 'This reads the digits in base ten.' } },
      { difficulty: 'medium', question: T`Eight bits in two's complement read $10000000$. Which number is it?`, options: [T`$0$`, T`$128$`, T`$-1$`, T`$-128$`], correctIndex: 3, hint: T`<p>What does the first place count?</p>`, correctExplanation: T`Only the first place is set, and it counts $-128$. This is the smallest number of the range.`,
        wrongExplanations: { 0: 'The first bit is set, so the value is not zero.', 1: 'This would be right without a sign.', 2: T`$-1$ is $11111111$.` } },
      { difficulty: 'medium', question: T`What does this program print?«««
a = 0b1100
b = 0b1010
print(a & b, a | b, a ^ b)
»»»`, options: ['8 14 6', '10 12 22', '14 8 6', '1000 1110 0110'], correctIndex: 0, hint: '<p>Compare the two rows place by place.</p>', correctExplanation: T`Both: $1000 = 8$. At least one: $1110 = 14$. Different: $0110 = 6$.`,
        wrongExplanations: { 1: 'These signs work on bits. They do not add.', 2: 'The first two results are exchanged.', 3: T`The patterns are right, but «print» shows numbers in base ten.` } },
      { difficulty: 'hard', question: T`A counter with $8$ bits and no sign stands at $250$ and is raised by $10$. What does it show?`, options: [T`$260$`, T`$255$`, T`$0$`, T`$4$`], correctIndex: 3, hint: T`<p>After $255$ comes $0$.</p>`, correctExplanation: T`$260 - 256 = 4$. The carry out of the last place is lost.`,
        wrongExplanations: { 0: T`$260$ needs nine bits.`, 1: 'Some machines stop at the largest value on purpose, but a plain counter goes around.', 2: T`$0$ comes after six steps. Four steps are left.` } }
    ],
    freeResponse: [
      { difficulty: 'easy', question: T`Which number has the binary digits $1101$?`, accept: [13], verify: () => parseInt('1101', 2), placeholder: 'Number', hint: T`<p>$8 + 4 + 1$</p>`, explanation: T`$8 + 4 + 0 + 1 = 13$.` },
      { difficulty: 'easy', question: T`What is «1 << 7»?`, accept: [128], verify: () => 1 << 7, placeholder: 'Number', hint: '<p>Each place to the left doubles the number.</p>', explanation: T`$2^7 = 128$.` },
      { difficulty: 'easy', question: T`How many bits does a color with three bytes have?`, accept: [24], verify: () => 3 * 8, placeholder: 'Number', hint: '<p>A byte has eight bits.</p>', explanation: T`$3 \cdot 8 = 24$, which gives $2^{24}$, about $16.8$ million colors.` },
      { difficulty: 'medium', question: T`What is the smallest number of bits with at least $1000$ patterns?`, accept: [10], verify: () => { let n = 0; while (2 ** n < 1000) n++; return n; }, placeholder: 'Number', hint: T`<p>Compare $2^9 = 512$ and $2^{10} = 1024$.</p>`, explanation: T`$2^9 = 512$ is too small and $2^{10} = 1024$ is enough.` },
      { difficulty: 'medium', question: T`What is «0x2f» in base ten?`, accept: [47], verify: () => parseInt('2f', 16), placeholder: 'Number', hint: T`<p>f stands for $15$, and the first digit counts sixteens.</p>`, explanation: T`$2 \cdot 16 + 15 = 47$.` },
      { difficulty: 'medium', question: T`Eight bits in two's complement read $11110110$. Which number is it?`, accept: [-10], verify: () => parseInt('11110110', 2) - 256, placeholder: 'Number', hint: T`<p>Read it without a sign and subtract $256$.</p>`, explanation: T`$246 - 256 = -10$.` },
      { difficulty: 'medium', question: T`What does this program print?«««
n = 100
ones = 0
while n > 0:
    ones += n & 1
    n = n >> 1
print(ones)
»»»`, accept: [3], verify: () => (100).toString(2).split('').filter(d => d === '1').length, placeholder: 'Number', hint: T`<p>$100 = 64 + 32 + 4$</p>`, explanation: T`«n & 1» is the last bit. The loop counts the ones in $1100100$.` },
      { difficulty: 'hard', question: T`A character has two bytes in UTF-8: $206$ and $187$. What is its Unicode number?`, accept: [955], verify: () => (206 - 192) * 64 + (187 - 128), placeholder: 'Number', hint: T`<p>Remove the marks $192$ and $128$. The first part counts groups of $64$.</p>`, explanation: T`$14 \cdot 64 + 59 = 955$, the Greek letter lambda.` },
      { difficulty: 'hard', question: T`A clock in a program counts seconds since 1970 with $32$ bits in two's complement. After about how many years does it overflow? Use $31\,557\,600$ seconds for a year and round to a whole number.`, accept: [68], verify: () => Math.round(2 ** 31 / 31557600), placeholder: 'Number', hint: T`<p>The largest number is $2^{31} - 1$, about $2.147 \cdot 10^9$.</p>`, explanation: T`$\frac{2^{31}}{31\,557\,600} \approx 68.05$, so in January 2038.` }
    ],
    multiPart: [{
      difficulty: 'medium', question: T`Write $-20$ with eight bits in two's complement.`,
      parts: [
        { question: T`Which number without a sign has the same pattern?`, accept: [236], verify: () => 256 - 20, placeholder: 'Number', explanation: T`$256 - 20 = 236$.` },
        { question: T`Take the first place away: what is $236 - 128$?`, accept: [108], verify: () => 236 - 128, placeholder: 'Number', explanation: T`$108$ is left for the seven other places.` },
        { question: T`$108 = 64 + 32 + 8 + 4$. How many of the eight bits are $1$?`, accept: [5], verify: () => (236).toString(2).split('1').length - 1, placeholder: 'Number', explanation: T`The pattern is $11101100$.` },
        { question: T`Check: what is $-128 + 108$?`, accept: [-20], verify: () => -128 + 108, placeholder: 'Number', explanation: 'The reading gives the number back.' }
      ],
      completionMessage: 'Write, then read back. This check finds most mistakes with bits.'
    }],
    strategySelect: [
      { difficulty: 'medium', scenario: 'A text file from an old program shows strange signs in place of every ä and é.', options: ['Replace the strange signs one by one', 'Read the file again with another agreement for its characters', 'The file is damaged and must be sent again'], correctIndex: 1,
        explanation: 'If only the characters outside the English alphabet are wrong, the bytes are most likely fine and the reading is wrong.', wrongExplanations: { 0: 'This repairs one file by hand and leaves the cause in place.', 2: 'Damage would hit ordinary letters too.' } },
      { difficulty: 'medium', scenario: T`A table stores ages from $0$ to $130$ for a billion people, and memory is scarce.`, options: ['One byte without a sign for each age', 'One byte with a sign for each age', 'A text for each age'], correctIndex: 0,
        explanation: T`One byte without a sign holds $0$ to $255$.`, wrongExplanations: { 1: T`With a sign one byte ends at $127$, so ages from $128$ on turn negative.`, 2: 'A text needs up to three bytes and cannot be added directly.' } }
    ],
    fadedExamples: [{
      difficulty: 'medium', problem: T`Write $37$ in binary by repeated division.`,
      steps: [
        { given: T`$37 = 2 \cdot 18 + 1$, so the last digit is $1$. Then $18 = 2 \cdot 9 + 0$, so the digit before it is $0$.` },
        { prompt: T`$9 = 2 \cdot 4 + r$. What is $r$?`, accept: [1], explanation: T`$9$ is odd, so the third digit from the right is $1$.`, wrongHint: T`What is left of $9$ after $2 \cdot 4$?` },
        { prompt: T`After $9$ come $4$, $2$, and $1$, with the remainders $0$, $0$, and $1$. How many digits has $37$?`, accept: [6], explanation: T`The digits are $100101$.`, wrongHint: T`One digit for each division: $37, 18, 9, 4, 2, 1$.` },
        { prompt: T`Check: what is $32 + 4 + 1$?`, accept: [37], explanation: T`$100101$ stands for $37$.`, wrongHint: 'Add the three places that hold a 1.' }
      ],
      completionMessage: 'Repeated division reads a number from right to left.'
    }],
    flashCards: [
      { type: 'define', front: 'What is a byte?', back: T`Eight bits, with $2^8 = 256$ patterns.` },
      { type: 'how', front: "How do you read eight bits in two's complement?", back: T`The first place counts $-128$. All others count as usual.` },
      { type: 'why', front: 'Why does a text sometimes show signs such as "Ã©"?', back: 'Its bytes were written with one agreement and read with another.' },
      { type: 'contrast', front: 'Unicode or UTF-8?', back: 'Unicode gives each character a number. UTF-8 says how to write that number with bytes.' }
    ],
    verificationHabits: [
      { check: 'Read it back', detail: 'After writing a number or a character as bits, read the bits and compare.' },
      { check: 'Ask for the width', detail: 'Before you trust a sum in another language or a table library, find out how many bits its numbers have.' },
      { check: 'Test with a real name', detail: 'Try your program with names such as José, Zoë, or محمد. English letters alone hide mistakes with bytes.' }
    ],
    counterexamples: [
      { claim: 'One character is one byte.', breaks: T`é takes two bytes, the euro sign three, and most emoji four. A limit of $100$ bytes is not a limit of $100$ characters.`, lesson: 'Count characters in a text and bytes in a file.' },
      { claim: 'A computer cannot add wrongly.', breaks: T`With eight bits and a sign, $100 + 100$ gives $-56$.`, lesson: 'The machine does arithmetic on a clock. The programmer must keep the numbers within the range.' }
    ]
  }, { after: 'graphs-search' });

  /* ============================================================
     15. From Source to Machine
     ============================================================ */
  window.DeepenContent.addTopic('python', {
    id: 'source-machine',
    title: 'From Source to Machine',
    description: 'Follow one line of Python down through every layer: text, tree, instructions, processor. Then build a small version of each.',
    intuitionLab: false,
    foundationRefs: [
      { moduleId: 'python', topicId: 'recursion-stack', note: 'A tree is walked by recursion, and a stack holds the unfinished work.' },
      { moduleId: 'python', topicId: 'bits-bytes', note: 'An instruction is a pattern of bits, like everything else in memory.' }
    ],
    prereqRecap: [
      { term: 'Stack', definition: T`A list that changes only at one end: «append» puts an item on top, and «pop» takes the top item away.` },
      { term: 'Tuple', definition: T`A fixed row of items, such as «("+", 3, 4)». The line «sign, a, b = t» gives a name to each.` }
    ],
    hook: T`<div class="callout callout-puzzle"><h4>Puzzle: Who Multiplies First?</h4><p>A processor cannot read. It has no idea of brackets, or of the rule that multiplication comes before addition. It carries out one tiny instruction after another. Yet «2 * (3 + 4)» gives $14$ and «2 * 3 + 4» gives $10$. Who took care of the difference, and when?</p></div>`,
    whyExists: { html: T`<p>A computer is built in layers. Each layer offers simple commands to the one above and hides how it carries them out. You can work on one layer for years without looking down. But when a program is slow, runs out of memory, or behaves in a way that seems impossible, the reason often lies one layer below. The layers are few, and each is simple enough to build yourself.</p>` },
    concept: { html: T`
      <h4>Four forms of one program</h4>
      <p>You type characters. Python first groups them into <strong>tokens</strong>: names, numbers, signs. Then it finds the structure, a <strong>tree</strong>. For «2 * (3 + 4)» the top of the tree is the multiplication. Its left part is $2$, and its right part is the sum. The brackets are gone, because the shape of the tree says what they said.</p>
      <p>With tuples you can write such a tree down and compute its value by recursion.</p>«««
def value(tree):
    if isinstance(tree, int):
        return tree
    sign, left, right = tree
    a = value(left)
    b = value(right)
    return a + b if sign == "+" else a * b

print(value(("*", 2, ("+", 3, 4))))
print(value(("+", ("*", 2, 3), 4)))
»»»<h4>From the tree to a list of instructions</h4>
      <p>A tree is still too clever for a simple machine. Python flattens it into a list of small instructions, the <strong>bytecode</strong>. They work on a stack. «push» puts a number on top. «add» takes the two top numbers and puts back their sum.</p>«««
def flatten(tree):
    if isinstance(tree, int):
        return [("push", tree)]
    sign, left, right = tree
    name = "add" if sign == "+" else "multiply"
    return flatten(left) + flatten(right) + [(name,)]

for step in flatten(("*", 2, ("+", 3, 4))):
    print(*step)
»»»<p>First come the instructions for the left part, then those for the right part, and the sign comes last. Here is the answer to the puzzle: the order of the instructions contains the brackets. The machine that carries them out needs no rule about signs.</p>«««
def run(code):
    stack = []
    for name, *rest in code:
        if name == "push":
            stack.append(rest[0])
        else:
            b = stack.pop()
            a = stack.pop()
            stack.append(a + b if name == "add" else a * b)
    return stack.pop()

print(run([("push", 2), ("push", 3), ("push", 4), ("add",), ("multiply",)]))
»»»<p>The usual Python works like this. It turns each function into bytecode for a machine with a stack. That machine is itself a program, written in the language C. In full Python, «import dis» and «dis.dis(f)» show the bytecode of a function «f». Its names for the instructions differ from ours and change between versions.</p>
      <h4>The processor</h4>
      <p>Below the last program there is a chip. It has a large <strong>memory</strong>, which is a row of numbered bytes, and a few very fast places called <strong>registers</strong>. One register, the <strong>program counter</strong>, holds the address of the next instruction. The chip repeats one cycle: fetch the instruction at that address, carry it out, and move on.</p>
      <p>An instruction can load a number from memory, store one, add two registers, or compare. One kind makes all the difference: a <strong>jump</strong> changes the program counter. A jump back is a loop. A jump that depends on a comparison is an «if».</p>«««
code = [("set", "total", 0), ("set", "n", 4), ("add", "total", "n"),
        ("lower", "n"), ("jump if not zero", "n", 2)]
memory = {}
at = 0
while at < len(code):
    name, x, *rest = code[at]
    at += 1
    if name == "set":
        memory[x] = rest[0]
    elif name == "add":
        memory[x] += memory[rest[0]]
    elif name == "lower":
        memory[x] -= 1
    elif memory[x] != 0:
        at = rest[0]
print(memory["total"])
»»»<p>The program of the small machine adds $4 + 3 + 2 + 1$. It has no «while», only a jump back to place $2$. Every loop that you have ever written ends as such a jump.</p>
      <h4>Program and data share one memory</h4>
      <p>The instructions are bytes, stored in the same memory as the data. So one program can read, build, or change another. This makes compilers, browsers, and app stores possible, and also attacks that trick a machine into treating data as instructions.</p>
      <h4>What the names mean</h4>
      <ul><li><strong>Machine code</strong> is the bytes that a chip carries out. Each family of chips has its own.</li><li><strong>Assembly</strong> is the same instructions with readable names, one line for one instruction.</li><li>A <strong>compiler</strong> translates a whole program into a lower layer before it runs.</li><li>An <strong>interpreter</strong> reads a program and does what it says.</li></ul>
      <p>Python uses both: it compiles your text to bytecode, and an interpreter carries the bytecode out.</p>
      <h4>What a layer costs</h4>
      <p>For one «a + b», the interpreter fetches the instruction, looks at the types of both objects, finds the right addition, and builds a new object. The chip needs many machine instructions for this, where a compiled language can need one. That is why loops over millions of numbers belong in a library whose inner loop is machine code. Your program then says what to do, and the library does it below.</p>
      <h4>And a program that writes programs?</h4>
      <p>A language model adds a layer on top: it turns a sentence into source text. The layers below stay as they are. One thing is new. A compiler keeps the meaning of its input exactly, while a sentence can be read in several ways, and the text that comes back can be wrong. Whoever uses it must be able to read the program, say what it should do, and test it.</p>` },
    definition: { html: T`<p>A <strong>machine with a stack</strong> has a list of instructions and a stack. For a tree $t$, let $c(t)$ be its instructions: $c(n) = [\text{push } n]$ for a number, and $c(l \circ r) = c(l) + c(r) + [\circ]$ for a sign. Running $c(t)$ leaves the stack as it was, with the value of $t$ on top.</p>` },
    formalDefinitions: [
      { term: 'Syntax tree', symbol: T`$l \circ r$`, definition: 'The structure of an expression or a program: each sign or statement with its parts below it.' },
      { term: 'Bytecode', symbol: T`$c(t)$`, definition: 'A list of small instructions for a machine that is itself a program.' },
      { term: 'Program counter', symbol: T`$c \to c + 1$`, definition: T`The register with the address $c$ of the next instruction. A jump sets it to another address.` }
    ],
    examples: [{
      title: 'Flatten and run',
      problem: T`Write the instructions for «(1 + 2) * (3 + 4)» and follow the stack.`,
      steps: [
        { title: 'Find the top', content: T`The last operation is the multiplication. Its parts are two sums.`, why: 'The top of the tree is done last.' },
        { title: 'Left part', content: 'push 1, push 2, add', why: T`After it, the stack is $[3]$.` },
        { title: 'Right part', content: 'push 3, push 4, add', why: T`The $3$ from before waits below. The stack grows to $[3, 3, 4]$ and ends as $[3, 7]$.` },
        { title: 'The sign', content: T`multiply gives $[21]$.`, why: 'Both parts lie on top, in order.' }
      ]
    }],
    stuckGuide: { html: T`<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>Ask which operation is done last. It is the top of the tree.</li><li>Write the instructions of the left part, then of the right part, then the sign.</li><li>Draw the stack after each instruction.</li><li>For a machine with jumps, write down the program counter in every step.</li></ol></div>` },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        { title: 'Core Task', content: 'Take one line of Python and describe its form on each layer.' },
        { title: 'Method', content: 'Text, tokens, tree, instructions, processor. Each step keeps the meaning and removes a convenience.' },
        { title: 'Contrasting / Limiting Case', content: 'A compiled language goes down to machine code before the run. The usual Python stops at bytecode and lets a program carry it out.' },
        { title: 'When This Method Fails', content: 'Counting instructions predicts time only roughly. Fetching data from the large memory can take longer than a hundred additions.' }
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        { title: 'Why the flattened code is right', content: T`Claim: running $c(t)$ on any stack $s$ gives $s$ with the value of $t$ on top. For a number this is what push does. For $l \circ r$, assume the claim for the smaller trees. Running $c(l)$ gives $s$ and the value of $l$. Running $c(r)$ on that stack adds the value of $r$. The sign replaces the two by the result. By induction on the tree, the claim holds for every expression.` },
        { title: 'How long an object lives', content: T`Objects lie in memory, and a name leads to an address. The usual Python stores with each object the number of names and places that lead to it. When this count falls to zero, the memory is free again. Objects that lead to each other in a circle never reach zero, so a second program looks for such circles from time to time.` },
        { title: 'Why every such machine can do the same', content: T`A machine with memory, arithmetic, and a jump that depends on a test can carry out a program that imitates any other machine of this kind. You have just written one in Python. So all general computers can compute the same functions, if they have enough memory and time. They differ in speed.` }
      ]
    },
    cliffhanger: { question: 'A machine follows any list of instructions, good or bad. Could you write a program that reads another one and says whether it will ever stop?', targetModuleId: 'python', targetTopicId: 'limits-computation', label: 'Continue to What No Program Can Decide' },

    codeTasks: {
      explain: {
        prompt: T`Explain to somebody who has never programmed what happens between typing «print(2 * (3 + 4))» and seeing $14$. Use every layer once.`,
        points: ['The characters are grouped into names, numbers, and signs.', 'The structure becomes a tree with the last operation at the top.', 'The tree becomes a list of small instructions in the right order, so no brackets are needed.', 'An interpreter carries out these instructions, and it is itself machine code on a processor that fetches one instruction after another.']
      },
      tasks: [
        { title: 'A machine that subtracts', prompt: T`«run» gets instructions such as «("push", 7)», «("add",)», «("subtract",)», and «("multiply",)». Return the last value on the stack. For «7 - 2» the code pushes $7$ first.`,
          starter: 'def run(code):\n    stack = []\n    for name, *rest in code:\n        if name == "push":\n            stack.append(rest[0])\n        else:\n            a = stack.pop()\n            b = stack.pop()\n            if name == "add":\n                stack.append(a + b)\n            elif name == "subtract":\n                stack.append(a - b)\n            else:\n                stack.append(a * b)\n    return stack.pop()\n', tests: 'run([("push", 5)]) == 5\nrun([("push", 7), ("push", 2), ("subtract",)]) == 5\nrun([("push", 2), ("push", 3), ("push", 4), ("add",), ("multiply",)]) == 14\nrun([("push", 9), ("push", 4), ("push", 1), ("subtract",), ("subtract",)]) == 6',
          hint: 'Which of the two numbers lies on top: the first or the second?', solution: 'def run(code):\n    stack = []\n    for name, *rest in code:\n        if name == "push":\n            stack.append(rest[0])\n        else:\n            b = stack.pop()\n            a = stack.pop()\n            if name == "add":\n                stack.append(a + b)\n            elif name == "subtract":\n                stack.append(a - b)\n            else:\n                stack.append(a * b)\n    return stack.pop()\n',
          explanation: 'The second number was pushed last, so it comes off first. For sums and products the mistake stays hidden, because the order does not matter there.' },
        { title: 'Read an expression', prompt: T`Turn a text such as «"2*3+4"» into its value. There are only whole numbers, «+», and «*», no brackets and no spaces. The multiplications come first.`,
          starter: 'def compute(text):\n    total = 0\n    for part in text.split("+"):\n        total += int(part)\n    return total\n', tests: 'compute("7") == 7\ncompute("2+3+4") == 9\ncompute("2*3+4") == 10\ncompute("2+3*4") == 14\ncompute("2*3*4+5*6") == 54',
          hint: T`Splitting at «+» gives the parts of the last operation. Each part is a product. Split it at «*».`, solution: 'def compute(text):\n    total = 0\n    for part in text.split("+"):\n        product = 1\n        for number in part.split("*"):\n            product *= int(number)\n        total += product\n    return total\n',
          explanation: 'The operation that is done last splits the text first. A full reader of expressions works in the same way, with one level for each strength of sign and a recursive call for brackets.' },
        { title: 'Add a jump', prompt: T`Complete the machine. «("jump", place)» goes to that place. «("jump if zero", x, place)» goes there only if «memory[x]» is $0$. Return the memory when the program counter leaves the code.`,
          starter: 'def machine(code, memory):\n    at = 0\n    while at < len(code):\n        name, *rest = code[at]\n        at += 1\n        if name == "add":\n            memory[rest[0]] += memory[rest[1]]\n        elif name == "lower":\n            memory[rest[0]] -= 1\n    return memory\n', tests: 'times = [("jump if zero", "n", 4), ("add", "total", "x"), ("lower", "n"), ("jump", 0)]\nmachine(times, {"n": 3, "x": 7, "total": 0})["total"] == 21\nmachine(times, {"n": 0, "x": 7, "total": 0})["total"] == 0\nmachine([("jump", 2), ("lower", "n"), ("lower", "n")], {"n": 5}) == {"n": 4}',
          hint: T`A jump sets «at». The place is the last item of the instruction.`, solution: 'def machine(code, memory):\n    at = 0\n    while at < len(code):\n        name, *rest = code[at]\n        at += 1\n        if name == "add":\n            memory[rest[0]] += memory[rest[1]]\n        elif name == "lower":\n            memory[rest[0]] -= 1\n        elif name == "jump":\n            at = rest[0]\n        elif memory[rest[0]] == 0:\n            at = rest[1]\n    return memory\n',
          explanation: T`The test program multiplies with additions only. Four instructions and two kinds of jump are enough for a loop.` }
      ]
    },

    exercises: [
      { difficulty: 'easy', question: T`Which operation is at the top of the tree of «1 + 2 * 3»?`, options: ['The addition', 'The multiplication', T`The number $1$`, 'There is no top'], correctIndex: 0, hint: '<p>Which operation is done last?</p>', correctExplanation: T`The addition needs the product first, so it is done last and stands at the top.`,
        wrongExplanations: { 1: 'The multiplication is done first, so it lies lower.', 2: 'Numbers are the leaves of the tree.', 3: 'Every expression has one last operation.' } },
      { difficulty: 'easy', question: T`What does the program counter hold?`, options: ['The number of programs that run', 'The number of instructions done so far', 'The place of the next instruction', 'The last result'], correctIndex: 2, hint: '<p>What does the chip need to know to fetch the next instruction?</p>', correctExplanation: 'The chip fetches the instruction at this place, and a jump changes it.',
        wrongExplanations: { 0: 'The chip carries out instructions and has no idea of programs.', 1: 'After a jump back, the two numbers differ.', 3: 'Results lie in other registers or in memory.' } },
      { difficulty: 'medium', question: T`The code is: push 5, push 3, push 2, multiply, add. Which expression is it?`, options: [T`«(5 + 3) * 2»`, T`«5 + 3 * 2»`, T`«5 * 3 + 2»`, T`«(5 + 2) * 3»`], correctIndex: 1, hint: '<p>Follow the stack.</p>', correctExplanation: T`multiply joins $3$ and $2$ to $6$. Then add joins $5$ and $6$.`,
        wrongExplanations: { 0: 'Then add would come before the last push.', 2: T`Then multiply would join $5$ and $3$.`, 3: T`The $5$ and the $2$ are never neighbors on the stack.` } },
      { difficulty: 'medium', question: 'What remains of a loop in machine code?', options: ['A special loop instruction for each kind of loop', 'A copy of the body for each round', 'A second program that watches the first', 'A test and a jump back'], correctIndex: 3, hint: '<p>Which instruction can make the chip repeat a part?</p>', correctExplanation: 'The jump sets the program counter to an earlier place as long as the test asks for it.',
        wrongExplanations: { 0: 'Test and jump are enough for all kinds of loops.', 1: 'The number of rounds is often unknown before the run.', 2: 'One program counter is enough.' } },
      { difficulty: 'hard', question: T`A loop in Python adds ten million numbers in half a second. A library adds them in a hundredth of a second. What is the main reason?`, options: ['The library leaves out some numbers', 'The library runs its loop in machine code, without looking up types for each number', 'The library guesses the result', T`The loop in Python has the order of growth $O(n^2)$`], correctIndex: 1, hint: '<p>What does the interpreter do for each single addition?</p>', correctExplanation: 'Both use n additions. For each one, the interpreter also fetches bytecode, checks types, and creates an object.',
        wrongExplanations: { 0: 'Both results contain every number.', 2: 'Both compute.', 3: T`Both are $O(n)$. The constant differs.` } }
    ],
    freeResponse: [
      { difficulty: 'easy', question: T`How many instructions does the flattened code of «2 * (3 + 4)» have?`, accept: [5], verify: () => 3 + 2, placeholder: 'Number', hint: '<p>One for each number and one for each sign.</p>', explanation: 'Three numbers and two signs.' },
      { difficulty: 'easy', question: T`The code is: push 6, push 2, push 1, add, multiply. What is left on the stack?`, accept: [18], verify: () => 6 * (2 + 1), placeholder: 'Number', hint: T`<p>After add the stack is $[6, 3]$.</p>`, explanation: T`$6 \cdot (2 + 1) = 18$.` },
      { difficulty: 'easy', question: T`What does this program print?«««
stack = []
for x in [3, 5, 8]:
    stack.append(x)
stack.pop()
print(stack.pop())
»»»`, accept: [5], verify: () => { const s = [3, 5, 8]; s.pop(); return s.pop(); }, placeholder: 'Number', hint: '<p>The item on top leaves first.</p>', explanation: T`The first «pop» takes $8$, the second one $5$.` },
      { difficulty: 'medium', question: T`What is the largest number of values on the stack while the code of «1 + (2 + (3 + 4))» runs?`, accept: [4], verify: () => { let n = 0; let m = 0; for (const c of 'pppp+++') { n += c === 'p' ? 1 : -1; m = Math.max(m, n); } return m; }, placeholder: 'Number', hint: '<p>When can the first addition happen?</p>', explanation: 'All four numbers must be pushed before the first sign.' },
      { difficulty: 'medium', question: T`And for «((1 + 2) + 3) + 4»?`, accept: [2], verify: () => { let n = 0; let m = 0; for (const c of 'pp+p+p+') { n += c === 'p' ? 1 : -1; m = Math.max(m, n); } return m; }, placeholder: 'Number', hint: '<p>The first addition comes after two numbers.</p>', explanation: 'Each sum is formed before the next number arrives. The order of the brackets changes the memory that is needed.' },
      { difficulty: 'medium', question: T`An expression has $12$ numbers and only signs with two sides. How many instructions does its flattened code have?`, accept: [23], verify: () => 12 + 11, placeholder: 'Number', hint: '<p>Each sign turns two values into one.</p>', explanation: T`From $12$ values to one takes $11$ signs, and $12 + 11 = 23$.` },
      { difficulty: 'medium', question: T`A machine has these instructions: 0: set n to 5. 1: lower n. 2: jump to 1 if n is not zero. 3: stop. How many instructions does it carry out, the stop included?`, accept: [12], verify: () => { let c = 1; let n = 5; do { n--; c += 2; } while (n); return c + 1; }, placeholder: 'Number', hint: '<p>One start, then two instructions in each round.</p>', explanation: T`$1 + 5 \cdot 2 + 1 = 12$.` },
      { difficulty: 'hard', question: T`A chip carries out $3 \cdot 10^9$ instructions each second. An interpreter needs $60$ of them for one round of a loop. How many seconds do $10^8$ rounds take?`, accept: [2], verify: () => 60 * 1e8 / 3e9, placeholder: 'Number', hint: T`<p>First count all instructions: $60 \cdot 10^8$.</p>`, explanation: T`$\frac{6 \cdot 10^9}{3 \cdot 10^9} = 2$ seconds.` },
      { difficulty: 'hard', question: T`Memory addresses have $32$ bits, and each address stands for one byte. How many gigabytes can be reached, with $2^{30}$ bytes in each?`, accept: [4], verify: () => 2 ** 32 / 2 ** 30, placeholder: 'Number', hint: T`<p>$2^{32}$ addresses</p>`, explanation: T`$\frac{2^{32}}{2^{30}} = 2^2 = 4$. This was the limit of computers with $32$ bits.` }
    ],
    multiPart: [{
      difficulty: 'medium', question: T`Follow «run» for «10 - (6 - 1)» with the code push 10, push 6, push 1, subtract, subtract.`,
      parts: [
        { question: 'How many values are on the stack before the first subtract?', accept: [3], verify: () => [10, 6, 1].length, placeholder: 'Number', explanation: 'All three numbers wait.' },
        { question: 'What does the first subtract put back?', accept: [5], verify: () => 6 - 1, placeholder: 'Number', explanation: T`The value below the top comes first: $6 - 1 = 5$.` },
        { question: 'What does the second subtract put back?', accept: [5], verify: () => 10 - (6 - 1), placeholder: 'Number', explanation: T`$10 - 5 = 5$.` },
        { question: T`What would the result be for push 10, push 6, subtract, push 1, subtract?`, accept: [3], verify: () => (10 - 6) - 1, placeholder: 'Number', explanation: T`This is «(10 - 6) - 1», which is also what Python makes of «10 - 6 - 1».` }
      ],
      completionMessage: 'The same numbers and signs in another order: the order is the bracket.'
    }],
    strategySelect: [
      { difficulty: 'medium', scenario: 'A program spends nearly all its time in one loop over millions of numbers. The method is already the best one known.', options: ['Give the loop to a library that works in machine code', 'Rewrite the whole program in assembly', 'Shorten the names in the program'], correctIndex: 0,
        explanation: 'Only this loop needs the lower layer. The rest stays readable.', wrongExplanations: { 1: 'Most lines take no noticeable time, and assembly is hard to check.', 2: 'Names are gone long before the chip starts.' } },
      { difficulty: 'medium', scenario: 'You must explain why a line gives another result than you expected.', options: ['Read the machine code of the line', 'Try random changes until the result fits', 'Draw the tree of the expression, then follow the values'], correctIndex: 2,
        explanation: 'Most surprises of this kind sit in the structure: what belongs together, and what is done first.', wrongExplanations: { 0: 'The answer is in there, buried under thousands of details that do not matter.', 1: 'A change that fits by luck explains nothing.' } }
    ],
    fadedExamples: [{
      difficulty: 'medium', problem: T`Flatten «4 * 5 + 6» and follow the stack.`,
      steps: [
        { given: 'The last operation is the addition. Its left part is the product. The code starts with push 4, push 5, multiply.' },
        { prompt: 'Which value lies on the stack now?', accept: [20], explanation: T`$4 \cdot 5 = 20$.`, wrongHint: 'multiply joins the two values on top.' },
        { prompt: 'Then push 6. How many values are on the stack?', accept: [2], explanation: T`The stack is $[20, 6]$.`, wrongHint: 'The product stays where it is.' },
        { prompt: 'What does add leave?', accept: [26], explanation: T`$20 + 6 = 26$.`, wrongHint: 'Add the two values on the stack.' }
      ],
      completionMessage: 'Left part, right part, sign: this rule flattens every expression.'
    }],
    flashCards: [
      { type: 'define', front: 'What is bytecode?', back: 'A list of small instructions for a machine that is itself a program. Python compiles each function to bytecode.' },
      { type: 'how', front: 'How do you flatten an expression?', back: 'Instructions of the left part, then of the right part, then the sign.' },
      { type: 'why', front: 'Why does machine code need no brackets?', back: 'The order of the instructions already says what is done first.' },
      { type: 'contrast', front: 'Compiler or interpreter?', back: 'A compiler translates a program into another language. An interpreter does what the program says. Python uses both.' }
    ],
    verificationHabits: [
      { check: 'Follow the stack', detail: 'After the code of a whole expression, exactly one value must be left. Fewer or more means that a push or a sign is missing.' },
      { check: 'Use signs whose order matters', detail: T`Test with $7 - 2$. A sum hides an exchange of the two sides.` },
      { check: 'Find the busy layer', detail: 'Measure which lines take the time before you move anything to a lower layer.' }
    ],
    counterexamples: [
      { claim: 'The computer understands Python.', breaks: 'The chip carries out only its own machine code. A program written by people reads your text and acts on it.', lesson: 'Every layer above the chip is a program, and each can be replaced.' },
      { claim: 'Lower layers are always better, because they are faster.', breaks: 'Three lines of Python can sort and count a file. The same task in assembly takes hundreds of lines, and each can hide a mistake.', lesson: 'Go down only where a measurement shows that it matters.' }
    ]
  }, { after: 'bits-bytes' });

  /* ============================================================
     16. What No Program Can Decide
     ============================================================ */
  window.DeepenContent.addTopic('python', {
    id: 'limits-computation',
    title: 'What No Program Can Decide',
    description: 'Prove that some clear questions about programs have no program that answers them, and learn what you can do in their place.',
    intuitionLab: false,
    foundationRefs: [
      { moduleId: 'python', topicId: 'closures', note: 'A program can take another program as its argument.' },
      { moduleId: 'python', topicId: 'control-invariants', note: 'A loop variant proves that one given loop stops.' }
    ],
    prereqRecap: [
      { term: 'Function as a value', definition: T`«g(f)» passes the function «f» itself to «g». Nothing is called until brackets follow the name «f».` },
      { term: 'Proof by contradiction', definition: 'Assume the claim is false, and derive something impossible. Then the claim is true.' }
    ],
    hook: T`<div class="callout callout-puzzle"><h4>Puzzle: The Perfect Checker</h4><p>Every programmer has waited for a program and wondered whether it was slow or stuck. A company offers a prize for a checker: it reads any program and its input, and always says correctly whether the program will stop. Nobody has won the prize. Has nobody been clever enough so far?</p></div>`,
    whyExists: { html: T`<p>Some tasks are hard, and better ideas will solve them. Others are impossible, and no idea, no computer, and no artificial intelligence will. Anyone who builds programs should be able to tell the two apart. The proof takes six lines of Python.</p>` },
    concept: { html: T`
      <h4>The question</h4>
      <p>Suppose somebody hands us a function «stops(f, x)». It returns «True» if the call «f(x)» ends, and «False» if it runs forever. It must always answer, and it must always be right. We make no assumption about how it works.</p>
      <h4>A program that does the opposite</h4>
      <p>With such a checker we can write a program that asks what is predicted about itself and then does the opposite.</p>«««
def make_contrary(stops):
    def contrary(f):
        if stops(f, f):
            while True:
                pass
        return "I stopped"
    return contrary

def pessimist(f, x):
    return False

contrary = make_contrary(pessimist)
print("prediction:", pessimist(contrary, contrary))
print("result:", contrary(contrary))
»»»<p>Look at the call «contrary(contrary)». If the checker says that it stops, it enters the endless loop. If the checker says that it runs forever, it returns at once. Either way the checker is wrong about this call. The listing shows it for a checker that always says no. The argument uses nothing special about that checker, so it holds for every checker. The perfect one does not exist.</p>
      <p>This is the <strong>halting problem</strong>, and a question of this kind is called <strong>undecidable</strong>. Alan Turing proved it in 1936, before the first electronic computer was built.</p>
      <h4>What the proof does not say</h4>
      <ul><li>It does not say that you can never know whether a program stops. For many programs a loop variant proves it.</li><li>It does not name a single program that nobody can judge. It says that no <em>one</em> method is right for <em>all</em> programs.</li><li>It does not depend on speed. A computer a million times as fast would fail in the same way.</li></ul>
      <h4>Half an answer is possible</h4>
      <p>You can run a program for a limited number of steps. If it stops, the answer is a certain yes. If it is still running, you know nothing: it may stop one step later. The editor on this page does this. After a fixed number of steps it gives up and says so.</p>«««
def steps_to_one(n, limit):
    steps = 0
    while n != 1 and steps < limit:
        n = n // 2 if n % 2 == 0 else 3 * n + 1
        steps += 1
    return steps if n == 1 else None

print(steps_to_one(6, 100))
print(steps_to_one(27, 100))
print(steps_to_one(27, 200))
»»»<p>This little loop halves even numbers and replaces an odd $n$ by $3n + 1$. Every start that anybody has tried ends at $1$. Whether every start does is an open question of mathematics.</p>
      <h4>The limit spreads</h4>
      <p>Many other questions would answer the halting problem, so they are undecidable too. Does this program ever print a password? Do these two programs always give the same result? Will this line ever be reached? In general, no program can decide an interesting property of what programs do, if it must be right for all of them. Tools that search for mistakes therefore have to choose: miss some mistakes, or give some false alarms, or sometimes give no answer.</p>
      <h4>Finding and checking</h4>
      <p>There is a second limit, about cost. Take a list of numbers and ask for a selection with a given sum. If somebody shows you a selection, you check it with one addition for each number. To find one, the simple method tries all $2^n$ selections. For thousands of practical problems, in planning, packing, and design, the same gap appears: a solution is easy to check, and every known method for finding one can take a number of steps that grows like $2^n$ in the worst case. Whether the gap must exist is the most famous open question of computer science, written P versus NP.</p>
      <h4>What follows for your work</h4>
      <p>Programs are written today by people and by language models. The proof covers both, and it covers any checker that either of them writes. No tool can take an arbitrary program and confirm that it does what you meant. What works is older and still true: say exactly what the program should do, build it from parts whose loops have invariants and variants, and test it on inputs that you chose with care. Checking is easier than finding, so let a machine propose, and keep the checking in your hands.</p>` },
    definition: { html: T`<p>A yes or no question about inputs is <strong>decidable</strong> if some program stops on every input with the right answer. The halting problem, "does the program $p$ stop on the input $x$?", is not decidable.</p>` },
    formalDefinitions: [
      { term: 'Halting problem', symbol: T`$H(p, x)$`, definition: T`The question whether the program $p$ stops on the input $x$.` },
      { term: 'Decidable question', symbol: 'always stops, always right', definition: 'A question with a program that ends on every input and gives the right answer.' },
      { term: 'Search space', symbol: T`$2^n$`, definition: T`All candidates that a search may have to try. A yes or no choice for each of $n$ items gives $2^n$.` }
    ],
    examples: [{
      title: 'Would this checker help?',
      problem: T`A colleague offers a function «prints_hello(f)». It always answers correctly whether the call «f()» ever prints "hello". Show that it cannot exist.`,
      steps: [
        { title: 'Assume it exists', content: T`Then «prints_hello» always stops and is always right.`, why: 'We look for a contradiction.' },
        { title: 'Build a new program', content: T`For any program «p» that prints nothing, let «g» first run «p» and then print "hello".`, why: T`«g» reaches its last line only if «p» stops.` },
        { title: 'Ask the checker', content: T`«prints_hello(g)» is «True» exactly if «p» stops.`, why: 'The new program turns one question into the other.' },
        { title: 'Conclude', content: 'So the checker would solve the halting problem, which is impossible.', why: 'If printing cannot be avoided, collect it in a list in place of the screen first.' }
      ]
    }],
    stuckGuide: { html: T`<div class="callout callout-tip"><h4>If you are stuck</h4><ol><li>Ask whether the question is about one program or about all programs.</li><li>For one program, look for a loop variant or a state that repeats.</li><li>For all programs, try to turn the halting problem into your question.</li><li>If a perfect answer is impossible, decide which mistake you can live with: a missed fault or a false alarm.</li></ol></div>` },
    selfStudyGuide: {
      title: 'Study Notes',
      cards: [
        { title: 'Core Task', content: 'Give the proof without notes: a checker, a contrary program, and the call of that program on itself.' },
        { title: 'Method', content: 'Assume a perfect checker. Build a program that asks it about itself and does the opposite. Look at both answers.' },
        { title: 'Contrasting / Limiting Case', content: 'If a program has only finitely many states, a repeated state proves that it runs forever, so the question can be decided.' },
        { title: 'When This Method Fails', content: 'An undecidable question still has easy cases. The proof rules out a method for all cases, and no more.' }
      ]
    },
    universityWalkthrough: {
      title: 'Full Reasoning Walkthrough',
      sections: [
        { title: 'The same proof as a table', content: T`List all programs as $p_1, p_2, p_3, \ldots$, which is possible because each is a finite text. Make a table with "stops" or "runs on" for program $p_i$ on the text of $p_j$. Walk down the diagonal and exchange every entry. The new row differs from row $i$ at place $i$, so it belongs to no program. The contrary program would have exactly this row if a checker existed.` },
        { title: 'Finite memory changes the answer', content: T`A machine with $b$ bits of memory has at most $2^b$ states. If it repeats a state, it repeats everything after it as well, so it runs forever. After $2^b$ steps without a stop, some state must have come twice. In principle the question is decidable for such a machine. For one kilobyte this bound is $2^{8192}$ steps, so it is no help in practice.` },
        { title: 'There are more questions than programs', content: T`Programs are finite texts, so they can be numbered $1, 2, 3, \ldots$. Yes or no questions about whole numbers cannot: for any numbered list of such questions, the diagonal gives one that is missing. So there are questions without a program, even before we name one.` }
      ]
    },
    cliffhanger: { question: 'You now have all the parts: objects, protocols, functions of functions, tests, and the layers below. Can you build something that seems impossible for a computer: exact derivatives without algebra?', targetModuleId: 'python', targetTopicId: 'dual-numbers', label: 'Continue to the Capstone' },

    codeTasks: {
      explain: {
        prompt: 'A friend says: "Soon an artificial intelligence will check every program and tell us whether it works." Explain which part is impossible, and which part is useful.',
        points: ['No program is always right about whether an arbitrary program stops, and a clever checker is still a program.', 'The proof: a program that asks the checker about itself does the opposite.', 'Many single programs can still be judged, with proofs, tests, or a limited run.', 'Checking a proposed solution is often much easier than finding one, so a machine can propose and a person or a test can check.']
      },
      tasks: [
        { title: 'Beat every row', prompt: T`«table» is a square list of rows with the entries «True» and «False». Return a row that differs from every row of the table. Look at only one entry of each row.`,
          starter: 'def missing(table):\n    return [not entry for entry in table[0]]\n', tests: 'missing([[True]]) == [False]\nt = [[True, False], [False, True]]\nmissing(t) not in t\nu = [[False, True, True], [True, False, True], [True, False, False]]\nmissing(u) not in u\nmissing(u) == [True, True, True]',
          hint: T`Make the new row differ from row «i» at place «i».`, solution: 'def missing(table):\n    return [not table[i][i] for i in range(len(table))]\n',
          explanation: T`This is the diagonal of the proof. It works for a table of any size, and in the same way for an endless one.` },
        { title: 'Finitely many states', prompt: T`«step» takes the present state and returns the next one, or «None» when the machine stops. There are finitely many states. Return «True» if the machine runs forever from «state», and «False» if it stops.`,
          starter: 'def runs_forever(step, state):\n    while state is not None:\n        state = step(state)\n    return False\n', tests: 'runs_forever(lambda n: n - 1 if n > 0 else None, 5) == False\nruns_forever(lambda n: (n + 2) % 10, 1) == True\nruns_forever(lambda n: n * n % 100 if n != 1 else None, 7) == False\nruns_forever(lambda n: n, 3) == True',
          hint: 'The next state depends only on the present one. What do you know when a state comes back?', solution: 'def runs_forever(step, state):\n    seen = set()\n    while state is not None:\n        if state in seen:\n            return True\n        seen.add(state)\n        state = step(state)\n    return False\n',
          explanation: 'With finitely many states, either the machine stops or a state returns. The loop variant is the number of states not seen so far.' },
        { title: 'Check and find', prompt: T`Return «True» if some of the numbers add up to «target», and «False» if not. Each entry may be used once. An empty selection has the sum $0$. Try all selections by recursion.`,
          starter: 'def can_reach(numbers, target):\n    return target in numbers or target == sum(numbers)\n', tests: 'can_reach([], 0) == True\ncan_reach([], 3) == False\ncan_reach([3, 34, 4, 12, 5, 2], 9) == True\ncan_reach([3, 34, 4, 12, 5, 2], 30) == False\ncan_reach([5, 5], 10) == True\ncan_reach([8, 6, 7], 0) == True',
          hint: 'Look at the first number. Either it is in the selection or it is not. Both cases leave a smaller list.', solution: 'def can_reach(numbers, target):\n    if not numbers:\n        return target == 0\n    first, rest = numbers[0], numbers[1:]\n    return can_reach(rest, target - first) or can_reach(rest, target)\n',
          explanation: T`Two calls for each number give up to $2^n$ cases. To check a selection that somebody shows you, one sum is enough.` }
      ]
    },

    exercises: [
      { difficulty: 'easy', question: T`What does the halting problem ask?`, options: ['How to stop a program that is stuck', 'Which programs are slow', 'Whether one method can tell for every program and input if it stops', 'Why programs crash'], correctIndex: 2, hint: '<p>It is about one method for all programs.</p>', correctExplanation: 'The answer is no: such a method does not exist.',
        wrongExplanations: { 0: 'Stopping a program is easy. Predicting it is the question.', 1: 'A slow program still stops.', 3: 'A crash is one way to stop.' } },
      { difficulty: 'easy', question: T`A program has run for an hour. What do you know?`, options: ['It has not stopped within an hour', 'It will never stop', 'It will stop soon', 'It contains a mistake'], correctIndex: 0, hint: '<p>Which statement is certain?</p>', correctExplanation: 'Every other statement needs a look into the program.',
        wrongExplanations: { 1: 'It may stop in the next second.', 2: 'Nothing supports this.', 3: 'Some correct programs need days.' } },
      { difficulty: 'medium', question: T`The checker says that «contrary(contrary)» stops. What does the call do?`, options: ['It stops, so the checker is right', 'It ends with an error', 'It asks the checker again', 'It runs forever'], correctIndex: 3, hint: T`<p>Read the line below «if stops(f, f):».</p>`, correctExplanation: 'The program enters the endless loop exactly when a stop is predicted.',
        wrongExplanations: { 0: 'The program is built to do the opposite.', 1: 'No line of it fails.', 2: 'The checker is asked once.' } },
      { difficulty: 'medium', question: 'A tool reports every place where a program could divide by zero. It must never miss one. What follows?', options: ['The tool cannot exist in any form', 'It will also warn about some places that are safe, or sometimes not finish', 'It is always exactly right', 'It works only for short programs'], correctIndex: 1, hint: '<p>A perfect tool would solve the halting problem.</p>', correctExplanation: 'A tool may be careful in one direction. The price is false alarms or missing answers.',
        wrongExplanations: { 0: 'A tool that warns about every division misses nothing.', 2: 'A tool that is always right would decide an undecidable question.', 3: 'The length of a program is not the limit.' } },
      { difficulty: 'hard', question: T`Which of these questions can a program decide for every input?`, options: ['Do two given programs always print the same?', T`Does a given program stop on the input $0$?`, T`Does a given program stop within $1000$ steps on the input $0$?`, 'Will a given line of a given program ever be reached?'], correctIndex: 2, hint: '<p>For which question is there a run with a known end?</p>', correctExplanation: T`Carry out $1000$ steps and look. This always ends, with the right answer.`,
        wrongExplanations: { 0: 'Compare any program with one that runs forever: this would solve the halting problem.', 1: 'Fixing the input does not help, because any input can be written into the program itself.', 3: 'Put the line at the end: it is reached exactly if the rest stops.' } }
    ],
    freeResponse: [
      { difficulty: 'easy', question: T`How many selections does a list of $10$ different numbers have, the empty one included?`, accept: [1024], verify: () => 2 ** 10, placeholder: 'Number', hint: '<p>Each number is in or out.</p>', explanation: T`$2^{10} = 1024$.` },
      { difficulty: 'easy', question: T`A machine has $6$ bits of memory and nothing else that changes. After how many steps at most must a state have come back, if it has not stopped?`, accept: [64], verify: () => 2 ** 6, placeholder: 'Number', hint: T`<p>There are $2^6$ states, and the start is one of them.</p>`, explanation: T`After $64$ steps the machine has been in $65$ states, and there are only $64$ different ones.` },
      { difficulty: 'easy', question: T`Start with $6$. Halve even numbers, and replace an odd $n$ by $3n + 1$. How many steps does it take to reach $1$?`, accept: [8], verify: () => { let n = 6; let c = 0; while (n !== 1) { n = n % 2 ? 3 * n + 1 : n / 2; c++; } return c; }, placeholder: 'Number', hint: '<p>The way starts with 6, 3, 10, 5.</p>', explanation: T`$6, 3, 10, 5, 16, 8, 4, 2, 1$ has eight steps.` },
      { difficulty: 'medium', question: T`What does this program print?«««
def guess(f):
    return True

def contrary():
    return not guess(contrary)

print(contrary())
»»»`, accept: ['False'], placeholder: 'True or False', hint: '<p>What does the guess say, and what does the function do with it?</p>', explanation: T`The guess says «True», and the function returns the opposite. No guess can be right about this function.` },
      { difficulty: 'medium', question: T`A search tries all selections from $n$ items and needs one second for $n = 30$. How many seconds does it need for $n = 36$?`, accept: [64], verify: () => 2 ** 36 / 2 ** 30, placeholder: 'Number', hint: '<p>Each further item doubles the work.</p>', explanation: T`$2^{36 - 30} = 2^6 = 64$ seconds.` },
      { difficulty: 'medium', question: T`To check whether a given selection of $36$ numbers has the right sum, how many additions are needed?`, accept: [35], verify: () => 36 - 1, placeholder: 'Number', hint: '<p>The first number is there without an addition.</p>', explanation: T`$35$ additions, against up to $2^{36}$ selections in a search.` },
      { difficulty: 'medium', question: T`A machine starts at $1$ and replaces its state $n$ by the remainder of $3n$ divided by $7$. How many different states does it visit?`, accept: [6], verify: () => { const s = new Set(); let n = 1; while (!s.has(n)) { s.add(n); n = 3 * n % 7; } return s.size; }, placeholder: 'Number', hint: '<p>The way starts with 1, 3, 2.</p>', explanation: T`$1, 3, 2, 6, 4, 5$, and then $1$ again. The machine runs forever.` },
      { difficulty: 'hard', question: T`A table has $40$ rows and $40$ columns with yes or no entries. How many entries must you read to build a row that is missing from it?`, accept: [40], verify: () => Array.from({ length: 40 }, (_, i) => [i, i]).length, placeholder: 'Number', hint: '<p>One entry of each row is enough.</p>', explanation: 'Read the diagonal and exchange each entry.' },
      { difficulty: 'hard', question: T`A lock has a code of $n$ digits. Checking one code takes a thousandth of a second. What is the smallest $n$ for which trying all codes takes more than a year of $31\,557\,600$ seconds?`, accept: [11], verify: () => { let n = 1; while (10 ** n / 1000 <= 31557600) n++; return n; }, placeholder: 'Number', hint: T`<p>Solve $\frac{10^n}{1000} \gt 3.16 \cdot 10^7$.</p>`, explanation: T`$10^{10}$ codes take $10^7$ seconds, about four months. $10^{11}$ codes take $10^8$ seconds, about three years.` }
    ],
    multiPart: [{
      difficulty: 'medium', question: T`A machine with the states $0$ to $9$ replaces $n$ by the last digit of $n^2$. It stops when it reaches $5$.`,
      parts: [
        { question: T`It starts at $3$. What is the next state?`, accept: [9], verify: () => 9 % 10, placeholder: 'Number', explanation: T`$3^2 = 9$.` },
        { question: T`What comes after $9$?`, accept: [1], verify: () => 81 % 10, placeholder: 'Number', explanation: T`$9^2 = 81$, with the last digit $1$.` },
        { question: T`What comes after $1$?`, accept: [1], verify: () => 1, placeholder: 'Number', explanation: 'The state repeats, so the machine runs forever.' },
        { question: T`From how many of the ten starting states does the machine ever stop?`, accept: [1], verify: () => { let c = 0; for (let s = 0; s < 10; s++) { const seen = new Set(); let n = s; while (n !== 5 && !seen.has(n)) { seen.add(n); n = n * n % 10; } if (n === 5) c++; } return c; }, placeholder: 'Number', explanation: T`Only from $5$ itself. The square of a number ends in $5$ only if the number does.` }
      ],
      completionMessage: 'With finitely many states, a repeated state settles the question.'
    }],
    strategySelect: [
      { difficulty: 'medium', scenario: 'Users send programs to your website, and it must show the results without ever hanging.', options: ['Check first whether each program stops', 'Set a limit on steps and memory, and stop what exceeds it', 'Allow only programs without mistakes'], correctIndex: 1,
        explanation: 'A limit always works, and it needs no prediction.', wrongExplanations: { 0: 'No checker is right about all programs.', 2: 'Nobody can decide in general which programs those are.' } },
      { difficulty: 'medium', scenario: 'A language model gives you a function that sorts, and you must rely on it.', options: ['Ask the model whether the function is right', 'Trust it if it looks tidy', 'State what a sorted result is, test this on many inputs, and read the loop for its invariant'], correctIndex: 2,
        explanation: 'The specification comes from you, and a check of the result does not depend on who wrote the function.', wrongExplanations: { 0: 'The answer can be wrong for the same reason as the function.', 1: 'A mistake can look tidy.' } }
    ],
    fadedExamples: [{
      difficulty: 'medium', problem: T`Three programs and three inputs. Program 1: stops, runs on, stops. Program 2: stops, stops, runs on. Program 3: runs on, stops, runs on. Build a row that is missing. Write $1$ for "stops" and $0$ for "runs on".`,
      steps: [
        { given: T`As numbers the rows are $1, 0, 1$ and $1, 1, 0$ and $0, 1, 0$. Take the first entry of the first row, $1$, and exchange it: $0$.` },
        { prompt: 'Take the second entry of the second row and exchange it. What do you get?', accept: [0], explanation: T`The entry is $1$, so the new one is $0$.`, wrongHint: T`The second row is $1, 1, 0$.` },
        { prompt: 'Take the third entry of the third row and exchange it. What do you get?', accept: [1], explanation: T`The entry is $0$, so the new one is $1$.`, wrongHint: T`The third row is $0, 1, 0$.` },
        { prompt: T`The new row is $0, 0, 1$. In how many rows of the table does it appear?`, accept: [0], explanation: 'It differs from each row at the place that you exchanged.', wrongHint: 'Compare it with row 1 at place 1, with row 2 at place 2, and with row 3 at place 3.' }
      ],
      completionMessage: 'The same three moves work for a table of any size.'
    }],
    flashCards: [
      { type: 'define', front: 'What does "undecidable" mean?', back: 'No program stops on every input with the right answer to the question.' },
      { type: 'why', front: 'Why can no perfect checker for endless loops exist?', back: 'A program can ask the checker about itself and then do the opposite of the prediction.' },
      { type: 'how', front: 'What can you do in place of a perfect check?', back: 'Prove one given program with a loop variant, watch for a repeated state, or run it with a limit.' },
      { type: 'contrast', front: 'Undecidable or expensive?', back: T`Undecidable: no method exists at all. Expensive: a method exists, but its steps can grow like $2^n$.` }
    ],
    verificationHabits: [
      { check: 'Ask "for all or for this one?"', detail: 'The limit concerns one method for all programs. For the program in front of you a proof may be easy.' },
      { check: 'Set a limit', detail: 'Give every loop that waits for something a largest number of rounds, and decide what happens then.' },
      { check: 'Separate finding from checking', detail: 'Before you trust a result, ask whether you can check it more cheaply than it was found.' }
    ],
    counterexamples: [
      { claim: 'A question that nobody can answer yet is undecidable.', breaks: T`Whether the rule with $3n + 1$ always ends at $1$ is unknown. It is one question with one answer, so a program that prints the right word exists. We only do not know which word.`, lesson: 'Undecidable describes a whole family of questions, and no single one.' },
      { claim: 'If a program cannot be checked in general, testing is useless.', breaks: T`One test found that «average([])» divides by zero. Tests cannot prove the absence of mistakes, but they find many.`, lesson: 'A limit on perfect answers leaves room for very good ones.' }
    ]
  }, { after: 'source-machine' });
})();
