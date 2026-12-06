## What this file is for
Lines: 1-16
This is the root module of the proof directory in the eval crate. Its doc comment says it holds the one symbolic reasoner over guard expressions: it serves witness search for the verify planner and the decision procedure that proves spec invariants for orb validate. The file declares six public submodules, confirm, decide, formula, obligations, rat and witness, and a private tests module at the end behind cfg(test). Then it imports the main types it needs from them.

A mod.rs file is the parent of its directory. The pub mod lines make the children visible to the rest of the crate, and the use lines bring names in for this file's own code.

## The verdict and finding types
Lines: 18-38
Verdict is a plain enum with three variants. Proved carries nothing. Violated carries a counterexample as serde_json::Value and a reason string. Unproved carries a reason and an optional counterexample. An enum whose variants hold different data is Rust's tagged union, and it makes the possible outcomes of a proof explicit.

Finding is a struct with a Proposition, a site string and a Verdict. Both derive Debug and Clone, and Verdict also derives PartialEq so tests can compare them.

## The report types
Lines: 40-96
ProveVerdict has only two cases, Violated and Unproved, because a proved proposition is not reported. It derives serde Serialize and Deserialize with rename_all set to lowercase, and the cfg_attr line derives ts_rs::TS only when the ts-export feature is on, which generates TypeScript types for the same data. Conditional derives let one definition serve two build modes.

ProvedProposition is an enum tagged by a kind field through serde tag. Its variants Row, State and Transition hold names and an expression. The serde rename attribute maps the field trait_name to the key trait, since trait is a Rust keyword. ProveFinding and ProveReport are the serializable structures that program/prove answers. The attribute skip_serializing_if with Option::is_none leaves out an absent counterexample.

```mermaid
classDiagram
class Verdict
class Finding
class ProveFinding
class ProveReport
Finding --> Verdict : holds
ProveReport --> ProveFinding : many
```

## From obligations to findings
Lines: 98-141
Finding::unproved consumes self and returns an Option of ProveFinding. Taking self by value moves the fields, so no clones are needed. It matches the proposition into the serializable form and matches the verdict, returning None early for Proved. The return statement inside a match arm shows that match arms can diverge.

prove_report calls prove and uses filter_map over unproved to keep only the unproved findings. prove asks the obligations function for every obligation of the schema. For each, a verdict is Unproved when the obligation could not be built, and otherwise comes from judge.

## The judge function
Lines: 143-253
judge builds the formula for one obligation and asks the solver. It adds a variable for now, requires it to be positive, and adds non-negativity variables for array length calls. A Translator, from the formula module, turns each assumption into a formula through truthy and the goal through falsy. If any step yields None, the closure overflow gives an Unproved verdict.

The conjunction of all parts goes to decide, which returns an Outcome. Unsat means the goal cannot fail, so the result is Proved. Unknown gives Unproved with the solver's reason. Sat gives a model, which fill_free completes and confirm checks against the evaluator. If the evaluator does not confirm, the verdict is Unproved, with the opaque terms named. If the obligation is inexact, it stays Unproved but keeps the counterexample. Otherwise the verdict is Violated, with a reason that quotes the proposition and the number of assumptions that held.

```mermaid
flowchart LR
A[obligation] --> B[Translator]
B --> C[decide]
C -->|Unsat| D[Proved]
C -->|Sat| E[confirm]
E --> F[Violated or Unproved]
```

## How the rest of the crate uses it
Lines: 255-256
The last lines declare the tests module. Other code calls prove_report for the program/prove answer and prove for orb validate. The obligations, solver, formula and evaluator pieces are defined in the submodules and elsewhere.
