## What this file is for
Lines: 1-62

This file is one slice of the pretty printer for the Orbital intermediate representation, the OIR. It does not define a new type. It adds methods to PrettyPrinter, which is defined in the parent module and pulled in with a glob import, use super::star. The file handles the declaration level of a module: entities, fields, types, traits, states, transitions and pages. Expressions and effects live in sibling files.

The idea on show is that a Rust type can have several impl blocks spread over many files, as long as they are in the same crate. Every method is marked pub(super), a visibility that makes the method callable from the parent module and its children but not from outside the pretty module. That keeps the printer's internals private while letting the split files call each other.

write_module is the entry point of this file. It takes a mutable borrow of the printer, so it can append to the output buffer, and a shared borrow of an OirModule, so it only reads. It prints a header with the name and version, an optional description when the config flag show_descriptions is on, then three counted sections for entities, traits and pages. Each section raises and lowers a depth counter around its items, which is how indentation is tracked. A final block prints metadata when show_metadata is set. The if let Some pattern is used throughout to handle optional fields without unwrapping.

```mermaid
flowchart LR
A[write_module] --> B[write_entity]
A --> C[write_trait]
A --> D[write_page]
B --> E[write_field]
E --> F[format_type]
```

## Entities, fields and types
Lines: 63-162

write_entity matches on the OirPersistence enum to decide whether to add a runtime suffix. A match must cover every variant, so adding a variant to the enum forces this code to be revisited. It prints the entity line, an optional comment with the description, then one line per field.

write_field builds three small strings: a question mark when the field is not required, the type text from format_type, and an intrinsic marker. It then formats them into one line with the format macro.

format_type is the largest function here. It takes a reference to an OirType and returns an owned String. It is an exhaustive match with one arm for each type variant: scalars like String, Number and Boolean, domain types like Email, Money and File, and composite ones. The composite arms call format_type recursively, which is how nested types such as arrays of optionals print correctly. Arrays print in square brackets, optionals with a trailing question mark, a Reference with an arrow, while a Row prints as the bare entity name. Struct and Union arms map over their fields with iterator adapters and join the pieces. Pattern matching with nested patterns appears in the FieldRef arms, which print one or two type arguments depending on whether the value is Some or None.

```mermaid
flowchart LR
A[OirType] --> B[Scalars]
A --> C[Array and Optional]
A --> D[Struct and Union]
A --> E[16 more variants]
C --> A
D --> A
```

## Traits, states and transitions
Lines: 164-263

write_trait prints the trait name, with a for clause when linked_entity is set. The Option is turned into text with map and unwrap_or_default, which yields an empty string when there is no linked entity. It then prints three optional groups: states, events and transitions, each guarded by an is_empty check and each indented one level deeper.

write_state collects modifiers into a Vec of string slices, initial and final, and joins them in parentheses. write_transition matches on OirTransitionFrom, which has a single state, several states, or Any. The match gives each case its own text, including a star for Any. The transition prints as from, event, arrow and target state. If it has a guard or effects, it prints them indented, calling write_expr for each. Guards and effects are expressions, and their writer is defined in the sibling files.

## Pages and how the crate uses this file
Lines: 265-288

write_page prints the page name and path, a uses line listing the trait names, and a sections list pairing each section id with its pattern type. It collects trait names into a Vec of borrowed string slices, so no strings are copied until the join.

The rest of the module calls write_module through the public pretty_print function, which is defined in the parent file and seen in the tests file. The effect and expression writers are the other half of this printer: this file calls write_expr for guards and effects, and those files call format_type from here for nothing more than the shared helper. The printer is a debugging and test aid that turns an OirModule into readable text.
