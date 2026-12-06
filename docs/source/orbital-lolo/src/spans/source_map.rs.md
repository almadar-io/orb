## What this file is for
Lines: 1-31

This file holds the L2 source map. Validators in orbital-compiler report problems with path strings such as orbitals[0 (App)].traits[2 (Foo)].stateMachine.transitions[1]. The map in this file turns such a path back into the Span in the .lolo file that produced the node. It is built during lowering and never enters the emitted .orb JSON, so it is a side channel for diagnostics.

The module comment is honest about two known weak spots. A lookup may land on an ancestor's span but never a wrong one. The two causes named are that normalize_fn_shapes can reorder arguments after the map is built, and that the inline phase splices in subtrees from other files without carrying their spans along.

## Source ranges
Lines: 17-71

SourceRange is a small struct with a byte length and an end line and column. source_range and source_scope_range are thin public wrappers over the private source_range_until. The first measures the span's own token length. The second measures to the span's scope_end, using the question mark on an Option so it returns None when no scope end exists.

source_range_until walks the source with a chars iterator, counting lines and columns until it reaches the span's start, then keeps walking and adds each character's len_utf8 to a byte total. Spans are counted in characters while editors want bytes, and this loop converts between them. The Option return with the question mark ends the function with None if the source runs out. Each cursor step is a mutable local, a loop with side effects on line, column and remaining.

```mermaid
flowchart LR
A[source_range] --> C[source_range_until]
B[source_scope_range] --> C
C --> D[SourceRange]
```

## The LoloSourceMap type
Lines: 73-142

LoloSourceMap wraps a private HashMap from String to Span, so only methods in this file can touch the entries. It derives Default, which is why new simply calls Self::default. The entries method returns impl Iterator, which hides the concrete iterator type while borrowing the map.

insert uses the entry API with or_insert so the first span recorded for a pointer wins. Its argument is impl Into String, a generic bound that accepts both str and String. insert_import records a key of the form uses followed by the path in parentheses. import_span tries an exact match first, then looks for exactly one import whose last path segment equals the name, and returns None when it is ambiguous.

lookup calls lookup_detailed and drops the exactness flag with map. lookup_detailed normalizes the path and then loops, removing one trailing segment at a time until an entry is found. It returns a tuple of the span and whether the match was exact.

```mermaid
sequenceDiagram
Caller->>LoloSourceMap: lookup_detailed path
LoloSourceMap->>normalize: strip annotations
LoloSourceMap->>entries: get candidate
LoloSourceMap->>strip_last_segment: shorten on miss
LoloSourceMap-->>Caller: span and exact flag
```

## Path helpers
Lines: 144-182

normalize rewrites every bracket so that only the leading digits remain, turning orbitals[0 (App)] into orbitals[0]. It returns None if a bracket has no digits or is not closed. It builds a String with capacity set up front and slices the input with byte indexes, which is safe because brackets are ASCII.

strip_last_segment returns a borrowed str slice of the input, with no allocation. It drops a trailing bracket group or the last dotted key and returns None when nothing remains.

## Tests and use
Lines: 184-301

The tests cover UTF-8 conversion with emoji, spans larger than 65535 bytes, annotation stripping, rejection of non-numeric brackets, segment dropping, exact hits, prefix fallback, first-wins insertion, misses, and exactness reporting. Callers of the map, such as lower_to_orb_with_map named in the header, live elsewhere in the crate.
