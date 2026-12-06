## What this file is for
Lines: 1-62

This module owns one traversal: turning an OirType, the intermediate representation's type, into a type in a target language. Each language shell used to hand-write its own recursive match over OirType, and those copies drifted apart. Here the walk is written once, in render_type, and each backend supplies only the leaves and the steps that combine already-rendered children, through a trait called TargetTypeRenderer.

The file sits in orbital-core, not in a shell, so the shells can implement the trait without depending on the compiler. Adding a variant to OirType makes the walk fail to compile until every backend decides what to do with it, which is the anti-drift property the header describes.

TypeMappingClass is a small Copy enum with three variants: Faithful, Widening and Lossy. It records how well a rendered target type carries the original type. It derives Debug, Clone, Copy, PartialEq and Eq, which lets it be compared and copied freely. Its meet method returns the weaker of two classes, using a match on a tuple with or-patterns: Lossy wins, then Widening, else Faithful. A map is as faithful as its worst part.

file_value_fields returns the canonical struct shape of an uploaded file as a Vec of OirField: name, url, mimeType and sizeBytes.

```mermaid
flowchart LR
A[render_type] --> B[TargetTypeRenderer]
C[classify_type] --> B
B --> D[TypeMappingClass]
E[HoistedTypeNames] --> A
```

## Leaf methods of the trait
Lines: 64-175

TargetTypeRenderer is a trait with an associated type, Out. The associated type lets a backend choose its own output: a String for TypeScript or Python, a token stream for Rust. An associated type is a type slot that each implementor fills in, and the trait methods name it as Self::Out.

The leaf methods take a shared borrow of self and return Self::Out. Methods without a body, such as string, number, integer, boolean, date, json, row, enum_ty, trait_ref and sexpr, are required. Methods with a body are provided defaults that an implementor may override. datetime defaults to date, the semantic string types such as email, url, phone, uuid, image and bytes default to the string rendering, money defaults to number, and file defaults to struct_ty over file_value_fields. node, orbital_value, behavior_value, type_ref, type_var and union_ty fall back to json. Default methods calling other trait methods is the template method idea: one required leaf unlocks many derived ones.

## Combine and classify methods
Lines: 176-395

The combine methods take the child's raw OirType together with its rendered form, so a backend can look at the child's shape. array, map, optional and struct_ty are required. tuple has a default that renders a same-slot tuple as an array of the slot type and a mixed one as an array of json. It uses a match guard with all to compare slots.

The rest of the trait is a classification twin for every render method, named classify_string, classify_number and so on, returning TypeMappingClass. The comments explain the design: the required twins have no default, so a shell cannot override a rendering and silently keep a stale classification. The provided twins mirror the provided render defaults: the semantic string domains and money classify as Widening, and arms that default to json classify as json does, usually Lossy. The let underscore self lines silence an unused parameter warning.

```mermaid
classDiagram
TargetTypeRenderer <|-- TagRenderer
TargetTypeRenderer <|-- MinimalRenderer
TargetTypeRenderer --> TypeMappingClass : classify
```

## Hoisted names, render_type and decode_order
Lines: 397-522

HoistedTypeNames picks names for declarations a backend hoists out of inline field types. It holds two interior-mutable collections: a RefCell over a BTreeSet of taken names and a RefCell over a BTreeMap from owner and key to the assigned name. RefCell moves the borrow check from compile time to run time, so methods can take only a shared reference to self yet still record state. suffixed builds owner plus suffix, appends a counter from 2 until the name is free, and remembers the answer so the same position always gets the same name. child calls it with a Pascal case form of the field name from str_utils.

render_type is generic over R with bounds TargetTypeRenderer and a relaxed size bound, written question mark Sized, which lets it accept a trait object. It matches every OirType variant and calls the matching renderer method. For recursive variants it renders children first, passing None for the sidecar, so the enum_values list applies only at the field position. The Enum arm decodes literal union members through type_compat when no sidecar is given, using then, flatten and or.

decode_order reorders union arms so a record arm with more fields comes before one with fewer, because a decoder taking the first fit would otherwise read a larger record as a smaller one. It uses a closure, a filter, sort_by_key with Reverse, and a map that takes sorted records in turn.

## classify_type
Lines: 524-587

classify_type is the twin walker. Its match is arm for arm the same as render_type, and each arm calls the classify method of the renderer. The comment states the reason: a rendered type and its class must never come from different traversals. Container arms classify children first and pass the result to classify_array, classify_tuple, classify_map or classify_optional.

## Test renderers
Lines: 589-900

The tests module defines two implementors. TagRenderer is a String renderer that tags each node with its kind, such as array in angle brackets, so tests can see which method each variant reached. MinimalRenderer implements only the required methods, which proves the provided defaults for reference and classify_reference compile and behave as documented. Both write classify methods that return Faithful for leaves and Lossy for json, with containers passing the inner class or using meet.

The first test pins the hoisted name rules: a declared name is avoided, the same position gets the same name, another position that collides gets the next counter, and a free name is unchanged. Further tests check that reference defaults to the string leaf and that row dispatches to row rather than reference.

## Leaf and recursive dispatch tests
Lines: 901-925

The leaf test shows each OirType reaching its matching method, with DateTime using the date default and Node using the json default. The recursion test checks that arrays, maps and optionals compose their children, using a struct literal to build a nested Optional that the constructor would have flattened.

## Sidecar and struct tests
Lines: 927-982

The sidecar test shows that enum_values reaches a String or Enum leaf at the field position but is dropped inside an array. The struct test shows that the backend owns per-field sidecars by calling render_type for each field. The open struct test shows that an additional type is kept and that classification recurses into it, so a struct whose extra type holds a mixed tuple classifies Lossy.

## How the crate uses it
Lines: 985-993

The last test checks that an encoded literal union name reaches a renderer as closed members. The shells, which are defined in other crates, implement TargetTypeRenderer and call render_type and classify_type. Nothing here depends on a particular language, which is why the module lives in orbital-core.
