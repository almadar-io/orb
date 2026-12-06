## What this file is for
Lines: 1-11
This small module is one author-time check inside the lowering stage of the orbital-lolo crate. When a trait declares config knobs, the check makes sure something in the same orbital actually reads each one. A knob that nothing reads is dead surface: a call site can set it and nothing changes.

The check runs on the lowered orbital, before the inline step replaces config references with their values. The file imports the Orbital and TraitReference types from orbital_core_base, Arc from the standard library, and the crate's own LowerError. Modules and visibility show up here: everything is private to the file except one function marked pub(crate), which means other modules in orbital-lolo can call it but code outside the crate cannot.

```mermaid
flowchart LR
A[Orbital] --> B[check_orbital_config_knobs_read]
B --> C[reads_knob]
B --> D[LowerError]
```

## Recognising a read
Lines: 12-29
The private function reads_knob takes the serialized text of an orbital and a knob name, and answers whether the text reads that knob. It accepts four spellings. The first is the value form, the at-sign config dot knob. The code builds that string with format!, finds every occurrence with match_indices, and requires that the next character is not a letter, digit or underscore, so a knob called size is not confused with sizeLarge. is_none_or lets a match at the very end of the text count as a read.

The second spelling is the JSON shape a type-level match arm lowers to, with a knob field. The third is a dependent type, where a payload or entity root names the knob, with or without a leading dot. These are plain string searches over serialized JSON, driven by iterator adapters and closures: any takes a closure and stops at the first true.

## Walking the traits
Lines: 30-60
check_orbital_config_knobs_read borrows the orbital and returns Result of unit or LowerError. It loops over the traits with enumerate and uses let-else to skip every trait that is not an Inline definition and every trait with no config. For each knob it clones the orbital and removes just that one declaration, so the declaration's own text cannot count as a read. Arc::make_mut gives a mutable view of the shared trait definition and copies it only when it is shared, which is how copy-on-write works with reference counting. shift_remove deletes the key while keeping the map's order.

The reduced orbital is serialized with serde_json::to_string, and unwrap_or_default turns a failure into an empty string. If reads_knob finds nothing, the pair of trait name and knob name is pushed to a list. After the loop the list is sorted so the error is deterministic, and a non-empty list becomes the error variant ConfigKnobUnread carrying every unread knob. This is the usual Rust error handling shape: collect problems, then return Err with all of them at once.

```mermaid
stateDiagram-v2
[*] --> Declared
Declared --> Removed : clone without knob
Removed --> Read : reads_knob true
Removed --> Unread : reads_knob false
Unread --> [*] : ConfigKnobUnread
```

## How the crate uses it
Lines: 60-60
The function is crate-visible so the lowering driver in the sibling modules can call it on each lowered orbital and surface the error to authors. The definition of LowerError and the call site live elsewhere in the crate and are not shown in this file.
