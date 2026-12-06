## What this file is for
Lines: 1-56
This module generates the Swift and Kotlin mirrors of the embed wire, the way its parent generates TypeScript. It is a child module of ts_export, so it reuses that parent's Strict decoder view, collect_all, record_of, shape_of, annotate and Shape. Output goes to the iOS SwiftUI bridge and the Android Compose bridge. A model throws on a payload that is not its shape, and nothing defaults a missing field.

The imports show the layering: super::super reaches serde_index for the flat index and index, and super reaches the parent. NATIVE_ROOTS lists the wire types the native bridges decode, and every type reachable from one is generated too. OPAQUE lists types a native model does not unfold, because a union of tuples or a recursive union cannot become a struct; those become an opaque JSON value.

Ty is the small native type language: Text, Int with its Rust name, Double, Bool, Json, Named, and the wrappers Opt, List, Map and Tuple. It derives PartialEq and Clone, and Opt, List and Map hold Box<Ty> for the recursion. Decl is an enum of three declaration forms: Struct, Enum of string values, and Flat with its own fields plus flattened fields. Model gathers the declarations, the tuples and the opaque names used.

```mermaid
classDiagram
Model --> Decl : decls
Decl --> Ty : fields
Ty --> Ty : wraps
```

## The resolver
Lines: 58-201
leaf maps leaf names such as JsonValue and EntityRow to Json and the identifier types to Text, returning an Option. Resolver holds borrowed references with lifetime a to a Strict, the flat index and the opaque list, plus the Model it is building and a work queue.

named resolves a name: leaf first, then opaque names, which are recorded and become Json, then a declared wire type, which is pushed on the queue once and returned as Named. An assert with a message refuses unknown names. ty converts a Shape into a Ty with a match, turning arrays, maps and tuples (only two to four items allowed) into their wrappers. A union drops Null to decide nullability, accepts a single remaining type or an all Json union, and panics on any other mix. fields turns an object shape into name and Ty pairs, wrapping optional keys in Opt. flat handles structs with serde flatten: it reads the printed object, finds each own serde field in it, restores integer widths with annotate, and looks up the Rust to TypeScript name of each flattened type. decl chooses Flat, a string Enum or a Struct, and panics with advice to add the name to OPAQUE. resolve is the driver: a while loop over the queue, where each declaration can add more names.

```mermaid
flowchart LR
A[resolve] --> B[queue]
B --> C[decl]
C --> D[ty]
D --> E[named]
E --> B
```

## Names, keywords and type mapping
Lines: 203-327
type_label and tuple_name build stable names for tuple types out of their parts, such as TupleStringString. identifier turns a wire word with dashes, dollar signs, dots or slashes into a camelCase identifier and panics on anything else. enum_cases pairs each identifier with its raw wire value and asserts no two collide, using a BTreeSet to count distinct names.

SWIFT_KEYWORDS and KOTLIN_KEYWORDS list reserved words. name_in requires the key to already be an identifier and wraps it in backticks when it is a keyword. swift_int and kotlin_int map Rust integer widths to native types, with unsigned 64 bit mapping to UInt64 in Swift and Long in Kotlin. swift_ty and kotlin_ty render a Ty as native source text by match, where Named becomes the name prefixed with Kernel, Opt adds a question mark and List and Map use each language's collection syntax. TUPLE_SLOTS names up to four positions.

## The Swift generator
Lines: 329-420
swift writes a header and then one Codable type per tuple and declaration. Strings are built with push_str and format!, and the macro interpolates names into Swift source. A tuple becomes a struct with an init, a decoder that reads an unkeyed container and throws if the count differs, and an encoder. An Enum becomes an enum with String raw values. A Struct becomes a struct where optional fields are var with a nil default and others are let, so Swift's synthesized decoding applies. A Flat struct gets explicit CodingKeys and a hand written init(from decoder:) that decodes each own field, using decodeIfPresent for optional ones, and then decodes each flattened type from the same decoder.

## The Kotlin generator
Lines: 422-498
kotlin does the same for kotlinx.serialization. Tuples become a data class with a custom KSerializer object that reads a JsonArray and checks its size. Enums become enum classes with SerialName annotations, where dollar signs are escaped because Kotlin strings interpolate them. Structs become data classes with Serializable, optional fields defaulting to null. Flat structs get a custom serializer that decodes each own field from the JsonObject, throws when a required key is missing, decodes flattened types from the whole node, and refuses to serialize because these models are only read from the kernel.

## Generation, freshness tests and unit tests
Lines: 500-652
model_of resolves the native roots. generated builds the Strict view exactly as the parent does, asserts every OPAQUE name was actually reached, and returns both source texts as a tuple. committed_path and the two path constants locate the Swift and Kotlin files in the sibling shell repositories. is_current either writes the file when KERNEL_WIRE_NATIVE_WRITE is 1 or compares it to the committed copy, and treats a missing file as fine only when the whole shell directory is absent.

The remaining tests use model_of_source, which leaks boxes to get static references and builds a Strict from a source snippet. They check that every root has a model, integer widths survive, enum wire spelling is kept, dollars are escaped only in Kotlin, a pair needs exactly two items, flattened structs decode from the same object, optional keys can be absent while required keys never default, and two should_panic tests confirm loud refusals. The rest of the crate does not call this module; it exists for the test run that regenerates the native bridge files.
