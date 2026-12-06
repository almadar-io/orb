## What this file is for
Lines: 1-12
This file describes machine layouts, work item P-039. A layout says how compiled code holds a value of each OirType, where each field of a record sits and what a binding path reads. A type whose run-time kind is not fixed by its declaration is Boxed, the kernel's dynamic Value. The header says sizes and alignment belong to the code generator target, not to this file. It uses OirBinding from expr, OirField and OirType from types, and NumWidth from num_width.

## The Repr enum
Lines: 13-44
Repr is the representation enum, serialized with a tag named repr in kebab case. Its variants are Bool, Int with a width, Number, Text, Bytes, List of a boxed Repr, Tuple with a vector of Repr, Record with a RecordLayout, Map, Optional, Union with field slots, Row with an entity name, Named with a type name and Boxed. The doc for Number explains that an int widens to a number without changing, so it is tagged and holds either. Named holds a type by name so a recursive type stays finite, which is another use of indirection to avoid an infinite size.

```mermaid
classDiagram
Repr <|-- Int
Repr <|-- List
Repr <|-- Record
Repr <|-- Optional
Repr <|-- Boxed
Repr --> RecordLayout : Record
```

## Slots and record layouts
Lines: 46-83
FieldSlot has a name, a Repr and a required flag. A field that is not required may be absent and reads as null. RecordLayout holds the fields in declared order, so a slot is an index. The impl has of, which maps fields with the private slot_of helper, of_types, which takes name and type pairs from any iterator with the lifetime a and makes every field required, and slot, which finds the position of a name with position. Passing an iterator bound lets callers pass a map of event payload types without converting it first.

## Deciding the representation
Lines: 85-125
Repr of takes an OirType and returns its representation with an exhaustive match. Boolean gives Bool, Integer gives Int of 64 bits, and Sized with a non float width gives Int of that width, using a match guard; other Sized, Number, Money and Instant give Number. Many string-like types, such as Email, Url, Uuid, Enum and Reference, give Text. Arrays, tuples, maps and optionals recurse, and a Struct with no additional fields becomes a Record. Union and Row and TypeRef map directly. A struct that allows additional fields, dates, files, nodes, orbitals, behaviors, S-expressions and type variables are Boxed. The match has no wildcard, so a new OirType forces a decision here.

## Path steps
Lines: 127-153
PathStep is an enum for one step of a binding path: Slot, Index, Length and Key. ResolvedPath holds the steps and the representation read. The private function optional wraps a Repr in Optional unless it is already optional or boxed, using a binding pattern with the at sign and an or pattern, already at the pattern.

## Resolving a path
Lines: 155-218
resolve_path takes a binding, the representation of its root, and two closures given as trait object references: row, which gives a layout for an entity name, and named, which gives the representation of a named type. It walks the path segments. For each segment it first unwraps the current type in a loop: an Optional marks the path as nullable and unwraps the inner Repr with a dereference of the Box; a Row is replaced by the entity record layout, or Boxed if unknown; a Named is replaced by its definition, with a counter that stops after 64 steps, so a recursive type cannot loop forever.

Then it matches the current Repr and an optional parsed index. A Record finds the slot by name or falls back to a dynamic Key with a Boxed result; a non-required field makes the path nullable. A Tuple with an index in range gives an Index step. A List with an index gives an Index step and marks nullable, and the words length and count give a Length step of integer type. A Map gives a Key step. Anything else is a dynamic key. The comment says a step through a value that may be null reads null, so everything after is optional. The final representation is wrapped with optional when nullable is set.

```mermaid
flowchart LR
A[binding path] --> B[unwrap optional row named]
B --> C[match record list map]
C --> D[PathStep]
D --> E[ResolvedPath]
```

## Tests and how the crate uses it
Lines: 220-328
The tests build an account record with an id, balance, ratio, optional note, tags list and nested owner. They check that a field sits at its declared slot, that a nested field keeps its width, that a number is not a bare float, that an absent-able field is optional with a control for a required one, that a list element may be out of range and its length is an integer, that an undeclared field is a dynamic key, that a row reads through the entity layout, that a recursive named type stays finite, and that types with no fixed kind are boxed.

Code generators use Repr and resolve_path to decide how to store and read values. They are defined in other crates.
