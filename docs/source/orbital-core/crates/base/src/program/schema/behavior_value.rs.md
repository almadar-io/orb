## What this file is for
Lines: 1-57

This file treats behaviors as first-class values. It is the Rust twin of a TypeScript module in @almadar/core. A trait value is an object with a behavior specifier and a trait name, written as the specifier, then dot traits dot and a Pascal case name. An orbital value is the same with orbital instead of trait, plus an import body. A local embed with an at-trait token is a different string form and never a behavior value. The file sits in schema under program in orbital-core.

The top of the file holds string constants: the two segment markers and arrays of key names. Const arrays with a fixed length written in the type, such as an array of three string slices, are checked at compile time. MERGE_KEYS merge key by key, REPLACE_KEYS replace wholesale, and the orbital lists name the import-body keys that merge as maps, merge as field lists by name, or replace.

TraitValueRef is a small struct with a behavior and a trait name.

```mermaid
flowchart LR
A[TraitValueRef] --> B[is_behavior_specifier]
C[OrbitalValueRef] --> B
D[apply_behavior_overrides] --> E[apply_trait_overrides]
D --> F[apply_orbital_overrides]
```

## Name checks and trait values
Lines: 59-156

is_name_segment, is_pascal, is_path_segment and is_relative_specifier are small predicates over characters. They use chars, a peek at the first character with a matches pattern that has a guard, and all for the rest. is_relative_specifier uses let else with strip_prefix. is_behavior_specifier accepts a relative path, a prefix and a name, or the standard behaviors spelling, by matching on a slice pattern: an array of two or three parts. Slice patterns match on the shape and contents of a slice.

TraitValueRef::parse finds the last trait segment with rfind, rejects an empty specifier, and uses then to build a value only when both parts pass. format is the inverse, to_value builds a Value object, and from_value reads a Value back, using a tuple pattern with let else. The free functions parse_trait_value_literal and is_trait_value wrap those.

## Merging overrides
Lines: 158-315

merge_object_key merges two objects key by key when both sides are objects, and otherwise inserts the new value. merge_trait_overrides returns None if the overrides hold an unknown key. It merges config, events and fields, which must be objects, and replaces listens, emitsScope and linkedEntity. Returning Option makes a refused override explicit without an error type.

merge_fields_by_name merges a list of fields by their name, replacing a match in place and appending the rest. apply_trait_overrides and apply_orbital_overrides check the value kind first, destructure both values with a let else on a tuple, and apply the tables. The orbital version also merges traits one by one, using the trait rules for each entry, with the question mark operator on Option so a refusal ends the function. apply_behavior_overrides dispatches: a whole behavior value takes no override.

## Orbital values
Lines: 317-370

OrbitalValueRef mirrors TraitValueRef: parse, format, to_value and from_value. The constant ORBITAL_VALUE_IMPORT_ALIAS is the name Source, used when an orbital value is turned into an import.

## Orbital values as imports
Lines: 372-531

json_is_call_site_declaration and json_config_declarations turn call-site config values into declarations: a value already shaped as a declaration stays and any other becomes an object with type unknown and the value as default. is_json_orbital_value is a structural guard on serde_json values.

orbital_import_from_value builds the import orbital an orbital value stands for. It reads the behavior and orbital names with ok_or error strings, refuses an existing import aliased Source, builds a uses list with the source first, maps siblings to traits, copies other keys into a reference object, converts trait overrides, and returns a JSON object built with the json macro. program_with_orbital_imports and into_program_with_orbital_imports replace each orbital value in a program's orbitals list. The second takes the program by value, so it converts in place and copies nothing else, and it uses index assignment on a Value.

## Remaining helpers and tests
Lines: 533-654

parse_orbital_value_literal, is_orbital_value, behavior_ref, is_behavior_ref_value and parse_behavior_value_literal finish the API. The last uses or_else so either literal form parses. The tests check the full conversion of a program, that a program handed over gives the same result as the borrowed form, that a program with no orbital value is returned unchanged and not copied, checked with Shared::ptr_eq, and that a clash with the Source alias is refused.

How the crate uses it: the evaluator and the loader call these functions to build, merge and check behavior values, and the schema module re-exports none of them directly.
