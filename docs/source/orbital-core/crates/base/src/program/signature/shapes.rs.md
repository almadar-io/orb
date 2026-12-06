## What this file is for
Lines: 1-8
This file is part of the signature module in the base crate. Its job is type agreement, and the joins of lists, tuples and structs: when an operator's type variable is bound by several arguments, the checker has to decide whether two types agree and what single type they share. Everything is a free function, almost all marked pub(super), so only the signature module and its children see them. The types OirType, OirField, OperatorTypeRef, CallBindings, Mode and Known are defined elsewhere and arrive through use super::star.

agrees is the simplest: two types agree when one is a subtype of the other in either direction, using sub from the type_compat module. Because sub returns an Option, is_some turns it into a yes or no.

```mermaid
flowchart LR
A[agrees] --> B[sub]
C[fits] --> D[sub_with_named]
C --> E[unwraps]
```

## Whether a value fits
Lines: 9-62
fits decides whether an actual type may be handed where an expected one is declared. It takes a Mode, an enum with at least Runtime and Proof, compared with != and ==, which works because Mode derives equality elsewhere. The rules run as early returns: outside runtime mode an optional value is refused where a present one is declared, and in proof mode a plain string is refused where a date is declared. Then two flags allow dates and semantic strings such as Email, Url, Uuid or a Reference to count as strings at rest. The final expression chains the flags with the short-circuit operators and falls back on sub_with_named, which receives a closure that looks named types up in the bindings.

The private helper unwraps recurses through a Coercion, defined in type_compat, and answers true when a coercion drops an absence. is_record asks whether a Known value is a record, with a match over the Known enum variants Type, RecordWithNulls, EmptyList, Absent and Void.

## Formal types that demand or bind
Lines: 64-108
demands_type says whether a declared formal type needs the value to be shown to have a type. Primitives that are checkable or one of a few named geometry names demand it, structural kinds demand it, and a union demands it only when all members do. Note the use of all and is_some_and with a function path as the argument, so demands_type is passed itself as a closure.

binds_variable asks whether a formal mentions a type variable. It uses let else to return false early unless the formal is Tagged, then recurses through arrays, tuples, maps, unions, objects, bindings and sexprs. variables_in later in the file is the collecting twin, pushing every variable name into a mutable Vec passed by mutable reference.

## Joining list shapes
Lines: 110-280
shared_tuple joins tuples of one length position by position and replaces a differing slot with absent_slot, defined elsewhere. It keeps a mutable Option and matches on a mutable reference to it with guards.

merge_list_shapes joins two list-shaped types. It handles the empty list, shared tuples, a common element type through the local closure element_of, nested arrays by recursion, and finally joined_tuples. fill_empty_list_slots takes a prior type and an actual type and returns Some only when it replaced an empty list slot with something more specific; it recurses through Struct, Array, Optional and Tuple using changed flags and then_some. joined_tuples joins tuples of any length, so that the op tuples of a persist batch become one list, and is_empty_list recognizes the empty list literal.

```mermaid
flowchart LR
A[merge_list_shapes] --> B[shared_tuple]
A --> C[joined_tuples]
D[fill_empty_list_slots] --> E[is_empty_list]
```

## Struct joins
Lines: 306-448
has_typed_additional and is_typed_record_join detect structs that carry a typed additional member. join_struct_member_types takes a Vec of types and returns the one type they share: types differing only in optionality collapse, arrays join through try_fold, and otherwise the result is a Union whose variants are named by index. unify_structs builds one struct carrying every field of every input, marks a field required only when every input requires it, and joins each field's member types.

widened_items and the private widened function pick, for each position, the wider of two types: if one is a subtype of the other it wins, structs widen field by field with fields missing from one side becoming optional, and arrays and optionals recurse. The collect into Option of Vec stops at the first None.

## How the crate uses it
Lines: 448-448
resolve.rs calls unify_structs, join_struct_member_types and has_typed_additional when it resolves array, field and merge kinds. The argument checker in the signature module uses fits, demands_type and binds_variable to accept or reject arguments and to learn variable bindings.
