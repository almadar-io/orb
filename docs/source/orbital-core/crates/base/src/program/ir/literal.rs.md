## What this file is for
Lines: 1-67
This file renders a declared default value into a literal of a target language. A field in a program can declare a default, stored as an OirValue, against an OirType. Each backend, TypeScript, Python, Kotlin, Swift or Rust, must write that default in its own syntax. The header says the split mirrors the type renderer in the render file: the tree is walked once in orbital-core, and each backend supplies only its leaves.

TargetLiteralRenderer is a trait. A trait is a set of method signatures that types can implement. It has an associated type Out, which is the output type of one literal: a String for most targets, a token stream for Rust. Required methods are null, bool, integer, number, string, enum_member and array. Several methods have default bodies, object, map, node_text, union_arm and union_arm_in. A default method lets an implementer skip what it does not support: for example, object returns None, which means emit no default. union_arm_in calls union_arm by default, so a shell overrides only the one it needs.

LiteralMismatch is a struct with the expected type text and the found kind as a static string. A constant marker text LITERAL_TYPE_MISMATCH is documented as greppable text that the compiler refuses to write into files. The marker method formats a message.

```mermaid
classDiagram
TargetLiteralRenderer <|-- StringRenderer
TargetLiteralRenderer <|-- TaggedRenderer
TargetLiteralRenderer <|-- ObjectRenderer
TargetLiteralRenderer --> LiteralMismatch : error
```

## Naming kinds, types and entry points
Lines: 69-153
value_kind names an OirValue kind with a match. type_tag names an OirType the same way the JSON form does, so a mismatch message uses the same words as the orb file. It matches every OirType variant, and some include their parameter with format, such as reference of an entity. The doc comment explains the type name is reused so errors are consistent.

render_default is generic over R with the bound TargetLiteralRenderer, takes a renderer, a value, a type and an optional enum name, and returns a Result with an Option of the output or a mismatch. A generic function with a trait bound is compiled once per renderer type. It calls render_default_in with an empty alias table. NamedTypes is a type alias for a BTreeMap from name to OirType, the module alias table. render_default_in starts the recursion with an empty vector that will track aliases already entered.

## The recursive renderer
Lines: 155-274
render_at is a large match on a tuple of the type and the value. A tuple pattern lets one match consider two values at once. The lifetime t ties the type, the alias table and the chain of names together.

The first arm handles a TypeRef with a non-null value. It builds a closure, mismatch, finds the alias body in the table, and returns a mismatch if the name is missing or already in the chain, which stops a self-referential alias from looping. It pushes the name, recurses on the body and pops it after. Optional with null renders null, and optional with a value recurses into the inner type. Enum with a string renders an enum member. A long or pattern lists the string-shaped types, String, Reference, Email, Url, Phone, Uuid, Date, DateTime, Instant, Image, Bytes, CallKey, MessageKey, FieldRef and File, and renders them with the string leaf. Number and Money render as numbers; Integer requires fract equal to zero; Sized checks that the width fits the value with the fits method; Boolean renders bool. Array recurses over each item, skipping a None element. A node with a string asks node_text, and the question mark style map and ok_or turn a None into a mismatch.

Map renders each entry at the value type, then asks the renderer map and falls back to its object. Struct, Node and Row with an object ask the renderer object. A bare null against any other type gives Ok None. A Union tries each arm in declaration order with find_map and uses the first that renders; if none fits it is a mismatch. The last arm is the catch-all mismatch.

```mermaid
flowchart LR
A[render_default] --> B[render_default_in]
B --> C[render_at]
C --> D[TypeRef alias body]
C --> E[leaf renderers]
D --> C
```

## Test renderers
Lines: 276-396
The tests define several small renderer types that implement the trait: StringRenderer, ObjectRenderer, TaggedRenderer, NodeTextRenderer and OwnedRenderer. Each overrides different default methods, which shows how the defaults work. host_union builds a union of a string arm and a struct arm. The first test checks that a union default is rendered at the first arm its value fits, with a tagged renderer that wraps the arm name, and that a number fits no arm and a null has no default.

## Map, node and leaf tests
Lines: 397-611
The map test checks that entries render through the shell map method, that an empty map renders, that a shell without map keeps its object default, that a shell with neither emits nothing, and that an entry that does not fit the value type is refused. The node text test shows the node_text leaf. The following tests check each leaf: optional with null, optional with a value, enum name override, string shaped types, number and money, integer needing a whole number, boolean, arrays, and the first element mismatch. Struct, map and node defaults defer to the renderer object. Row accepts an object, and rejects a string id where Reference accepts it.

## Mismatch and alias tests
Lines: 613-811
The tests show that a null against a non optional type emits no default and that mismatches are rejected with expected and found names. The alias tests build a NamedTypes table and check that a TypeRef default renders against the alias body, whether a union, an enum or a struct, that a missing alias or a value that does not fit is a mismatch, that a self referential alias returns the mismatch without looping, and that a finitely nested value still renders in a recursive alias. The last shown test checks that an alias names its union and its literal enum by its own identifier, through type_identifier from type_compat, and that a declared enum name is kept.

The backends in the shells use render_default to write field defaults, and the compiler refuses to write files that contain the marker. Those callers are defined elsewhere.
