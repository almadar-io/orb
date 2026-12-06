## What this file is for
Lines: 1-30
This file is one large impl block for SExpression, the tree type that holds every guard, effect and render node of an Orbital program. The type itself is defined in the parent sexpr module, which the file pulls in with a glob import (use super::*). Here live the constructors, the accessors that answer questions about a node, and the rewrites that produce a new tree.

The first three functions are small constructors: string, object and array. Each wraps its payload in Shared, a reference-counted handle defined elsewhere in the crate. The string constructor takes impl Into of Shared String, an argument-position generic that lets callers pass a plain String or an already shared one.

The unshared method returns a copy in which every list and object owns its storage. It calls rewrite_with with reuse turned off. The error type is Infallible, so the Err arm is matched with an empty match on the never value, which the compiler accepts because Infallible has no variants.

```mermaid
flowchart LR
A[Constructors] --> B[SExpression]
C[unshared] --> D[rewrite_with]
E[try_rewrite] --> D
D --> B
```

## Rewriting a tree without recursion
Lines: 31-126
try_rewrite is the public rewrite. It takes two closures, enter and exit, both generic over a caller chosen error type E. enter runs on each node before its children and answers with RewriteVisit, either Descend or Keep. exit runs after the children are rewritten and returns the replacement node. A closure bound such as impl FnMut lets the caller pass state-carrying closures that are called many times.

rewrite_with does the work with an explicit stack instead of recursion, so a very deep tree is limited by heap size rather than the thread stack. frames is a Vec of RewriteFrame values, an enum defined elsewhere with Enter, Array and Object variants. done is a second Vec that collects finished children. When an Array or Object frame is popped, the last len entries of done are cut off with split_off and become that node's children.

The reuse flag is a sharing optimisation. If every rewritten child is the same node as before, judged by same_node, the original shared node is cloned (a cheap pointer copy) instead of building a new one. same_node compares scalars by value, with numbers compared by their bit pattern, and compares strings, arrays and objects by pointer through Shared::ptr_eq. That is why unshared passes false: it wants fresh allocations.

any_string answers whether any string in the tree satisfies a predicate. It walks with a pending stack and returns early, and matching on all six variants keeps the match exhaustive without a wildcard.

```mermaid
stateDiagram-v2
[*] --> Enter
Enter --> Keep : enter says Keep
Enter --> Children : array or object
Enter --> Exit : leaf
Children --> Exit : children done
Keep --> [*]
Exit --> [*]
```

## Serialisation and shape accessors
Lines: 127-262
is_null and to_canonical_json come first. The canonical form sorts object keys before inserting them into a serde_json map. The doc comment explains why: the object type is backed by a HashMap whose iteration order changes per process, and generated source must be byte stable. Numbers that cannot be represented, such as NaN, become JSON null.

normalize_fn_shapes takes &mut self and rewrites the flat lambda form fn p1 p2 body into the grouped form fn, a list of params, body. It recurses into children first, then checks the flat shape with matches! and a slice pattern guard, and uses pop and drain to move the parts. It is idempotent, so running it twice changes nothing.

The as_ methods are the usual Rust pattern of returning Option from a match. as_bool follows the language truthiness table: null, zero, the empty string and empty containers are false. as_number also coerces booleans and parses strings. as_str, as_shared_str, as_array and as_object borrow from the node, so their lifetimes are tied to self by elision. is_binding recognises strings that start with an at sign.

## Mapped children, conditionals and value leaves
Lines: 263-509
as_mapped_children recognises the array/map tuple used to render a collection in a children position. It uses let-else to bail out early and returns a borrowed MappedChildren struct, defined elsewhere, with a lifetime parameter so it points into the original tree. as_conditional_node does the same for an if node with three or four elements and returns a ConditionalNode.

value_leaves asks where a value can come from. It takes a ValueWalk, a struct from elsewhere that holds a lookup function over the operator registry. An operator that declares return semantics names which arguments flow into its result. Anything undeclared is an opaque leaf. value_source_slots, declared_knob_literal, sequential_bindings and collect_value_leaves implement this. The helper plan_value_sources is defined outside this file. ValueSlot is either an argument index or a lambda body index.

passthrough_arg finds the one argument a call passes through unchanged when its semantics string starts with identity-of-arg. lambda_body and is_lambda_form are pub(super) helpers, visible only inside the parent module. value_leaves_mut is the mutable twin. Because a mutable borrow cannot be split casually, it first computes the plan from a shared reborrow of self, then iterates arr[1..] with iter_mut and finds the matching slot for each argument.

```mermaid
flowchart LR
A[value_leaves] --> B[collect_value_leaves]
B --> C[plan_value_sources]
B --> D[declared_knob_literal]
C --> E[ValueSlot]
```

## Call helpers and static truth
Lines: 510-675
binding_path, is_call, operator and arguments are the basic reads of a call node: an array whose first element is a string. They return borrowed slices and strs.

is_statically_false and is_statically_true decide, without running anything, whether an expression is provably falsy or truthy. They match on the variant and, for arrays, on the operator name: and, or, not, validate/required, and the equality operators on two literals. The methods are mutual duals and deliberately conservative, so an undecidable expression answers false for both. The doc comments say the truthiness table matches the evaluator's own, so the runtime and the static check cannot disagree. required_literal and is_literal are small private helpers; a string starting with an at sign is a binding and not a literal.

collect_entity_reads gathers every entity field a node reads into a HashSet, skipping the target of a set call because that is a write. The path is split at a dot or open bracket to get the root field.

## Entity field references and how the crate uses this file
Lines: 676-739
collect_entity_field_refs walks the tree once and fills two collections passed in as mutable references: referenced_fields, mapping a field to the first event that referenced it, and set_fields, the fields that a set call writes. The runtime-managed fields id, createdAt and updatedAt are skipped as references. The entry API, entry with or_insert_with, keeps the first reference.

The doc comment names two users: the lolo lowerer and the post-inline compiler validator, which share this one walker for the rule that every read must have a setter. Other parts of the crate, defined elsewhere, use the rewrite, the value leaves and the static truth methods for validation and code generation. This file only adds methods, so nothing in it is a separate type.
