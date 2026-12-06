## What this file is for
Lines: 1-34
This module generates the TypeScript mirror of the embed wire. Its output is a single file, kernel-wire.ts, in the TypeScript shell's core package. The ts-rs crate derives type declarations from the Rust wire types, and this file adds what ts-rs cannot know: hand written declarations for types with hand written serde, a visitor that gathers every declaration, and a generator of runtime guards and decoders in TypeScript.

The imports pull the wire types from the parent module, the response types from effects, and the syn based index from serde_index. A cfg not std import of the prelude supports builds without the standard library. The mod native_export line declares a child module in a file of its own, defined elsewhere. The doc comment gives the command that rewrites the file; without the environment variable the test fails when the committed file is stale.

## Hand declared types, the visitor and the roots
Lines: 36-187
The macro declared_by_hand uses macro_rules, Rust's pattern based macros. Given a type, a name, a declaration string and optional dependency types, it expands to a full impl of the ts-rs TS trait for that type. Macro repetition lets the optional dependency list expand to zero or more visit calls. It is used for TraitSnapshot, AwaitingTrait, FrameOp, CanvasTheme and ResolvedMotion, so their TypeScript lives beside the serde they mirror.

Collect is a struct that borrows a Config with a lifetime parameter and holds the seen TypeIds and two BTreeMaps of declarations and Rust names. rust_name_of is generic over T with the bound ?Sized and strips a type_name down to its last segment. Collect implements ts-rs's TypeVisitor: visit is generic over a type that is TS and static, skips already seen types through TypeId, records the declaration, and recurses into dependencies.

collect_all calls visit::<DispatchWire>() and so on for every root wire type. The turbofish names the type parameter because nothing in the arguments could infer it. kernel_wire_ts builds a header, the leaf types from WIRE_LEAVES, every declaration prefixed with export, and the output of wire_checks. Because decls is a BTreeMap, the output order is deterministic, which keeps the staleness test stable.

```mermaid
flowchart LR
A[collect_all] --> B[Collect]
B --> C[kernel_wire_ts]
C --> D[wire_checks]
C --> E[kernel-wire.ts]
```

## Shapes and the type parser
Lines: 189-404
RecField and Shape model a TypeScript type in the reduced form a structural check needs. Shape is an enum with sixteen variants, among them Any, Text, Number, Literal, Array, Object, Record, Union, Both, Named and Applied. Recursive variants hold Box<Shape>, since a type cannot contain itself without indirection of fixed size.

ShapeParser is a hand written recursive descent parser over the text ts-rs prints. new tokenizes a Vec<char>, skipping whitespace and block comments and collecting quoted strings and identifier like runs. Methods peek, next and expect move a cursor. union parses alternatives split by a bar, both parses intersections, primary handles braces, brackets, parentheses, base names, Array, Record, literals and applied generics, and object handles field lists and mapped types. shape_of splits a declaration at the equals sign and asserts nothing is left over.

```mermaid
flowchart LR
A[shape_of] --> B[ShapeParser]
B --> C[union]
C --> D[both]
D --> E[primary]
E --> F[object]
```

## Generics, check expressions and leaf builders
Lines: 406-542
parameters_of reads type parameters such as T and E from a declaration head. substituted rewrites a Shape, replacing named parameters with bound shapes, using an exhaustive match so a new variant forces an update.

check_expr produces a TypeScript boolean expression, as a String, that holds when a value has a given shape. It emits typeof tests for primitives, every over arrays, length tests for tuples, key by key tests for objects, and or and and chains for unions and intersections. A named declared type calls a generated checkName function and records the name in a used list, which is how the set of needed functions grows. An undeclared name goes through leaf_builder, the single table mapping leaf names such as JsonValue, EntityRow and EventId to TypeScript builder calls; an unknown leaf panics. describe renders a shape in words for error messages.

## Unions, integers and annotation
Lines: 544-645
record_of reads the fields of a plain or strict object shape. discriminator finds the key that every variant of a union fixes to a literal, using iterator adapters (filter, map, find, all) and Option's question mark. It lets the decoder choose a variant by tag.

