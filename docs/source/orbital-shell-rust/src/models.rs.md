## What the file is for
Lines: 1-65
This file generates the model files of a Rust project: src/generated/mod.rs, entities.rs and events.rs. Its doc comment says it makes one serde struct per entity and per declared event payload, so native trait code imports the same model names every shell generates, in the form Trait followed by the event name and Payload.

The imports bring the IR types and renderer traits from orbital_core, string helpers for identifiers, RefCell and two ordered collections. Two constants hold the module attributes that allow unused code and odd naming, and the derive line used for every struct. A list of Rust keywords and a list of reserved type names that generated code uses unqualified are fixed data. Four small functions build names. rs_identifier avoids keywords through a core helper, entity_class turns a name to Pascal case and adds the suffix Entity if it would shadow a reserved type such as Option, symbol keeps a valid identifier unchanged and converts others, and variant_ident prefixes a V when an enum value starts with a digit or is empty.

```mermaid
flowchart LR
A[Name] --> B[rs identifier]
A --> C[entity class]
A --> D[symbol]
A --> E[variant ident]
```

## Rendering types
Lines: 66-265
RsTypes is a struct with a lifetime parameter. It holds a context string, which names the hoisted types, a reference to a RefCell of vectors, the set of local entities and the map of named types. A RefCell allows pushing to the vector through a shared reference by checking borrows at run time, which lets deeply nested rendering add declarations. The child method makes a copy with a new context.

The core of the file is the impl of TargetTypeRenderer for RsTypes. The trait is defined in orbital_core, and each method answers how one IR type is spelled in Rust: strings become String, numbers f64, integers i64, booleans bool, dates String, and JSON and expression values serde_json::Value. An enum with values is hoisted: the method builds an enum declaration with a serde rename on each variant and pushes it to the hoisted list once, checking contains first. Arrays become Vec, maps BTreeMap, optionals Option, structs become hoisted named structs, and unions become untagged enums whose arms are structs or rendered types. A union with no variants falls back to JSON.

The second half of the impl is a set of classify methods that tell the core how faithful each mapping is: Faithful, Widening for dates and trait references, and Lossy for JSON and expressions. The meet method combines two classes for maps.

```mermaid
classDiagram
TargetTypeRenderer <|-- RsTypes
TargetLiteralRenderer <|-- RsLiteral
```

## Literals, fields and structs
Lines: 266-420
RsLiteral implements TargetLiteralRenderer to spell default values as Rust expressions: None for null, text with to_string for strings, a decimal point added to whole numbers so they are floats, vec! for arrays, BTreeMap::from for maps and the enum name and variant for enum members. Union arms are written as owner, arm and inner.

struct_source assembles a struct with an optional doc line, the derive line and the field lines, then the default functions. field_lines maps field_line over fields and collects both outputs. field_line is the central function: it takes the effective type and whether it is optional, builds a child context from the class and the field name, turns a string with enum values into an enum type, renders the type, wraps it in Option if optional, adds a serde rename if the identifier differs from the name, and, for a default, renders the literal and creates a default function named after the class and field. A mismatch becomes a comment marker instead of a failure.

entity_source writes the id field first as an optional string with serde default, renders the others, emits hoisted declarations before the struct, and uses the description as the doc line.

```mermaid
flowchart LR
A[Field] --> B[Type render]
A --> C[Default render]
B --> D[Struct line]
C --> E[Default function]
```

## The three output files
Lines: 421-548
local_entities collects entity names. prelude gives the header comment, the module attributes and the serde import. entities_file first renders the named types into a file level hoisted list, then each distinct entity, and returns a GeneratedFile at src/generated/entities.rs.

payloads walks the traits and their events and builds a BTreeMap from names of the form Trait, Event and Payload to their fields, skipping events without fields. A BTreeMap keeps the output sorted, so the files are stable. trait_configs does the same for trait knobs, naming them Trait followed by Config. default_impl writes an impl Default that calls each default function or uses None for an optional knob without one.

events_file chains payloads and configs into one list, marks the configs with a flag, renders each, writes hoisted types first, then the struct, and the Default impl for configs. It starts with use super::entities. mod_file lists the two modules and files returns the three files that backend.rs adds to the project.

```mermaid
flowchart LR
A[OirModule] --> B[entities file]
A --> C[events file]
A --> D[mod file]
B --> E[files]
C --> E
D --> E
```

## The tests and use in the crate
Lines: 549-879
The tests build a module with a Doc entity, an optional field, an enum field and an array with a default, and a Chunk trait with events. They check exact generated text: required, defaulted, enum and optional fields; one Option for a nullable number; behavior qualified aliases becoming one identifier such as StdFooBar; an alias default without a mismatch marker; payload structs with sorted fields; config structs with default functions and an impl Default; enums hoisted once; literal unions hoisted as serde enums; untagged unions with the wider record arm first so decoding keeps every field; a required key rule for payloads; and text and map defaults. Many tests are controls that show the opposite case does not fire.

In the crate, backend.rs calls the files function for every full or server or client project. The IR types and the renderer traits are defined in orbital_core.

```mermaid
flowchart LR
A[Entity tests] --> E[Generated text]
B[Event tests] --> E
C[Config tests] --> E
D[Union tests] --> E
```
