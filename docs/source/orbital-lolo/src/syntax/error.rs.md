## What this file is for
Lines: 1-84

This file holds every error type of the .lolo front end: lexer errors, parser errors, lowering errors, type errors and the top level error that wraps them. Each stage of the pipeline returns its own enum, and one outer enum combines them for the command line. The file imports Span from the ast module and the Error derive macro from the thiserror crate.

The thiserror derive is the language idea to learn first. Placing derive Error on an enum, together with an error attribute on each variant, generates the Display implementation from a format string and implements std::error::Error. In the format strings, names in braces refer to the variant's fields, and a format like {ch:?} uses the Debug form of a field.

LexError has seven variants, each carrying plain data such as a character, a line and a column: UnexpectedChar, UnterminatedString, InvalidEscape, InvalidUnicodeEscape, InvalidNumber, InexactInteger and UnterminatedBlockComment. The span method matches on all of them with one or pattern, binding line and col from every variant, and builds a Span of length one. The hint method returns a pair of optional strings, a suggestion and a fix. It matches on literal characters inside the variant pattern, such as a semicolon, a single quote, a backtick, an en dash and curly quotes, and gives a short teaching message for each. A final wildcard arm returns two Nones.

```mermaid
classDiagram
LexError <|-- UnexpectedChar
LexError <|-- UnterminatedString
LexError <|-- InvalidEscape
LexError <|-- InexactInteger
LexError <|-- 3 more variants
```

## ParseError
Lines: 86-232

ParseError is the parser's enum. Its first variant, Lex, has the attribute from on its field, which makes thiserror generate a From implementation from LexError, so the question mark operator converts a lexer failure into a parser failure automatically. The other variants cover an unexpected token, an unexpected end of input, too many arguments to an s-expression head, an extra argument to set, a nested set, an unclosed delimiter, unknown keyword, invalid persistence mode, tick tag problems, a sourced listen annotation, invalid types and s-expressions, durations, sigils, a missing identifier, a bare binding reference and three option errors.

Most carry a Span, and the format strings read span.line and span.col as extra positional arguments. Some variants hold a static string slice, such as context in UnknownOption, which has the lifetime static, meaning it lives for the whole program and needs no ownership. Several messages start with a code such as ORB_L_OPTION_UNKNOWN, which tools can match on.

The span method matches every variant to find the location, using a long or pattern for variants that share the field name span. The two cases that name the span differently, UnclosedDelimiter with open_span and UnexpectedEof with span, get their own arms. The Lex variant delegates to the inner error.

```mermaid
flowchart LR
A[LexError] -->|from| B[ParseError]
B --> C[span]
B --> D[hint]
```

## Teaching hints for parser errors
Lines: 234-467

ParseError::hint is one large match that returns a suggestion and a fix. Arms use guards, written with if, to look at the message text or the expected and got strings. For example, one arm reacts to a message containing the word Comma and explains that arrays are whitespace separated. Others recognise a transition effect that was invented, a bang inside an array type, a when keyword, bare binding names, slash slash comments, an object literal where a code block was meant, a stray closer left over from a render block, and surplus braces that close a trait or orbital early.

The comments record where each case came from, with run numbers from earlier language model attempts. The arm for a surplus brace uses a nested closure with any over an array of keywords. The function looks_like_event_identifier, defined later, helps recognise an event name outside a state. Arms are tried in order, so the specific ones come before the general fallbacks. The design keeps the teaching text next to the error types instead of in the command line code.

## Retired word errors
Lines: 469-535

RETIRED_TRAIT_CATEGORIES is a constant slice of old header words. The pub(crate) function trait_header_word_error maps a word to a LowerError::Coded, choosing a retired code for old categories, instance, collection and local, and an unknown word code otherwise. retired_entity_word_message, entity_header_word_error, listen_external_error and app_header_legacy_error build similar coded errors for entity words, the retired external listen spelling and the pre-bracket app header. Coded holds a static code string and a message, so callers and tools can see a stable identifier.

## LowerError, first half
Lines: 537-900

