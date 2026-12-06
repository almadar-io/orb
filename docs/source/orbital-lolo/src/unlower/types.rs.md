## What this file is for
Lines: 1-31

This file turns the lowered schema's type descriptors back into lolo type expressions. Field definitions, payload fields, config knobs and the compiler's own OIR types all describe a type in slightly different ways, and this module reads each of them and produces the one TypeExpr tree of the surface AST. It is a helper of the unlower module in orbital-lolo; the sibling files orbital.rs, trait_.rs and theme.rs call into it.

The imports pull the surface types from crate::ast, the IR types DeclaredShape, OirField and OirType from orbital_core_base::ir::types, and the schema types such as FieldDefinition, FieldType, PayloadField and a ConfigField renamed to SchemaConfigField to avoid clashing with the AST's ConfigField.

The file opens with a thread_local block holding a Cell of bool named LEGACY_NULLABILITY. thread_local gives each thread its own copy of a static, so a setting can be switched on and off without locks. PrintTypeContract is a tuple struct that remembers the previous value. Its enter function swaps in a new mode, based on whether the schema declares a type contract version, and replaces the old one with Cell::replace. Its Drop implementation puts the old value back when the guard goes out of scope, which is the RAII pattern: a destructor restores state even on an early return. printed_nullable reads the field's own nullable flag, or the thread-local mode if the flag is absent.

```mermaid
flowchart LR
A[unlower] -->|enter| B[PrintTypeContract]
B --> C[LEGACY_NULLABILITY]
C --> D[printed_nullable]
B -->|drop| C
```

## Field definitions to type expressions
Lines: 32-224

source_reference turns a projection of another type into a FieldOf type or a Named type. field_record_type parses a record string or reports an error. primitive builds a Primitive type, and sorted collects any map's entries and sorts them by key. It is generic over a value type V with a lifetime, and takes impl IntoIterator, so it accepts a reference to an IndexMap as well as other maps. values_union gives one string literal for a single value and a union of literals for several.

field_def_type wraps field_def_type_inner and adds an Optional layer when printed_nullable says so. The inner function begins with two early cases, a projected field and an object with a record string. The main part is a large match on the FieldType enum. Most arms are one-liners that name a primitive: number, int, boolean, date, email, uuid, and so on. Sized takes its name from the width. Array uses the item type, or a string by default. Object with additional properties becomes an OpenObject, and an object with properties may be a named alias, found with find_map over the members and a fallback on program_type_name. Relation looks up the relation target and wraps it in an array for a many cardinality. Tuple maps its slots, and Union builds a list of parts using a local closure. The whole match is wrapped in Ok, so every arm gives a plain TypeExpr and the question mark operator inside arms returns early on error.

object_members builds a list of name, type and required triples from a property map. entity_field builds an EntityField, refusing a field with no name, and copies key, unique, intrinsic, description, synonyms, mock, default, derived, update and display.

## Parsing type strings
Lines: 225-345

split_top_level splits a string at a separator character only when the nesting depth of brackets, angle brackets and parentheses is zero. It walks char_indices and slices the original string, so it returns borrowed string slices with no copying. The match arms with a guard, c if c == sep && depth == 0, show a binding pattern with a condition.

parse_type_string is the inverse of the code that wrote type strings into the schema. It trims the input and checks, in order, a bracketed list that is either a tuple or an array, a Map in angle brackets, a dollar prefix that marks a type variable name, a payload sigil with a config knob or a sibling member, an entity sigil, and then a match on the fixed words such as entity, event, slot, pattern, secret and SExpr. Any other name is a Primitive if is_primitive_type says so, and otherwise a Named type. The functions strip_prefix and strip_suffix, chained with and_then, are how it peels delimiters without index arithmetic.

struct_or_alias prints an alias when a payload struct holds the lowerer's by-name back reference, since an inline body would expand one level deeper when lowered again. Otherwise it builds an object from payload_members. The pattern TypeExpr::Array(inner) with *inner moves the value out of a box.

## Payload types
Lines: 346-536

