## What this file is for
Lines: 1-31
This file translates guard S-expressions into logical formulas over typed variables, so the decision procedure in the decide module can reason about them. The module comment sets the rule that governs everything in it: the translation follows the evaluator's strict semantics exactly. A condition has three possible outcomes: it evaluates to true, it evaluates to false, or it raises an error, and when it raises neither formula holds. Equality is structural and never raises. Ordering and arithmetic raise on a null operand. The connectives and and or short-circuit, and default is the coalesce. Anything outside that fragment becomes an opaque atom, named so an unproved obligation can say what it could not decide.

Sort is an enum with Num, Str, which optionally lists a closed set of allowed values, and Bool. VarInfo pairs a sort with a nullable flag. Vars is a type alias for a BTreeMap from binding text such as entity.total to VarInfo. A type alias gives a long type a short name without creating a new type.

## Linear terms and the formula type
Lines: 33-204
Lin is a linear expression: a map from variable name to rational coefficient plus a constant. Its methods constant and var are constructors, and scale, add and sub return Option<Lin>, where None means the rational arithmetic overflowed. The derives include Ord, so a Lin can live in a BTreeSet, which the solver relies on.

Rel is a small Copy enum for the relations lt, le and eq against zero. STerm is a string term, a variable or a literal. Atom is an enum of the basic facts: a linear relation, string equality, a boolean variable being true, a variable being null, and an opaque expression named by its canonical text.

Formula is in negation normal form: it is Const, Lit with a polarity, And or Or. The constructors and and or flatten nested nodes, drop neutral constants and short-circuit on absorbing ones, and a match on out.len returns a single part directly. negate pushes negation down by De Morgan's laws, and a negated linear literal is rewritten into a positive one, an equality becoming an or of two strict inequalities. The return type is Option because scaling can overflow. implies builds not-self or goal.

```mermaid
classDiagram
class Formula
class Atom
class Lin
class Rel
Formula --> Atom : literals
Atom --> Lin : linear
Atom --> Rel : relation
```

## The translator and its outcomes
Lines: 206-343
NumTerm is a private struct describing a numeric operand: its linear value, the variable it is if it is a bare variable, every variable it reads, and whether it holds a null literal. Outcomes is a type alias for a pair of formulas, one for the expression evaluating to true and one for false. raises returns the pair of false constants.

Translator holds a borrowed variable table, a borrowed slice of already evaluated expressions, and a public map of opaque atoms. The lifetime parameter a says the translator cannot outlive the data it borrows. The helper repeats asks whether an expression gives one value when evaluated twice, by looking each operator up through the evaluator's get_operator and checking it draws no entropy. is_binding returns the text of a string that starts with an at sign.

The public methods truthy and falsy take one side of the outcomes. The private outcomes function is a large match. Booleans map to constants. Numbers, null, objects and plain strings raise when used as a condition. A bound variable of the right sort gives the present-and-true and present-and-false formulas, and one of the wrong sort raises. Unknown names become opaque atoms.

## Connectives and branching
Lines: 344-458
For an array expression, outcomes matches on the operator. The and operator walks the arguments keeping a list of the conditions that must have held to reach each one, so the failure formula is an or over the first argument that fails, matching short-circuit evaluation. or is the mirror. not swaps the two outcomes. if combines the condition's outcomes with each branch through the helper branch, and a missing else counts as raising. let is unfolded by substitute_let.

A comparison with an if, default, abs, max or min operand is split by cases through split_first_if. The code builds each case with a closure named with, which clones the other operand. Equality goes to the equal method, and the not-equal operator swaps the two results. Ordering goes to order. Anything else is an opaque atom. This shows how a match with guards in each arm can express a whole semantics in one function.

```mermaid
flowchart LR
A[SExpression] --> B[outcomes]
B --> C[and or not]
B --> D[if let]
B --> E[equal]
B --> F[order]
B --> G[opaque]
```

## Numbers, equality and ordering
Lines: 460-755
split_first_if finds the first operand that behaves like an if: an if itself, a default turned into a present test, an arithmetic call with such an operand, abs rewritten as a condition on non-negativity, and max or min rewritten as a comparison.

num_term turns an expression into a NumTerm if it is a literal, a numeric variable, a non-negative call, the current time, or a plus, minus, times or divide of such terms. It collects the parts with collect into an Option of a Vec, and folds them with try_fold. Multiplication is accepted only when at most one side has variables, and division only by a non-zero constant, because the fragment is linear. Slice patterns such as [first, rest @ ..] split the argument lists.

present builds the formula that every variable read is not null, since arithmetic and ordering raise on null. equal returns a pair: defined and equal. It handles identical already-evaluated terms, comparisons with null, numeric, string and boolean comparisons, and falls back to an opaque atom. Closures null_pair and joined build the rule that two values are equal when both are null or both present and equal. order builds the linear relation by subtracting the two terms and returns the defined-and-holds and defined-and-fails pairs. str_term and bool_term classify operands.

## Helpers for let, variables and sign
Lines: 757-887
as_if reads an if form as a condition, then and else, with a missing else as null. substitute_let rewrites a let by substituting each binding into later ones and the body through substitute_var from the witness module, and refuses when a nested binder reuses a name, because that substitution would capture it. rebinds checks for such a nested let or fn.

formula_vars collects every variable a formula mentions, using a match over atoms. binding_texts collects every binding text in an expression. non_negative_var builds a variable name for a call whose operator declares a never-negative result, such as a length, using the language registry in orbital_core_base. is_non_negative_call checks the registry entry, and non_negative_calls collects such calls so the caller can add a rule that each is at least zero.

## How the rest of the crate uses it
Lines: 888-888
The decide module imports the formula types and solves them. The parent proof module creates a Translator in judge, calls truthy and falsy, and uses the non-negative helpers. The witness module supplies substitute_var, and the evaluator supplies operator metadata. The obligations module uses Sort, VarInfo and Vars to describe each obligation's variables.
