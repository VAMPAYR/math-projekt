/* Longer explanations for calculus, probability, and mathematical methods. Appended by DeepenContent.teach. */
(function () {
  'use strict';
  if (!window.DeepenContent) return;
  const teach = window.DeepenContent.teach;

  teach('calculus-1', {
    'derivative-applications': String.raw`
<h4>Why extrema hide at critical points</h4>
<p>The question is where a quantity is largest or smallest. Suppose $f'(c) > 0$. Difference quotients near $c$ are then positive, so points just right of $c$ are higher and points just left are lower. Neither a maximum nor a minimum can sit at an interior point like that. The same holds for $f'(c) < 0$. An interior extremum therefore has $f'(c)=0$ or no derivative there.</p>
<p>The converse fails. For $f(x)=x^3$, $f'(0)=0$, yet the function increases straight through $0$. A critical point is a candidate, and the sign of $f'$ on each side decides.</p>
<h4>Existence comes first</h4>
<p>A continuous function on a closed, bounded interval attains a maximum and a minimum. Drop a hypothesis and this can fail: $f(x)=x$ on $(0,1)$ has neither, and $f(x)=1/x$ on $(0,1]$ has no maximum.</p>
<h4>One full line of reasoning</h4>
<p>An open box has a square base of side $x$ meters and volume $32$ cubic meters. Which shape uses the least material? The height is $32/x^2$, so the area is $S(x)=x^2+128/x$ for $x > 0$. Then $S'(x)=2x-128/x^2$, which is zero only when $x^3=64$, so $x=4$. The derivative is negative before $4$ and positive after it, so $S(4)=48$ square meters is the absolute minimum. The height is $2$ meters.</p>
<h4>Checks</h4>
<ul>
<li>Limits: $S$ grows without bound as $x\to0^+$ and as $x\to\infty$, so a minimum must lie between.</li>
<li>Units: each term of $S$ is an area once $128$ carries cubic meters.</li>
<li>Neighbors: $S(3.9)$ and $S(4.1)$ should both exceed $48$.</li>
</ul>
<h4>Why the sign of the derivative gives the shape</h4>
<p>The mean value theorem says that for a differentiable $f$, the change $f(b)-f(a)$ equals $f'(c)(b-a)$ for some $c$ between them. If $f' > 0$ on an interval, every such change over $b > a$ is positive. This turns information about single points into a statement about the whole interval. It needs an interval: $-1/x$ has positive derivative on both sides of $0$ but falls from $1$ to $-1$ across the gap.</p>`
  });

  teach('calculus1', {
    'integration-ftc': String.raw`
<h4>Why area and antiderivatives meet</h4>
<p>Let $f$ be continuous and let $A(x)=\int_a^x f(t)\,dt$ collect signed area up to $x$. Increasing $x$ by a small $h$ adds a thin strip. The ratio $\frac{A(x+h)-A(x)}{h}$ is the average value of $f$ on that strip. It lies between the smallest and largest values there, and continuity squeezes both toward $f(x)$. So $A'(x)=f(x)$.</p>
<p>Now take any $F$ with $F'=f$. The difference $F-A$ has derivative zero on the whole interval, so the mean value theorem makes it constant. Then $F(b)-F(a)=A(b)-A(a)=\int_a^b f(x)\,dx$.</p>
<h4>When the hypothesis fails</h4>
<p>Applying the formula blindly to $\int_{-1}^{1}x^{-2}\,dx$ gives $[-1/x]_{-1}^{1}=-2$. A positive function cannot have negative area. The integrand is unbounded at $0$, inside the interval, so the theorem does not apply. The integral diverges.</p>
<h4>One full line of reasoning</h4>
<p>For $\int_0^2 2x\,e^{x^2}\,dx$, the factor $2x$ is the derivative of $x^2$. Set $u=x^2$. The limits change with the variable: $x=0$ gives $u=0$ and $x=2$ gives $u=4$. The integral becomes $\int_0^4 e^u\,du=e^4-1$.</p>
<h4>Checks</h4>
<p>Differentiate an antiderivative to recover the integrand. Test the sign and size of a definite result: a positive integrand over an increasing interval needs a positive answer. Equal limits must give zero, and swapping limits must change the sign.</p>
<h4>Accumulation in context</h4>
<p>The same statement reads as physics. If $v(t)$ is velocity, then $\int_a^b v(t)\,dt$ is the change in position, or displacement. Distance traveled needs $\int_a^b|v(t)|\,dt$, because motion backward would otherwise cancel motion forward. The units multiply: meters per second times seconds gives meters.</p>`,
    'derivatives-rules': String.raw`
<h4>Derivation of the product rule</h4>
<p>A derivative gives the limiting ratio of output change to input change. For a product $f(x)g(x)$ (which geometrically matches the area of a rectangle with side lengths $f(x)$ and $g(x)$), add and subtract $f(x)g(x+h)$ to split the increment into two terms:</p>
<p>$$f(x+h)g(x+h)-f(x)g(x)=[f(x+h)-f(x)]\,g(x+h)+f(x)\,[g(x+h)-g(x)].$$</p>
<p>Divide by $h$ and let $h\to0$. The result is $f'g+fg'$. The step $g(x+h)\to g(x)$ uses continuity, which follows from differentiability.</p>
<h4>Differentiability can fail</h4>
<p>Every rule assumes that the derivatives on its right side exist. The function $|x|$ is continuous at $0$, but its difference quotient is $1$ from the right and $-1$ from the left. It has no derivative there. Continuity alone is not enough.</p>
<h4>One full line of reasoning</h4>
<p>Differentiate $y=\sqrt{1+x^2}$. The outer function is $\sqrt{u}$ and the inner function is $u=1+x^2$. The chain rule gives</p>
<p>$$y'=\frac{1}{2\sqrt{1+x^2}}\cdot 2x=\frac{x}{\sqrt{1+x^2}}.$$</p>
<h4>Checks</h4>
<p>At $x=0$ the slope is $0$, matching the bottom of a symmetric curve. For large positive $x$ the slope approaches $1$, matching $y\approx x$. You can also compare the formula with a small difference quotient, such as $[y(1.001)-y(1)]/0.001$.</p>
<h4>Why rates multiply</h4>
<p>Near a point, a differentiable function behaves like its tangent line. If $u$ changes by about $g'(x)h$, then $f(u)$ changes by about $f'(u)$ times that amount. The errors shrink faster than $h$, so the product $f'(g(x))g'(x)$ is exact in the limit.</p>`,
    'limits-continuity': String.raw`
<h4>What a limit promises</h4>
<p>The limit $\lim_{x\to a}f(x)=L$ describes the value that $f(x)$ approaches as $x$ approaches $a$, independent of the value $f(a)$ itself. Formally, $\lim_{x\to a}f(x)=L$ means that for every tolerance $\varepsilon > 0$ there is a distance $\delta > 0$ such that $0 < |x-a| < \delta$ forces $|f(x)-L| < \varepsilon$. For $3x-1$ near $2$, the error is $|3x-1-5|=3|x-2|$, so $\delta=\varepsilon/3$ works.</p>
<h4>Why the sine limit is 1</h4>
<p>On the unit circle, compare a small triangle, the sector, and a larger triangle for $0 < x < \pi/2$. Their areas give $\sin x < x < \tan x$. Rearranging gives $\cos x < \frac{\sin x}{x} < 1$. Both bounds tend to $1$, so the middle must too. Evenness handles negative $x$.</p>
<h4>One full line of reasoning</h4>
<p>For $\frac{1-\cos x}{x^2}$, multiply by $1+\cos x$. The numerator becomes $\sin^2x$, so the expression equals $\left(\frac{\sin x}{x}\right)^2\frac{1}{1+\cos x}$. The limit is $\tfrac12$.</p>
<h4>Check</h4>
<p>Evaluate at $x=0.1$ and $x=0.01$. The values should approach $0.5$. A table supports an answer but does not prove it, and rounding error can spoil very small inputs.</p>
<h4>What the hypotheses buy</h4>
<p>The Intermediate Value Theorem needs a continuous function on a whole interval. The function $1/x$ goes from $-1$ at $x=-1$ to $1$ at $x=1$ yet never equals $0$, because it is not defined or continuous at $0$. The limit laws likewise need both limits to exist. As $x\to0$, $x\cdot\frac1x$ tends to $1$, but you cannot find that by multiplying the separate limits, since $\lim 1/x$ does not exist.</p>
<p>One-sided limits settle many cases. A two-sided limit exists exactly when the left and right limits exist and agree. For $|x|/x$ at $0$ they are $-1$ and $1$.</p>`
  });

  teach('calculus-2', {
    'taylor-series': String.raw`
<h4>Where the coefficients come from</h4>
<p>The goal is to approximate a complicated function by powers, which are easy to evaluate. Demand that a polynomial $\sum c_n(x-a)^n$ match $f$ and its derivatives at $a$. Differentiating $k$ times and setting $x=a$ leaves only one term, $k!\,c_k$. So $c_k=f^{(k)}(a)/k!$. The data at one point fix every coefficient.</p>
<h4>Remainder bound</h4>
<p>If $f$ has $n+1$ derivatives on an interval containing $a$ and $x$, then the error of the degree $n$ polynomial is</p>
<p>$$R_n(x)=\frac{f^{(n+1)}(c)}{(n+1)!}(x-a)^{n+1}$$</p>
<p>for some $c$ between $a$ and $x$. You rarely know $c$, but a bound on the derivative bounds the error. This is the mean value theorem carried to higher order.</p>
<h4>One full line of reasoning</h4>
<p>Estimate $e$ with degree $4$ at $a=0$:</p>
<p>$$1+1+\frac12+\frac16+\frac1{24}\approx2.7083.$$</p>
<p>The fifth derivative is $e^c$ with $0 < c < 1$, so it is below $3$. The error is below $3/5!=0.025$. The true error is about $0.0099$, inside the bound.</p>
<h4>Convergence has limits</h4>
<p>The function $1/(1+x^2)$ is smooth for every real $x$, yet its series $1-x^2+x^4-\cdots$ converges only for $|x| < 1$. The obstacle is at $x=\pm i$ in the complex plane. Do not extend a series beyond its interval.</p>
<h4>Checks</h4>
<p>The series value at $x=a$ must equal $f(a)$. An even function has only even powers about $0$. Differentiating the sine series inside its interval should return the cosine series.</p>
<h4>Why the exponential series equals the function</h4>
<p>On any fixed interval $|x|\le M$, every derivative of $e^x$ is at most $e^M$. The remainder is then at most $e^M M^{n+1}/(n+1)!$. Factorials grow faster than any fixed power, so this tends to $0$. Showing that $R_n(x) \to 0$ proves that the series equals $e^x$, which convergence of the series alone does not establish. The same argument works for sine and cosine, whose derivatives never exceed $1$ in size.</p>`,
  });

  teach('calculus2', {
    'parametric-polar': String.raw`
<h4>Parametric representation of curves</h4>
<p>Many curves are not graphs of one function. A circle has two heights above most values of $x$, and a moving point can cross its own path. Writing $x=x(t)$, $y=y(t)$ records where the point is at each value of $t$.</p>
<h4>Slope and length</h4>
<p>If $x'(t)\ne0$, then $t$ can be recovered from $x$ near that point, and the chain rule $y'(t)=\frac{dy}{dx}x'(t)$ gives</p>
<p>$$\frac{dy}{dx}=\frac{y'(t)}{x'(t)}.$$</p>
<p>A short piece of the curve is nearly a straight segment with legs $x'\,dt$ and $y'\,dt$. Pythagoras and addition give the length $\int_\alpha^\beta\sqrt{x'(t)^2+y'(t)^2}\,dt$. This needs continuous derivatives. It measures distance traveled, so a path traced twice counts twice.</p>
<p>When $x'=0$ and $y'\ne0$, the tangent is vertical. When both vanish, the formula decides nothing and the curve may have a corner or cusp.</p>
<h4>Polar coordinates and area</h4>
<p>Set $x=r\cos\theta$ and $y=r\sin\theta$. A thin angular slice is nearly a circular sector with area $\tfrac12r^2\,d\theta$. Summing gives</p>
<p>$$A=\frac12\int_\alpha^\beta r(\theta)^2\,d\theta.$$</p>
<p>The rays must sweep the region once. One point has many polar names, so find the angle range from a sketch. A negative $r$ places the point on the opposite ray.</p>
<h4>One full line of reasoning</h4>
<p>The cardioid $r=1+\cos\theta$ is traced once for $0\le\theta\le2\pi$. Expand $r^2=1+2\cos\theta+\cos^2\theta$. Over a full turn these integrate to $2\pi$, $0$, and $\pi$. The area is $\tfrac12(3\pi)=\tfrac{3\pi}{2}$.</p>
<h4>Checks</h4>
<ul>
<li>For $r=R$, the area formula returns $\pi R^2$.</li>
<li>The cardioid reaches $r=2$, so its area should be below $4\pi$, the area of the disc of radius $2$.</li>
<li>Length carries units of distance, and area carries distance squared.</li>
</ul>
<h4>Length in polar form</h4>
<p>Differentiate $x=r\cos\theta$ and $y=r\sin\theta$ with the product rule. The cross terms cancel in $x'^2+y'^2$, leaving $r^2+r'^2$. So the length is</p>
<p>$$L=\int_\alpha^\beta\sqrt{r^2+\left(\frac{dr}{d\theta}\right)^2}\,d\theta.$$</p>
<p>The first term is motion around the origin and the second is motion toward or away from it. For a circle $r=R$ over a full turn this returns $2\pi R$.</p>
<h4>A parametric slope</h4>
<p>For $x=t^2$, $y=t^3-3t$, at $t=2$ the point is $(4,2)$. Here $x'=4$ and $y'=9$, so the slope is $9/4$. At $t=0$, $x'=0$ and $y'=-3$, so the tangent is vertical.</p>`,
    'first-order-differential-equations': String.raw`
<h4>The question</h4>
<p>A differential equation gives the slope at each point, $y'=f(t,y)$, and asks for the curves that follow those slopes. An initial value picks the starting point.</p>
<h4>Why separating variables is allowed</h4>
<p>For $y'=g(t)h(y)$ with $h(y)\ne0$, divide to get $y'/h(y)=g(t)$. Let $H$ be an antiderivative of $1/h$. By the chain rule the left side is $\frac{d}{dt}H(y(t))$, so $H(y)=\int g(t)\,dt+C$. The symbols $dy$ and $dt$ are shorthand for this argument.</p>
<p>Dividing by $h(y)$ can discard solutions. Each constant $y=k$ with $h(k)=0$ solves the equation and needs a separate check.</p>
<h4>Linear equations</h4>
<p>For $y'+p(t)y=q(t)$, multiply by $\mu=e^{\int p\,dt}$. Since $\mu'=p\mu$, the left side becomes $(\mu y)'$. Integrate once and divide by $\mu$.</p>
<h4>When one starting point gives one solution</h4>
<p>If $f$ and $\partial f/\partial y$ are continuous near the starting point, exactly one solution passes through it for some time interval. Without this, uniqueness can fail: $y'=3y^{2/3}$ with $y(0)=0$ is solved by $y=0$ and by $y=t^3$. A solution also need not last: $y'=y^2$, $y(0)=1$ gives $y=1/(1-t)$, which blows up at $t=1$.</p>
<h4>One full line of reasoning</h4>
<p>A drink at $90$ degrees Celsius cools in a $20$ degree room with $T'=-k(T-20)$ and $k=0.1$ per minute. This model assumes a fixed room temperature and a uniform drink. Let $u=T-20$. Then $u'=-0.1u$, so $u=70e^{-0.1t}$ and $T=20+70e^{-0.1t}$. After $10$ minutes, $T=20+70e^{-1}\approx45.8$ degrees.</p>
<h4>Checks</h4>
<ul>
<li>Substitute: $T'=-7e^{-0.1t}$, which equals $-0.1(T-20)$.</li>
<li>Initial value: $T(0)=90$. Long time: $T\to20$.</li>
<li>Units: $k$ is an inverse time, so $kt$ has no units.</li>
</ul>
<h4>Reading the equation before solving it</h4>
<p>You can learn much from the sign of the right side alone. Here $T' < 0$ while $T > 20$, so the drink cools. The slope is zero at $T=20$, an equilibrium, meaning a constant solution. Solutions near it move toward it, so it is called stable. Because solutions cannot cross where uniqueness holds, a drink that starts above $20$ never reaches or passes $20$ in this model.</p>
<p>Sketch this first. A formula that contradicts the sketch signals an algebra error, often a lost constant or a sign slip when exponentiating a logarithm.</p>`,
    'applications-integrals': String.raw`
<h4>Accumulation via Riemann sums</h4>
<p>To accumulate a continuously varying quantity over an interval $[a, b]$, partition the interval into subintervals of width $\Delta x$. On the $i$-th subinterval the density or cross-section is nearly constant, contributing approximately $q(x_i)\,\Delta x$. Summing these contributions and taking the limit as $\Delta x \to 0$ yields the definite integral $\int_a^b q(x)\,dx$ when $q$ is continuous.</p>
<p>So build the formula for one slice before you integrate:</p>
<ul>
<li>Area between curves: a strip with height $f(x)-g(x)$, where $f\ge g$.</li>
<li>Volume by washers: a slice across the axis, $\pi(R^2-r^2)\,dx$.</li>
<li>Volume by shells: a strip parallel to the axis, unrolled into a slab of volume $2\pi(\text{radius})(\text{height})\,dx$.</li>
<li>Work by a force along a line: $F(x)\,dx$.</li>
</ul>
<p>The average value of $f$ on $[a,b]$ is the total divided by the length, $\frac1{b-a}\int_a^b f(x)\,dx$.</p>
<h4>What can go wrong</h4>
<p>If the curves cross, top minus bottom changes sign and pieces cancel. Split at each crossing. Washer radii are distances from the axis of rotation, so shifting the axis changes them. Squaring a difference, $(R-r)^2$, is not the same as $R^2-r^2$.</p>
<h4>One full line of reasoning</h4>
<p>Take the region between $y=\sqrt{x}$ and $y=x$ on $[0,1]$, where the root is on top. Its area is $\int_0^1(\sqrt{x}-x)\,dx=\tfrac23-\tfrac12=\tfrac16$. Rotate it about the $y$-axis. Each vertical strip forms a shell with radius $x$, so</p>
<p>$$V=2\pi\int_0^1x(\sqrt{x}-x)\,dx=2\pi\left(\frac25-\frac13\right)=\frac{2\pi}{15}.$$</p>
<h4>Checks</h4>
<p>Slice the other way. In terms of $y$, the outer radius is $y$ and the inner radius is $y^2$:</p>
<p>$$V=\pi\int_0^1(y^2-y^4)\,dy=\pi\left(\frac13-\frac15\right)=\frac{2\pi}{15}.$$</p>
<p>The two methods agree. The volume is positive and smaller than $\pi$, the volume of the cylinder that contains the solid.</p>
<h4>Why the slice matters</h4>
<p>The error in each slice must be small compared with its width. Arc length shows why. A curve replaced by horizontal steps fills the same area in the limit, but the step lengths total the wrong value. Use a slanted segment of length $\sqrt{1+f'(x)^2}\,dx$ instead.</p>
<h4>Work when the force is fixed but the distance varies</h4>
<p>Pumping water is the reverse case: each horizontal layer weighs the same per unit volume but travels its own distance. Write the weight of one layer, multiply by its lift, then integrate over the heights that hold water.</p>`,
    'integration-by-parts': String.raw`
<h4>Why the formula holds</h4>
<p>Substitution reverses the chain rule. Integration by parts reverses the product rule. It asks whether a hard integral of a product can be traded for an easier one. Start from $(uv)'=u'v+uv'$. If $u$ and $v$ have continuous derivatives on $[a,b]$, integrate both sides and rearrange:</p>
<p>$$\int_a^b uv'\,dx=\big[uv\big]_a^b-\int_a^b u'v\,dx.$$</p>
<p>The trade moves a derivative from $v$ onto $u$. It helps when $u'$ is simpler than $u$ and $v$ is not much worse than $v'$. The LIATE heuristic is a practical guideline rather than a theorem.</p>
<h4>One full line of reasoning</h4>
<p>For $\int_0^\pi x\sin x\,dx$, take $u=x$ and $dv=\sin x\,dx$, so $du=dx$ and $v=-\cos x$. Then</p>
<p>$$\big[-x\cos x\big]_0^\pi+\int_0^\pi\cos x\,dx=\pi+0=\pi.$$</p>
<h4>When the integral returns</h4>
<p>Apply parts twice to $I=\int e^x\sin x\,dx$. You reach $I=e^x\sin x-e^x\cos x-I$. Solve for $I$:</p>
<p>$$I=\frac{e^x(\sin x-\cos x)}{2}+C.$$</p>
<p>Keep the same kind of factor as $u$ in both steps. Switching roles undoes the first step and returns $I=I$.</p>
<h4>Checks</h4>
<p>Differentiate the result. For $\int_0^\pi x\sin x\,dx$, the integrand is nonnegative and at most $\pi$, so a positive answer below $\pi^2$ is plausible. At an endpoint where the integral is improper, take a limit of the boundary term instead of substituting infinity.</p>
<h4>Choosing by trial</h4>
<p>Take $\int x^2e^x\,dx$. With $u=x^2$, each step lowers the power, and two steps give $e^x(x^2-2x+2)+C$. With $u=e^x$ instead, the power rises to $x^3$ and the problem gets worse. That warning sign tells you to swap roles.</p>
<p>A logarithm alone also works. For $\int\ln x\,dx$ with $x > 0$, set $u=\ln x$ and $dv=dx$. Then $du=dx/x$, $v=x$, and the result is $x\ln x-x+C$.</p>
<h4>What the constant does</h4>
<p>Any antiderivative of $dv$ works, because an added constant cancels between $uv$ and $\int v\,du$. Choose the simplest one, and write $+C$ once at the end of an indefinite integral.</p>`
  });

  teach('calculus3', {
    'vector-functions-motion': String.raw`
<h4>Velocity and acceleration of a space curve</h4>
<p>A moving point traces a position vector $\vec r(t)$ as a function of time $t$. Its speed, direction of travel, and rate of change of velocity are determined by the derivatives of $\vec r(t)$.</p>
<h4>Why components work</h4>
<p>The velocity is the limit of displacement over elapsed time, $\vec r\,\prime(t)=\lim_{h\to0}\frac{\vec r(t+h)-\vec r(t)}{h}$. Vector subtraction and scaling act on each component separately, so a vector limit exists exactly when every component limit exists. As $h$ shrinks, the chord from one position to the next turns into the tangent direction.</p>
<p>Speed is the length $|\vec r\,\prime(t)|$. Distance traveled is $\int_a^b|\vec r\,\prime(t)|\,dt$, while displacement is $\vec r(b)-\vec r(a)$. A full lap has zero displacement and positive distance.</p>
<h4>Acceleration can turn without speeding up</h4>
<p>Differentiate speed squared: $\frac{d}{dt}(\vec v\cdot\vec v)=2\,\vec v\cdot\vec a$. If speed is constant, then $\vec a$ is perpendicular to $\vec v$ or is zero. For circular motion $\vec r=\langle R\cos\omega t,R\sin\omega t\rangle$, the acceleration is $-\omega^2\vec r$. It points to the center with size $v^2/R$.</p>
<p>A tangent direction needs $\vec r\,\prime\ne\vec 0$. The curve $\langle t^2,t^3\rangle$ has smooth components, yet its velocity vanishes at $t=0$ and the path has a cusp.</p>
<h4>One full line of reasoning</h4>
<p>A ball leaves the ground at $20$ meters per second, $30$ degrees above horizontal. Ignore air resistance, so $\vec a=\langle0,-9.8\rangle$. Integrate once and use the initial velocity:</p>
<p>$$\vec v=\langle 10\sqrt3,\;10-9.8t\rangle.$$</p>
<p>Integrate again from the origin: $\vec r=\langle 10\sqrt3\,t,\;10t-4.9t^2\rangle$. The ball lands when $t=10/4.9\approx2.04$ seconds, at a range of about $35.3$ meters. Its highest point is at $t=10/9.8$, about $5.10$ meters up.</p>
<h4>Checks</h4>
<ul>
<li>Each integration adds a constant vector. Confirm both initial conditions.</li>
<li>Time of the highest point is half the flight time on level ground.</li>
<li>Units: acceleration times time is a velocity.</li>
</ul>
<h4>Direction and speed together</h4>
<p>When $\vec r\,\prime\ne\vec0$, the unit tangent $\vec T=\vec v/|\vec v|$ records direction alone, so $\vec v=|\vec v|\,\vec T$. Differentiating shows that acceleration has two parts: one along $\vec T$ that changes speed, and one perpendicular to it that turns the path. A car braking on a bend has both.</p>
<h4>Arc length of a helix</h4>
<p>For $\langle\cos t,\sin t,t\rangle$ the speed is $\sqrt2$ at all times, so one turn has length $2\sqrt2\,\pi$. That exceeds the circle beneath it, $2\pi$, as a climbing path should.</p>`,
    'vector-fields-line-integrals': String.raw`
<h4>From work to a line integral</h4>
<p>A vector field assigns a vector, such as a force or fluid velocity, to each point in space. Over a small displacement $\Delta\vec r$ along a curve $C$, only the component of $\vec F$ tangent to the step performs work, contributing approximately $\vec F\cdot\Delta\vec r$. Summing along the path and taking the limit gives</p>
<p>$$\int_C\vec F\cdot d\vec r=\int_a^b\vec F(\vec r(t))\cdot\vec r\,\prime(t)\,dt.$$</p>
<p>This needs a piecewise smooth path and a continuous field. A different parametrization with the same direction gives the same value, because the chain rule absorbs the change of speed. Reversing direction changes the sign.</p>
<h4>Why potentials remove the path</h4>
<p>If $\vec F=\nabla f$, the chain rule says $\vec F(\vec r(t))\cdot\vec r\,\prime(t)=\frac{d}{dt}f(\vec r(t))$. The fundamental theorem then leaves only the endpoint values. Around any closed loop the integral is zero.</p>
<h4>Testing for a potential</h4>
<p>For $\vec F=\langle P,Q\rangle$ with continuous first derivatives, a potential forces $P_y=Q_x$, because mixed partial derivatives of $f$ agree. The converse needs a simply connected domain, one with no holes. The field</p>
<p>$$\vec F=\frac{\langle -y,x\rangle}{x^2+y^2}$$</p>
<p>passes the derivative test everywhere except the origin, yet its integral once counterclockwise around the unit circle is $2\pi$. The missing point matters.</p>
<h4>One full line of reasoning</h4>
<p>Take $\vec F=\langle y,x\rangle$ from $(0,0)$ to $(1,2)$. Since $\vec F=\nabla(xy)$, the value is $1\cdot2-0=2$.</p>
<h4>Checks</h4>
<p>Compute it on two paths. On the line $\langle t,2t\rangle$ the integrand is $4t$. On the parabola $\langle t,2t^2\rangle$ it is $6t^2$. Both integrate to $2$ on $[0,1]$. Force in newtons times distance in meters gives joules.</p>
<h4>Circulation</h4>
<p>Take $\vec F=\langle -y,x\rangle$ counterclockwise on the unit circle. With $\vec r=\langle\cos t,\sin t\rangle$, the field and velocity are equal, so the integrand is $1$ and the integral is $2\pi$. A nonzero loop integral shows that no potential exists. A zero result on one loop proves nothing.</p>
<p>The integral $\int_C f\,ds$ along arc length is different. It adds a scalar, such as density, and does not change sign when you reverse the path.</p>`
  });

  teach('probability-statistics', {
    'conditional-probability-bayes': String.raw`
<h4>Why the definition is a ratio</h4>
<p>Once you know $B$ happened, outcomes outside $B$ are ruled out. The remaining probabilities keep their relative sizes and must total $1$. So divide by $P(B)$:</p>
<p>$$P(A\mid B)=\frac{P(A\cap B)}{P(B)},\qquad P(B) > 0.$$</p>
<p>If $P(B)=0$, this ratio is undefined.</p>
<h4>Turning the condition around</h4>
<p>The joint probability can be written two ways, $P(A\mid B)P(B)=P(B\mid A)P(A)$. Solving for $P(A\mid B)$ gives Bayes' rule. When $A$ and its complement cover the possibilities,</p>
<p>$$P(B)=P(B\mid A)P(A)+P(B\mid A^c)P(A^c).$$</p>
<p>The two conditionals $P(A\mid B)$ and $P(B\mid A)$ answer different questions and can differ greatly.</p>
<h4>One full line of reasoning</h4>
<p>Suppose $2$ percent of a tested group has a condition. The test is positive for $90$ percent of those with it (sensitivity) and negative for $95$ percent of those without it (specificity). How likely is the condition after one positive result?</p>
<p>Consider a representative sample of $10{,}000$ individuals. Expect $200$ individuals with the condition, of whom $180$ test positive, and $9{,}800$ without the condition, of whom $5$ percent ($490$) test positive. Among all $670$ positive tests, $180$ represent true cases, giving a posterior probability of $180/670 \approx 0.269$. The positive test raises the probability from $0.02$ to about $0.27$, although most positive results remain false positives.</p>
<p>This assumes the person is comparable to the tested group. Symptoms or family history would change the prior.</p>
<h4>Independence</h4>
<p>Events are independent when $P(A\cap B)=P(A)P(B)$. Then learning $B$, with $P(B) > 0$, leaves the probability of $A$ unchanged. Mutually exclusive events with positive probability are never independent.</p>
<h4>Checks</h4>
<ul>
<li>Use odds. Prior odds $2:98$ times the likelihood ratio $0.90/0.05=18$ give posterior odds $36:98$, the same $0.269$.</li>
<li>A test with equal positive rates in both groups should leave the prior unchanged.</li>
</ul>
<h4>Why the base rate matters</h4>
<p>Keep the same test and change who is tested. If $20$ percent have the condition, $10{,}000$ people give $1{,}800$ true positives and $400$ false positives. The chance after a positive result rises to $1800/2200\approx0.82$. Sensitivity and specificity describe the test under stated conditions. The posterior also depends on the group.</p>
<p>A second positive result raises the probability again only as far as it brings new information. Multiplying two likelihood ratios assumes the errors are independent given the true status, which repeated tests on one person may violate.</p>`,
    'sampling-inference': String.raw`
<h4>The question</h4>
<p>You see a sample and want to learn about a population. A different sample would give a different answer. Inference describes that variation.</p>
<h4>Why averaging helps</h4>
<p>For independent observations with common mean $\mu$ and variance $\sigma^2$, variances add. The sum has variance $n\sigma^2$, and dividing by $n$ divides the variance by $n^2$. So $\operatorname{Var}(\bar X)=\sigma^2/n$ and the standard error is $\sigma/\sqrt n$. Four times the data halves it. The central limit theorem says $\bar X$ is approximately normal for large $n$ when the variance is finite. Strong skew needs larger samples.</p>
<p>These steps need random, independent sampling. A larger biased sample only settles more firmly on the wrong value.</p>
<h4>What a confidence interval means</h4>
<p>A $95$ percent interval comes from a procedure that captures the true parameter in $95$ percent of repeated samples, if the model is right. The parameter is fixed and the interval is random. After you compute one interval, it either contains the value or not. The $95$ percent is not the probability for that particular interval.</p>
<h4>What a p-value means</h4>
<p>A p-value is the probability, computed assuming the null hypothesis and the model, of a test statistic at least as extreme as the one observed. It is not the probability that the null is true, and it is not the probability that chance produced the data. A large p-value does not show the null is true. A small one does not show the effect is large or useful.</p>
<h4>One full line of reasoning</h4>
<p>A random sample of $100$ has mean $52$, with known $\sigma=10$. Test $\mu=50$ against $\mu\ne50$. The standard error is $1$, so $z=2$. Two tails of the standard normal give $p\approx0.046$. The $95$ percent interval is $52\pm1.96$, or $(50.04,\,53.96)$.</p>
<h4>Checks</h4>
<p>A two-sided test at level $0.05$ rejects exactly when the matching $95$ percent interval excludes the null value. Here both do. If you run many tests, expect some small p-values even when every null is true, so report how many you ran.</p>
<h4>Errors and power</h4>
<p>Rejecting a true null is a Type I error, and the test level bounds its rate. Failing to reject a false null is a Type II error. Power is one minus that rate, and it grows with sample size and effect size.</p>`,
    'correlation-regression': String.raw`
<h4>What correlation measures</h4>
<p>The sample correlation compares how $x$ and $y$ deviate from their means:</p>
<p>$$r=\frac{S_{xy}}{\sqrt{S_{xx}S_{yy}}},\qquad S_{xy}=\sum(x_i-\bar x)(y_i-\bar y).$$</p>
<p>It lies between $-1$ and $1$, has no units, and equals $\pm1$ exactly when all points lie on a non-horizontal line. It is undefined if either variable is constant. It measures linear association only. Points on $y=x^2$ at $x=-1,0,1$ have $r=0$ although $y$ is fully determined. One far point can also change $r$ sharply, so plot first.</p>
<h4>Why the fitted line has this slope</h4>
<p>Least squares minimizes $\sum(y_i-a-bx_i)^2$. Setting the derivative in $a$ to zero makes the residuals sum to zero, so $a=\bar y-b\bar x$. Setting the derivative in $b$ to zero then gives $b=S_{xy}/S_{xx}$. The line passes through $(\bar x,\bar y)$.</p>
<h4>One full line of reasoning</h4>
<p>Take $x=1,2,3,4,5$ and $y=3,4,6,5,7$. The means are $3$ and $5$. Then $S_{xy}=9$, $S_{xx}=10$, and $S_{yy}=10$. So $b=0.9$, $a=2.3$, and $r=0.9$. The value $r^2=0.81$ says the line accounts for $81$ percent of the squared variation of $y$ about its mean. It does not say that $81$ percent of points are explained.</p>
<h4>Limits of the reading</h4>
<p>Correlation alone does not show cause. A third variable, reverse influence, selection, or chance can produce it. Predictions outside the observed range of $x$ assume the pattern continues, which the data cannot confirm.</p>
<h4>Checks</h4>
<p>The fitted values are $3.2, 4.1, 5.0, 5.9, 6.8$. The residuals are $-0.2,-0.1,1.0,-0.9,0.2$ and sum to zero. Their squares total $1.9$, and $1-1.9/10=0.81$.</p>
<h4>Reading slope and residuals</h4>
<p>The slope $0.9$ is the difference in predicted $y$ between cases one unit apart in $x$, in $y$ units per $x$ unit. It does not say that changing one case's $x$ would change its $y$. The slope also equals $r\,s_y/s_x$, so $r$ and $b$ share a sign but measure different things. A steep line can have weak correlation.</p>
<p>Plot residuals against $x$. A curve suggests that a straight line is the wrong form. A widening fan suggests unequal spread. Standard inference about the slope assumes these patterns are absent and that observations are independent.</p>`,
    'descriptive-statistics': String.raw`
<h4>Why there are two centers</h4>
<p>A summary replaces many values with one. Which one depends on how you count misses. The mean makes $\sum(x_i-c)^2$ as small as possible: the derivative is zero when $\sum(x_i-c)=0$. The median makes $\sum|x_i-c|$ as small as possible: moving past it brings you closer to fewer values and farther from more. Squaring gives distant values much more weight.</p>
<h4>Why standard deviation divides by n minus 1</h4>
<p>The sample variance is $s^2=\frac{1}{n-1}\sum(x_i-\bar x)^2$. The deviations are measured from the sample's own mean, which sits closer to the data than the population mean does. Dividing by $n-1$ corrects the average shortfall for independent random samples. It needs $n\ge2$. If the data are the whole population, divide by $n$.</p>
<h4>One full line of reasoning</h4>
<p>Consider the values $4,5,5,6,30$. The mean is $10$ and the median is $5$. The squared deviations are $36,25,25,16,400$, which total $502$. So $s^2=125.5$ and $s\approx11.2$. One value supplies most of the spread. Report the median with the middle-half spread, and say why $30$ is unusual. Do not delete it without a reason from how the data were collected.</p>
<h4>Checks</h4>
<ul>
<li>Deviations from the mean sum to zero.</li>
<li>Adding a constant shifts the center and leaves spread unchanged.</li>
<li>Multiplying by $k$ multiplies $s$ by $|k|$, and $s$ keeps the units of the data.</li>
</ul>
<h4>Quartiles and displays</h4>
<p>The interquartile range is the upper quartile minus the lower quartile. Software uses slightly different quartile rules, so small samples can give different answers. State the rule when it matters.</p>
<p>A histogram shows shape, but the choice of bin width can hide or invent clusters. Try two widths. A box plot compares centers and spreads compactly, yet it cannot show two peaks. In a right skewed set the mean often exceeds the median, as here, but this is a tendency and not a theorem, so look at the data.</p>`
  });

  teach('landau-math', {
    'pde-green-functions': String.raw`
<h4>Why sine modes appear</h4>
<p>Try $u=X(x)T(t)$ in the heat equation. Dividing by $\kappa XT$ gives $T'/(\kappa T)=X''/X$. One side depends only on $t$ and the other only on $x$, so both equal a constant $-\lambda$. Zero end values allow a nonzero $X$ only when $\lambda=(n\pi/L)^2$. By linearity of the heat equation, any linear combination of these modes is also a solution. For a suitable initial profile $f$, orthogonality of the sines gives</p>
<p>$$u(x,t)=\sum_{n\ge1}b_n\sin\frac{n\pi x}{L}\,e^{-\kappa(n\pi/L)^2t},\quad b_n=\frac2L\int_0^Lf(x)\sin\frac{n\pi x}{L}\,dx.$$</p>
<h4>Building one Green function</h4>
<p>Solve $-G_{xx}=\delta(x-\xi)$ with zero end values. Away from $\xi$, $G$ is a straight line. Apply both end conditions, continuity at $\xi$, and a slope drop of $1$:</p>
<p>$$G(x,\xi)=\frac{x_<\,(L-x_>)}{L},$$</p>
<p>where $x_<$ and $x_>$ are the smaller and larger of $x$ and $\xi$. Then $u(x)=\int_0^LG(x,\xi)f(\xi)\,d\xi$ solves $-u''=f$. For $f=1$ this gives $u=x(L-x)/2$.</p>
<h4>Checks</h4>
<p>Differentiate twice: $-u''=1$ and $u(0)=u(L)=0$. With insulated ends, integrating $-u''=f$ shows that $\int_0^Lf\,dx=0$ is required.</p>
<h4>Reading the decay</h4>
<p>Mode $n$ decays $n^2$ times as fast as mode $1$. Sharp features are made of high modes, so they fade first and the profile soon looks like a single sine arch. Running time backward would amplify those modes without bound, which is why recovering an earlier profile from a later one is unstable.</p>
<h4>Superposition for distributed sources</h4>
<p>Decompose the source term $f$ into localized impulses of strength $f(\xi)\,d\xi$. Each impulse produces the response $G(x,\xi)f(\xi)\,d\xi$, and linearity allows summing these responses by integration. Superposition fails for nonlinear equations in which diffusivity depends on $u$. The Green function is symmetric, $G(x,\xi)=G(\xi,x)$, so a unit source at $\xi$ produces the same response at $x$ as a unit source at $x$ produces at $\xi$.</p>`,
    'complex-phase': String.raw`
<h4>Why angles add</h4>
<p>Multiply $r_1(\cos\alpha+i\sin\alpha)$ by $r_2(\cos\beta+i\sin\beta)$ and use $i^2=-1$. The real part is $r_1r_2(\cos\alpha\cos\beta-\sin\alpha\sin\beta)$, and the imaginary part collects the sine addition formula. The product has modulus $r_1r_2$ and angle $\alpha+\beta$.</p>
<h4>One full line of reasoning</h4>
<p>Combine $\cos t+\sin t$. Since $\sin t=\operatorname{Re}(-ie^{it})$, the sum is $\operatorname{Re}[(1-i)e^{it}]$. In polar form $1-i=\sqrt2\,e^{-i\pi/4}$. The result is $\sqrt2\cos(t-\pi/4)$. Two oscillations of equal frequency add as one, with an amplitude below $1+1$ because their phases differ.</p>
<h4>A failure to remember</h4>
<p>With principal logarithms, $\operatorname{Log}[(-1)(-1)]=0$, while $\operatorname{Log}(-1)+\operatorname{Log}(-1)=2\pi i$.</p>
<h4>Check</h4>
<p>At $t=0$ both forms equal $1$. At $t=\pi/4$ both equal $\sqrt2$.</p>
<h4>Roots come in sets</h4>
<p>Because angles add, $z^n=w$ with $w\ne0$ has $n$ solutions. Their modulus is $|w|^{1/n}$ and their angles are $(\arg w+2\pi k)/n$ for $k=0,\dots,n-1$. For $z^4=-4$ these are $\pm1\pm i$. Check one: $(1+i)^2=2i$, and $(2i)^2=-4$.</p>
<h4>Why phasors solve linear equations</h4>
<p>Differentiating $e^{i\omega t}$ multiplies by $i\omega$. With real coefficients and a linear equation, solve the complex version and take the real part at the end. Products break this: $\operatorname{Re}(z_1z_2)$ usually differs from $\operatorname{Re}z_1\operatorname{Re}z_2$, so energy needs the real signals.</p>
<h4>Modulus as distance</h4>
<p>Since $z\overline z=|z|^2$, you can divide by multiplying top and bottom by the conjugate. For example $1/(1+i)=(1-i)/2$, with modulus $1/\sqrt2$.</p>`,
    'fourier-analysis': String.raw`
<h4>Why one integral isolates one coefficient</h4>
<p>The identity $\sin nx\sin mx=\tfrac12[\cos(n-m)x-\cos(n+m)x]$ integrates to zero over $[-\pi,\pi]$ when positive integers $n\ne m$, and to $\pi$ when $n=m$. Multiply a series by $\sin mx$ and integrate, assuming term-by-term integration is justified. Only $\pi b_m$ survives.</p>
<h4>One full line of reasoning</h4>
<p>Let $f=1$ on $(0,\pi)$ and $f=-1$ on $(-\pi,0)$. The function is odd, so $b_n=\frac2\pi\int_0^\pi\sin nx\,dx$. This is $4/(\pi n)$ for odd $n$ and zero for even $n$. At the jump $x=0$ every term vanishes, matching the average of $-1$ and $1$. Near the jump, partial sums overshoot by about $9$ percent of the jump size, however many terms you keep.</p>
<h4>Checks</h4>
<p>At $x=\pi/2$ the series gives $\frac4\pi(1-\tfrac13+\tfrac15-\cdots)=1$. Parseval's identity, $\frac1\pi\int_{-\pi}^{\pi}f^2\,dx=\sum b_n^2$ for this odd case, gives $2=\frac{16}{\pi^2}\cdot\frac{\pi^2}{8}$.</p>
<h4>Why derivatives become multiplication</h4>
<p>Each mode $e^{ikx}$ has derivative $ik\,e^{ikx}$. If $f$ and $f'$ are integrable and $f$ vanishes at infinity, integration by parts gives $\widehat{f'}=ik\widehat f$. A constant-coefficient differential equation turns into algebra, one frequency at a time. Smooth functions have coefficients that fall off fast. A jump leaves coefficients that fall off only like $1/n$, as in the example above.</p>`,
    'vector-integral-theorems': String.raw`
<h4>Why interior contributions cancel</h4>
<p>Cut a volume into tiny boxes. Each box has outward flux close to $\nabla\!\cdot F$ times its volume. A face shared by two boxes counts twice with opposite normals, so it cancels. Only the outer boundary remains. The same argument on small surface patches gives Stokes' theorem: shared edges are traced in opposite directions.</p>
<h4>One full line of reasoning</h4>
<p>Let $F=(x,y,z)$ on a ball of radius $a$. The divergence is $3$, so the volume integral is $3\cdot\tfrac43\pi a^3=4\pi a^3$. On the sphere $F\cdot n=a$, and $a\cdot4\pi a^2$ agrees.</p>
<h4>The singular case</h4>
<p>For $F=(x,y,z)/r^3$, the divergence is zero wherever $r\ne0$, but the flux through every sphere about the origin is $4\pi$. A careless volume integral would give zero.</p>
<h4>Check</h4>
<p>Take $F=(-y,x,0)$ on a flat disc of radius $a$ with upward normal. The curl has vertical component $2$, giving $2\pi a^2$. The counterclockwise rim integral is $a^2\cdot2\pi$.</p>
<h4>From integral to local law</h4>
<p>If charge is conserved, the rate of change inside equals minus the outward flux of the current $J$. The divergence theorem turns this into $\int_V(\partial_t\rho+\nabla\!\cdot J)\,dV=0$ for every small volume. With continuous integrand, that forces $\partial_t\rho+\nabla\!\cdot J=0$ at each point.</p>`,
    'eigenmodes': String.raw`
<h4>Why the determinant appears</h4>
<p>The equation $(A-\lambda I)v=0$ has a nonzero solution exactly when $A-\lambda I$ collapses some direction, which means its determinant is zero.</p>
<h4>Why Hermitian eigenvalues are real</h4>
<p>If $Av=\lambda v$ and $A^\dagger=A$, then $v^\dagger Av$ equals its own conjugate. It also equals $\lambda v^\dagger v$, and $v^\dagger v > 0$. So $\lambda$ is real.</p>
<h4>One full line of reasoning</h4>
<p>For $A=\begin{pmatrix}2&1\\1&2\end{pmatrix}$, $(2-\lambda)^2-1=0$ gives $\lambda=3$ with direction $(1,1)$ and $\lambda=1$ with direction $(1,-1)$. To apply $A$ ten times to $(2,0)$, split it as $(1,1)+(1,-1)$. The result is $3^{10}(1,1)+(1,-1)$.</p>
<h4>Check</h4>
<p>The eigenvalues sum to the trace, $4$, and multiply to the determinant, $3$. Contrast $\begin{pmatrix}1&1\\0&1\end{pmatrix}$: its repeated eigenvalue $1$ has only one independent direction.</p>
<h4>Why eigenvectors simplify evolution</h4>
<p>For $\dot x=Ax$, the trial $x=e^{\lambda t}v$ works exactly when $Av=\lambda v$. With a full set of eigenvectors, the general solution adds one such term per direction. The real part of $\lambda$ sets growth or decay, and the imaginary part sets oscillation.</p>`,
    'differential-equations': String.raw`
<h4>Why two initial values are enough</h4>
<p>Multiply $m\ddot x+kx=0$ by $\dot x$. The result says $E=\tfrac12m\dot x^2+\tfrac12kx^2$ is constant. The difference of two solutions with the same initial position and velocity solves the same equation with $E=0$. Both terms are nonnegative, so the difference stays zero.</p>
<h4>One full line of reasoning</h4>
<p>Take $m=0.5$ kg, $k=8$ N/m, $x(0)=0.1$ m, and $\dot x(0)=-0.3$ m/s. Then $\omega=4$ per second, $A=0.1$, and $B=-0.075$. The amplitude is $\sqrt{A^2+B^2}=0.125$ m.</p>
<h4>Check</h4>
<p>Initial energy is $0.0225+0.04=0.0625$ J. At the turning point it is $\tfrac12(8)(0.125)^2=0.0625$ J.</p>
<h4>Coupled motion</h4>
<p>Two equal masses $m$ joined to walls and each other by three springs $k$ have $K=k\begin{pmatrix}2&-1\\-1&2\end{pmatrix}$. In phase, $(1,1)$, the middle spring never stretches and $\omega^2=k/m$. Out of phase, $(1,-1)$, it works twice as hard and $\omega^2=3k/m$. A stiffer effective force gives the faster mode.</p>
<h4>Forcing at resonance</h4>
<p>For $\ddot x+\omega^2x=F\cos\omega t$, where $F$ is force per unit mass, try $x=Ct\sin\omega t$. Differentiating twice gives $\ddot x+\omega^2x=2C\omega\cos\omega t$, so $C=F/(2\omega)$. This particular solution starts at rest at the origin, and its amplitude grows linearly with time. In a real oscillator, damping or nonlinear effects limit the growth, and the linear model stops applying.</p>`
  });

  teach('landau-math-methods', {
    'elliptic-hypergeometric': String.raw`
<h4>Origin of the elliptic integral</h4>
<p>To compute the period of an ideal pendulum of length $\ell$ released from rest at angle $\theta_0 < \pi$, apply energy conservation to express the angular speed. The substitution $\sin(\theta/2)=k\sin\phi$, with $k=\sin(\theta_0/2)$, turns a quarter swing into the integral for $K$. The period is</p>
<p>$$T=4\sqrt{\ell/g}\;K(k).$$</p>
<h4>Why the series appears</h4>
<p>Expand $(1-k^2\sin^2\theta)^{-1/2}$ by the binomial series. Its coefficients are $(1/2)_n/n!$. Integrate term by term, which uniform convergence permits for $|k| < 1$:</p>
<p>$$K(k)=\frac\pi2\left(1+\frac{k^2}{4}+\frac{9k^4}{64}+\cdots\right).$$</p>
<p>For the general hypergeometric series, the ratio of successive terms is $\frac{(a+n)(b+n)}{(c+n)(n+1)}z$. It tends to $z$, which explains the radius $1$ when the series does not terminate.</p>
<h4>One full line of reasoning</h4>
<p>For $\theta_0=90$ degrees, $k^2=\tfrac12$. The small-angle period is $T_0=2\pi\sqrt{\ell/g}$, so $T/T_0=2K/\pi$. Two terms give $1.125$, three give about $1.160$, and the exact value is about $1.180$. All terms are positive, so partial sums approach from below.</p>
<h4>Checks</h4>
<p>As $\theta_0\to0$, $T\to T_0$. The units of $\sqrt{\ell/g}$ are seconds. A series with $a=1$ and $b=c$ must reduce to the geometric series $1/(1-z)$.</p>
<h4>Deriving the period</h4>
<p>Energy gives $\dot\theta^2=\frac{2g}{\ell}(\cos\theta-\cos\theta_0)=\frac{4g}{\ell}\left(k^2-\sin^2\frac\theta2\right)$. With the substitution above, $d\theta=2k\cos\phi\,d\phi/\sqrt{1-k^2\sin^2\phi}$ and $\dot\theta=2\sqrt{g/\ell}\,k\cos\phi$. Dividing leaves</p>
<p>$$dt=\sqrt{\ell/g}\,\frac{d\phi}{\sqrt{1-k^2\sin^2\phi}}.$$</p>
<p>The angle $\phi$ runs from $0$ to $\pi/2$ in a quarter period. The substitution also removes the singularity that $1/\dot\theta$ has at the turning point.</p>
<h4>Why the period diverges</h4>
<p>As $\theta_0\to\pi$, the pendulum starts almost balanced upside down, where the force nearly vanishes. It lingers there, and $K$ grows like $\ln\frac{4}{\sqrt{1-k^2}}$. The growth is slow, so only releases very close to the top give very long periods.</p>
<h4>Why special functions have names</h4>
<p>No finite combination of elementary functions of $k$ gives $K(k)$. Naming it is still useful, because its series, limits, and differential equation are known, and it can be computed to high accuracy. The arithmetic-geometric mean does this fast: start with $1$ and $\sqrt{1-k^2}$, replace the pair by their average and the square root of their product, and repeat. If $M$ is the common limit, then $K(k)=\pi/(2M)$.</p>
<p>For $k^2=\tfrac12$, one step turns $1$ and $0.7071$ into $0.8536$ and $0.8409$. Already $\pi/2$ divided by their average is about $1.854$, matching $K$.</p>`,
    'legendre-boundary-modes': String.raw`
<h4>Why different orders are orthogonal</h4>
<p>Write the equation for $P_\ell$ and for $P_m$. Multiply each by the other polynomial, subtract, and integrate by parts over $[-1,1]$. The boundary terms vanish because of the factor $1-x^2$. What remains is</p>
<p>$$[\ell(\ell+1)-m(m+1)]\int_{-1}^{1}P_\ell P_m\,dx=0.$$</p>
<p>For distinct nonnegative orders the bracket is nonzero. The norm is $\int_{-1}^1P_\ell^2\,dx=2/(2\ell+1)$, which explains the factor in the coefficient formula.</p>
<h4>Choosing the radial part</h4>
<p>An axisymmetric solution of Laplace's equation combines terms $(A_\ell r^\ell+B_\ell r^{-\ell-1})P_\ell(\cos\theta)$. Inside a ball, a finite value at the center removes $B_\ell$. Outside, decay at infinity removes $A_\ell$.</p>
<h4>One full line of reasoning</h4>
<p>Let the potential on a sphere of radius $R$ be $\cos^2\theta$, in chosen units. Since $x^2=\tfrac13+\tfrac23P_2(x)$, only two modes occur. Inside,</p>
<p>$$V=\frac13+\frac23\left(\frac rR\right)^2P_2(\cos\theta).$$</p>
<p>Outside, replace the factors by $R/r$ for $\ell=0$ and $(R/r)^3$ for $\ell=2$.</p>
<h4>Checks</h4>
<p>At $r=R$ the sum returns $\cos^2\theta$. At the center $V=\tfrac13$, the average of $\cos^2\theta$ over the sphere, as the mean value property of harmonic functions requires.</p>
<h4>Where the polynomials come from</h4>
<p>Separate Laplace's equation in spherical coordinates and set $x=\cos\theta$. A power series solution for a general separation constant misbehaves at $x=\pm1$, the two poles of the sphere. It stays finite at both only when the constant is $\ell(\ell+1)$ and the series stops. So regularity selects the integer orders.</p>
<p>A recurrence builds them: $(\ell+1)P_{\ell+1}=(2\ell+1)xP_\ell-\ell P_{\ell-1}$. It gives $P_3=(5x^3-3x)/2$. Check that $P_3(1)=1$ and that $P_3$ is odd.</p>
<h4>Why a few modes dominate far away</h4>
<p>Outside a sphere, mode $\ell$ falls like $r^{-\ell-1}$. At large distance the lowest nonzero order wins: $\ell=0$ looks like a point charge and $\ell=1$ like a dipole. Fine angular detail on the surface fades quickly with distance.</p>
<p>A jump in the boundary data, such as two hemispheres at different potentials, needs infinitely many terms. The series then converges slowly and oscillates near the equator, so judge a truncation there with care.</p>`,
    'asymptotic-methods': String.raw`
<h4>Why a divergent series can still help</h4>
<p>Continue the expansion of $1/(1+x)$ to $N$ terms, keeping the exact remainder $(-x)^N/(1+x)$. Using $\int_0^\infty x^ne^{-\lambda x}\,dx=n!/\lambda^{n+1}$ gives</p>
<p>$$I(\lambda)=\sum_{n=0}^{N-1}\frac{(-1)^nn!}{\lambda^{n+1}}+R_N,\qquad|R_N|\le\frac{N!}{\lambda^{N+1}}.$$</p>
<p>At fixed $\lambda$, factorials eventually beat powers, so the series diverges. At fixed $N$, the error shrinks as $\lambda$ grows. Successive term sizes have ratio $n/\lambda$, so the terms stop shrinking near $n=\lambda$. Stop there or earlier.</p>
<h4>One full line of reasoning</h4>
<p>At $\lambda=10$, four terms give $0.1-0.01+0.002-0.0006=0.0914$. The bound is $4!/10^5=0.00024$. A numerical value of the integral is about $0.09156$, inside that bound.</p>
<h4>Peaks dominate</h4>
<p>Laplace's method treats $\int e^{\lambda\phi(x)}dx$ with a single interior maximum $x_0$ where $\phi''(x_0) < 0$. Replace $\phi$ by its quadratic approximation and integrate the Gaussian:</p>
<p>$$\int e^{\lambda\phi}\,dx\sim e^{\lambda\phi(x_0)}\sqrt{\frac{2\pi}{\lambda|\phi''(x_0)|}}.$$</p>
<p>Applied to the factorial integral, this gives Stirling's formula $n!\sim\sqrt{2\pi n}\,(n/e)^n$.</p>
<h4>Check</h4>
<p>At $n=10$, Stirling's value differs from $10!$ by under $1$ percent.</p>
<h4>Why endpoints and scale decide</h4>
<p>Substitute $u=\lambda x$ to get $I=\frac1\lambda\int_0^\infty\frac{e^{-u}}{1+u/\lambda}\,du$. The weight $e^{-u}$ concentrates on $u$ of order $1$, where $u/\lambda$ is small. The expansion is poor only far out, where the weight is tiny. This is the reason the leading term is $1/\lambda$.</p>
<h4>Balancing terms</h4>
<p>For a perturbed equation such as $\epsilon x^2+x-1=0$ with small $\epsilon > 0$, compare the dominant terms. Balancing the last two terms yields $x\approx1$ and a first correction $x\approx1-\epsilon$, which locates only one of the two roots. Balancing the first two terms yields the large root $x\approx-1/\epsilon$ and then $-1/\epsilon-1$. The exact roots sum to $-1/\epsilon$, matching these approximations up to an error of order $\epsilon$. Setting $\epsilon=0$ before rescaling loses the singular root.</p>
<h4>Meaning of asymptotic equivalence</h4>
<p>The asymptotic relation $f\sim g$ states that the ratio $f/g \to 1$, rather than requiring the difference $f - g$ to vanish. For example, $\lambda^2+\lambda\sim\lambda^2$ as $\lambda\to\infty$ even though the difference $\lambda$ grows without bound. State the order of the remainder term whenever an additive error bound is required.</p>
<p>A useful habit is to compare the next omitted term with the answer. Their ratio estimates the relative error when the terms are still shrinking.</p>`,
    'laplace-response': String.raw`
<h4>Why derivatives become algebra</h4>
<p>Integrate by parts up to time $T$:</p>
<p>$$\int_0^Te^{-st}f'\,dt=e^{-sT}f(T)-f(0)+s\int_0^Te^{-st}f\,dt.$$</p>
<p>When $\operatorname{Re}s$ is large enough, the first term vanishes as $T\to\infty$. Applying the rule twice gives $\mathcal L\{f''\}=s^2F-sf(0)-f'(0)$.</p>
<h4>One full line of reasoning</h4>
<p>Solve $y''+3y'+2y=0$ with $y(0)=1$ and $y'(0)=0$. The transform gives $(s^2+3s+2)Y=s+3$. Split the fraction:</p>
<p>$$Y=\frac{s+3}{(s+1)(s+2)}=\frac{2}{s+1}-\frac{1}{s+2}.$$</p>
<p>So $y=2e^{-t}-e^{-2t}$. The denominator is the characteristic polynomial, so the poles are the natural decay rates. The numerator carries the initial data.</p>
<h4>Limit theorems and their conditions</h4>
<p>If $y(t)$ has a limit as $t\to\infty$, that limit equals $\lim_{s\to0^+}sY(s)$. The formula cannot establish that the limit exists. For $\sin t$, $sF=s/(s^2+1)$ tends to $0$, yet the sine never settles.</p>
<h4>Checks</h4>
<p>Substitute at $t=0$: $y=1$ and $y'=-2+2=0$. For these data, $sY\to1$ as $s\to\infty$, matching $y(0)$, and $sY\to0$ as $s\to0$, matching the decay.</p>
<h4>Forcing and convolution</h4>
<p>With zero initial data, a linear constant-coefficient system obeys $Y(s)=H(s)F(s)$, where $H$ is the transfer function. In time this is $y(t)=\int_0^th(t-\tau)f(\tau)\,d\tau$. The response adds delayed impulse responses, using only past input.</p>
<p>For $y'+y=1$ with $y(0)=0$, $Y=\frac{1}{s(s+1)}=\frac1s-\frac1{s+1}$, so $y=1-e^{-t}$. The convolution $\int_0^te^{-(t-\tau)}\,d\tau$ agrees.</p>
<p>A repeated pole changes the shape: $1/(s+a)^2$ inverts to $te^{-at}$. The method needs constant coefficients. A coefficient that depends on $t$ does not turn into a simple product.</p>
<h4>Why the contour sits to the right</h4>
<p>Placing the line to the right of every singularity makes $f(t)=0$ for $t < 0$ after closing to the right, where no poles lie. This is how the inverse encodes that nothing happens before the start. Moving the line past a pole changes which function you recover.</p>
<h4>Units</h4>
<p>If $t$ is in seconds, then $s$ is in inverse seconds and $F(s)$ carries the units of $f$ times seconds. A term such as $s+a$ makes sense only when $a$ is also a rate.</p>`,
    'gamma-bessel': String.raw`
<h4>Why the recursion holds</h4>
<p>In $\Gamma(x+1)=\int_0^\infty t^xe^{-t}\,dt$, differentiate $t^x$ and integrate $e^{-t}$. The boundary term $-t^xe^{-t}$ vanishes at both ends when $x > 0$. What remains is $x\Gamma(x)$. For $x=\tfrac12$, set $t=u^2$ to get $2\int_0^\infty e^{-u^2}du=\sqrt\pi$.</p>
<h4>Building the regular Bessel solution</h4>
<p>For order zero, try $y=\sum c_kx^k$. The equation requires $k^2c_k+c_{k-2}=0$. With $c_0=1$ and regularity forcing the odd terms to vanish,</p>
<p>$$J_0(x)=\sum_{m=0}^{\infty}\frac{(-1)^m}{(m!)^2}\left(\frac x2\right)^{2m}.$$</p>
<p>The factorials make it converge for every $x$. For large $x$, $J_0$ behaves like $\sqrt{2/(\pi x)}\cos(x-\pi/4)$: an oscillation whose amplitude falls as the wave spreads over a larger circle.</p>
<h4>One full line of reasoning</h4>
<p>An ideal membrane has radius $0.15$ m and wave speed $120$ m/s. Its lowest axisymmetric mode has $k=2.4048/R$, and its frequency is $ck/(2\pi)$. This gives about $306$ Hz. The model ignores stiffness, damping, and air loading.</p>
<h4>Checks</h4>
<p>Units: $c/R$ is an inverse time. The large-$x$ formula puts the first zero near $3\pi/4\approx2.36$, close to $2.40$. Doubling the radius halves the frequency.</p>
<h4>Where the Bessel equation arises</h4>
<p>In polar coordinates, the axisymmetric wave equation gives a spatial part $R''+R'/r+k^2R=0$. With $x=kr$ this is Bessel's equation of order zero. The term $R'/r$ comes from circumference growing with radius. Angular dependence $\cos m\theta$ leads to order $m$, with an integer because the solution must return to itself after a full turn.</p>
<h4>Poles of the gamma function</h4>
<p>Rewrite the recursion as $\Gamma(x)=\Gamma(x+1)/x$. This extends the function to negative non-integers and shows the blow-up at $0$ and each negative integer.</p>
<p>Check the recursion on a factorial: $\Gamma(4)=3\,\Gamma(3)=6$.</p>`,
    'residues-and-contours': String.raw`
<h4>Why only one Laurent term survives</h4>
<p>On a small circle $z=z_0+\epsilon e^{i\theta}$,</p>
<p>$$\oint(z-z_0)^n\,dz=i\epsilon^{n+1}\int_0^{2\pi}e^{i(n+1)\theta}\,d\theta.$$</p>
<p>This is zero for every integer $n\ne-1$ and equals $2\pi i$ for $n=-1$. Because $f$ is analytic between the outer contour and the isolated singularities, Cauchy's theorem permits deforming the contour into small positively oriented circles around each singularity.</p>
<h4>One full line of reasoning</h4>
<p>To evaluate $\int_{-\infty}^{\infty}\frac{dx}{1+x^2}$, close the segment $[-R,R]$ with a semicircle above. For $R > 1$ the only pole inside is $z=i$, with residue $1/(2i)$. The contour integral is $2\pi i/(2i)=\pi$. On the arc the integrand has size at most $1/(R^2-1)$ and the length is $\pi R$, so the arc contribution tends to $0$. The real integral is $\pi$.</p>
<p>For $e^{ikx}$ in the numerator, the sign of $k$ decides which half plane keeps $e^{ikz}$ bounded. Closing in the opposite half plane causes the arc integral to grow exponentially with $R$.</p>
<h4>Checks</h4>
<p>The arctangent gives the same value, $\pi/2-(-\pi/2)$. A real, positive integrand must give a real, positive answer. Closing below uses the pole at $-i$ with a clockwise path, and the two sign changes cancel.</p>
<h4>Higher order poles</h4>
<p>For a pole of order $m$, multiply by $(z-z_0)^m$, differentiate $m-1$ times, take the limit, and divide by $(m-1)!$. For a simple pole of $g/h$ with $h(z_0)=0$ and $h'(z_0)\ne0$, the residue is $g(z_0)/h'(z_0)$. Here $1/(2z)$ at $z=i$ gives $1/(2i)$ again.</p>
<h4>A numerator that oscillates</h4>
<p>For $k > 0$, apply the same contour to $e^{ikz}/(1+z^2)$. The residue at $i$ is $e^{-k}/(2i)$, so $\int_{-\infty}^{\infty}\frac{\cos kx}{1+x^2}\,dx=\pi e^{-k}$. Setting $k=0$ returns $\pi$.</p>`,
    'analytic-functions': String.raw`
<h4>Why closed-loop integrals vanish</h4>
<p>Split $\oint f\,dz$ into $\oint(u\,dx-v\,dy)+i\oint(v\,dx+u\,dy)$. With continuous first partials on and inside a simple loop, Green's theorem gives area integrals of $-v_x-u_y$ and $u_x-v_y$. The Cauchy-Riemann equations make both zero. This is Cauchy's theorem, and it fails if a singularity lies inside: $\oint dz/z=2\pi i$ around the origin.</p>
<h4>One full line of reasoning</h4>
<p>Given $u=x^3-3xy^2$, find its partner $v$. From $v_y=u_x=3x^2-3y^2$, get $v=3x^2y-y^3+g(x)$. Then $v_x=-u_y=6xy$ forces $g'=0$. So $f=z^3+iC$ for a real constant $C$.</p>
<h4>Checks</h4>
<p>Both $u$ and $v$ satisfy Laplace's equation. Their gradients are perpendicular, since $u_xv_x+u_yv_y=0$, so level curves cross at right angles where $f'\ne0$.</p>
<h4>Consequences of complex differentiability</h4>
<p>A complex increment can approach from every direction, and all must give one limit. So the local action of $f$ is multiplication by $f'(z_0)$: a rotation and a scaling, with no shear. That is why angles between curves are preserved where $f'\ne0$. The function $|z|^2$ shows that a single point is not enough: it has a complex derivative at $0$ only and is analytic nowhere.</p>`
  });
})();
