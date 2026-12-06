## What this file is for
Lines: 1-40
walk.rs holds the types and the planning logic that drive a walk over a value expression. A value walk answers one question: where can the result of an expression come from. The file sits in the sexpr module of the schema code and is pulled in alongside methods.rs, which implements the walk methods on SExpression.

OperatorReturn is a small Copy struct that carries the two facts the walk needs from the operator registry: an optional static string naming the declared return semantics, and a flag saying the operator returns a function. The comment explains that the registry lives downstream, so the caller provides the lookup. OperatorLookup is a type alias for a reference to a dyn Fn trait object with a lifetime parameter. A trait object lets the walk call any closure or function without being generic over it.

ValueWalk bundles that lookup with a skip_dead_branches flag. It derives Clone and Copy, which is allowed because it holds only a shared reference and a bool. Its doc comment lists each declared kind, and says an undeclared operator is an opaque leaf so nothing is guessed.

```mermaid
flowchart LR
A[OperatorReturn] --> B[OperatorLookup]
B --> C[ValueWalk]
C --> D[plan_value_sources]
```

## Let bindings and value slots
Lines: 41-88
SequentialBindings describes the canonical let form: a list of bindings plus a body. Each binding is a tuple of a borrowed name, a borrowed initializer, and an optional declared shape text. The struct has a lifetime parameter, so it only borrows from the expression it was read from and never copies it.

from_args builds it from an argument slice. It uses the question mark operator on Option throughout, a slice pattern in a match to accept either two or three element bindings, and collect into Option so that one malformed binding makes the whole result None.

ValueSlot is a Copy enum with two variants: Arg for an argument index, and LambdaBody for the body of a lambda at that index. Its arg method is pub(super), visible only within the parent module, and returns the index either way.

## Declared kinds and the planner
Lines: 89-180
ValueSourceSlots is an enum with one variant per way an operator's result is drawn from its arguments: Branches, Args, Last, LambdaResult and Listed. It derives Serialize and Deserialize with an internal tag and camelCase names, so it can be carried by the operator table as data. The doc says a drift test pins the table to this single derivation.

of_semantics maps a semantics string to a variant. The fixed names are matched directly, and the identity-of-arg and union-of-args forms with a list in angle brackets are parsed by stripping a prefix and a suffix, splitting on commas and parsing each number. Any failure collapses to None through collect into Option.

apply turns a kind into concrete slots for a call with a given argument count. Branches skips the condition, and also the first branch when dead branches are skipped and the condition is statically false. LambdaResult searches from the end for the last lambda argument using a closure passed as impl Fn. Listed returns None when an index is out of range. An empty result counts as no plan, except for Branches.

plan_value_sources is the one function that joins a call to a plan: it looks up the operator, reads its semantics, parses the kind and applies it. Each step uses the question mark on Option so an unknown operator yields None, meaning opaque.

```mermaid
stateDiagram-v2
[*] --> Lookup
Lookup --> Opaque : undeclared
Lookup --> Parse : has semantics
Parse --> Opaque : unknown kind
Parse --> Apply : kind found
Apply --> Slots : arguments present
Apply --> Opaque : argument missing
```

## Recognised render shapes and how the crate uses them
Lines: 181-206
MappedChildren and ConditionalNode are borrowed views produced by as_mapped_children and as_conditional_node in methods.rs. MappedChildren exposes the collection expression, the lambda parameter names and the per-item node. ConditionalNode exposes the then node and an optional else node, and deliberately hides the condition, because it is a value expression checked elsewhere.

Both types derive Debug and carry a lifetime parameter, so they hold references into the tree and cannot outlive it. The methods in methods.rs consume all of these items: value_leaves, passthrough_arg and value_leaves_mut use plan_value_sources, and the compiler's validators and the codegen backends, defined in other crates, use the views.
