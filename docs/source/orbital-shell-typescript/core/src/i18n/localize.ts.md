## What this file is for
Lines: 1-46

This module renders an English lolo program, and an orb document, in another language. Its header says it is the forward direction of the i18n module: everything else goes from native to English so a program written in Arabic or Slovenian compiles, and this file mirrors that by taking the canonical English program and showing it in the reader's own vocabulary.

The header gives the key design reason. The contract says the parser canonicalizes at the grammar position that expects a word, never by text replacement. Words such as entity, type, fields, name, label and description are vocabulary words and also the commonest pattern property keys, and object keys are taken verbatim, so blind word substitution would corrupt programs. The renderer therefore walks the token stream with a stack of frames that reproduces the parser's positional expectations, translates only where a vocabulary word belongs, and splices the result into the original source by span so comments, blank lines and alignment survive. The gate is round-trip equality: emitting orb from the translated program must equal emitting from the English one.

The imports are getVocabulary and the I18nSection, LanguageCode and OperatorTables types from the index, lexLolo and the LoloToken type from the lexer, and the JsonObject and JsonValue types.

## Forward maps
Lines: 47-175

LOLO_SECTIONS lists the twelve vocabulary families that a lolo token can draw from, without orb, which holds JSON keys. CANON_ANY_ORDER is the order in which the parser tries sections for an identifier, so the first section claiming a native word decides which English word it reads back as.

forward builds an English to native map for some sections and keeps only entries the parser will read back as the same English word. The comment explains the reason: Arabic has no letter case, so the event keyword and the Event shape share one spelling, and the coverage gate only forbids collisions within a section. The inner function canon resolves a native word in the given order and then through operators. The add function inserts an entry only when canon returns the same English word. When an entry is dropped, the English word stays in place, which is always legal because every language accepts English spellings.

localizeMap is exported and returns the flat map across all lolo families plus operators. isWordShaped uses a regular expression to keep symbolic operators such as plus and the comparison signs as symbols, since they are notation and not words.

```mermaid
flowchart LR
A[getVocabulary] --> B[forward]
C[resolution order] --> B
B --> D[localizeMap]
B --> E[localizeLoloSource]
B --> F[localizeOrbValue]
```

## The frame stack
Lines: 176-266

FrameKind is a union of ten string literals naming grammar contexts: root, paren, object, array, mods, type-array, block-fields, block-body, binder-list and binder-pair, each with a comment. The Frame interface records the context's current statement head, the block head that opened it, whether a colon has passed, whether an equals sign has passed, the parenthesis head, whether a binder list was seen, and refBody, true inside a trait reference body, where a config block assigns values rather than declaring types.

Three constant Sets guide the walk. FIELD_BLOCK_HEADS names blocks whose statements are field declarations, EVENT_BLOCK_HEADS names blocks whose statements are event names, and NAME_INTRODUCING lists keywords after which the identifier is the author's name. NAME_PUNCT lists punctuation after which an identifier is a target name.

An interface with several flags plus a stack of them lets the code track nesting the way a parser does, without building a syntax tree.

## Rendering lolo source
Lines: 267-491

LocalizeLoloOptions carries the operator tables, supplied by the caller because core must not import std. localizeLoloSource returns the source unchanged for English. Otherwise it builds nine maps, each with the resolution order the parser uses at that position: keywords, shapes, types, modifiers, s-expression heads, sigils, binding sigils, literals, units and reserved events.

It lexes the source, keeps an array of edits with start, end and replacement text, and a stack that starts with a root frame. A local function replace pushes an edit when a word-shaped token has a different native form. The main loop skips comments, resets statement state at the start of a statement, which is detected by a newline or a brace, and then handles each token kind.

Punctuation maintains the stack: an opening parenthesis, brace or bracket pushes a frame chosen by parenFrame, braceFrame or bracketFrame, a closing delimiter pops, and colon, equals and comma update flags. Object and array frames are opaque, since pattern data is never translated. Sigils are translated by their root with the right map. Identifiers go through a switch on the frame kind: only the head of an s-expression is vocabulary, binder names are never translated, modifier lists translate before the colon, type arrays and field types translate, and root and body statements use keywords or types.

## Frame choice helpers and edits
Lines: 492-568

parenFrame treats a group directly after let, fn or lambda as a binder list, because names there belong to the author. braceFrame decides whether a brace opens an object literal, a field block or a keyword-led body, using the rules in its comment. bracketFrame chooses between array, type-array and modifier list. isExpression is true for frames holding expression data.

applyEdits sorts edits by start, skips any that overlap an earlier edit, and builds the output by copying the text between edits and appending the replacements. Splicing by span is what preserves the original formatting.

## Rendering orb values
Lines: 569-648

localizeOrbValue renders an English orb value in a language and is described as the exact inverse of the Rust translate function. It builds maps for orb keys, types, tags, heads and sigils and defines a recursive walk that carries an inExpression flag. An array whose first element resolves as an s-expression head gets that head translated and its other items walked in expression mode. An object's keys go through the orb map; a type string is translated only outside an expression, because inside a render-ui props object the same key names a pattern, which is opaque. A persistence value goes through tags, and a string starting with at translates its sigil root. The comment records a bug where one pattern name collided with a field type word, and explains that a symmetric error is invisible to a symmetric gate.

The i18n index re-exports localizeMap, localizeLoloSource, localizeOrbValue and LocalizeLoloOptions. Hosts that show a program in the reader's language call them.
