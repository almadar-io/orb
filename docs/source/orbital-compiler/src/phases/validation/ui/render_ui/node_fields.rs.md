## What this file is for
Lines: 1-22
This small module of the render-ui validator answers two questions about a UI node: which entity fields does the node's pattern require, and what simple type is a literal prop value. It uses SExpression from the base crate and a HashSet from the standard library.

is_whole_entity_binding takes a binding string, trims the leading at sign and splits it on dots. It uses an iterator by hand: next gives the first segment, and a second next that returns None means there is no sub path. A binding to the payload or data, or to the bare entity, means the whole entity. A sub field binding is opaque here.

## Finding the bound entity
Lines: 23-90
resolve_node_bound_entity reads the entity key of a node's object. A literal name is used as written, a whole entity binding resolves to the trait's linked entity, a missing key also falls back to the linked entity, and anything else gives None. The lifetime a on both inputs and the output says the returned string slice borrows from one of them. The comment says the inline phase uses the same function, so there is one definition of what a node is bound to.

required_entity_fields_for_node is crate visible. It looks up the pattern in the embedded registry with a let-else, checks that the node is bound to the wanted entity, and then loops over the props schema. For each prop that declares required fields and is present on the node, it adds those names to a HashSet with extend. The set is returned by value, so the caller owns it.

```mermaid
flowchart LR
A[Node object] --> B[resolve_node_bound_entity]
B --> C[required_entity_fields_for_node]
C --> D[HashSet of fields]
```

## Classifying prop values
Lines: 91-114
classify_prop_type maps each SExpression variant to a static string: binding for a string starting with an at sign, string, number, boolean, object or null. An array is the interesting case. An operator call is also an array, so the function asks literal_value_type from the evaluator crate. Some gives the literal type, and None means a computed call, which is labelled binding so the static check defers to the binding resolver. This is exhaustive matching over an enum, and the compiler would refuse the code if a variant were missing.

How the crate uses it: the render-ui validator calls classify_prop_type, and the inline phase calls required_entity_fields_for_node when it merges traits. Both are defined for crate use only and are called from elsewhere.
