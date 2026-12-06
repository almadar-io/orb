## What this file is for
Lines: 1-34
This file is the decision procedure of the prover in the eval crate. Given a Formula from the sibling formula module, it answers whether the formula can be satisfied. The module comment names the method: a case split over the or nodes, with each branch checked by three theories. The first is linear real arithmetic using Fourier-Motzkin elimination over exact rationals. The second is string equality over closed domains using a union-find structure. The third is plain consistency for booleans, nullness and opaque atoms. The result is complete for this fragment: Unsat is a proof, Sat carries a model, and Unknown names the limit that stopped the search.

Two constants cap the work: MAX_BRANCHES at 200,000 case splits and MAX_CONSTRAINTS at 20,000 linear constraints. Bounded search is what turns a possibly exponential algorithm into one that always ends.

ModelValue is an enum with Null, Num holding a Rat, Str and Bool. Model holds two BTreeMaps, one of values by variable name and one of opaque atoms. Outcome is the answer type: Unsat, Sat carrying a Model, or Unknown with a reason string. Each variant carries only the data it needs.

## Branches and the search
Lines: 36-187
Branch is a private struct holding the literals collected so far on one path of the case split: linear constraints, string equalities, and maps for booleans, nulls and opaque atoms. Its add method takes an Atom and a polarity and returns false when the literal contradicts the branch. A small closure named set inserts into a map and checks that any earlier value agrees. A linear atom with no variable terms is decided at once by holds, which maps a relation Lt, Le or Eq to a test on the constant.

axioms builds a formula saying that every variable declared as non-nullable is not null. decide conjoins the formula with its axioms and runs search with a budget counter and an unknown slot, both passed as mutable references so the recursion can update them. The match on the pair of results returns Sat after filling free variables, Unknown when a reason was recorded or the budget ran out, and Unsat otherwise.

search keeps a stack of pending formulas and pops one at a time. Const true is skipped, Const false fails the branch, a literal is added, an And pushes its parts, and an Or tries each part in a recursive call on a cloned stack and a cloned Branch, spending one unit of budget per try. When the stack is empty it calls theory. A model found anywhere is returned at once.

fill_free gives any variable the branch left free a typed, present value: zero for numbers, the first domain value or the text s for strings, and false for booleans.

```mermaid
flowchart LR
A[decide] --> B[axioms]
A --> C[search]
C --> D[Branch add]
C --> E[theory]
E --> F[Model]
```

## Combining the theories and linear arithmetic
Lines: 189-433
theory first takes the string equalities that do not mention a variable known to be null, and asks solve_strings for an assignment. It then asks solve_linear for numbers. Either answering None means the branch conflicts. A question mark on a Result in solve_linear passes up the resource error. It then builds a Model: nulls become Null, numbers come from the solver, strings from the string solver or the declared domain, and booleans from the branch.

solve_linear starts by splitting constraints into equalities and inequalities. It eliminates the equalities by Gaussian elimination, recording each variable as an expression for later back-substitution. Then Fourier-Motzkin runs in a loop: it removes duplicate inequalities in a BTreeSet, picks the variable with the fewest positive times negative occurrences, partitions the constraints into those with and without it, splits the first group into upper and lower bounds, and combines each pair into a new constraint that no longer mentions the variable. Every Stage records the variable and its bounds. Overflow in the rational arithmetic gives an Err with the OVERFLOW text through ok_or.

Back-substitution runs the stages in reverse. For each variable it computes the tightest lower and upper bounds given the values already chosen, with a flag for strictness, then picks a value inside them in a match over the pair of Options. At the end it re-checks every original constraint, so a bug cannot yield a wrong model.

```mermaid
flowchart LR
A[constraints] --> B[Gaussian elimination]
B --> C[Fourier Motzkin]
C --> D[Stage list]
D --> E[back substitution]
E --> F[values]
```

## Strings with closed domains
Lines: 435-587
solve_strings handles string equalities and disequalities. It numbers every distinct term, which is a literal or a variable, with a closure that uses the entry API of a BTreeMap. It builds a union-find forest with an inner function find that compresses paths. Equal pairs are unioned, and the classes are collected.

For each class it checks literals and domains. Two different literals in one class conflict. A variable with a closed domain, such as an enum, narrows the class to the intersection of domains, and a fixed literal outside the domain conflicts. Disequal pairs in the same class conflict, and others are recorded as apart.

Classes with no domain get a fresh text value, made by a closure that loops until a name does not collide with any known literal. Classes with finite domains are assigned by an inner recursive function assign, which tries each option and backtracks. This is a small constraint solver that mixes union-find with backtracking. The final map goes from variable name to its text.

## Tests, part one
Lines: 589-900
The tests module builds helpers: vars makes a variable table, parse reads JSON into an SExpression, sat translates an expression with a Translator and decides it, and valid asks whether assumptions imply a goal by deciding the assumptions together with the negated goal. The tests cover empty and and or, transitivity, strict bounds, a three-variable update, disequality, exhaustive enum domains, string chains, nullness rules that mirror the evaluator, filling of variables that cancel out of every atom, the default operator, boolean conditions, and unfolding of if and let. Each test pairs a proof with a control that must be refuted, so a solver that always says Unsat would fail.

## Tests, part two
Lines: 901-955
The tests an_if_operand_is_split_per_branch checks that an if used as an operand is split into branches. A clamped value is proved non-negative, and the controls without the clamp, or with a missing else that yields null, are satisfiable. These show that the translator and the solver share the evaluator's meaning of null.

## How the rest of the crate uses it
Lines: 956-970
The last test checks that opaque atoms, which the translator cannot model, are free but named, and that the same opaque expression is one atom. The parent proof module calls decide and fill_free from its judge function, and the confirm module replays any Model through the evaluator. The Formula, Atom, Lin and Translator types are defined in the formula module.