int_range and is_int_type map Rust integer names to the numeric ranges a TypeScript decoder enforces, with the safe integer limit standing in for the 64 and 128 bit types. type_args pulls generic arguments out of a syn path segment. annotate takes a printed Shape and the syn Type it came from and restores the integer detail ts-rs erased, looking through Option, Box, Vec, sets and maps with a match on the type name and the shape together. is_option answers whether a type is an Option.

## The Strict decoder, from serde to shape
Lines: 647-795
Strict holds borrowed maps of declarations, Rust names and the serde index, plus a RefCell around a map of fallbacks. RefCell gives interior mutability: methods take &self yet can record a fallback through borrow_mut, with the borrow rules checked at run time.

shape looks up the Rust type behind a declared name and combines the printed shape with the serde info. A single definition goes to apply; several definitions or none fall back to the printed shape and record why. apply matches the pair of TypeInfo and Shape: a struct becomes a Record with the deny flag, a tagged enum becomes a union of variants, and a plain string enum stays as printed. variant reads the tag literal, finds the serde variant with that tag and builds its fields. field decides each default: none when optional, a computed default when skippable or defaulted, null for a bare Option, and a panic for default functions the generator cannot evaluate. default_of maps a Rust type to a TypeScript default value.

```mermaid
sequenceDiagram
Strict->>serde_index: look up Rust name
serde_index->>Strict: TypeInfo
Strict->>Strict: apply with printed Shape
Strict->>Strict: field defaults
```

## Building decoder expressions
Lines: 797-906
leaf forwards to leaf_builder. build produces a TypeScript expression that decodes a value at a path and throws naming the failing path. Each Shape variant maps to a helper call: any, str, num, int with its range, bool, nul, lit, list, dict, tuple and obj. For objects it adds spread entries for optional keys and a default expression for defaulted ones, and passes a list of known keys when the type denies unknown fields. Applied generics are substituted and built again. build_union handles all literal unions with oneOf, nullable unions with a null test, tagged unions with a discriminator chain that ends in an unknown tag failure, and any other union with a chain of check_expr tests. The allow attribute for too_many_arguments acknowledges the long parameter list.

## The TypeScript helper library
Lines: 908-1066
BUILD_HELPERS is a raw string literal, r followed by hash quotes, so the TypeScript inside needs no escaping. It defines miss, unknownTag, a KernelWireError class, and fail, which throws. accepts runs a builder and reports whether it threw that error. The helpers any, str, num, int, bool, nul, lit, oneOf, rec, entityRow, namespacedEffectName, serverBatchSummary, rawUserClaims, list, dict, tuple and obj each validate one kind of value and return it typed or throw with a path. GUARDED is a slice of names: the wire types a host receives or posts as JSON, each of which gets an exported guard and decoder.

## wire_checks and the tests
Lines: 1068-1362
wire_checks ties the parts together. It builds a Strict, then works through a growing list of used names with a while loop, building a decoder for each and discovering more names as it goes, and does the same for check functions. It sorts both lists, writes the helpers, the check and build functions, and for each root an exported isName guard and decodeName function.

committed_path joins CARGO_MANIFEST_DIR with the TypeScript shell path. The tests then guard the generator. kernel_wire_ts_is_current either writes the file when KERNEL_WIRE_TS_WRITE is 1 or compares it with the committed copy. every_wire_type_is_declared, every_guarded_wire_type_has_an_exported_guard and the decoder test check that names appear in the output, each with a control assertion. strict_of builds a Strict from a source snippet, using Box::leak to obtain static references. Further tests check integer ranges, the NonZeroUsize range, unknown field denial, defaults, a should_panic test for default functions, and string enums. The last test pins the exact list of types decoded by printed shape alone. The rest of the crate sees this file only through its tests and the generated TypeScript that hosts import.

```mermaid
flowchart LR
A[GUARDED] --> B[wire_checks]
B --> C[check functions]
B --> D[build functions]
B --> E[is and decode]
```
