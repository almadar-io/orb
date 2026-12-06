## What this file is for
Lines: 1-13
This file computes, for readers that generate typed code, the declared model that each record literal in an emit payload is built as. The module comment says the answer is keyed by the node's path, in the same path scheme as the expression types module, and that the model is either a declared alias name, a union alias with an arm name written as Union.Arm, or an enum name for a closed string field. A union arm is the first arm the literal fits.

It is a public module of the validation crate, used by native source renderers rather than by the validator itself. The imports bring in schema types, split_to_pascal_case for building enum names, recognized_call_head from the evaluator's lowering module and BTreeMap, which keeps output in sorted order.

## The two public entry points
Lines: 14-62
expected_types takes the schema and returns a BTreeMap from path to model name. It walks every orbital and every inline trait through let-else, builds a map of emit event names to payload field slices with flat_map and filter_map, and finds the linked entity by chaining the orbital entity with its auxiliary entities using std::iter::once and chain. A Walker struct is built from those borrowed values and visits every effect of every transition with a path in the form orbitals[i].traits[j].stateMachine.transitions[k].effects[m].

expected_models returns each declared record alias with its member names in sorted order. It chains the orbital types with the program types, skips a union alias, which has one nameless member, and sorts the names. The matches macro with a slice pattern recognises that single nameless member.

```mermaid
flowchart LR
A[expected_types] --> B[Walker]
B --> C[BTreeMap path to model]
D[expected_models] --> E[record alias names]
```

## The Walker and path pieces
Lines: 64-139
Walker is a struct with three borrowed fields and a lifetime parameter: the schema, the emit map and the optional entity. piece names the path suffix for the position of an item under a head word, using a match on a tuple with range patterns such as 2.. for when and let bodies.

The node method is a recursive match on an SExpression. For an emit form it finds the declared payload of the event and, when the third item is an object literal, walks its members against the declared fields. For a set to an entity field with closed values and a literal string, it records an enum name built from the entity name and the Pascal case field name. For a let it walks binding values and body items, and for any other call head or plain array it recurses into each item with the right path suffix. Objects recurse by key. Everything else is a leaf.

## Members, values and aliases
Lines: 141-242
members compares the keys of a record literal with the declared members of its record. It takes an iterator of key and value pairs as impl Iterator, with a lifetime on the values. A closed string literal in a model field is recorded as an enum name. Other values go to the value method, and keys with no declared field are walked for nested emits.

value handles a position of one field. It finds the alias through projected_from and decides if the field is a list by looking at the type text. An object literal for a union alias picks the first arm that the fits function accepts and records Alias.Arm, then walks the arm's members. A plain record alias records its name. A whole payload reference passed into a record field is that record's model. A list literal walks each entry against the item field. alias searches orbital and program types by name.

string_of, is_literal and fits are small functions. fits checks that the literal sets no key the arm lacks, sets every required key, and uses only declared closed values for string literals.

```mermaid
sequenceDiagram
participant N as node
participant M as members
participant V as value
N->>M: emit literal and fields
M->>V: value in a field position
V->>M: arm members
```

## Tests and use
Lines: 244-331
The test fixture ladder builds a schema with a union alias Matched with two arms, a record Tag and a record Pair, an entity with a closed status field, and a trait whose emit declares those fields. The tests check that a tagged literal picks its arm and a list literal names each item, that a literal that fits no arm names no model, that a nested emit keeps its path, that closed string literals name their enum, and that a whole payload names its record. expected_models is checked to list names in sorted order and to skip unions.

A caller outside the validator, the native renderers, uses expected_types and expected_models to emit typed values.
