# How to Read and Explain a Mathematics Paper

Use this protocol to read and explain any mathematics paper. Follow the seven steps in order so the reader understands the problem, structure, mental models, and parameter dependencies before seeing detailed derivations.

## 1. Frame the problem and test simple cases
- State the main theorem in plain words before introducing the paper's notation.
- Rewrite abstract claims as concrete tests that show what the proof must force or prevent. For example, turn an existence statement about subspaces, subgroups, or solutions into an explicit equation, inequality, or pairing condition.
- Name one familiar setting where the statement already holds and one nearby setting where it fails.
- Test the theorem on the simplest special case, such as finite matrices, low-degree polynomials, cyclic groups, or smooth functions, to show why standard arguments stop working.

## 2. Map the paper before opening proofs
- Summarize the role of each section in one sentence before reading internal proof steps.
- Draw a plain ASCII arrow diagram whenever the paper links several spaces, embeddings, projections, or quotients solely in prose.
- Treat each major lemma as a black box on the first pass: record its inputs, its output guarantee, and how you expect the main proof to use it.
- Group closely related symbols into one mental object during the overview. For example, treat a limit `x` and its approximations `x_n` and `x_N` as roughly the same point until a step depends directly on `x - x_n`.

## 3. Anchor definitions in familiar objects and pictures
- Compare each custom definition to a standard textbook object and state the exact modification the paper adds. For example, describe an unfamiliar space as a standard vector space or polynomial ring with one modified norm or relation.
- Pair central formulas and index rules with a spatial or mechanical picture, such as a grid, a branching tree, a tilted projection, or a shift across rows.
- Explain why the authors start from this class of objects by contrasting it with an opposite class where the theorem holds trivially.
- Present each idea in two layers: state the rough behavior first, then attach the exact norms, error terms, and boundary conditions.

## 4. Read the final proof first
- Explain the proof of the main theorem before opening the proofs of earlier lemmas, keeping those lemmas as verified black boxes so the reader sees why every hypothesis exists.
- Look up an earlier definition only when a specific constant, sign, or identity breaks intuition. For example, pause to inspect an embedding formula the moment an unexpected factor such as `1/2` or `sqrt(2)` enters an estimate.
- Name standard tools operating beneath custom notation, such as a Lipschitz bound, a Chebyshev inequality, a compactness argument yielding a positive minimum, a Cauchy sequence, or a duality pairing.
- Keep a running list of unexplained choices as you read, including unusual exponents, extra vanishing orders, or averages over many cases where one case appears sufficient.

## 5. Check parameter order and limits
- Write the exact order in which the paper chooses every object and constant, for example `Object_n -> derived constant L_n -> free tolerance eps_{n+1} -> Object_{n+1}`.
- Separate outputs forced by earlier objects from free parameters chosen afterward, verifying that no circular dependency hides in the notation.
- State whether the proof requires sharp quantitative bounds or uses parameter absorption, where a large finite constant at step `n` causes no harm because step `n+1` chooses a tiny free tolerance to absorb it.
- Check every limit passage directly: state which finite-step properties survive the limit, which properties vanish, and which continuity or regularity bound keeps accumulated errors under control.

## 6. Unpack the main technical lemma and close open questions
- Open the central technical lemma once its exact downstream role in the main proof is clear.
- Formal papers omit the trial and error behind sudden definitions; explain each abrupt object through what it does across scales. For example, show when a perturbed map behaves like one operator on a single step and reveals a second operator after several iterations.
- Verify the central identities directly and summarize routine constant arithmetic concisely.
- Resolve every item on your list of unexplained choices by naming the exact algebraic, geometric, or analytic obstruction that breaks the proof when you weaken or remove that condition. For example, show when linear terms fail to separate two components and force the proof to work with quadratic terms.

## 7. List the tools, summarize the proof, and find open questions
- List the minimal mathematical tools the proof uses and note any heavy classical theorems the paper avoids.
- Compress the entire argument into one sentence that names the core building block, the main operation, and why the conclusion follows.
- Identify one unconstrained assumption or parameter the proof relies on, such as unbounded dimension growth, arbitrary tolerance decay, or qualitative compactness, and state the follow-up question that arises when you tighten it.

## Rules
- Explain what an equation accomplishes inside the proof before expanding its symbols.
- Verify quantifier order directly from the paper and flag any ambiguous dependency.
- Separate heuristic intuition from exact formal claims in every section.
- Cite exact section, lemma, or equation numbers from the paper for every technical claim.
- Report omitted justifications, external citations, or unclear steps explicitly; never invent missing proof steps.
