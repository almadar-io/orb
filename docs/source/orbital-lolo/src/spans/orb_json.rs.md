## What this file is for
Lines: 1-22

This file finds where each top-level node sits inside the text of an .orb JSON file, and builds a Source Map v3 that points generated code at one of those nodes. It scans the raw text itself instead of parsing it into a tree, so it can report byte ranges.

NodeKind is a simple enum with four variants: Entity, Trait, Page and Service. It derives Copy and PartialEq, so values can be passed around and compared freely. OrbSpans holds four BTreeMaps from a name to a Range of usize byte offsets, one per kind. BTreeMap keeps keys sorted, so output order is stable.

## Lookup and scan
Lines: 24-85

lookup matches on the kind to choose which map to read, then calls get and cloned. Matching on an enum must cover every variant, which the compiler checks.

scan is the entry point. It finds the root object with value_range, and if the text is not an object it returns an empty OrbSpans through a let-else. It then walks the members, looks for the orbitals key, walks each element, and inside each orbital routes the members entity, traits, pages and services to track. The walkers take closures as dyn FnMut parameters, and the closures borrow spans mutably, so one mutable borrow is passed down through nested calls. Services are an object keyed by name, so they use each_member, while traits and pages are arrays and use each_element.

track picks the id key, path for pages and name for the rest, reads that member with from_json_str, and inserts the range under that name. If the id is missing it returns without recording anything.

```mermaid
flowchart LR
A[scan] --> B[each_member]
B --> C[each_element]
C --> D[track]
D --> E[OrbSpans maps]
```

## The byte scanner
Lines: 87-185

These private functions work on a byte slice. skip_ws skips ASCII whitespace. value_end finds where a value stops: a string ends at its closing quote, a brace or bracket ends when depth returns to zero while skipping over strings, and a bare value such as a number ends at whitespace, a comma or a closing delimiter. string_end honors backslash escapes by skipping one byte. Because every function returns Option and uses the question mark, malformed text yields None and an early exit, never a panic.

value_range returns the object range or None. each_member reads a quoted key, a colon, and a value, calls the callback with the key and the range, and handles commas. each_element does the same for array items.

## Source Map v3 output
Lines: 187-253

line_col converts a byte offset to a zero-based line and a character column using char_indices. vlq encodes one signed integer in base-64 variable length form: the sign goes in the low bit, the value is cut into five-bit groups, and a continuation bit is set on every group but the last. The alphabet is a constant byte array.

source_map_v3 maps the first generated line to the start of the node and every later line to zero deltas, joins the lines with semicolons, and builds the JSON with the serde_json json macro. Its output has version 3, the .orb path as the source, the source text embedded, and the mappings string.

```mermaid
sequenceDiagram
Caller->>source_map_v3: generated and range
source_map_v3->>line_col: range start
source_map_v3->>vlq: four fields per line
source_map_v3-->>Caller: JSON text
```

## Tests and use
Lines: 255-342

The tests check that each node kind is found by its id, that pages are keyed by path and not by name, that braces and quotes inside strings do not end a node early, that non-object text gives empty spans, that line_col counts correctly, and that the mappings string equals AAEE;AAAA;AAAA for the sample. Which callers use OrbSpans is defined elsewhere in the crate.