payload_members maps payload fields into member triples. payload_type adds the optional layer like field_def_type does. payload_type_inner handles a projected source, an open object, an items field that may be an array or a map based on the parsed type string, and a type that depends on a config knob. The typeWhen case builds a Match type: one arm per condition with a string pattern, plus a wildcard arm that holds the base type. The code calls first and map on the conditions to find the knob, and collect into a Result of a Vec.

variant_container rebuilds the type of a union variant from its type string. A string cannot say whether the element of a list or map is nullable, so the code reads it from the variant's items. A local closure named optional uses a match on a pair of a bool and a moved value, with an at binding that keeps the matched Optional intact.

payload_type_without_items is a match on a tuple of the type string, the properties and the entity. It covers arrays and maps, named entities, bracketed object types, struct_or_alias, unions with their variants, a closed set of string values, and finally tuples. The union branch has a nested match per variant. spread_event_fields restores a payload spread as a leading entry with the spread flag set, chaining it ahead of the own fields using std::iter::once. event_fields converts payload fields into event fields.

## Config fields and alias shapes
Lines: 537-681

config_field converts one config knob. A wired knob, written as a plain call-site override, becomes a field with the primitive type unknown and only its default. Otherwise the code decides the base type from the schema: an open object, a field reference, a list of fields, unknown, an object with members, or any other type string parsed by parse_type_string. It then applies a closed set of values to a string or to the items of a string list, resolves a projection, and adds the optional layer unless the type is unknown. The result carries label, description, synonyms, tier and required. config_fields sorts the knobs by name and converts each.

AliasShapes is a struct with the Default derive. It collects struct members by alias name, union variant names, the known struct names, the entity names of the program, and the type string that a payload recorded for each entity and field pair. The doc comments on the fields explain each map. sorted_keys is a small generic helper. walk_field fills the shapes by recursion: it records a struct when a projection carries properties, records union variants with their own members, and records a struct for any object that holds a back reference. It then recurses into properties and items.

```mermaid
flowchart LR
A[config_field] --> B[parse_type_string]
A --> C[field_def_type]
D[walk_field] --> E[AliasShapes]
F[collect_config_shapes] --> D
```

## Collecting shapes and hints
Lines: 682-803

program_type_name finds an installed program type, such as one of the standard shared types, whose definition a field carries verbatim. It serializes a tuple of the field type, values, items and properties to JSON and compares it with each installed type through find. A Named program type lowers to a copy of its members, so the printer names it again instead of spelling the record out. back_reference finds the marker that the lowerer leaves where an alias refers to itself: a union with a single value and no properties. A nested function marker does the test for the field and for its items.

element_shape looks inside a list or map type to find the element's alias shape and then walks the field. collect_config_shapes parses the config type string and handles a named type and a container. For a named type whose properties are all known struct names, it records a union of those structs; otherwise it records a struct. collect_field_shapes is the public form of walk_field. collect_payload_hints stores, for each entity named in a payload, the type string of each of its fields, using the entry API with or_insert_with so the first record wins. collect_trait_hints applies this to the emits and events of a trait. All of them take a mutable AliasShapes, so state is built up by many small writers.

## Local annotations from the OIR
Lines: 804-890

declared_shape_type rebuilds the type of a local let annotation. The lowerer replaces the annotation with a text description of its shape, and DeclaredShape::read parses that text. If the shape has a name, the function returns a Named type; otherwise it converts the compiler's own type through oir_type_expr.

oir_members converts OirField values into member triples. oir_type_expr is a match over OirType: primitives map to names, Node becomes a Named type, containers recurse through Box::new, a struct with an additional type becomes an OpenObject, a union maps its variants, an enum name is turned back into literal words by literal_union_members from core's type_compat, a field reference recurses, and references and type variables become Named types. The Row variant has no source spelling, so it returns an error that includes the debug text of the type, using the {ty:?} format. Handling every variant without a wildcard arm means that adding an OIR type breaks this function at compile time.

How the rest of the crate uses this file: orbital.rs calls entity_field, config_fields, event_fields, collect_field_shapes, collect_config_shapes, collect_trait_hints, object_members and parse_type_string; trait_.rs uses config_fields, event_fields and spread_event_fields; and mod.rs uses PrintTypeContract, AliasShapes and declared_shape_type.
