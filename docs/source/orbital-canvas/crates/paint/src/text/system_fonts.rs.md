## What this file is for
Lines: 1-6

This file is the desktop twin of the platform-font source that mobile hosts use. When the renderer meets a script that the bundled faces do not cover, this module finds an installed system font that does, and hands it to the vector text code. It sits in the text module of the paint crate and depends on the fontdb and ttf_parser crates, plus OnceLock from the standard library.

## Finding a face
Lines: 7-30

face_for takes a fontdb Database and a sample string, and returns an Option of the font bytes and the collection index. It collects every face into a Vec of references, then sorts it with sort_by and a comparison closure. The key is the first family name, defaulting to an empty string, then the PostScript name. Tuples compare element by element, so the pick is deterministic across runs.

The search is find_map over the sorted faces. For each one, with_face_data gives the raw bytes and index to a closure, which parses a ttf_parser Face and checks that every non-whitespace character of the sample has a glyph. The question mark inside the closure returns None when parsing fails. The then call yields Some of copied bytes only when the check passes, and the trailing flatten collapses the nested Option. Closures capture variables from the surrounding scope, here the sample.

```mermaid
flowchart LR
A[Face list] --> B[Sort faces]
B --> C[Parse face]
C --> D[Check glyphs]
```

## The system database
Lines: 32-39

system returns a reference to a lazily built database. A static OnceLock holds a fontdb Database that loads the system fonts on first call only. The static lifetime on the returned reference is allowed because the value lives in a static.

## Supplying missing scripts
Lines: 41-62

supply_missing_from_system drains the scripts the renderer asked for by calling crate::vector::take_missing_scripts, and returns how many were supplied as a usize. For each missing entry it calls face_for with the system database and the entry's sample. A match on the Option has two arms. On Some it passes the script name, bytes and index to vector::add_font_face, which returns a Result, and a nested match counts successes or logs a warning when the face is refused. On None it logs that no installed face covers the script. The tracing macros record the script as a field, and the percent sign means the value is formatted with Display. A script nobody covers still draws the notdef glyph.

```mermaid
sequenceDiagram
participant S as supply
participant V as vector
participant F as face_for
S->>V: take_missing_scripts
S->>F: sample
F->>S: bytes and index
S->>V: add_font_face
```

## Tests and use
Lines: 64-90

The tests build a database that holds only a bundled DejaVu Sans Mono subset, loaded with include_bytes, which embeds the file in the binary at compile time. One test checks that Latin text finds a face at index 0 that parses. A control test checks that Hebrew text finds nothing in that database, and that an empty database finds nothing at all.

Callers elsewhere in the crate call supply_missing_from_system after rendering to fill gaps. Those call sites are defined elsewhere.
