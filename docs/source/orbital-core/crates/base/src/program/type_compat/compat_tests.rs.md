## What this file is for
Lines: 1-30
This test file pins the behavior of the type_compat module. Its comments say the first half fixes the legacy string level acceptance set as booleans, so the wrapper provably preserves the predicate every call site relied on, and the second half pins each acceptance to its exact Coercion witness, so remaining leniency is enumerated here and not implicit.

The imports show a few Rust idioms. It imports specific items from super, brings OirType into scope and also does a glob import of OirType::star, so test code can write String, Number or Array without a prefix. A type alias C stands for Coercion to shorten the expected values. The first tests check that equal kind strings and the required marker are accepted, and that the word any, or json, is not a type: any pairing with it is refused, while a declared type still accepts itself.

```mermaid
flowchart LR
A[set_value_type_compatible] --> B[parse_compat_type]
A --> C[sub_compat]
D[sub] --> E[Coercion witness]
```

## String level acceptance
Lines: 32-94
The date family accepts a string and never a number, and timestamp does not cross accept the date or datetime names. Entity and named types accept an object or a string, but not a number, and distinct named types do not inter assign. Reverse directions are rejected. Arrays are compatible across elements in kind strings, so [Foo] and [Bar] relate, and a node accepts an array of pattern trees.

oir_type_satisfies_field keeps the inferred element type: a concrete array of strings fits [string], an array of numbers does not, an array with unknown elements fits, and a nullable outer container needs refinement. Unknown inferred types never reject, which is the leniency of is_unknowable.

## Structured siblings and families
Lines: 96-250
The tests for oir_type_satisfies and oir_type_accepts_kind show they mirror the string wrapper with the declared side as a real OirType. A Reference declared side takes a row or an id string, and Money and File take their marker spellings. compat_kind_oir round trips the older vocabulary, and a spelling nothing declares gives the erased type.

Further tests cover the object, json and map family, where json is not a type and a raw Map tag also accepts a string, a tagged union declaration that takes an object and no primitive, scalar as an unknown name that accepts only itself, and raw int and float as identity only kinds. Bytes is not implicitly a string in either direction, checked through sub, which returns an Option of Coercion, and through oir_type_kind.

## Semantic strings, nodes and contradictions
Lines: 252-396
Semantic refinements are tested: email, url, phone, uuid and image accept a string, domains do not inter assign, and a semantic value widens to a string by an owner ruling. Money accepts a number one way, and file accepts an object but not a string. A node accepts scalars and objects but not json.

Then the relation itself is pinned. sub shows identity and numeric widening: Integer widens to Number with the IntegerNumber witness while the reverse is refused, Money and Number are mutually compatible, and Integer widens to Money. The optional tests show Wrap and Unwrap witnesses, including nested widening, and that an optional number does not fit a string. The string kind family shows Enum and Trait erase to a string, semantic types Refine, and domains do not inter assign. assert_eq on Option of Coercion works because Coercion derives PartialEq and Debug.

## Call keys and message keys
Lines: 398-458
These tests show nominal types. A bare string assigns to a CallKey only as an Explicit coercion, so assignable is false but castable is true, while a CallKey widens to a string by identity. A number never converts. oir_type_satisfies agrees, and the kind string spelling set_value_type_compatible rejects callkey to string in one direction. A MessageKey has no cast at all: only a literal knob value or a MessageKey value is one. An optional or listed call key slot still needs the cast, shown with the array constructor and the assignable function.

```mermaid
stateDiagram-v2
[*] --> String
String --> CallKey : Explicit cast only
CallKey --> String : Identity
String --> MessageKey : never
```

## Dates, unions and families
Lines: 460-616
The date family tests show a string widens to Date or DateTime, numbers and money do not, Date and DateTime do not convert to each other, and an Instant widens to a DateTime but a DateTime is not an Instant. A primitive union takes its member kinds and nothing else, while a tagged union of structs takes no primitive. The object and json family is mutually compatible by Erase, but an SExpr does not leak into string or array slots. An atom, a list of program data, a tuple of program data, the empty list, an options object and an optional string are all SExpr by sub, while a list holding a date is not.

## Arrays, references, rows and nodes
Lines: 618-757
The array tests show that identical arrays are Identity by the top level shortcut, coercible elements lift the element witness through Coercion::Element, and incompatible elements reject outright. Reference tests show a row fits with from_id false, a string or enum fits with from_id true, distinct references do not inter assign, and a relation read fits a string as an Erase by an owner ruling. A Row is object family: it erases into shapeless destinations, a reference takes a loaded row, but a Row is not an id and an id is not a Row.

A semantic domain widens to a string but never back unchecked, shown with a loop over five domains. Node renders any scalar as a ScalarToNode widening and erases rows and arrays, while an expression is not renderable. The file is compiled only for tests and, with the other test modules, locks down the decision table implemented by relation.rs and compat_type.rs.
