## What this file is for
Lines: 1-35
This module reads the Rust source of the wire types and records what their serde derives accept: field names after renaming, defaults, whether unknown fields are denied, and enum tags. The doc comment says why: the generated TypeScript decoders must take exactly what the Rust types take, so the facts come from the source text and never from a hand-kept list of names. It lives in the wire part of the runtime crate and is tooling for the TypeScript export, not code a running host calls.

It uses the syn crate to parse Rust source into a syntax tree. The data model is four types. DefaultKind says how a missing field is filled: No, Trait (the Default trait) or Path (a named function). FieldInfo holds a field's wire key, its syntax type, its default and whether skip_serializing_if is present. VariantInfo holds an enum variant's tag and fields. TypeInfo is an enum with three shapes: Struct, Enum, and Custom, which carries a reason string when serde behaviour is too special to describe.

```mermaid
classDiagram
TypeInfo --> FieldInfo : struct fields
TypeInfo --> VariantInfo : enum variants
VariantInfo --> FieldInfo : fields
FieldInfo --> DefaultKind : default
```

## Renaming and attribute reading
Lines: 37-150
The function renamed applies serde's rename_all rules to an identifier. It builds two closures, snake and pascal, which capture the variant flag from the enclosing function. A closure is an anonymous function that can use values from where it was written. A match on the rule string then handles lowercase, UPPERCASE, PascalCase, camelCase, snake_case, kebab-case and the screaming forms, and panics on an unknown rule so a typo cannot pass silently.

The Attrs struct, with derive Default, collects the serde options found on one item. serde_attrs walks the attributes, keeps those whose path is serde, and calls parse_nested_meta, which hands a closure each key and optional value. A match on the key and value pair fills Attrs. Anything it does not understand (with, from, try_from, an unknown key, or an unreadable attribute) sets custom, which later turns the whole type into TypeInfo::Custom. One arm accepts remote = "Self" as harmless, because a type with a hand written delegating impl still has a form the derive describes.

## Helpers and field extraction
Lines: 148-204
derives_serde and derives test whether a derive list names Serialize, Deserialize or another trait, again through parse_nested_meta. signature turns a TypeInfo into a string of keys, token streams and flags, using the ToTokens trait to print a type. It is how two definitions sharing one Rust name are told apart.

fields_of turns named fields into FieldInfo values and returns a Result with a String error. It refuses flattened fields and aliases, skips fields marked skip, strips the r# prefix from raw identifiers, and chooses the key from an explicit rename, else the container rule, else the bare name. The question mark style of early return with Err is the error handling idea here: a type the tool cannot model is reported as a reason instead of being guessed.

## Collecting and walking the source tree
Lines: 206-317
collect goes through a list of syntax items and fills a BTreeMap from Rust name to a Vec of TypeInfo. Match arms with guards select structs and enums that derive serde. Structs become Struct, or Custom for tuple and unit structs and for attributes it cannot model. Enums become Custom when untagged or adjacently tagged; otherwise each variant is renamed with its own or the container rule and its fields are read, and any failure inside the filter_map closure is stored and turns the enum into Custom. Inline modules recurse.

walk recurses over directories, reads each rs file and parses it, skipping files that do not parse. index_of_source parses one string, and index reads every crate under the orbital-core crates directory by joining CARGO_MANIFEST_DIR with a parent path. A final retain pass drops repeated definitions of a name with identical signatures. The map is a BTreeMap so output order is stable.

```mermaid
flowchart LR
A[index] --> B[walk]
B --> C[collect]
C --> D[serde_attrs]
C --> E[fields_of]
```

## Flattened structs and the tests
Lines: 319-422
Flat describes a struct that uses serde flatten: its own fields plus the field and type name pairs it flattens in. collect_flat, walk_flat, flat_index_of_source and flat_index mirror the earlier collectors but record only structs with flattened fields, and they panic if a flattened field is not a named type path.

Two tests close the file. rename_rules_follow_serde checks sample renames with assert_eq. the_index_reads_serde_attributes_of_a_wire_type indexes the real crates and checks that PageFactsWire has a screenWidth key and that OsGrants denies unknown fields. The TypeScript export module, defined elsewhere in the wire folder, consumes these indexes to generate decoders, and the tests keep the reader honest against the real wire types.

```mermaid
flowchart LR
A[flat_index] --> B[walk_flat]
B --> C[collect_flat]
C --> D[Flat]
```
