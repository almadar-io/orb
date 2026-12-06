## What this file is for
Lines: 1-23
This tiny test file covers tuple types in the type_compat module. It uses use super::star to reach tuple_type_slots, sub, oir_type_kind and set_value_type_compatible, all re-exported by the parent. The convention from the lolo language is that a bracketed list of two or more types, such as [T1, T2], is a tuple, while a single [T] stays an array.

The first test calls tuple_type_slots on several spellings and compares the result with an Option of Vec. It shows that slots are split only at the top level, so [[number], string] has the slots [number] and string, and Map<string, number> is one slot because commas inside angle brackets are nested. A trailing required marker is not part of the type.

```mermaid
flowchart LR
A[tuple_type_slots] --> B[Slot list]
C[sub] --> D[Coercion]
E[set_value_type_compatible] --> D
```

## Tuples in the relation
Lines: 25-74
A tiny helper builds an OirType::Tuple from a vector of items. The second test shows that a tuple relates slot by slot: a tuple of three numbers is a subtype of itself, an array of numbers fits it when the element fits every slot, and a tuple is an array of its slots. A tuple with a string slot does not fit one with a number slot, an array of strings does not fit, and arity must match. oir_type_kind reports array for a tuple.

The third test uses the kind string relation. A declared tuple accepts the kind array, accepts the same tuple, and refuses a string or a tuple with different slot types. It shows set_value_type_compatible parsing tuple text into real tuple types through parse_compat_type.

## Controls and how the crate uses it
Lines: 76-82
The control test checks that [number], Map<string, number>, number and [] are not tuples, so tuple_type_slots returns None. The rule that two slots are needed is implemented in the slot parser itself. This file is compiled only under cfg test and protects the single tuple type parser that every consumer of a type string uses.
