## What this file is for
Lines: 1-14
This file keeps a registry of font families that a theme names with a file. Each family name is interned once to a TextFamily::Face id, which the painter resolves to that file, falling back to the family's generic face until the file has loaded. TextFamily is an enum defined in the packet module elsewhere. FaceFile is a struct holding a lower-case CSS name, the font file URL and the fallback family.

## The global registry
Lines: 15-18
registry returns a reference with the static lifetime to a RwLock around a Vec of FaceFile. The static FACES is declared inside the function and filled once by OnceLock get_or_init. Putting the static inside the function keeps it private to the file.

## Registering and looking up faces
Lines: 19-70
register_face lower-cases and trims the name, returns None for an empty name or URL, and takes the write lock; the question mark operator turns a poisoned lock into None through Option. It builds a FaceFile with a fallback that is reduced to a generic family. It looks for the name with position, replaces the entry and keeps its id if it exists, or pushes a new entry. The index is converted with u16::try_from and wrapped as TextFamily::Face, so too many families give None. A theme switch that reuses a name therefore points the same id at the new file.

face_named looks up an id by name, face_urls lists every URL, and face_file returns a clone of the entry for an id. generic maps a Face to its stored fallback, or to Sans when the id is unknown, and leaves other families as they are. This is why a face never falls back to another face.

```mermaid
flowchart LR
A[register face] --> B[registry]
C[face named] --> B
D[face file] --> B
A --> E[generic]
```

## Tests and how the crate uses it
Lines: 71-109
One test registers a name twice with different case, checks that both calls give the same id and that the second URL and fallback win. Another checks that an empty name or URL registers nothing. The painter and theme code elsewhere in the crate call these functions: a theme registers its families, and the painter turns a Face id into a file URL, using the fallback until the font loads.

```mermaid
sequenceDiagram
Theme->>register_face: name url fallback
register_face-->>Theme: Face id
Painter->>face_file: Face id
face_file-->>Painter: FaceFile
```
