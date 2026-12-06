## What this file is for
Lines: 1-14

This module is a toolbox of small type helpers for L1 lowering in orbital-lolo. It renders a TypeExpr, the AST type, into the different strings that later stages expect, checks literals against declared types, canonicalizes config defaults, builds config maps, and turns event keys into display names. It starts with use super::star, so it shares the names of the parent lower module, and imports parse_iso and IsoShape from the evaluator crate for date checks.

The first helper, match_wildcard_type, takes a slice of MatchArm and returns an Option of a borrowed TypeExpr: the type of the wildcard arm. The returned reference borrows from the input slice, which is a lifetime relationship that the compiler infers. Returning None for a malformed match lets every rendering function avoid panics.

## Rendering a type as text
Lines: 15-168

type_expr_to_config_string renders a type as the string the resolve phase puts into a config field type, such as string or [string]. It is a large match over every TypeExpr variant. Arrays and tuples recurse and join with commas, a map becomes Map<K,V>, a resolved field projection renders its inner type, and a Match uses its wildcard arm with unwrap_or_else supplying string if none. Exhaustive matching means adding a variant to the enum forces an update here.

type_expr_to_config_values returns the members of a literal union as an Option of a vector. Collecting an iterator of Options into a single Option makes the whole result None if any member is not a literal, name or primitive.

type_expr_to_compat_str reduces a type to the primitive vocabulary used by the compatibility check. Width names such as int map to number through NumWidth::from_name. A union of string literals becomes string, and other unions take the first member's rendering.

```mermaid
flowchart LR
A[TypeExpr] --> B[type_expr_to_config_string]
A --> C[type_expr_to_compat_str]
A --> D[type_expr_to_string]
A --> E[match_wildcard_type]
```

## Checking literals
Lines: 169-283

literal_record_type builds an OirType for an object literal by recursion. Each member is typed from its literal value, sorted by name, and a member whose type is not decided by the literal is the erased type. The string arm uses a guard to exclude binding sigils.

record_literal_fits gets a declared shape from the tree_fold module and applies oir_type_satisfies_with_named from core, so assignability has one rule. It passes a closure that looks names up in the shape.

emit_primitive_compatible is a lenient table of which literal kinds fit which declared types. It strips a trailing bang, accepts arrays and maps by their bracket forms, and matches the declared name for the rest. A guard arm with a binding named named handles entity names. Point-in-time types are decided elsewhere: point_in_time_shape maps a tag to an IsoShape, and point_in_time_literal_fits parses a string literal with parse_iso and compares shapes. The question mark on an Option returns None early.

## Strings, defaults and config maps
Lines: 284-459

type_expr_to_string is a third rendering, used for display and errors. It differs by writing relation types with star and plus suffixes.

canonicalize_unbound_trait_default turns the bare identifier none into Null when the knob type is trait, orbital or behavior. This is done in the one place the declared type is known, so later checks see one uniform no-value shape. It matches on a tuple of references with a guard, and returns the default unchanged otherwise.

lower_config_fields_to_map is the shared lowering of a config block into an IndexMap of schema config fields. It returns Ok(None) for no fields. When check_self_reference is set, a default that points at its own knob is rejected. A type parameter knob lowers to a sentinel; any other type goes through lower_type_expr and the entity helpers. The struct literal fills every SchemaConfigField, with transpose turning Option of Result into Result of Option for the additional properties.

```mermaid
flowchart LR
A[lower_config_fields_to_map] --> B[lower_type_expr]
A --> C[type_expr_to_config_string]
A --> D[canonicalize_unbound_trait_default]
A --> E[desugar_expr_match]
```

## Naming events
Lines: 460-547

humanize_event_key makes the display name of an event from its key. INIT becomes Initialize. An upper snake key is split on underscores and each word is title cased. A key that starts with the linked entity name keeps it and lowers the rest, split into words. Other mixed case keys are split with split_camel, keeping the first word capitalised. Otherwise the key is returned unchanged. Byte slicing with the entity length is safe here because starts_with confirmed the prefix.

title_case_word uses a chars iterator and as_str to take the rest after the first character. split_camel collects chars into a vector, and std::mem::take moves the current word out while leaving an empty string behind, which avoids a clone.

## How the crate uses it
Lines: 547-547

These helpers are pub(crate), and other modules in lower call them: trait.rs uses lower_config_fields_to_map, humanize_event_key, type_expr_to_config_string and canonicalize_unbound_trait_default, and the check modules use the compatibility helpers. Further callers are defined elsewhere.
