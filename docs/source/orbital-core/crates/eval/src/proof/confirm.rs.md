## What this file is for
Lines: 1-12
This file is the confirmation step of the prover in the eval crate. A solver, defined in the sibling decide module, can answer that a formula has a model, which is a set of values that makes it true. Before such a model is reported as a counterexample, this file replays it through the real evaluator. A counterexample counts only if every assumption evaluates to true and the goal to false. If the evaluator raises an error, nothing is confirmed. So a disagreement between the decision procedure and the evaluator can never show up as a false violation.

The imports show the pieces: Model and ModelValue from the decide module, the BindingContextBuilder and Evaluator from the evaluator, the SExpression tree, and Value and ValueMap from orbital_core_base. The cfg attribute at the top pulls in the std prelude when the std feature is off, which is how a crate supports both modes.

## Turning a model into values
Lines: 14-40
to_value is a match over the four ModelValue variants: Null, Num, Str and Bool. It maps each onto the evaluator's Value type, converting the exact rational number to f64 with to_f64. A match over an enum forces every variant to be handled.

insert_path writes a value at a dotted path inside a nested ValueMap. It borrows the map mutably, splits the path with split_first inside a let-else, and either inserts at the last segment or goes down. The entry call with or_insert_with creates an empty object if the key is missing. If the existing child is not an object it is replaced. The function then recurses with the remaining path. This shows mutable borrowing combined with recursion: each step holds the only mutable reference to its own level.

```mermaid
flowchart LR
A[ModelValue] --> B[to value]
B --> C[insert path]
C --> D[nested ValueMap]
```

## Grouping by binding root
Lines: 42-83
roots takes a Model and returns a BTreeMap from a root name, such as entity, payload or a row, to a nested record. It walks the model's values. A special variable named like an array length is matched with strip_prefix and strip_suffix. If the count is a whole number between 0 and 4096 and the inner name is a plain path, the code builds an array of that many Null elements at that path, using the vec! macro with Value::Null repeated. Anything else with an at sign prefix is split on dots, the first part picks the root, and the rest is inserted with insert_path.

BTreeMap keeps its keys sorted, so the order of roots is stable. The tuple pattern in the if let matches two things at once.

## Confirming and reporting
Lines: 85-132
reads_unresolved is a recursive function that matches an Array expression and checks whether its head is the UNRESOLVED marker from the obligations module, or any child is. This protects against placeholders for values the prover could not model.

confirms returns false at once when the goal or any assumption reads an unresolved value. Otherwise it builds a binding context: each root goes to entity, payload, user or config, and any other name becomes a local. It creates an Evaluator and a closure named holds, which evaluates a guard and turns the Result into an Option with ok. The answer is that all assumptions are Some(true) and the goal is Some(false).

counterexample turns the roots into a JSON map for a diagnostic. It filters out the length roots and now, and strips the double underscore prefix from names. serde_json::to_value serializes each root, and unwrap_or falls back to null instead of failing.

```mermaid
sequenceDiagram
participant P as prover
participant C as confirms
participant E as Evaluator
P->>C: model and goal
C->>E: evaluate guard
E-->>C: true or false
C-->>P: confirmed or not
```

## How the rest of the crate uses it
Lines: 132-132
The parent proof module calls counterexample and confirms from its judge function after the solver returns a model. If confirmation fails, the verdict is Unproved rather than Violated. The Model type, the UNRESOLVED constant and the evaluator are all defined elsewhere.
