## What this file is for
Lines: 1-30

This module builds a structural index over a lolo source text and produces text-span edits against it. Its header says it was moved from the scene editor of another app so every editor of lolo shares one owner. It is explicitly not a lolo parser: the orb binary's parser is the parser of record, and the server's emit and validate steps are the correctness gate after every mutation. This module only locates the constructs the editor changes, such as uses, entity, traits, config entries, events, listens and pages, as spans of the text, and returns TextEdit lists. Every byte outside a touched span is preserved, so applying an empty edit list is the identity.

Span has a start and an end offset. TextEdit has a start, an end and an insert string. LoloValue is a recursive union of string, number, boolean, null, a readonly array of itself and an object of itself, which describes any lolo literal value without using any or unknown.

## The index types
Lines: 31-128

A group of interfaces describes what the index records. UsesDecl holds an alias, a source and a span. TypeDecl and EntityFieldDecl record names and spans, and EntityDecl adds tags, fields and a body span. ConfigEntry records a key, an optional type for the inline typed form, the span of its value, the raw value text and its span. EventsEntry maps an upstream event to a local one. BlockDecl has a span and a body span, and ConfigBlock and EventsBlock extend it with entries, which is interface inheritance.

TraitDecl records a trait's name, whether it is inline, the alias, trait and entity for a reference, a rebindable flag, spans, optional config, events and listens blocks, and the state blocks. PageDecl holds the path, name, trait names, an optional span of the arrow token and the span of the trait list. LoloDocument is the whole index: the text, optional app, the orbital, and lists of uses, types, entities, traits and pages, plus the indent of the orbital's children. ListenRoute has a source, an event and a local name.

```mermaid
classDiagram
class LoloDocument
class TraitDecl
class EntityDecl
class PageDecl
LoloDocument --> TraitDecl : traits
LoloDocument --> EntityDecl : entities
LoloDocument --> PageDecl : pages
```

## Scanning helpers
Lines: 129-272

These small functions scan text while respecting strings and comments. isIdentStart tests a character with a regular expression. skipString moves past a string literal and honors backslash escapes. skipComment handles a block comment that opens with a hash and equals sign and a line comment. isCommentStart recognizes double semicolons or a hash.

matchDelimiter finds the closing partner of an opening brace, bracket or parenthesis by counting depth, skipping strings and comments, and returns minus one when unbalanced. scanValueEnd finds where a value ends, stopping at a newline at depth zero, and trims trailing whitespace. lineStart, lineEnd and indentOf locate lines and indentation.

statementStarts is a generator function, marked with an asterisk, which yields lazily. It walks a body and yields the offset of each direct child statement: the first identifier character of a line at depth zero. A generator is a function that can pause at each yield and resume, so callers use for of over it.

## Parsing the index
Lines: 273-445

aliasForBehavior turns a kebab case behavior name into a PascalCase alias. Several regular expression constants recognize a uses line, a type, an entity, a reference trait, an inline trait, a page and a field. blockAt builds a BlockDecl when a delimiter is balanced and returns null otherwise.

parseConfigBlock reads the statements of a config block, skips annotation lines starting with an at sign, and for each key detects the inline typed form with its type and finds the value span with scanValueEnd. parseEventsBlock uses a global regular expression and a loop with exec to collect upstream and local names. parseTrait first tries the reference pattern and then the inline one, finds the body, and then scans the statements for config, events, listens and state blocks. parseEntity collects fields. bracketEnd finds the end of a declaration whose modifier bracket spans lines. parsePage works out the arrow span and the trait list span, including the empty insertion point of a trait-less page.

## The document parser and edits
Lines: 445-588

parseLoloDocument finds the orbital block by a multiline regular expression and throws an Error if there is none or if it is unbalanced. It reads an optional app line with a version in a bracket or in the older forms, then loops over the statements of the orbital's body, recording the indent once and dispatching each statement to the uses, type, entity, trait or page parsers.

applyEdits sorts edits from last to first, throws when two overlap, and applies them by slicing, so earlier offsets stay valid while later text changes. quote escapes a string. formatLoloValue renders a value in the corpus style, with objects inline with commas, arrays of objects one per line without commas, and scalar arrays inline separated by spaces. inferLoloType guesses a type name from a value. findTrait throws when a trait is missing. insertAtBlockEnd and childIndentOf work out where and how to insert a line into a block, keeping existing bytes untouched.

## Edit operations
Lines: 589-893

addUses inserts a uses line unless one exists for the same source or alias. usesAlias reads an alias. addTraitRef builds the text of a trait reference with events and config blocks and anchors it before the first page. removeTrait deletes the trait, removes it from pages that list it, and removes its uses line when nothing else needs the alias. findPage, appendPageTrait and removePageTrait edit a page's trait list, and removing the last trait removes the arrow too, since a dangling arrow does not emit.

setConfigValue replaces an existing value or adds a line in the typed or untyped form, or creates a whole config block. indexOfLineCol converts a line and code point column to an offset. setEmbedAttribute locates an inline embed tag and replaces or adds an attribute. arrayElementSpans finds the elements of an array literal. patchObjectLiteral patches scalar fields of an object literal and appends unknown keys. setConfigArrayRow patches one row of an array config. renameEvent edits an events block for a referenced trait. addListens adds a listens route, and the comment warns that on a referenced trait a listens block replaces the atom's set, so the atom's own routes are restated first.

```mermaid
flowchart LR
A[parseLoloDocument] --> B[LoloDocument]
B --> C[edit functions]
C --> D[TextEdit list]
D --> E[applyEdits]
```

## Entity fields and how the crate uses it
Lines: 894-910

LoloFieldInput describes a field with a name, a type and an optional default. addEntityFields throws when the entity is missing, keeps only the fields not already present, and returns one edit that inserts a line for each at the end of the entity body, using the same child indent as the existing fields. It returns an empty list when nothing is missing.

Every editor of lolo uses this module to index a source and compute edits, then applies them with applyEdits and sends the result through the server's emit and validate steps, as the header says. The editors are defined elsewhere.