LowerError is the lowering stage's enum. Coded carries a code and a message. The next variants cover an unknown alias, a config type in an entity, a missing entity, unknown states, missing timeout targets, durations, persistence, an internal bug, notify arity and level, message keys, payload types and collisions, payload spread problems, field projection, payload alias mismatches, a payload that is not produced, unread config knobs, a render prop that is not a record, an entity field never set, a shared entity without persistence mode, an unresolved listen source, a self referential config default, an unreachable button transition, emit payload checks, set type mismatches, enum members, an entity name that shadows a trait union type, and unknown trait and page references.

The doc comments explain which gap or rule each variant enforces and why it is checked at parse time rather than later. Several error attributes build text from expressions, such as unread.join, which shows that the format arguments can be any expression. A few messages break a string with a backslash at a line end, which removes the newline and the leading spaces in the literal.

## LowerError, second half
Lines: 901-1193

The rest of LowerError continues with an unknown orbital reference, rebind target entities that miss required fields, config override type mismatches, undeclared config wiring, unknown config keys with a nearest key suggestion, and behavior package problems. BehaviorPackageNotInstalled is a separate structured variant so the command line can report a needs_install answer, and LanguageData wraps an error from orbital_core_base. AmbiguousBehavior and BehaviorSourceUnreadable cover discovery failures. OddTypeArgCount covers a malformed double colon annotation.

A long family of match errors follows: arm type unsupported, knob undeclared, duplicate arms, unreachable arms, wildcard required, inexhaustive match, undeclared and non union scrutinees, an invalid discriminant, and a refined member that the selected variant lacks. Two variants wrap other values. Type holds a TypeError, and At holds a span, an exact flag and a Box of LowerError. The Box is required because the enum would otherwise contain itself, and it lets an error carry its own location while keeping the original error inside.

## TypeError and TypeKindName
Lines: 1195-1356

TypeError is the resolver's enum. Every variant carries a Span. The variants are UnknownType with a suggestion, CircularType with the cycle path, KindMismatch, CompositionConflict, AnnotationMismatch, AmbiguousUnion, UnknownTypeParam, WrongTypeArgCount, EventTypeWrongKind, GenericTypeForbidden, PayloadSiblingUnresolved, EventRefPosition and UnionArmCollision. The generic type message lists which words are forbidden and what to write instead.

TypeKindName is a small Copy enum used only in messages, with a hand written Display implementation. Implementing the Display trait means writing a fmt method that receives a formatter and writes into it, here with write_str after a match that returns a static string for each kind. TypeError::span matches every variant with one or pattern and copies the span out.

```mermaid
classDiagram
LowerError --> TypeError : Type
LowerError --> LowerError : At inner
TypeError --> TypeKindName : KindMismatch
```

## Helpers and locating errors
Lines: 1358-1442

looks_like_event_identifier takes the debug text of a token and checks that it has the shape Identifier with an all capital name. It uses let-else to return false early at each failed find. hint_suggestion turns an optional suggestion into a did you mean phrase and is used inside error attributes.

The second impl block for LowerError gives it location methods. span returns an Option and is Some for Type and At. span_is_exact says whether the span is the offending token. innermost follows At wrappers recursively to the original error. located_exact wraps an error with an exact span, and located wraps it only when it has no span yet and the new span is not the default, so the innermost location wins.

The Located trait is a small extension trait with a located method, implemented for Result of T and LowerError. It uses generics and map_err, so any Result with this error type can write result.located(span). The trait is pub(crate), so only this crate uses it.

## LoloError and use in the crate
Lines: 1444-1495

LoloError is the top level error returned from parse_and_lower. Its variants are Io, Parse and Lower, each with the file path. The render method produces path:line:col followed by the message, using the span of the inner error when it exists. The hint method delegates to the parse error and returns nothing for the other variants. render_with_hint appends a suggestion line and a fix line, using Unicode escapes for the lightbulb and the arrow, so the output is safe in any source encoding.

The rest of the crate returns these types from the lexer, the parser, the lowering passes and the type resolver. The command line and editor tools call render and render_with_hint. Those callers are defined in other files.
