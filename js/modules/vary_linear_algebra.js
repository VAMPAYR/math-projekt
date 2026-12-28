/* Problems of Linear Algebra that get new numbers on every visit. docs/changing-numbers.md explains the form,
   and node tools/check_numbers.cjs linear-algebra tries every rule. */
(() => {
  const S = String.raw;
  const numbers = window.MathNumbers = window.MathNumbers || {};

  const par = n => (n < 0 ? `(${n})` : String(n));
  const sgn = n => (n < 0 ? '-' : '+') + Math.abs(n);
  const head = (n, s) => (Math.abs(n) === 1 ? (n < 0 ? '-' : '') : String(n)) + s;
  const term = (n, s) => (n === 0 ? '' : (n < 0 ? '-' : '+') + (Math.abs(n) === 1 ? '' : Math.abs(n)) + s);
  const tup = a => `(${a.join(',')})`;
  const grid = rows => `\\begin{pmatrix}${rows.map(row => row.join('&')).join('\\\\')}\\end{pmatrix}`;
  const any = (r, n, from = 1) => r.sign() * r.int(from, n);
  const times = (k, a) => a.map(n => k * n);
  const plus = (a, b) => a.map((n, i) => n + b[i]);
  const dot = (a, b) => a.reduce((sum, n, i) => sum + n * b[i], 0);
  const rank = rows => {
    const R = rows.map(row => row.slice());
    let r = 0;
    for (let c = 0; c < R[0].length && r < R.length; c++) {
      const at = R.findIndex((row, i) => i >= r && row[c] !== 0);
      if (at < 0) continue;
      [R[r], R[at]] = [R[at], R[r]];
      for (let i = r + 1; i < R.length; i++) { const f = R[i][c], g = R[r][c]; R[i] = R[i].map((n, k) => g * n - f * R[r][k]); }
      r += 1;
    }
    return r;
  };
  const COUNT = ['no', 'one', 'two', 'three', 'four'];
  const PLACE = ['first', 'second', 'third', 'fourth', 'fifth'];

  numbers['linear-algebra::vectors-span-independence'] = [
    {
      question: S`Let $\mathbf u=(@a,@b)$ and $\mathbf v=(@c,@d)$. Enter the second entry of $@k\mathbf u+@m\mathbf v$.`,
      first: { a: 2, b: -1, c: 0, d: 3, k: 4, m: 2 },
      draw: r => ({ a: any(r, 6), b: any(r, 6), c: any(r, 6), d: any(r, 6), k: r.int(2, 5), m: r.int(2, 5) }),
      work: v => ({ y: v.k * v.a + v.m * v.c, x: v.k * v.b + v.m * v.d }),
      when: v => v.x !== v.y && v.k !== v.m,
      explanation: S`$@k(@b)+@m(@d)=@x$.`,
      slips: [
        [v => v.y, S`That is the first entry. The second one uses the second numbers of $\mathbf u$ and $\mathbf v$.`],
        [v => v.b + v.d, S`Multiply $\mathbf u$ by $@k$ and $\mathbf v$ by $@m$ before you add.`]
      ]
    },
    {
      question: S`For which number $k$ are $(@a,@b)$ and $(@c,k)$ linearly dependent?`,
      first: { a: 3, m: 2, c: 4 },
      draw: r => ({ a: r.int(2, 7), m: any(r, 5, 2), c: r.int(2, 9) }),
      work: v => ({ b: v.a * v.m, x: v.c * v.m }),
      when: v => v.a !== v.c,
      explanation: S`One vector must be a multiple of the other. In $(@a,@b)$ the second entry is $@m$ times the first, so $k=@m \cdot @c=@x$.`,
      slips: [
        [v => v.b + v.c - v.a, 'You added the same number to both entries. A multiple uses the same factor in both entries.'],
        [v => v.b, S`Then the second entries agree, but the first ones do not. Compare the two entries of $(@a,@b)$ with each other.`]
      ]
    },
    {
      question: S`$(@p,@b)=a(1,0)+b(@m,1)$. Enter $a$.`,
      first: { x: 5, b: 4, m: 1 },
      draw: r => ({ x: any(r, 9), b: r.int(2, 8), m: r.int(1, 4) }),
      work: v => ({ d: v.b * v.m, p: v.x + v.b * v.m }),
      when: v => v.x !== v.b,
      explanation: S`The second entry gives $b=@b$. The first gives $a=@p-@d=@x$.`,
      slips: [
        [v => v.p, 'The second vector also adds to the first entry. Subtract its part.'],
        [v => v.b, 'That is $b$. The question asks for $a$.']
      ]
    },
    {
      question: S`$(@p,@q)=a(@c,@d)+b(1,@f)$. Enter $a$.`,
      first: { c: 2, d: 1, f: -3, x: 3, b: 1 },
      draw: r => ({ c: r.int(2, 5), d: any(r, 5), f: any(r, 4, 2), x: any(r, 6), b: any(r, 5) }),
      work: v => {
        const p = v.c * v.x + v.b, q = v.d * v.x + v.f * v.b;
        return { p, q, D: v.d - v.f * v.c, N: q - v.f * p, E: `${head(v.d, 'a')}${sgn(v.f)}(${p}-${v.c}a)` };
      },
      when: v => Math.abs(v.D) > 1 && v.p !== 0 && v.x !== v.b,
      explanation: S`The first entry gives $b=@p-@ca$. Put this into the second entry: $@E=@q$. That simplifies to $@Da=@N$, so $a=@x$.`,
      slips: [
        [v => v.b, 'That is $b$. The question asks for $a$.'],
        [v => v.p / v.c, 'The second vector adds to the first entry too. Use both entries to find $a$.']
      ]
    },
    {
      question: S`A paint shop mixes base A, made of red and white in amounts $(@a,@b)$ liters per can, with base B, $(@c,@d)$ liters per can. An order needs $@r$ liters of red and $@w$ of white. How many cans of base B are required?`,
      first: { a: 3, b: 1, c: 1, d: 2, m: 2, x: 5 },
      draw: r => ({ a: r.int(1, 4), b: r.int(1, 4), c: r.int(1, 4), d: r.int(1, 4), m: r.int(2, 9), x: r.int(2, 9) }),
      work: v => ({ r: v.a * v.m + v.c * v.x, w: v.b * v.m + v.d * v.x, E: head(v.a, 'a') + term(v.c, 'b'), F: head(v.b, 'a') + term(v.d, 'b') }),
      when: v => v.a * v.d !== v.b * v.c && v.m !== v.x,
      explanation: S`With $a$ cans of base A and $b$ cans of base B, red needs $@E=@r$ and white needs $@F=@w$. This gives $a=@m$ and $b=@x$. Check: $@a(@m)+@c(@x)=@r$ and $@b(@m)+@d(@x)=@w$.`,
      slips: [
        [v => v.m, 'That is the number of cans of base A. The question asks for base B.'],
        [v => v.m + v.x, 'That counts the cans of both bases. The question asks only for base B.']
      ]
    },
    {
      question: S`Find $k$ so that $(1,@a,0)$, $(0,1,@b)$, $(@s,@q,k)$ are linearly dependent.`,
      first: { a: 1, b: 1, s: 2, t: 3 },
      draw: r => ({ a: any(r, 3), b: any(r, 4), s: r.int(2, 5), t: any(r, 5) }),
      work: v => ({ d: v.a * v.s, D: par(v.a * v.s), q: v.a * v.s + v.t, x: v.b * v.t }),
      when: v => v.s !== v.t && v.q !== 0,
      explanation: S`The first entry gives the factor $@s$ for $(1,@a,0)$. The second entry gives $@q-@D=@t$ for $(0,1,@b)$. So $k=@t(@b)=@x$.`,
      slips: [
        [v => v.s * v.b, S`You used the factor $@s$ for both vectors. The second entry gives the factor of $(0,1,@b)$.`],
        [v => v.q * v.b, S`The first vector also adds $@d$ to the second entry. Subtract that part first.`]
      ]
    },
    {
      question: S`How many vectors in the list $@A$, $@B$, $@C$, $@D$ are needed to span the same set as all four?`,
      first: { x: 2, u: [1, 2, 3], v: [0, 1, 0], z: [0, 0, 1], k: 2, m: [2, -1, 3] },
      draw: r => {
        const vector = () => [r.int(0, 3), r.int(0, 3), r.int(0, 3)];
        return { x: r.int(1, 3), u: vector(), v: vector(), z: vector(), k: r.pick([2, 3, -1, -2]), m: r.pick([[2, -1, 3], [3, -2, -1], [-1, 2, -3]]) };
      },
      work: v => {
        const list = v.x === 1 ? [v.u, ...v.m.map(k => times(k, v.u))] : v.x === 2 ? [v.u, times(v.k, v.u), v.v, plus(v.u, v.v)] : [v.u, v.v, plus(v.u, v.v), v.z];
        const [A, B, C, D] = list.map(tup);
        return {
          l: list, A, B, C, D, y: v.x === 3 ? 2 : v.x + 1,
          E: v.x === 1 ? `Every vector in the list is a multiple of $${A}$, so one vector is enough.`
            : v.x === 2 ? `$${B}$ is $${v.k}$ times the first vector, and $${D}$ is the first plus the third. Two independent vectors remain.`
              : `$${C}$ is the sum of the first two vectors. The other three are independent.`,
          W: v.x === 1 ? 'Look for one factor that turns the first vector into each of the others.'
            : v.x === 2 ? 'One more vector is spare. Try to write the fourth vector as a sum.'
              : 'You removed one vector too many. A spare vector is a combination of the ones that you keep.'
        };
      },
      when: v => rank([v.u, v.v, v.z]) === 3 && v.u.filter(n => n !== 0).length > 1,
      explanation: '@E',
      check: v => rank(v.l) === v.x,
      answers: 3,
      slips: [
        [() => 4, 'Some vectors in the list are combinations of the others, so they add nothing new. Remove them first.'],
        [v => v.y, '@W']
      ]
    },
    {
      question: S`What is the largest number of linearly independent vectors that $\mathbb R^@N$ can hold?`,
      first: { x: 5 },
      draw: r => ({ x: r.int(2, 14) }),
      work: v => ({ N: v.x > 9 ? `{${v.x}}` : v.x, m: v.x + 1 }),
      explanation: S`The $@x$ coordinate vectors are independent, and any $@m$ vectors in $\mathbb R^@N$ are dependent.`,
      check: v => rank(Array.from({ length: v.x }, (_, i) => Array.from({ length: v.x }, (_, j) => (i === j ? 1 : 0)))) === v.x,
      slips: [
        [v => v.m, 'With one vector more than entries, the list is always dependent.'],
        [v => v.x - 1, 'There is room for one more. Give every entry its own coordinate vector.']
      ]
    },
    {
      question: S`Find the number $t$ for which $(@p,@b,t)$ lies in the span of $(1,0,@c)$ and $(@d,1,@e)$.`,
      first: { c: 2, d: 2, e: -1, a: 2, b: 1 },
      draw: r => ({ c: any(r, 4), d: any(r, 3), e: any(r, 4), a: any(r, 5), b: any(r, 4) }),
      work: (v, w) => ({ p: v.a + v.b * v.d, G: par(v.b * v.d), B: w.plus(v.b), x: v.a * v.c + v.b * v.e }),
      when: v => v.x !== 0 && v.p !== 0,
      explanation: S`The second entry gives the factor $@b$ for $(@d,1,@e)$. The first entry gives $@p-@G=@a$ for $(1,0,@c)$. So $t=@a(@c) @B(@e)=@x$.`,
      slips: [
        [v => v.p * v.c + v.b * v.e, S`The vector $(@d,1,@e)$ also adds to the first entry. Subtract its part before you read off the factor of $(1,0,@c)$.`],
        [v => v.c + v.e, 'That adds the two vectors once each. First find how often each one is needed.']
      ]
    },
    {
      question: S`A student says $(1,0)$, $(0,1)$, $(@p,@q)$ are independent because no vector is a multiple of another. In the relation $c_1(1,0)+c_2(0,1)+1\cdot(@p,@q)=\mathbf 0$ that exposes the error, enter $c_2$.`,
      first: { p: 3, q: -2 },
      draw: r => ({ p: any(r, 9), q: any(r, 9) }),
      work: v => ({ m: -v.p, Q: sgn(v.q), x: -v.q }),
      when: v => Math.abs(v.p) !== Math.abs(v.q),
      hint: 'Solve both entries with the third coefficient equal to $1$.',
      explanation: S`The first entries give $c_1=@m$. The second entries give $c_2@Q=0$, so $c_2=@x$. Pairwise checks miss relations among three vectors.`,
      slips: [
        [v => v.q, 'The second entries have to cancel, so they need opposite signs.'],
        [v => v.m, 'That is $c_1$. The question asks for $c_2$.']
      ]
    },
    {
      question: S`The vectors $(@a,k)$ and $(k,@b)$ are dependent for two values of $k$. Enter the positive one.`,
      first: { a: 1, b: 9 },
      draw: r => { const p = r.int(1, 3), s = r.int(1, 4), t = r.int(1, 5); return { a: p * s * s, b: p * t * t }; },
      work: v => ({ g: v.a * v.b, x: Math.round(Math.sqrt(v.a * v.b)) }),
      when: v => v.a !== v.b && v.g > 4,
      hint: S`If $(k,@b)$ is $t$ times $(@a,k)$, compare both entries.`,
      explanation: S`Dependence requires $@a \cdot @b-k^2=0$. So $k^2=@g$, and the positive solution is $k=@x$.`,
      slips: [
        [v => v.g / 2, S`Half of $@g$ is no square root. Look for the number whose square is $@g$.`],
        [v => v.g, 'That is $k^2$. Take its square root.']
      ]
    },
    {
      question: S`Three readings are combined as $a(1,1,1)+b(0,1,2)$. A measured signal is $(@a,@q,@r)$. Enter $b$.`,
      first: { a: 5, x: 3 },
      draw: r => ({ a: r.int(1, 12), x: any(r, 7, 2) }),
      work: v => ({ q: v.a + v.x, r: v.a + 2 * v.x, f: 2 * v.x }),
      explanation: S`The first entry gives $a=@a$. The second gives $b=@q-@a=@x$. The third confirms it: $@a+2(@x)=@r$.`,
      slips: [
        [v => v.q, 'That is $a+b$. Subtract $a$.'],
        [v => v.f, 'The third entry is $a+2b$. After you subtract $a$, divide by $2$.']
      ]
    }
  ];

  numbers['linear-algebra::linear-maps-matrices'] = [
    {
      question: S`For $A=\begin{pmatrix}@a&@b\\@c&@d\end{pmatrix}$, enter the first entry of $A(@p,@q)$.`,
      first: { a: 2, b: 5, c: -1, d: 3, p: 4, q: 1 },
      draw: r => ({ a: any(r, 6), b: any(r, 6), c: any(r, 6), d: any(r, 6), p: any(r, 5), q: any(r, 5) }),
      work: (v, w) => ({ B: w.plus(v.b), x: v.a * v.p + v.b * v.q }),
      when: v => v.b !== v.c && v.x !== 0,
      explanation: S`Row 1 gives $@a(@p) @B(@q)=@x$.`,
      slips: [
        [v => v.a * v.p + v.c * v.q, 'You went down the first column. The first entry of the result uses the first row.'],
        [v => v.c * v.p + v.d * v.q, 'That is the second entry. The first entry uses the first row.']
      ]
    },
    {
      question: S`A linear $T$ has $T\mathbf u=(@a,@b)$ and $T\mathbf v=(@c,@d)$. Enter the second entry of $T(@k\mathbf u+@m\mathbf v)$.`,
      first: { a: 1, b: 4, c: 2, d: -3, k: 3, m: 2 },
      draw: r => ({ a: any(r, 6), b: any(r, 6), c: any(r, 6), d: any(r, 6), k: r.int(2, 5), m: r.int(2, 5) }),
      work: v => ({ y: v.k * v.a + v.m * v.c, x: v.k * v.b + v.m * v.d }),
      when: v => v.x !== v.y && v.k !== v.m,
      explanation: S`Linearity gives $@kT\mathbf u+@mT\mathbf v$. Its second entry is $@k(@b)+@m(@d)=@x$.`,
      slips: [
        [v => v.y, 'That is the first entry. The second one uses the second numbers of the two images.'],
        [v => v.b + v.d, S`You added the two images once each. Multiply them by $@k$ and $@m$ first.`]
      ]
    },
    {
      question: S`A $@m\times @x$ matrix takes vectors with how many entries?`,
      first: { m: 3, x: 5 },
      draw: r => ({ m: r.int(2, 9), x: r.int(2, 9) }),
      when: v => v.m !== v.x,
      explanation: S`Each entry of the vector multiplies one column, and the matrix has $@x$ columns.`,
      check: v => Array.from({ length: v.m }, () => Array(v.x).fill(1)).every(row => dot(row, Array(v.x).fill(1)) === v.x),
      slips: [
        [v => v.m, 'That is the number of rows, which is the size of the output. The input has one entry for each column.'],
        [v => v.m * v.x, 'That counts all numbers in the matrix. The input has one entry for each column.']
      ]
    },
    {
      question: S`Compute the entry in row @i, column @j of $AB$, where $A=\begin{pmatrix}@a&@b\\@c&@d\end{pmatrix}$ and $B=\begin{pmatrix}@e&@f\\@g&@h\end{pmatrix}$.`,
      first: { i: 2, j: 1, a: 1, b: 2, c: 3, d: 4, e: 5, f: 0, g: -2, h: 1 },
      draw: r => ({ i: r.int(1, 2), j: r.int(1, 2), a: any(r, 5), b: any(r, 5), c: any(r, 5), d: any(r, 5), e: any(r, 5), f: any(r, 5), g: any(r, 5), h: any(r, 5) }),
      work: (v, w) => {
        const A = [[v.a, v.b], [v.c, v.d]], B = [[v.e, v.f], [v.g, v.h]], i = v.i - 1, j = v.j - 1;
        const row = A[i], col = [B[0][j], B[1][j]];
        return {
          R: tup(row), C: tup(col), p: row[0] * col[0], Q: w.plus(row[1] * col[1]), x: dot(row, col),
          y: B[i][0] * A[0][j] + B[i][1] * A[1][j], z: A[i][j] * B[i][j]
        };
      },
      when: v => v.x !== v.y && v.x !== v.z && v.x !== 0,
      explanation: S`Row $@R$ of $A$ and column $@C$ of $B$ give $@p @Q=@x$.`,
      slips: [
        [v => v.y, 'That is the entry of $BA$. For $AB$, take the row from $A$ and the column from $B$.'],
        [v => v.z, 'You multiplied two single entries. A matrix product combines a whole row of $A$ with a whole column of $B$.']
      ]
    },
    {
      question: S`A bakery needs, per loaf, $@f$ g flour and $@s$ g salt, and per roll, $@g$ g flour and $@t$ g salt. An order is $@n$ loaves and $@m$ rolls. Enter the flour needed in grams.`,
      first: { f: 500, g: 100, n: 12, m: 40 },
      draw: r => ({ f: r.pick([400, 450, 500, 550, 600]), g: r.pick([50, 75, 100]), n: r.int(4, 20), m: 10 * r.int(2, 8) }),
      work: v => ({ s: v.f / 50, t: v.g / 50, y: v.f / 50 * v.n + v.g / 50 * v.m, z: v.f * v.n, x: v.f * v.n + v.g * v.m }),
      explanation: S`$@f(@n)+@g(@m)=@x$ g.`,
      slips: [
        [v => v.y, 'That is the salt. The flour uses the first number of each recipe.'],
        [v => v.z, 'That is the flour for the loaves. Add the flour for the rolls.']
      ]
    },
    {
      question: S`A linear map has $T(1,0)=(@a,@b)$ and $T(1,1)=(@c,@d)$. Enter the first entry of $T(0,1)$.`,
      first: { a: 2, b: 3, c: 5, d: 4 },
      draw: r => ({ a: any(r, 9), b: any(r, 9), c: any(r, 9), d: any(r, 9) }),
      work: v => ({ A: par(v.a), x: v.c - v.a, y: v.d - v.b }),
      when: v => v.x !== v.y && v.x !== 0,
      hint: 'Write $(0,1)$ using the given inputs.',
      explanation: S`$(0,1)=(1,1)-(1,0)$, so the first entry of $T(0,1)$ is $@c-@A=@x$.`,
      slips: [
        [v => v.c + v.a, 'Write $(0,1)$ as $(1,1)-(1,0)$. The images are subtracted in the same way.'],
        [v => v.y, 'That is the second entry. The question asks for the first.']
      ]
    },
    {
      question: S`Let $N=\begin{pmatrix}1&@s\\0&1\end{pmatrix}$. Enter the top right entry of $N^{@n}$.`,
      first: { s: 1, n: 6 },
      draw: r => ({ s: any(r, 6), n: r.int(3, 9) }),
      work: v => ({ x: v.s * v.n }),
      explanation: S`Each factor $N$ adds $@s$ to the top right entry, so $N^{@n}$ has $@n(@s)=@x$ there.`,
      slips: [
        [v => v.s ** v.n, 'A power of a matrix does not raise each entry to that power. Compute $N^2$ and watch the top right entry.'],
        [v => v.s + v.n, S`The entry grows by $@s$ with each of the $@n$ factors. That is a product.`]
      ]
    },
    {
      question: S`A rotation by $@t^\circ$ counterclockwise is applied to $(@r,0)$. Enter the second coordinate to 2 decimal places.`,
      first: { t: 60, r: 4 },
      draw: r => ({ t: r.pick([20, 25, 30, 35, 40, 50, 55, 60, 65, 70, 75, 110, 120, 130, 150]), r: r.int(2, 9) }),
      work: (v, w) => ({
        x: w.round(v.r * Math.sin(v.t * Math.PI / 180), 2), y: w.round(v.r * Math.cos(v.t * Math.PI / 180), 2), z: w.round(v.r * Math.sin(v.t), 2)
      }),
      hint: 'The first column of the matrix is the rotated vector $(1,0)$.',
      explanation: S`The first column of the matrix is $(\cos@t^\circ,\sin@t^\circ)$, so the second coordinate is $@r\sin@t^\circ\approx@x$.`,
      slips: [
        [v => v.y, 'That is the first coordinate. The second one uses the sine.'],
        [v => v.z, 'Your calculator is set to radians. Switch it to degrees.']
      ]
    },
    {
      question: S`A population has juveniles $j$ and adults $a$. Each year $j'=@fa$ and $a'=@sj+@ta$. Starting from $(j,a)=(@a,@b)$, how many adults are there after two years?`,
      first: { f: 2, s: 0.5, t: 0.8, a: 100, b: 50 },
      draw: r => ({ f: r.int(2, 4), s: r.pick([0.2, 0.3, 0.4, 0.5, 0.6]), t: r.pick([0.5, 0.6, 0.7, 0.8, 0.9]), a: 50 * r.int(1, 8), b: 50 * r.int(1, 6) }),
      work: (v, w) => {
        const k = v.f * v.b, m = w.round(v.s * v.a + v.t * v.b, 4);
        return { k, m, x: w.round(v.s * k + v.t * m, 4), y: w.round(v.s * v.a + v.t * m, 4) };
      },
      when: v => Number.isInteger(v.m) && Number.isInteger(v.x) && v.a !== v.k && v.m !== v.x,
      explanation: S`After one year there are $@f(@b)=@k$ juveniles and $@s(@a)+@t(@b)=@m$ adults. After two years there are $@s(@k)+@t(@m)=@x$ adults.`,
      slips: [
        [v => v.m, 'That is the number of adults after one year. Apply the rule once more to the new numbers.'],
        [v => v.y, 'The number of juveniles changes in the first year too. Use the new one for the second year.']
      ]
    },
    {
      question: S`$A=\begin{pmatrix}@p&@a\\0&@q\end{pmatrix}$, $B=\begin{pmatrix}@r&0\\@b&@s\end{pmatrix}$. Enter the top left entry of $AB-BA$.`,
      first: { p: 1, a: 2, q: 1, r: 1, b: 3, s: 1 },
      draw: r => ({ p: r.int(1, 5), a: any(r, 6), q: r.int(1, 5), r: r.int(1, 5), b: any(r, 6), s: r.int(1, 5) }),
      work: (v, w) => ({ E: w.plus(v.a), m: v.p * v.r + v.a * v.b, n: v.p * v.r, x: v.a * v.b }),
      when: v => v.m !== 0,
      explanation: S`$AB$ has the top left entry $@p(@r) @E(@b)=@m$, and $BA$ has $@r(@p)=@n$. The difference is $@m-@n=@x$.`,
      slips: [
        [v => v.m, 'That is the entry of $AB$. Subtract the entry of $BA$.'],
        [() => 0, 'That would need $AB=BA$. Work out the two entries separately.']
      ]
    },
    {
      question: S`A linear map satisfies $T(2,1)=(@a,@b)$ and $T(1,1)=(@c,@d)$. Enter the first entry of $T(@p,@q)$.`,
      first: { m: 1, n: 3, a: 7, b: 0, c: 4, d: 1 },
      draw: r => ({ m: r.int(1, 4), n: r.int(2, 6), a: any(r, 9), b: any(r, 9), c: any(r, 9), d: any(r, 9) }),
      work: (v, w) => ({ M: w.lead(v.m), p: 2 * v.m + v.n, q: v.m + v.n, x: v.m * v.a + v.n * v.c }),
      when: v => v.m !== v.n && v.x !== 0,
      hint: S`Write $(@p,@q)$ as a combination of the two inputs you know.`,
      explanation: S`$(@p,@q)=@M(2,1)+@n(1,1)$, so the first entry is $@m(@a)+@n(@c)=@x$.`,
      slips: [
        [v => v.a + v.c, S`That is the image of $(2,1)+(1,1)$. First find how often each input is needed to give $(@p,@q)$.`],
        [v => v.p * v.a + v.q * v.c, S`You multiplied the images by $@p$ and $@q$. Those are the factors of $(1,0)$ and $(0,1)$. Find the factors of $(2,1)$ and $(1,1)$.`]
      ]
    },
    {
      question: S`$A$ is $@a\times@b$, $B$ is $@b\times@c$, $C$ is $@c\times @d$. How many entries does $ABC$ have?`,
      first: { a: 2, b: 3, c: 4, d: 1 },
      draw: r => ({ a: r.int(2, 6), b: r.int(2, 6), c: r.int(2, 6), d: r.int(1, 6) }),
      work: v => ({ x: v.a * v.d }),
      when: v => v.a + v.d !== v.x && v.b !== v.c,
      explanation: S`The outer sizes give a $@a\times@d$ result, so there are $@a \cdot @d=@x$ entries.`,
      slips: [
        [v => v.a + v.d, 'You added the two outer sizes. The number of entries is rows times columns.'],
        [v => v.a * v.b * v.c * v.d, 'The inner sizes cancel. Only the rows of $A$ and the columns of $C$ remain.']
      ]
    }
  ];

  const usd = n => (Number.isInteger(n) ? String(n) : n.toFixed(2));

  numbers['linear-algebra::solving-linear-systems'] = [
    {
      question: S`Solve $x+y=@s$, $x-y=@d$. Enter $x$.`,
      first: { x: 7, y: 3 },
      draw: r => ({ x: r.int(2, 15), y: any(r, 9) }),
      work: v => ({ s: v.x + v.y, d: v.x - v.y, t: 2 * v.x }),
      when: v => v.s !== 0 && v.d !== 0,
      explanation: S`Adding the equations gives $2x=@t$, so $x=@x$.`,
      slips: [
        [v => v.y, 'That is $y$. The question asks for $x$.'],
        [v => v.t, 'You have $2x$. Divide by $2$.']
      ]
    },
    {
      question: S`Solve $x+@ay=@c$, $@by=@d$. Enter $x$.`,
      first: { a: 2, b: 3, x: 2, y: 3 },
      draw: r => ({ a: r.int(2, 5), b: r.int(2, 6), x: any(r, 9), y: r.int(2, 7) }),
      work: v => ({ c: v.x + v.a * v.y, d: v.b * v.y }),
      when: v => v.x !== v.y,
      explanation: S`The second equation gives $y=@y$. Then $x=@c-@a \cdot @y=@x$.`,
      slips: [
        [v => v.y, 'That is $y$. Put it into the first equation to find $x$.'],
        [v => v.c - v.y, S`Multiply $y$ by its coefficient $@a$ before you subtract.`]
      ]
    },
    {
      question: S`Row operations turned a matrix into $@M$. Enter the rank of the matrix.`,
      first: { m: [[1, 3, 0, 2], [0, 2, 1, 5], [0, 0, 0, 0]], x: 2 },
      draw: r => {
        const rows = r.int(3, 4), columns = r.int(4, 5), x = r.int(1, rows);
        let free = Array.from({ length: columns - 1 }, (_, i) => i + 1);
        const at = [0];
        while (at.length < x) { const c = r.pick(free); at.push(c); free = free.filter(n => n !== c); }
        at.sort((a, b) => a - b);
        return { x, m: Array.from({ length: rows }, (_, i) => Array.from({ length: columns }, (_, j) => (i >= x || j < at[i] ? 0 : j === at[i] ? any(r, 4) : r.int(-3, 5)))) };
      },
      work: v => {
        const rows = v.m.length, one = v.x === 1;
        return {
          M: grid(v.m), r: rows, f: v.m[0].length - v.x,
          E: v.x === rows ? `Each of the ${COUNT[rows]} rows has a pivot` : `${one ? 'One row has' : v.x === 2 ? 'Two rows have' : 'Three rows have'} a pivot, and a row of zeros adds nothing`
        };
      },
      explanation: S`@E. So the rank is $@x$.`,
      check: v => rank(v.m) === v.x,
      slips: [
        [v => v.r, 'A row of zeros has no pivot. Count only the rows that have one.'],
        [v => v.f, 'That is the number of columns without a pivot. The rank counts the pivots.']
      ]
    },
    {
      question: S`Solve $x+y+z=@p$, $x+2y+3z=@q$, $x+4y+9z=@s$. Enter $z$.`,
      first: { a: 2, b: -1, x: 1 },
      draw: r => ({ a: any(r, 6), b: any(r, 6), x: any(r, 5) }),
      work: v => {
        const p = v.a + v.b + v.x, q = v.a + 2 * v.b + 3 * v.x, s = v.a + 4 * v.b + 9 * v.x;
        return { p, q, s, d: q - p, e: s - p, f: 2 * v.x };
      },
      when: v => v.b !== v.x,
      explanation: S`Subtract the first equation from the others: $y+2z=@d$ and $3y+8z=@e$. Subtract three times the first of these from the second: $2z=@f$, so $z=@x$.`,
      slips: [
        [v => v.b, 'That is $y$. The question asks for $z$.'],
        [v => v.f, 'You have $2z$. Divide by $2$.']
      ]
    },
    {
      question: S`A café sells small and large coffees. $@a$ small and $@b$ large cost USD @P. $@c$ small and $@d$ large cost USD @Q. Enter the price of a large coffee in USD.`,
      first: { a: 5, b: 3, c: 2, d: 4, s: 2.5, x: 3.5 },
      draw: r => { const s = r.pick([2, 2.25, 2.5, 2.75, 3, 3.25]); return { a: r.int(3, 8), b: r.int(2, 5), c: r.int(2, 5), d: r.int(3, 8), s, x: s + r.pick([0.5, 0.75, 1, 1.25, 1.5]) }; },
      work: (v, w) => {
        const p = v.a * v.s + v.b * v.x, q = v.c * v.s + v.d * v.x;
        return {
          P: usd(p), Q: usd(q), i: v.a * v.c, j: v.b * v.c, k: v.c * p, l: v.a * v.d, m: v.a * q, g: v.a * v.d - v.b * v.c, h: v.a * q - v.c * p,
          z: w.round(p / (v.a + v.b), 2)
        };
      },
      when: v => v.g > 1,
      explanation: S`Let $x$ and $y$ be the two prices. Take the first order $@c$ times: $@ix+@jy=@k$. Take the second order $@a$ times: $@ix+@ly=@m$. Subtracting gives $@gy=@h$, so $y=@x$.`,
      slips: [
        [v => v.s, 'That is the price of a small coffee.'],
        [v => v.z, 'That is the average price in the first order. Small and large coffees have different prices, so use both orders.']
      ]
    },
    {
      question: S`For which $k$ does $x@By=@c$, $@mx+ky=@e$ have infinitely many solutions?`,
      first: { b: 3, m: 2, c: 2 },
      draw: r => ({ b: any(r, 7, 2), m: r.int(2, 6), c: any(r, 9) }),
      work: v => ({ B: sgn(v.b), D: par(v.b), e: v.m * v.c, x: v.m * v.b }),
      explanation: S`The second equation must be $@m$ times the first, so $k=@m \cdot @D=@x$.`,
      slips: [
        [v => v.b + v.m - 1, 'You added the same number to both coefficients. The second equation has to be a multiple of the first.'],
        [v => v.b, S`The coefficient of $x$ grows by the factor $@m$. The coefficient of $y$ needs the same factor.`]
      ]
    },
    {
      question: S`How many free variables has a consistent system of $@m$ equations in $@n$ unknowns with rank $@r$?`,
      first: { m: 4, n: 7, r: 3 },
      draw: r => ({ m: r.int(3, 7), n: r.int(4, 10), r: r.int(2, 6) }),
      work: v => ({ x: v.n - v.r, y: v.n - v.m }),
      when: v => v.r < v.m && v.m < v.n && v.x !== v.r && v.y !== v.r,
      explanation: S`There are $@n$ columns and $@r$ pivots, so $@n-@r=@x$ variables are free.`,
      slips: [
        [v => v.y, 'You subtracted the number of equations. Some of them repeat what the others say, so subtract the rank.'],
        [v => v.r, 'That is the number of variables with a pivot. The free ones are the others.']
      ]
    },
    {
      question: S`At a junction network, flows satisfy $a+b=@p$, $b+c=@q$, $a-c=@d$. If $c=@c$ vehicles per minute, enter $a$.`,
      first: { x: 45, b: 35, c: 15 },
      draw: r => ({ x: 5 * r.int(4, 16), b: 5 * r.int(2, 14), c: 5 * r.int(1, 12) }),
      work: v => ({ p: v.x + v.b, q: v.b + v.c, d: v.x - v.c }),
      when: v => v.d > 0 && v.b !== v.c && v.b !== v.x,
      explanation: S`The second equation gives $b=@q-@c=@b$, so $a=@p-@b=@x$. The third equation checks: $@x-@c=@d$.`,
      slips: [
        [v => v.b, 'That is $b$. The question asks for $a$.'],
        [v => v.p - v.c, 'You subtracted $c$ from the first sum, but that sum contains $b$. Find $b$ first.']
      ]
    },
    {
      question: S`For which $c$ is $x+y+z=@p$, $x+2y+4z=@q$, $@ex+@fy+@gz=c$ consistent?`,
      first: { m: 1, n: 1, p: 1, q: 3 },
      draw: r => ({ m: r.int(1, 4), n: r.int(1, 4), p: any(r, 6), q: any(r, 6) }),
      work: v => ({ e: v.m + v.n, f: v.m + 2 * v.n, g: v.m + 4 * v.n, x: v.m * v.p + v.n * v.q }),
      when: v => v.m !== v.n && v.p !== v.q,
      hint: 'Compare the third left side with the first two.',
      explanation: S`The third left side is $@m$ times the first plus $@n$ times the second. The right sides must follow, so $c=@m(@p)+@n(@q)=@x$.`,
      slips: [
        [v => v.p + v.q, 'The sum of the first two equations has other coefficients than the third one. Find the factors that fit.'],
        [v => v.n * v.p + v.m * v.q, 'You exchanged the two factors. Check them against the coefficients of $y$ and $z$.']
      ]
    },
    {
      question: S`For which number $k$ does $\begin{pmatrix}@a&@b&@c\\@d&@e&@f\\@p&@q&k\end{pmatrix}$ have rank $2$?`,
      first: { a: 1, b: 2, c: 3, d: 4, e: 5, f: 6, m: -1, n: 2 },
      draw: r => {
        const [m, n] = r.pick([[-1, 2], [2, -1], [1, 2], [2, 1], [1, -2], [3, -1], [-1, 3], [1, 1], [-2, 1]]);
        return { a: r.int(1, 4), b: any(r, 5), c: any(r, 6), d: any(r, 5), e: any(r, 5), f: any(r, 6), m, n };
      },
      work: (v, w) => ({ p: v.m * v.a + v.n * v.d, q: v.m * v.b + v.n * v.e, N: w.plus(v.n), x: v.m * v.c + v.n * v.f }),
      when: v => v.a * v.e !== v.b * v.d && v.x !== 0,
      hint: 'Write row 3 as a combination of rows 1 and 2.',
      explanation: S`The first two columns show that row 3 is $@m$ times row 1 plus $@n$ times row 2. The last column follows: $k=@m(@c) @N(@f)=@x$.`,
      slips: [
        [v => v.c + v.f, 'That adds rows 1 and 2 once each. Use the first two columns to find the factor of each row.'],
        [v => 2 * v.f - v.c, 'Equal steps down the last column are not enough. The factors of the two rows must also fit the first two columns.']
      ]
    },
    {
      question: S`The parabola $y=ax^2+bx+c$ passes through $(1,@p)$, $(2,@q)$, and $(3,@s)$. Enter $a$.`,
      first: { x: 1, b: -2, c: 3 },
      draw: r => ({ x: any(r, 5), b: r.int(-7, 7), c: r.int(-6, 9) }),
      work: v => {
        const p = v.x + v.b + v.c, q = 4 * v.x + 2 * v.b + v.c, s = 9 * v.x + 3 * v.b + v.c;
        return { p, q, s, d: q - p, e: s - q, f: 2 * v.x };
      },
      when: v => v.d !== v.x,
      explanation: S`Subtracting neighboring equations gives $3a+b=@d$ and $5a+b=@e$. Subtract again: $2a=@f$, so $a=@x$.`,
      slips: [
        [v => v.f, 'You have $2a$. Divide by $2$.'],
        [v => v.d, 'That is the rise from the first point to the second, which is $3a+b$. Compare it with the next rise.']
      ]
    },
    {
      question: S`The solution set of a linear system is a line that contains $(@p,0,@q)$ and $(@u,1,@z)$. The solution with $y=@t$ has what $x$?`,
      first: { p: 2, q: 1, d: 3, e: 2, t: 4 },
      draw: r => ({ p: any(r, 6), q: any(r, 6), d: any(r, 5), e: any(r, 5), t: r.int(2, 6) }),
      work: v => ({ u: v.p + v.d, z: v.q + v.e, y: v.q + v.t * v.e, x: v.p + v.t * v.d }),
      when: v => v.x !== v.y,
      explanation: S`The difference of the two solutions is $(@d,1,@e)$, so every solution is $(@p,0,@q)+t(@d,1,@e)$. Here $t=@t$, and $x=@p+@t(@d)=@x$.`,
      slips: [
        [v => v.y, 'That is the $z$-entry. The question asks for $x$.'],
        [v => v.t * v.u, S`You multiplied the second solution by $@t$. Start at the first solution and add $@t$ times the difference.`]
      ]
    }
  ];

  numbers['linear-algebra::subspaces-rank-nullity'] = [
    {
      question: S`A $@m\times @n$ matrix has rank $@r$. Enter its nullity.`,
      first: { m: 3, n: 7, r: 3 },
      draw: r => ({ m: r.int(3, 7), n: r.int(4, 9), r: r.int(2, 6) }),
      work: v => ({ x: v.n - v.r, y: v.m - v.r }),
      when: v => v.r <= v.m && v.x > 0 && v.m !== v.n && v.x !== v.r,
      explanation: S`$@n-@r=@x$.`,
      slips: [
        [v => v.y, 'You subtracted from the number of rows. The nullity counts directions of the input, so use the columns.'],
        [v => v.r, 'That is the rank. The nullity is the number of columns that remain.']
      ]
    },
    {
      question: S`$(k,@y)$ lies in the null space of $\begin{pmatrix}@a&@b\end{pmatrix}$. Enter $k$.`,
      first: { a: 3, b: 6, y: 2 },
      draw: r => ({ a: r.int(2, 6), b: any(r, 9), y: any(r, 6) }),
      work: v => ({ G: sgn(v.b * v.y), x: -v.b * v.y / v.a }),
      when: v => Number.isInteger(v.x) && Math.abs(v.b) !== v.a,
      explanation: S`The product has to be zero: $@ak@G=0$, so $k=@x$.`,
      slips: [
        [v => -v.x, 'Check the sign. The two products have to cancel.'],
        [v => -v.a * v.y / v.b, 'You exchanged the two numbers of the matrix. The first one belongs to $k$.']
      ]
    },
    {
      question: S`The vectors in $\mathbb R^@n$ with $@E=0$ form a subspace. Enter its dimension.`,
      first: { e: [1, -2, 1, 3] },
      draw: r => { const n = r.int(3, 8); return { e: Array.from({ length: n }, () => any(r, 5)) }; },
      work: v => ({ n: v.e.length, E: v.e.map((c, i) => (i ? term : head)(c, `x_${i + 1}`)).join(''), x: v.e.length - 1 }),
      explanation: S`The equation is a matrix with $@n$ columns and rank $1$, so the dimension is $@n-1=@x$.`,
      slips: [
        [v => v.n, 'That is the dimension of the whole space. The equation is a condition, and it removes one dimension.'],
        [() => 1, 'That is the rank, the number of conditions. The dimension counts the directions that remain.']
      ]
    },
    {
      question: S`Enter the rank of $@M$.`,
      first: { x: 2, u: [1, 0, 2, 1], v: [0, 1, 1, 1], k: 1, l: 1, d: 1 },
      draw: r => {
        const x = r.int(1, 3);
        return { x, u: [1, x === 1 ? any(r, 3) : 0, any(r, 3), any(r, 3)], v: [0, 1, any(r, 3), any(r, 3)], k: r.pick([-2, -1, 1, 2, 3]), l: r.pick([-2, -1, 1, 2, 3]), d: any(r, 3) };
      },
      work: v => {
        const third = plus(plus(times(v.k, v.u), times(v.l, v.v)), [0, 0, 0, v.x === 3 ? v.d : 0]);
        const m = v.x === 1 ? [v.u, times(v.k, v.u), times(v.l, v.u)] : [v.u, v.v, third];
        const sum = v.k === 1 && v.l === 1 ? 'the sum of rows 1 and 2' : `$${v.k}$ times row 1 plus $${v.l}$ times row 2`;
        return {
          m, M: grid(m), y: v.x === 3 ? 2 : 3,
          E: v.x === 1 ? 'Rows 2 and 3 are multiples of row 1, so the rank is $1$.'
            : v.x === 2 ? `Row 3 is ${sum}. Rows 1 and 2 are independent, so the rank is $2$.`
              : `Subtract ${sum} from row 3. This leaves $(0,0,0,${v.d})$, which is not zero. So the three rows are independent, and the rank is $3$.`,
          W: v.x === 3 ? 'Row 3 comes close to a combination of rows 1 and 2. Check its last entry.'
            : 'A row that is a combination of the others adds nothing to the rank. Compare row 3 with the other rows.'
        };
      },
      when: v => (v.x === 1 ? v.k !== v.l && v.k !== 1 && v.l !== 1 : v.m[2].every(n => Math.abs(n) < 13)),
      explanation: '@E',
      check: v => rank(v.m) === v.x,
      answers: 3,
      slips: [
        [v => v.y, '@W'],
        [() => 4, 'That is the number of columns. The rank cannot be larger than the number of rows.']
      ]
    },
    {
      question: S`For $\begin{pmatrix}1&0&@a&@b\\0&1&@c&@d\end{pmatrix}$, the null vector with $x_3=@s$, $x_4=@t$ has $x_1$ equal to what?`,
      first: { a: 2, b: 1, c: 1, d: 1, s: 1, t: 0 },
      draw: r => ({ a: any(r, 5), b: any(r, 5), c: any(r, 5), d: any(r, 5), s: r.int(1, 3), t: r.int(0, 3) }),
      work: (v, w) => ({ A: w.plus(v.a), B: w.plus(v.b), x: -v.a * v.s - v.b * v.t, y: -v.c * v.s - v.d * v.t }),
      when: v => v.x !== 0 && v.x !== v.y,
      explanation: S`Row 1 says $x_1 @A(@s) @B(@t)=0$, so $x_1=@x$.`,
      slips: [
        [v => -v.x, 'The terms of row 1 have to add to zero, so $x_1$ gets the opposite sign.'],
        [v => v.y, 'That is $x_2$, which comes from row 2. Row 1 gives $x_1$.']
      ]
    },
    {
      question: S`A linear map $\mathbb R^@n\to\mathbb R^@m$ reaches all of $\mathbb R^@m$. Enter the dimension of the set it sends to zero.`,
      first: { n: 6, m: 4 },
      draw: r => ({ n: r.int(3, 9), m: r.int(2, 8) }),
      work: v => ({ x: v.n - v.m }),
      when: v => v.x > 0 && v.x !== v.m,
      explanation: S`The rank is $@m$, so the nullity is $@n-@m=@x$.`,
      slips: [
        [v => v.m, 'That is the rank, the dimension of what the map reaches. Subtract it from the dimension of the input.'],
        [() => 0, 'The input space is larger than the output space, so the map must send some nonzero vectors to zero.']
      ]
    },
    {
      question: S`A sensor reports $(r+@Ag,\,g+b)$ from colors $(r,g,b)$. The invisible change with $\Delta g=@d$ has $\Delta r$ equal to what?`,
      first: { a: 1, d: 1 },
      draw: r => ({ a: r.int(2, 6), d: r.int(1, 6) }),
      work: (v, w) => ({ A: w.lead(v.a), x: -v.a * v.d }),
      explanation: S`The first reading stays the same only if $\Delta r+@a(@d)=0$, so $\Delta r=@x$.`,
      check: v => v.x + v.a * v.d === 0,
      slips: [
        [v => -v.x, 'Then both changes raise the first reading. They have to cancel.'],
        [v => -v.d, S`The first reading counts green $@a$ times, so it also counts the change of green $@a$ times.`]
      ]
    },
    {
      question: S`Find $k$ making the column space of $\begin{pmatrix}@a&@c\\@b&k\end{pmatrix}$ a line.`,
      first: { a: 2, b: 5, m: 3 },
      draw: r => ({ a: r.int(1, 6), b: any(r, 7), m: any(r, 5, 2) }),
      work: v => ({ B: par(v.b), c: v.a * v.m, x: v.b * v.m }),
      when: v => v.a !== v.b,
      explanation: S`The second column must be $@m$ times the first, so $k=@m \cdot @B=@x$.`,
      slips: [
        [v => v.b + v.c - v.a, 'You added the same number in both rows. One column has to be a multiple of the other.'],
        [v => v.c, 'Then the second column has two equal entries, but the first column does not. The columns have to be parallel.']
      ]
    },
    {
      question: S`A $@n\times@n$ matrix has @W of $A\mathbf x=\mathbf 0$ and no @O one. Enter the dimension of its column space.`,
      first: { n: 5, s: 2 },
      draw: r => ({ n: r.int(3, 9), s: r.int(1, 4) }),
      work: v => ({ W: `${COUNT[v.s]} independent ${v.s === 1 ? 'solution' : 'solutions'}`, O: PLACE[v.s], x: v.n - v.s }),
      when: v => v.x > 0 && v.x !== v.s,
      explanation: S`The nullity is $@s$, so the rank is $@n-@s=@x$.`,
      slips: [
        [v => v.s, 'That is the nullity. The dimension of the column space is the rank.'],
        [v => v.n, 'The matrix sends nonzero vectors to zero, so its rank is smaller than its size.']
      ]
    },
    {
      question: S`The null space of a $3\times3$ matrix contains $(@p,@q,1)$. Its first two columns are $(@a,@b,@c)$ and $(@d,@e,@f)$. Enter the second entry of the third column.`,
      first: { p: 1, q: 1, a: 1, b: 2, c: 0, d: 0, e: 1, f: 3 },
      draw: r => ({ p: r.pick([1, 2, 3, -1, -2]), q: r.pick([1, 2, 3, -1, -2]), a: r.int(0, 4), b: any(r, 5), c: r.int(-3, 3), d: r.int(-3, 3), e: any(r, 5), f: r.int(0, 4) }),
      work: (v, w) => ({ Q: w.plus(v.q), x: -v.p * v.b - v.q * v.e }),
      when: v => v.x !== 0 && !(v.p === 1 && v.q === 1),
      hint: S`Write $A$ times $(@p,@q,1)$ as a combination of the columns.`,
      explanation: S`The columns with the factors $@p$, $@q$, and $1$ add to $\mathbf 0$. In the second entry, $@p(@b) @Q(@e)+k=0$, so $k=@x$.`,
      slips: [
        [v => -v.x, 'That is what the first two columns give together. The third column has to cancel it.'],
        [v => -v.b - v.e, S`The null vector tells how often each column counts. Use the factors $@p$ and $@q$.`]
      ]
    },
    {
      question: S`The polynomials of degree at most $@n$ form a space of dimension $@d$. A linear map sends each polynomial to its @w derivative. Enter the rank of this map.`,
      first: { n: 4, k: 2 },
      draw: r => ({ n: r.int(3, 9), k: r.int(1, 4) }),
      work: v => ({ d: v.n + 1, w: PLACE[v.k - 1], x: v.n + 1 - v.k, Z: v.k === 1 ? 'constants' : `polynomials of degree less than $${v.k}$` }),
      when: v => v.n > v.k && v.x !== v.k,
      explanation: S`Exactly the @Z are sent to zero. They form a space of dimension $@k$, so the rank is $@d-@k=@x$.`,
      slips: [
        [v => v.k, 'That is the nullity. The rank is what remains of the dimension.'],
        [v => v.n - v.k, S`You subtracted from the degree. The space has dimension $@d$, because the constant term counts too.`]
      ]
    },
    {
      question: S`A $@n\times@n$ matrix has $@a$ in every diagonal place and $@b$ in every other place. Enter its rank.`,
      first: { n: 3, a: -4, b: 2 },
      draw: r => { const n = r.int(3, 6), b = any(r, 3); return { n, b, a: r.pick([b, -(n - 1) * b, any(r, 7), any(r, 7)]) }; },
      work: (v, w) => {
        const s = v.a + (v.n - 1) * v.b, x = v.a === v.b ? 1 : s === 0 ? v.n - 1 : v.n;
        const equal = S`Subtract two rows of $A\mathbf x=\mathbf 0$: $${w.lead(v.a - v.b)}(x_i-x_j)=0$, so all entries of $\mathbf x$ are equal. The numbers in one row add to $${v.a}+${v.n - 1}(${v.b})=${s}$`;
        return {
          x, y: x === v.n ? v.n - 1 : v.n,
          E: x === 1 ? 'All rows are equal and not zero, so they span a line. The rank is $1$.'
            : s === 0 ? S`${equal}, so exactly the multiples of $(1,\dots,1)$ are sent to zero. The nullity is $1$, and the rank is $${v.n}-1=${x}$.`
              : S`${equal}, which is not zero. So only $\mathbf x=\mathbf 0$ is sent to zero, and the rank is $${x}$.`,
          W: x === 1 ? 'Look at the rows. Equal rows count only once.'
            : s === 0 ? S`Add the numbers in one row. The sum shows what the matrix does to $(1,\dots,1)$.`
              : S`A smaller rank needs a nonzero vector that is sent to zero. Test $(1,\dots,1)$ by adding the numbers in one row.`
        };
      },
      explanation: '@E',
      check: v => rank(Array.from({ length: v.n }, (_, i) => Array.from({ length: v.n }, (_, j) => (i === j ? v.a : v.b)))) === v.x,
      slips: [
        [v => v.y, '@W'],
        [() => 1, 'The rows look alike, but the diagonal places make them different.']
      ]
    }
  ];

  numbers['linear-algebra::determinants-volume'] = [
    {
      question: S`Compute $\det\begin{pmatrix}@a&@b\\@c&@d\end{pmatrix}$.`,
      first: { a: 4, b: 7, c: 2, d: 6 },
      draw: r => ({ a: any(r, 8), b: any(r, 8), c: any(r, 8), d: any(r, 8) }),
      work: (v, w) => ({ p: v.a * v.d, Q: w.plus(-v.b * v.c), x: v.a * v.d - v.b * v.c }),
      when: v => v.x !== 0,
      explanation: S`$@a(@d)-(@b)(@c)=@p @Q=@x$.`,
      slips: [
        [v => v.a * v.d + v.b * v.c, 'Subtract the second product.'],
        [v => -v.x, 'You started with the other diagonal. The product $ad$ comes first.']
      ]
    },
    {
      question: S`Enter the area of the parallelogram spanned by $(@a,@b)$ and $(@c,@d)$.`,
      first: { a: 3, b: 1, c: 1, d: 4 },
      draw: r => ({ a: any(r, 7), b: any(r, 7), c: any(r, 7), d: any(r, 7) }),
      work: v => ({ D: v.a * v.d - v.b * v.c, x: Math.abs(v.a * v.d - v.b * v.c) }),
      when: v => v.x > 1,
      explanation: S`The determinant is $@a(@d)-(@b)(@c)=@D$, so the area is $|@D|=@x$.`,
      slips: [
        [v => -v.x, 'An area is never negative. Take the absolute value of the determinant.'],
        [v => v.x / 2, 'That is the triangle between the two arrows. The parallelogram is twice as large.']
      ]
    },
    {
      question: S`A $@n\times@n$ matrix has $\det A=@d$. Two of its rows are swapped. Enter the new determinant.`,
      first: { n: 3, d: 4 },
      draw: r => ({ n: r.int(3, 5), d: any(r, 15, 2) }),
      work: v => ({ D: par(v.d), x: -v.d }),
      explanation: S`One swap changes the sign: $-1 \cdot @D=@x$.`,
      slips: [
        [v => v.d, 'A swap of two rows does change the determinant. Look at its sign.'],
        [() => 0, 'The determinant is zero when two rows are equal. Here two rows only change places.']
      ]
    },
    {
      question: S`A $@n\times@n$ matrix has $\det A=@d$. Enter $\det(@kA)$.`,
      first: { n: 3, d: 5, k: 2 },
      draw: r => ({ n: r.int(2, 4), d: any(r, 9, 2), k: r.int(2, 5) }),
      work: v => ({ D: par(v.d), x: v.k ** v.n * v.d }),
      when: v => v.k ** v.n < 130 && v.k ** v.n !== v.k * v.n,
      explanation: S`Each of the $@n$ rows gives a factor $@k$: $@k^@n\cdot@D=@x$.`,
      slips: [
        [v => v.k * v.d, S`Every one of the $@n$ rows is multiplied by $@k$, so the factor appears more than once.`],
        [v => v.k * v.n * v.d, S`The rows give the factor $@k$ again and again. That makes a power of $@k$.`]
      ]
    },
    {
      question: S`Compute $\det\begin{pmatrix}@a&@b&@c\\0&@d&@e\\0&0&@f\end{pmatrix}$.`,
      first: { a: 1, b: 2, c: 3, d: 4, e: 5, f: 6 },
      draw: r => ({ a: any(r, 6), b: any(r, 9), c: any(r, 9), d: any(r, 6), e: any(r, 9), f: any(r, 6) }),
      work: v => ({ D: par(v.d), F: par(v.f), x: v.a * v.d * v.f }),
      when: v => v.a + v.d + v.f !== v.x && Math.abs(v.x) > 2,
      explanation: S`The matrix is triangular, so multiply the diagonal: $@a \cdot @D \cdot @F=@x$.`,
      slips: [
        [v => v.a + v.d + v.f, 'You added the diagonal. The determinant multiplies it.'],
        [v => v.b * v.c * v.e, 'Those entries stand above the diagonal. Multiply the ones on the diagonal.']
      ]
    },
    {
      question: S`A map with $\det=@d$ is applied to a disk of area $@a\,\text{cm}^2$. Enter the image area in $\text{cm}^2$.`,
      first: { d: -3, a: 5 },
      draw: r => ({ d: r.pick([-6, -5, -4, -3, -2, -1.5, -0.5, 0.5, 1.5, 2, 3, 4]), a: 2 * r.int(1, 10) }),
      work: v => ({ x: Math.abs(v.d) * v.a }),
      explanation: S`Areas scale by the absolute value: $|@d| \cdot @a=@x$.`,
      slips: [
        [v => -v.x, 'An area is never negative. The sign of the determinant only records a flip.'],
        [v => v.d * v.d * v.a, 'You squared the determinant. It already is the factor for areas.']
      ]
    },
    {
      question: S`Find $k$ so that $\begin{pmatrix}k&@b\\@c&@d\end{pmatrix}$ has no inverse.`,
      first: { p: 2, q: 2, s: 1, t: 3 },
      draw: r => ({ p: any(r, 4), q: r.int(1, 4), s: r.int(1, 3), t: r.int(1, 4) }),
      work: v => ({ b: v.p * v.s, c: v.q * v.t, d: v.s * v.t, g: v.p * v.s * v.q * v.t, G: sgn(-v.p * v.s * v.q * v.t), x: v.p * v.q }),
      when: v => v.d > 1 && Math.abs(v.x) > 1,
      explanation: S`The determinant must be zero: $@dk@G=0$, so $k=@x$.`,
      slips: [
        [v => -v.x, S`The two products have to be equal: $@dk=@g$. Check the sign.`],
        [v => v.g, S`That is the product of the other diagonal. Divide it by $@d$.`]
      ]
    },
    {
      question: S`$\det A=@a$ and $\det B=@b$ for square matrices of one size. Enter $\det(A^2B^{-1})$.`,
      first: { a: 2, b: -5 },
      draw: r => ({ a: any(r, 9, 3), b: r.sign() * r.pick([2, 4, 5, 8, 10]) }),
      work: v => ({ s: v.a * v.a, B: par(v.b), x: v.a * v.a / v.b }),
      explanation: S`The rules give $(\det A)^2 \div \det B=@s \div @B=@x$.`,
      slips: [
        [v => v.s * v.b, 'The inverse of $B$ divides by $\\det B$.'],
        [v => 2 * v.a / v.b, 'Squaring a matrix squares its determinant. You doubled it.']
      ]
    },
    {
      question: S`Compute $\det\begin{pmatrix}1&@a&@p\\1&@b&@q\\1&@c&@s\end{pmatrix}$.`,
      first: { a: 1, b: 2, c: 3 },
      draw: r => ({ a: any(r, 4), b: any(r, 5), c: any(r, 5) }),
      work: v => ({
        p: v.a ** 2, q: v.b ** 2, s: v.c ** 2, d: v.b - v.a, e: v.b ** 2 - v.a ** 2, f: v.c - v.a, g: v.c ** 2 - v.a ** 2,
        x: (v.b - v.a) * (v.c - v.a) * (v.c - v.b)
      }),
      when: v => v.x !== 0 && v.e !== 0 && v.g !== 0,
      hint: 'Subtract row 1 from the others.',
      explanation: S`Subtract row 1 from the other rows. What remains is $\det\begin{pmatrix}@d&@e\\@f&@g\end{pmatrix}=@d(@g)-(@e)(@f)=@x$.`,
      slips: [
        [v => -v.x, 'Check the order of the two products in the small determinant. The main diagonal comes first.'],
        [v => v.d * v.g, 'Subtract the product of the other diagonal as well.']
      ]
    },
    {
      question: S`Enter the volume of the box spanned by $(@a,@b,@c)$, $(@d,@e,@f)$, $(@g,@h,@i)$.`,
      first: { a: 1, b: 0, c: 2, d: 0, e: 3, f: 1, g: 1, h: 1, i: 0 },
      draw: r => { const n = () => r.int(-2, 4); return { a: any(r, 3), b: any(r, 3), c: any(r, 3), d: n(), e: n(), f: n(), g: n(), h: n(), i: n() }; },
      work: v => {
        const P = v.e * v.i - v.f * v.h, Q = v.d * v.i - v.f * v.g, R = v.d * v.h - v.e * v.g, D = v.a * P - v.b * Q + v.c * R;
        return { P, Q, R, D, x: Math.abs(D), y: Math.abs(v.a * P + v.b * Q + v.c * R) };
      },
      when: v => v.x > 1 && v.x < 61 && v.Q !== 0 && v.x !== v.y && v.y > 0,
      explanation: S`Expand the determinant along the first vector: $@a(@P)-(@b)(@Q)+(@c)(@R)=@D$. The volume is $|@D|=@x$.`,
      slips: [
        [v => -v.x, 'A volume is never negative. Take the absolute value.'],
        [v => v.y, 'The middle term of the expansion gets a minus sign.']
      ]
    },
    {
      question: S`Polar coordinates use $x=r\cos\theta$, $y=r\sin\theta$. The local linear map is $\begin{pmatrix}\cos\theta&-r\sin\theta\\\sin\theta&r\cos\theta\end{pmatrix}$. Enter its determinant at $r=@x$, $\theta=@t$.`,
      first: { x: 3, t: 0.7 },
      draw: r => ({ x: r.int(3, 18) / 2, t: r.int(2, 14) / 10 }),
      work: (v, w) => ({ y: w.round(v.x * Math.cos(2 * v.t), 3) }),
      explanation: S`$r(\cos^2\theta+\sin^2\theta)=r$, and here $r=@x$.`,
      slips: [
        [v => v.y, S`The product of the other diagonal is $-r\sin^2\theta$. Subtracting it gives a plus sign.`],
        [() => 1, S`The factor $r$ in the second column stays. Take it out before you use $\cos^2\theta+\sin^2\theta=1$.`]
      ]
    },
    {
      question: S`A $@n\times@n$ matrix has $\det A=@d$. Enter $\det(-A)$.`,
      first: { n: 4, d: 3 },
      draw: r => ({ n: r.int(2, 7), d: any(r, 9, 2) }),
      work: v => ({ D: par(v.d), x: (-1) ** v.n * v.d }),
      explanation: S`$(-1)^@n\cdot@D=@x$.`,
      slips: [[v => -v.x, S`Each of the $@n$ rows changes its sign. Count the factors of $-1$.`]]
    }
  ];

  const LENGTHS = [[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [2, 4, 4, 6], [3, 4, 12, 13], [2, 5, 14, 15], [2, 10, 11, 15]];

  numbers['linear-algebra::orthogonality-least-squares'] = [
    {
      question: S`Find $k$ so that $(@a,k)$ is orthogonal to $(@c,@d)$.`,
      first: { p: 2, q: 2, s: 1, t: -3 },
      draw: r => ({ p: any(r, 4), q: r.int(1, 4), s: r.int(1, 3), t: any(r, 4) }),
      work: v => ({ a: v.p * v.s, c: -v.q * v.t, d: v.s * v.t, D: sgn(v.s * v.t), x: v.p * v.q }),
      when: v => Math.abs(v.d) > 1 && Math.abs(v.c) !== Math.abs(v.d),
      explanation: S`The dot product must be zero: $@a(@c)@Dk=0$, so $k=@x$.`,
      slips: [
        [v => -v.x, 'Check the sign. The two products have to cancel.'],
        [v => v.a * v.d / v.c, 'That makes the vectors parallel. Orthogonal vectors have the dot product zero.']
      ]
    },
    {
      question: S`Enter the length of $(@a,@b,@c)$.`,
      first: { a: 2, b: 3, c: 6 },
      draw: r => {
        const q = r.pick(LENGTHS), i = r.int(0, 2);
        return { a: r.sign() * q[i], b: r.sign() * q[(i + 1) % 3], c: r.sign() * q[(i + 2) % 3] };
      },
      work: v => { const [p, q, s] = [v.a, v.b, v.c].map(n => n * n); return { p, q, s, g: p + q + s, x: Math.sqrt(p + q + s) }; },
      explanation: S`$\sqrt{@p+@q+@s}=@x$.`,
      slips: [
        [v => Math.abs(v.a) + Math.abs(v.b) + Math.abs(v.c), 'You added the sizes of the entries. Square them, add, and take the root.'],
        [v => v.g, 'That is the squared length. Take the square root.']
      ]
    },
    {
      question: S`Project $(@a,@b)$ onto the $@s$-axis. Enter the length of the residual.`,
      first: { a: 7, b: 5, s: 'x' },
      draw: r => ({ a: any(r, 12, 2), b: any(r, 12, 2), s: r.pick(['x', 'y']) }),
      work: v => (v.s === 'x' ? { m: v.b, R: `(0,${v.b})`, x: Math.abs(v.b), y: Math.abs(v.a) } : { m: v.a, R: `(${v.a},0)`, x: Math.abs(v.a), y: Math.abs(v.b) }),
      when: v => v.x !== v.y,
      explanation: S`The projection keeps the $@s$-entry, so the residual is $@R$. Its length is $|@m|=@x$.`,
      slips: [
        [v => v.y, 'That is the length of the projection. The residual is the part that the projection leaves out.'],
        [v => -v.x, 'A length is never negative.']
      ]
    },
    {
      question: S`Project $(@a,@b,@c)$ onto $(@d,@e,@f)$. Enter the multiplier $t$ to 2 decimal places.`,
      first: { a: 3, b: 5, c: 4, d: 1, e: 2, f: 2 },
      draw: r => { const [d, e, f] = r.pick([[1, 2, 2], [2, 1, 2], [2, 2, 1], [1, 1, 2], [1, 2, 1], [1, 1, 1], [1, 2, 3], [3, 1, 1], [2, 3, 1]]); return { a: any(r, 8), b: any(r, 8), c: any(r, 8), d, e, f }; },
      work: (v, w) => {
        const p = v.a * v.d + v.b * v.e + v.c * v.f, q = v.d ** 2 + v.e ** 2 + v.f ** 2;
        return { p, q, x: w.round(p / q, 2), y: w.round(p / Math.sqrt(q), 2) };
      },
      when: v => Math.abs(v.p) > 1,
      explanation: S`The dot product is $@p$, and the squared length of the target is $@q$. So $t=\frac{@p}{@q}\approx@x$.`,
      slips: [
        [v => v.p, 'That is the dot product. Divide it by the squared length of the target vector.'],
        [v => v.y, 'You divided by the length of the target vector. The multiplier needs the squared length.']
      ]
    },
    {
      question: S`Fit $y=c+mx$ to $(0,@p),(1,@q),(2,@s)$. Enter the slope.`,
      first: { p: 2, q: 3, s: 7 },
      draw: r => ({ p: r.int(0, 12), q: r.int(0, 12), s: r.int(0, 12) }),
      work: v => ({ g: v.p + v.q + v.s, h: v.q + 2 * v.s, u: v.s - v.p, x: (v.s - v.p) / 2 }),
      when: v => v.u !== 0 && 2 * v.q !== v.p + v.s,
      explanation: S`The normal equations are $3c+3m=@g$ and $3c+5m=@h$. Subtracting gives $2m=@u$, so $m=@x$.`,
      slips: [
        [v => v.q - v.p, 'That is the slope between the first two points. The line has to fit all three.'],
        [v => v.u, 'You have $2m$. Divide by $2$.']
      ]
    },
    {
      question: S`Fit $y=c+mx$ to $(1,@p),(2,@q),(3,@s)$ by least squares. Use the line to predict $y$ at $x=4$, to 2 decimal places.`,
      first: { p: 1, q: 2, s: 2 },
      draw: r => ({ p: r.int(1, 12), q: r.int(1, 12), s: r.int(1, 12) }),
      work: (v, w) => ({ g: v.p + v.q + v.s, m: (v.s - v.p) / 2, x: w.round((v.p + v.q + v.s) / 3 + v.s - v.p, 2) }),
      when: v => v.m !== 0 && 2 * v.q !== v.p + v.s && v.x !== 0,
      explanation: S`The slope is $m=\frac{@s-@p}{2}=@m$. The line goes through the mean point, where $x=2$ and $y=\frac{@g}{3}$. So the prediction is $\frac{@g}{3}+2(@m)\approx@x$.`,
      slips: [
        [v => 2 * v.s - v.q, 'You continued the line through the last two points. The fitted line uses all three.'],
        [v => 4 * v.m, 'That is only $mx$. Add the intercept $c$.']
      ]
    },
    {
      question: S`A spring is loaded with $1,2,3$ N and stretches $@a, @b, @c$ cm. Fit $x=kF$ through the origin. Enter $k$ in cm per N to 3 decimal places.`,
      first: { p: 21, q: 39, r: 60 },
      draw: r => { const k = r.int(12, 45); return { p: k + r.int(-2, 2), q: 2 * k + r.int(-3, 3), r: 3 * k + r.int(-4, 4) }; },
      work: (v, w) => {
        const [a, b, c] = [v.p, v.q, v.r].map(n => (n / 10).toFixed(1)), s = w.round((v.p + 2 * v.q + 3 * v.r) / 10, 1);
        return { a, b, c, s, x: w.round(s / 14, 3), y: w.round(v.r / 30, 3), z: w.round((v.p + v.q / 2 + v.r / 3) / 30, 3) };
      },
      when: v => Math.abs(v.x - v.y) > 0.012 && Math.abs(v.x - v.z) > 0.012 && Math.abs(v.y - v.z) > 0.012,
      explanation: S`$k=\frac{@a+2 \cdot @b+3 \cdot @c}{1+4+9}=\frac{@s}{14}\approx@x$.`,
      slips: [
        [v => v.y, 'That uses only the last reading. The fit uses all three.'],
        [v => v.z, 'You averaged the three ratios. Least squares divides the sum of $Fx$ by the sum of $F^2$.']
      ]
    },
    {
      question: S`$\mathbf q=(@p,@q)$. Enter the coefficient of $\mathbf q$ in the projection of $(@a,@b)$.`,
      first: { p: 0.6, q: 0.8, a: 10, b: 5 },
      draw: r => { const [p, q] = r.pick([[0.6, 0.8], [0.8, 0.6], [-0.6, 0.8], [-0.8, 0.6], [0.8, -0.6], [0.6, -0.8]]); return { p, q, a: 5 * r.int(1, 6), b: 5 * r.int(1, 6) }; },
      work: (v, w) => ({ Q: w.plus(v.q), x: w.round(v.p * v.a + v.q * v.b, 2), y: w.round(v.q * v.a + v.p * v.b, 2), z: w.round(v.p * (v.p * v.a + v.q * v.b), 3) }),
      when: v => v.x !== 0 && v.a !== v.b,
      explanation: S`$\mathbf q$ is a unit vector, so the coefficient is the dot product $@p(@a) @Q(@b)=@x$.`,
      slips: [
        [v => v.z, S`That is the first entry of the projection. The coefficient is the dot product alone.`],
        [v => v.y, 'You exchanged the entries. Multiply first with first and second with second.']
      ]
    },
    {
      question: S`Enter the squared length of the residual when $(@a,@b,@c)$ is approximated by a constant vector.`,
      first: { a: 1, b: 2, m: 3 },
      draw: r => ({ a: r.int(1, 12), b: r.int(1, 12), m: r.int(2, 9) }),
      work: v => {
        const c = 3 * v.m - v.a - v.b, [p, q, s] = [v.a, v.b, c].map(n => (n - v.m) ** 2);
        return { c, p, q, s, x: p + q + s, y: v.a ** 2 + v.b ** 2 + c ** 2, z: (p + q + s) / 3 };
      },
      when: v => v.c > 0 && v.c < 16 && v.p * v.q * v.s > 0,
      explanation: S`The best constant is the mean $\frac{@a+@b+@c}{3}=@m$. The squared differences add to $@p+@q+@s=@x$.`,
      slips: [
        [v => v.y, 'That is the squared length of the vector itself. Subtract the mean from each entry first.'],
        [v => v.z, 'That is the average of the squares. The squared length is their sum.']
      ]
    },
    {
      question: S`Project $(@a,@b,@c)$ onto the plane spanned by $(1,1,0)$ and $(0,0,1)$. Enter the second entry.`,
      first: { a: 6, b: 0, c: 0 },
      draw: r => ({ a: any(r, 9), b: any(r, 9), c: any(r, 9) }),
      work: v => ({ B: par(v.b), g: v.a + v.b, x: (v.a + v.b) / 2 }),
      when: v => v.x !== 0 && v.a !== v.b,
      explanation: S`The vector $(1,1,0)$ gets the coefficient $\frac{@a+@B}{2}=@x$. The vector $(0,0,1)$ adds nothing to the second entry.`,
      slips: [
        [v => v.b, 'That is the second entry of the original vector. The projection has to lie in the plane.'],
        [v => v.g, 'That is the dot product with $(1,1,0)$. Divide it by the squared length of that vector.']
      ]
    },
    {
      question: S`Apply Gram-Schmidt to $@U$, then to $@V$. Before normalizing, enter the first entry of the new second vector.`,
      first: { u: [1, 1, 1], i: 2, j: 0, t: 3 },
      draw: r => ({ u: r.pick([[1, 1, 1], [1, 2, 2], [2, 1, 2], [2, 2, 1], [1, 1, 2], [1, 2, 1]]), i: r.int(-2, 2), j: r.int(-2, 2), t: any(r, 4) }),
      work: v => {
        const [p, q, s] = v.u, rest = plus(times(v.i, [q, -p, 0]), times(v.j, [s, 0, -p])), all = plus(times(v.t, v.u), rest), n = dot(v.u, v.u);
        return { v: all, U: tup(v.u), V: tup(all), n, d: n * v.t, a: all[0], e: p, x: rest[0], y: v.t * p };
      },
      when: v => v.x !== 0 && v.a !== 0 && v.x !== v.y,
      explanation: S`The projection onto $@U$ has the multiplier $\frac{@d}{@n}=@t$. Subtract it: the first entry is $@a-(@t)(@e)=@x$.`,
      check: v => dot(v.u, v.v) === v.d && dot(v.u, plus(v.v, times(-v.t, v.u))) === 0,
      slips: [
        [v => v.a, 'That is the entry before the projection is taken away.'],
        [v => v.y, 'That is the entry of the projection. Subtract it from the second vector.']
      ]
    },
    {
      question: S`A data fit has residuals $r_1=@a$, $r_2=@b$, and a third $r_3$, with an intercept in the model. Enter $r_3$.`,
      first: { a: 2, b: -5 },
      draw: r => ({ a: any(r, 9), b: any(r, 9) }),
      work: v => ({ B: sgn(v.b), x: -v.a - v.b }),
      when: v => v.x !== 0,
      explanation: S`A constant term in the model makes the residuals add to zero: $@a@B+r_3=0$, so $r_3=@x$.`,
      slips: [[v => -v.x, 'That is the sum of the first two residuals. The third one has to cancel it.']]
    }
  ];

  numbers['linear-algebra::eigenvalues-diagonalization'] = [
    {
      question: S`Enter the larger eigenvalue of $\begin{pmatrix}@a&@b\\@b&@a\end{pmatrix}$.`,
      first: { a: 2, b: 1 },
      draw: r => ({ a: any(r, 8), b: any(r, 6) }),
      work: v => ({ s: v.b * v.b, l: v.a - Math.abs(v.b), x: v.a + Math.abs(v.b), t: 2 * v.a }),
      explanation: S`$(@a-\lambda)^2=@s$, so $\lambda=@l$ or $\lambda=@x$.`,
      check: v => (v.a - v.x) ** 2 === v.b ** 2 && v.x > v.a,
      slips: [
        [v => v.l, 'That is the smaller eigenvalue.'],
        [v => v.t, 'That is the trace, the sum of both eigenvalues.']
      ]
    },
    {
      question: S`A $2\times2$ matrix has trace $@t$ and one eigenvalue $@l$. Enter the other.`,
      first: { l: 5, x: 3 },
      draw: r => ({ l: any(r, 9), x: any(r, 9) }),
      work: v => ({ t: v.l + v.x, L: par(v.l) }),
      when: v => v.t !== 0 && v.x !== v.l,
      explanation: S`The eigenvalues add to the trace, so the other one is $@t-@L=@x$.`,
      slips: [
        [v => v.t / v.l, 'Division works for the determinant, which is the product of the eigenvalues. The trace is their sum.'],
        [v => v.t + v.l, 'The trace already contains this eigenvalue. Subtract it.']
      ]
    },
    {
      question: S`Enter the determinant of a $3\times3$ matrix with eigenvalues $@a,@b,@c$.`,
      first: { a: 2, b: -1, c: 4 },
      draw: r => ({ a: any(r, 6), b: any(r, 6), c: any(r, 6) }),
      work: v => ({ B: par(v.b), C: par(v.c), x: v.a * v.b * v.c }),
      when: v => Math.min(v.a, v.b, v.c) < 0 && new Set([v.a, v.b, v.c]).size === 3 && v.a + v.b + v.c !== v.x,
      explanation: S`The determinant is the product of the eigenvalues: $@a \cdot @B \cdot @C=@x$.`,
      slips: [
        [v => v.a + v.b + v.c, 'That is the trace. The determinant multiplies the eigenvalues.'],
        [v => -v.x, 'Count the minus signs once more.']
      ]
    },
    {
      question: S`$\mathbf v=(@p,@q)$ is an eigenvector of $\begin{pmatrix}@a&@b\\@c&@d\end{pmatrix}$. Enter its eigenvalue.`,
      first: { p: 1, q: 3, x: 5, s: 0, u: 2 },
      draw: r => ({ p: r.int(1, 3), q: any(r, 4), x: any(r, 6), s: any(r, 3), u: any(r, 3) }),
      work: v => ({ a: v.x - v.s * v.q, b: v.p * v.s, c: v.q * v.u, d: v.x - v.p * v.u, m: v.x * v.p, n: v.x * v.q, y: v.x - v.s * v.q - v.p * v.u }),
      when: v => v.y !== v.x && v.a !== 0 && v.d !== 0 && Math.max(Math.abs(v.a), Math.abs(v.d)) < 13,
      explanation: S`$A\mathbf v=(@m,@n)$, which is $@x$ times $(@p,@q)$.`,
      check: v => v.a * v.p + v.b * v.q === v.x * v.p && v.c * v.p + v.d * v.q === v.x * v.q,
      slips: [
        [v => v.m, S`That is the first entry of $A\mathbf v$. Compare it with the first entry of $\mathbf v$.`],
        [v => v.y, S`That is the other eigenvalue. Multiply the matrix by $\mathbf v$ to find the one that belongs to it.`]
      ]
    },
    {
      question: S`For which $k$ does $\begin{pmatrix}@a&k\\@c&@d\end{pmatrix}$ have eigenvalue $@l$?`,
      first: { l: 2, c: 2, s: 2, u: 1 },
      draw: r => ({ l: any(r, 6, 2), c: r.int(2, 5), s: any(r, 3), u: any(r, 5) }),
      work: v => ({ a: v.l + v.c * v.s, d: v.l + v.u, p: v.c * v.s, M: sgn(-v.l), x: v.s * v.u, y: (v.l + v.c * v.s) * (v.l + v.u) / v.c }),
      when: v => v.a !== 0 && v.d !== 0,
      hint: S`Subtract $@l$ on the diagonal and require the determinant $0$.`,
      explanation: S`$\det(A@MI)=(@p)(@u)-@ck=0$, so $k=@x$.`,
      slips: [
        [v => v.y, S`That makes the determinant of the matrix itself zero. Subtract $@l$ on the diagonal first.`],
        [v => -v.x, 'Check the sign. The two products have to be equal.']
      ]
    },
    {
      question: S`$A$ has eigenvalues $@a$ and $@b$. Enter the larger eigenvalue of $A^@n$.`,
      first: { a: 2, b: 3, n: 3 },
      draw: r => ({ a: any(r, 6, 2), b: any(r, 6, 2), n: r.int(2, 4) }),
      work: v => {
        const p = v.a ** v.n, q = v.b ** v.n;
        return { A: par(v.a), B: par(v.b), p, q, x: Math.max(p, q), y: Math.min(p, q), z: v.n * Math.max(v.a, v.b) };
      },
      when: v => v.p !== v.q && v.x > 0 && v.x < 700 && v.z !== v.x,
      hint: S`Apply $A$ again and again to an eigenvector.`,
      explanation: S`The eigenvalues of $A^@n$ are $@A^@n=@p$ and $@B^@n=@q$. The larger one is $@x$.`,
      slips: [
        [v => v.z, 'You multiplied by the exponent. Raise each eigenvalue to that power.'],
        [v => v.y, 'That is the smaller one. Compare both powers.']
      ]
    },
    {
      question: S`A unit vector $\mathbf v$ satisfies $A\mathbf v=@l\mathbf v$. Enter the smallest whole number $n$ for which $A^n\mathbf v$ is shorter than $@e$.`,
      first: { l: 0.7, e: 0.01 },
      draw: r => ({ l: r.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.85, 0.9]), e: r.pick([0.1, 0.05, 0.02, 0.01, 0.001]) }),
      work: (v, w) => {
        let x = 0, size = 1;
        while (size >= v.e) { size *= v.l; x += 1; }
        const places = v.e < 0.01 ? 5 : 4;
        return { x, m: x - 1, p: w.round(v.l ** (x - 1), places), q: w.round(v.l ** x, places), y: Math.ceil((1 - v.e) / (1 - v.l)) };
      },
      when: v => v.x > 2 && v.p > v.e && v.q < v.e && v.y !== v.x,
      explanation: S`The length of $A^n\mathbf v$ is $@l^n$. Since $@l^{@m}\approx@p$ and $@l^{@x}\approx@q$, the first such number is $n=@x$.`,
      slips: [
        [v => v.m, S`With $n=@m$ the length is still about $@p$. Apply $A$ once more.`],
        [v => v.y, S`You took away the same amount in each step. Each step multiplies the length by $@l$.`]
      ]
    },
    {
      question: S`In a plan-switching model with matrix $\begin{pmatrix}@a&@q\\@p&@b\end{pmatrix}$, enter the long-run share in the first state.`,
      first: { p: 0.3, q: 0.2 },
      draw: r => ({ p: r.int(1, 14) / 20, q: r.int(1, 14) / 20 }),
      work: (v, w) => { const s = w.round(v.p + v.q, 2), x = w.round(v.q / s, 6); return { a: w.round(1 - v.p, 2), b: w.round(1 - v.q, 2), s, x, y: w.round(1 - x, 6) }; },
      when: v => v.p !== v.q && Number.isInteger(Math.round(v.x * 1e6) / 1000),
      hint: 'Find the eigenvector for the eigenvalue $1$.',
      explanation: S`In the long run the two flows balance: $@px=@qy$ with $x+y=1$. So $x=\frac{@q}{@p+@q}=@x$.`,
      slips: [
        [v => v.y, 'That is the share of the second state.'],
        [() => 0.5, 'Equal shares need equal switching rates. Balance the flows between the two states.']
      ]
    },
    {
      question: S`Compute the first entry of $A^@n(@a,@b)$ for $A=\begin{pmatrix}0&@c\\@c&0\end{pmatrix}$.`,
      first: { n: 4, a: 2, b: 0, c: 1 },
      draw: r => ({ n: r.int(2, 7), a: any(r, 6), b: any(r, 6), c: r.int(1, 3) }),
      work: v => {
        const p = v.c ** v.n, [e, f] = v.n % 2 ? [v.b, v.a] : [v.a, v.b];
        return { p, e, T: v.c === 1 ? '' : ` and multiplies them by $${v.c}$`, F: v.c === 1 ? e : `${p}(${e})=${p * e}`, x: p * e, y: p * f, z: v.c * v.n * e };
      },
      when: v => Math.abs(v.a) !== Math.abs(v.b) && v.p < 250,
      explanation: S`Each factor $A$ swaps the two entries@T. After $@n$ factors the first entry is $@F$.`,
      check: v => { let u = [v.a, v.b]; for (let i = 0; i < v.n; i++) u = [v.c * u[1], v.c * u[0]]; return u[0] === v.x; },
      slips: [
        [v => v.y, 'Count the swaps. An even number of swaps puts the entries back in their places.'],
        [v => v.z, 'The exponent counts how often $A$ is applied. It does not multiply the vector.']
      ]
    },
    {
      question: S`A sequence follows $x_{n+1}=@Px_n+@Qx_{n-1}$, so its pairs $(x_{n+1},x_n)$ evolve by $\begin{pmatrix}@p&@q\\1&0\end{pmatrix}$. Enter the dominant eigenvalue to 3 decimal places.`,
      first: { p: 1, q: 1 },
      draw: r => ({ p: r.int(1, 6), q: r.int(1, 7) }),
      work: (v, w) => {
        const d = v.p ** 2 + 4 * v.q;
        return { P: w.lead(v.p), Q: w.lead(v.q), d, x: w.round((v.p + Math.sqrt(d)) / 2, 3), y: w.round((v.p - Math.sqrt(d)) / 2, 3), z: w.round(v.p + Math.sqrt(d), 3) };
      },
      when: v => !Number.isInteger(Math.sqrt(v.d)),
      explanation: S`$\lambda^2-@P\lambda-@q=0$ gives $\lambda=\frac{@p+\sqrt{@d}}{2}\approx@x$.`,
      slips: [
        [v => v.y, 'That is the other solution. The dominant eigenvalue has the larger absolute value.'],
        [v => v.z, 'Divide the whole numerator by $2$.']
      ]
    },
    {
      question: S`For $J=\begin{pmatrix}@a&1\\0&@a\end{pmatrix}$, enter the top right entry of $J^@n$.`,
      first: { a: 2, n: 5 },
      draw: r => ({ a: r.pick([2, 3, 4, 5, -2, -3]), n: r.int(3, 7) }),
      work: v => ({ A: par(v.a), m: v.n - 1, g: v.a ** (v.n - 1), G: par(v.a ** (v.n - 1)), y: v.a ** v.n, x: v.n * v.a ** (v.n - 1) }),
      when: v => Math.abs(v.x) < 1500 && v.x !== v.y,
      explanation: S`The square and the cube show the pattern $n\,a^{n-1}$. Here it gives $@n \cdot @A^@m=@n \cdot @G=@x$.`,
      slips: [
        [v => v.y, 'That is the entry on the diagonal. Work out the square and the cube and watch the top right entry.'],
        [v => v.n, S`That would be right with ones on the diagonal. Here each step also multiplies by $@a$.`]
      ]
    },
    {
      question: S`For which positive $a$ does $\begin{pmatrix}@d&a\\a&@d\end{pmatrix}$ have largest eigenvalue exactly $@l$?`,
      first: { d: 0.5, l: 1 },
      draw: r => ({ d: r.int(1, 19) / 10, l: r.int(1, 6) / 2 }),
      work: (v, w) => ({ x: w.round(v.l - v.d, 2), y: w.round(v.l + v.d, 2), z: w.round(v.l / v.d, 3) }),
      when: v => v.x > 0 && v.x !== v.d,
      hint: 'The vectors $(1,1)$ and $(1,-1)$ are eigenvectors.',
      explanation: S`The eigenvalues are $@d+a$ and $@d-a$. The larger one is $@d+a=@l$, so $a=@x$.`,
      slips: [
        [v => v.y, S`The larger eigenvalue is $@d+a$. Subtract $@d$ from $@l$.`],
        [v => v.z, S`The larger eigenvalue is a sum of $@d$ and $a$, so subtract instead of dividing.`]
      ]
    }
  ];

  numbers['linear-algebra::symmetric-matrices-svd'] = [
    {
      question: S`Enter the largest singular value of $\operatorname{diag}(@a,@b)$.`,
      first: { a: -7, b: 2 },
      draw: r => ({ a: any(r, 12), b: any(r, 12) }),
      work: v => ({ p: Math.abs(v.a), q: Math.abs(v.b), x: Math.max(Math.abs(v.a), Math.abs(v.b)), y: Math.min(Math.abs(v.a), Math.abs(v.b)) }),
      when: v => v.p !== v.q && Math.min(v.a, v.b) === -v.x,
      explanation: S`The singular values are $|@a|=@p$ and $|@b|=@q$. The larger one is $@x$.`,
      slips: [
        [v => -v.x, 'Singular values are never negative. Take the absolute value.'],
        [v => v.y, 'Compare the absolute values of the two entries.']
      ]
    },
    {
      question: S`For $\mathbf x=(@p,@q)$ and $S=\begin{pmatrix}@a&@b\\@b&@d\end{pmatrix}$, enter $\mathbf x^{\mathsf T}S\mathbf x$.`,
      first: { p: 1, q: 2, a: 3, b: 1, d: 2 },
      draw: r => ({ p: any(r, 3), q: any(r, 3), a: any(r, 5), b: any(r, 4), d: any(r, 5) }),
      work: (v, w) => {
        const m = v.a * v.p + v.b * v.q, n = v.b * v.p + v.d * v.q;
        return { m, n, Q: w.plus(v.q), x: v.p * m + v.q * n, y: v.a * v.p ** 2 + v.b * v.p * v.q + v.d * v.q ** 2 };
      },
      when: v => v.x !== 0 && v.m + v.n !== v.x,
      explanation: S`$S\mathbf x=(@m,@n)$, and $@p(@m) @Q(@n)=@x$.`,
      slips: [
        [v => v.y, S`The entry $@b$ stands twice in the matrix, so its product counts twice.`],
        [v => v.m + v.n, S`That adds the entries of $S\mathbf x$. Take the dot product with $\mathbf x$.`]
      ]
    },
    {
      question: S`The form $@Ax^2@Bxy@Cy^2$ has a symmetric matrix. Enter its off-diagonal entry.`,
      first: { a: 5, b: 6, c: 2 },
      draw: r => ({ a: r.int(2, 9), b: any(r, 15, 2), c: any(r, 9, 2) }),
      work: v => ({ A: v.a, B: sgn(v.b), C: sgn(v.c), x: v.b / 2 }),
      explanation: S`Two equal entries share the term with $xy$, so each one is $\frac{@b}{2}=@x$.`,
      slips: [
        [v => v.b, 'The term with $xy$ comes from two equal entries. Each one gets half.'],
        [v => 2 * v.b, 'You doubled the coefficient. Two equal entries share it, so take half.']
      ]
    },
    {
      question: S`Enter the maximum of $\mathbf x^{\mathsf T}S\mathbf x$ on the unit circle for $S=\begin{pmatrix}@a&@b\\@b&@d\end{pmatrix}$.`,
      first: { y: 0, k: 1, s: 1, o: 0 },
      draw: r => ({ y: r.int(-5, 5), k: r.int(1, 3), s: r.sign(), o: r.int(0, 1) }),
      work: v => {
        const big = v.y + 4 * v.k, small = v.y + v.k, [a, d] = v.o ? [small, big] : [big, small];
        return { a, d, b: 2 * v.s * v.k, D: par(d), t: a + d, g: a * d - 4 * v.k ** 2, x: v.y + 5 * v.k, z: big };
      },
      when: v => v.a !== 0 && v.d !== 0,
      hint: 'The maximum is the largest eigenvalue. Use the trace and the determinant.',
      explanation: S`The maximum is the largest eigenvalue. The eigenvalues add to $@a+@D=@t$ and multiply to $@g$, so they are $@y$ and $@x$.`,
      check: v => (v.a - v.x) * (v.d - v.x) === v.b ** 2 && v.x > v.t / 2,
      slips: [
        [v => v.y, 'That is the smallest eigenvalue, the minimum on the unit circle.'],
        [v => v.z, 'That is the value at one of the coordinate vectors. Another direction gives more.']
      ]
    },
    {
      question: S`Enter the smallest eigenvalue of $\begin{pmatrix}@a&@b\\@b&@a\end{pmatrix}$.`,
      first: { a: 5, b: 4 },
      draw: r => ({ a: any(r, 9), b: any(r, 9) }),
      work: v => ({ B: par(v.b), p: v.a + v.b, q: v.a - v.b, x: v.a - Math.abs(v.b), y: v.a + Math.abs(v.b), z: v.a ** 2 - v.b ** 2 }),
      when: v => v.x !== 0 && v.z !== v.x,
      hint: S`Try the vectors $(1,1)$ and $(1,-1)$.`,
      explanation: S`The eigenvectors $(1,1)$ and $(1,-1)$ have the eigenvalues $@a+@B=@p$ and $@a-@B=@q$. The smaller one is $@x$.`,
      slips: [
        [v => v.y, 'That is the larger eigenvalue.'],
        [v => v.z, 'That is the determinant, the product of both eigenvalues.']
      ]
    },
    {
      question: S`A matrix has singular values $@L$. Enter its rank.`,
      first: { l: [6, 2, 0] },
      draw: r => {
        const l = Array.from({ length: r.int(1, 5) }, () => r.int(1, 15)).sort((a, b) => b - a);
        return { l: [...l, ...Array(r.int(1, 3)).fill(0)] };
      },
      work: v => { const x = v.l.filter(n => n > 0).length; return { L: v.l.join(', '), N: v.l.slice(0, x).join(', '), x, n: v.l.length, z: v.l.length - x, E: x === 1 ? 'Only one value is not zero' : `The values $${v.l.slice(0, x).join(', ')}$ are not zero` }; },
      when: v => v.x !== v.z && new Set(v.l.slice(0, v.x)).size === v.x,
      explanation: S`@E. The rank counts such values, so it is $@x$.`,
      check: v => v.L.split(', ').filter(s => s !== '0').length === v.x,
      slips: [
        [v => v.n, 'A singular value of zero adds nothing to the rank.'],
        [v => v.z, 'You counted the zeros. The rank counts the other values.']
      ]
    },
    {
      question: S`Enter the larger singular value of $\begin{pmatrix}@a&@b\\0&@c\end{pmatrix}$ to 3 decimal places.`,
      first: { a: 1, b: 1, c: 1 },
      draw: r => ({ a: r.int(1, 4), b: any(r, 4), c: r.int(1, 4) }),
      work: (v, w) => {
        const s = v.a ** 2 + v.b ** 2 + v.c ** 2, d = (v.a * v.c) ** 2, root = Math.sqrt(s * s - 4 * d), l = (s + root) / 2;
        return { s, d, l: w.round(l, 4), x: w.round(Math.sqrt(l), 3), y: w.round(Math.sqrt((s - root) / 2), 3) };
      },
      when: v => v.x > v.y,
      explanation: S`$A^{\mathsf T}A$ has the trace $@s$ and the determinant $@d$, so $\lambda^2-@s\lambda+@d=0$. The larger solution is about $@l$, and $\sqrt{@l}\approx@x$.`,
      slips: [
        [v => v.l, S`That is the eigenvalue of $A^{\mathsf T}A$. Take its square root.`],
        [v => v.y, 'That is the smaller singular value.']
      ]
    },
    {
      question: S`Data points $(@m,@n),(0,0),(@a,@b)$ are centered. Using divisor $N-1$, enter the variance along the first principal component.`,
      first: { a: 1, b: 1 },
      draw: r => ({ a: r.int(1, 6), b: any(r, 6) }),
      work: (v, w) => { const s = v.a ** 2 + v.b ** 2; return { m: -v.a, n: -v.b, x: s, y: w.round(2 * s / 3, 2), z: v.a ** 2 }; },
      explanation: S`All points lie on one line through the origin. The two outer points have the squared distance $@x$ from it, so the variance is $\frac{2 \cdot @x}{3-1}=@x$.`,
      slips: [
        [v => v.y, 'You divided by $3$. The divisor $N-1$ is $2$.'],
        [v => v.z, 'That is the variance along the $x$-axis. The first component follows the line of the points.']
      ]
    },
    {
      question: S`$A=\begin{pmatrix}@a&@b\\@c&@d\end{pmatrix}$. Enter $\sigma_1\sigma_2$, the product of its singular values.`,
      first: { a: 1, b: 4, c: 3, d: 2 },
      draw: r => ({ a: any(r, 6), b: any(r, 6), c: any(r, 6), d: any(r, 6) }),
      work: v => { const D = v.a * v.d - v.b * v.c; return { p: v.a * v.d, Q: sgn(-v.b * v.c), D, x: Math.abs(D), y: Math.abs(v.a * v.d + v.b * v.c) }; },
      when: v => v.x > 0 && v.y > 0,
      explanation: S`The product is the factor for areas: $|\det A|=|@p@Q|=@x$.`,
      slips: [
        [v => -v.x, 'Singular values are never negative, so their product is not negative either.'],
        [v => v.y, 'The determinant subtracts the two products.']
      ]
    },
    {
      question: S`A rank-1 approximation keeps $\sigma_1$ from singular values $@a,@b,@c$. Enter the sum of squared entry errors.`,
      first: { a: 9, b: 3, c: 1 },
      draw: r => { const c = r.int(1, 5), b = c + r.int(1, 4); return { a: b + r.int(2, 7), b, c }; },
      work: v => ({ x: v.b ** 2 + v.c ** 2 }),
      explanation: S`The dropped values give $@b^2+@c^2=@x$.`,
      slips: [
        [v => v.b + v.c, 'Square the dropped values before you add them.'],
        [v => v.a ** 2, 'That is the part that the approximation keeps. The error comes from the dropped values.']
      ]
    },
    {
      question: S`Enter the sum of the squared singular values of $\begin{pmatrix}@a&@b\\@c&@d\end{pmatrix}$.`,
      first: { a: 1, b: 2, c: 3, d: 4 },
      draw: r => ({ a: any(r, 7), b: any(r, 7), c: any(r, 7), d: any(r, 7) }),
      work: v => { const [p, q, s, t] = [v.a, v.b, v.c, v.d].map(n => n * n); return { p, q, s, t, x: p + q + s + t, y: p + t, z: v.a + v.b + v.c + v.d }; },
      explanation: S`It equals the sum of the squared entries: $@p+@q+@s+@t=@x$.`,
      slips: [
        [v => v.y, 'You used only the diagonal. All four entries count.'],
        [v => v.z, 'Square the entries before you add them.']
      ]
    },
    {
      question: S`For what value of $c$ does $\begin{pmatrix}@a&c\\c&@b\end{pmatrix}$ stop being positive definite, for $c>0$?`,
      first: { a: 2, b: 8 },
      draw: r => { const p = r.int(1, 3), s = r.int(1, 4), t = r.int(1, 5); return { a: p * s * s, b: p * t * t }; },
      work: v => ({ g: v.a * v.b, x: Math.round(Math.sqrt(v.a * v.b)), y: (v.a + v.b) / 2 }),
      when: v => v.a !== v.b && v.g > 1,
      explanation: S`The determinant is $@g-c^2$. It reaches zero at $c=\sqrt{@g}=@x$.`,
      slips: [
        [v => v.g, 'That is $c^2$. Take the square root.'],
        [v => v.y, 'That is the mean of the two diagonal entries. Find where the determinant becomes zero.']
      ]
    }
  ];
})();
