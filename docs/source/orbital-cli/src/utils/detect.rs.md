## What this file is for
Lines: 1-31
This file in orbital-cli detects which syntax a source string uses, parses a schema from either syntax, and maps parse errors into the structured rows that validate with the json flag prints. It imports translate_schema_content from the i18n file, the crate's ValidationJsonError and the compiler's ErrorCode enum.

InputSyntax is a Copy enum with OrbJson and Lolo. detect_syntax strips a byte order mark, trims leading whitespace, reads the first character and matches on the Option: a left brace means .orb JSON, anything else is lolo. The rule is simple and structural, in line with the crate's no heuristics rule, since every valid .orb JSON starts with a brace.

```mermaid
flowchart LR
A[content] --> B[detect_syntax]
B -->|brace| C[OrbJson]
B -->|other| D[Lolo]
```

## Parsing with typed errors
Lines: 32-140
parse_schema_auto and parse_schema_auto_anchored return anyhow results for older callers. The anchored one passes a prior schema that anchors ids a lowering reuses, and wraps the typed error with its describe text. TypedParseError is a public enum with three variants: Lolo with the lolo crate's error, Json with a message, and RetiredKeys with a list of retired trait key rows. Its describe method matches on self and builds a one line message, joining retired key rows with a semicolon.

parse_schema_auto_typed forwards to a private anchored function. That function matches the syntax: for lolo it picks parse_and_lower_str_with_prior_at when a prior exists, else the plain version, then converts the error with map_err and a variant constructor used as a function. For JSON it translates the content, parses it, stamps the schema with ensure_stamped and converts a parse failure through json_parse_error. parse_schema_auto_typed_with_map does the same but returns the source map on the lolo branch, so its return type is a tuple with an Option.

```mermaid
flowchart LR
A[parse_schema_auto] --> B[typed anchored]
B --> C[orbital_lolo parse]
B --> D[parse_schema]
D --> E[json_parse_error]
```

## Mapping errors to rows
Lines: 141-244
json_parse_error reads the content again as a Value, asks for retired trait keys with unwrap_or_default, and returns RetiredKeys when there are any and Json otherwise, so a retired key gets its own code and replacement.

typed_parse_error_to_json returns a vector of ValidationJsonError, taking the error and optionally the source text. It matches on the variant. A Json error becomes one row with the code JSON_PARSE_ERROR. RetiredKeys becomes one row per key with the retired key code and its replacement as the suggestion. A Lolo Io error gives LOLO_IO_ERROR. These arms repeat a long struct literal with the same optional fields set to None, which shows how verbose Rust struct construction can be without a builder.

The Lolo Parse arm is the largest. It reads the span of the error and builds source_grounded, an Option of a pair of suggestion and fix guidance, by a long chain of or_else calls. Each link tests the parse error message for a known shape and then calls a hint function that reads the real source line. The first one handles a line that is a slash comment. Later links handle JavaScript style calls, braced lambda bodies, a second binding in a value and infix operators in calls.

## The chain of hint rules
Lines: 245-575
The rest of the chain follows the same pattern: a condition on the message, then a helper. Cases include a type declaration without an equals sign, infix operators that appear as identifier tokens, knobs written straight inside a uses body, generic style type syntax, bare quoted strings in objects, infix in an object value, JSX markup in an object position, a colon after an operator head, unbalanced closers, parenless effects, a parenthesis that should be a brace, orbital keywords inside a trait, surplus closers, effects under a listens entry, transition arms outside a state, markdown dividers, version strings on an orbital header, an equals inside a let, JSX attribute errors, flat files with no orbital block, spaces in event names, defaults where they are not allowed, function types in fields and invented trait blocks.

The closures passed to or_else capture the message and the source by reference. Each rule is line grounded, meaning it reads the exact line of the error, which the comments say is deliberate so that a teaching hint cannot misdirect. If no hint is found, inner.hint supplies the lolo crate's own suggestion. The row has code LOLO_PARSE_ERROR and a path made of the file, line and column, and placed attaches the source position.

## Type errors and lowering errors
Lines: 576-759
The next arm handles lowering failures that carry a TypeError. It builds a path from the span, and matches on each TypeError variant to pick a code and a suggestion: unknown type with a did you mean hint or a foreign type translation, circular type, kind mismatch, composition conflict, annotation mismatch, unknown or wrong count of type parameters, event type of the wrong kind, forbidden generic types, unresolved payload sibling, ambiguous union, event reference position and union arm collision. Codes come from ErrorCode as_str or from string constants. The match is exhaustive, so a new variant forces the author to add a row.

Two guarded arms follow, using matches! on the innermost lowering error: one for missing language data, which delegates to language_data_json_error, and one for a behavior package that is not installed, which sets the needs_install flag and tells the user to run orb add. A final arm gives a generic LOLO_LOWER_ERROR with a position when the inner error has a span.

```mermaid
flowchart LR
A[TypedParseError] --> B[Json row]
A --> C[RetiredKeys rows]
A --> D[Lolo Parse row]
A --> E[Lower rows]
A --> F[Io row]
```

## Tests
Lines: 760-823
Three tests check that a lolo parse error rendered with a real path starts with that path and carries the lightbulb hint, that a bare array type gets its own ELOLO code and a bracket array parses, and that a retired trait key is reported with its code and path while a declared dispatch parses.

## Hint helpers for common mistakes
Lines: 824-1316
The second half of the file holds the helper functions the chain calls. foreign_type_translation maps names from other languages, such as array, integer, bool and dict, to the lolo spelling, returning an Option of a static string. slash_comment_line_hint, js_call_syntax_hint, swallowed_block_entry_hint, braced_lambda_body_hint, uses_inline_config_hint and the rest each take the source text and a line, sometimes a column, and return an Option of a pair of strings: what is wrong and how to fix it.

The pattern is repeated: read the error line with lines and nth, using checked_sub and the question mark operator to return None early when the line is zero or missing, test a precise shape on that line, and return a hint only if it matches. Several use string methods such as trim_start, split_whitespace, find and strip_prefix. Helpers like event_name_space_hint build a corrected name from the words on the line, and infix_in_call_line_hint rebuilds the prefix form from the line's own pieces so the fix can be pasted. Doc comments cite the real failed runs that led to each rule.

```mermaid
flowchart LR
A[error line] --> B[hint helper]
B --> C[shape test]
C --> D[suggestion and fix]
B --> E[None]
```

## Delimiter replay and the language data error
Lines: 1317-1545
EFFECT_HEADS is a constant array of eleven effect operator names used by parenless_effect_at_trait_level_hint and parenless_effect_in_tree_hint to recognize a bare effect keyword. unbalanced_closer_hint, infix_in_call_line_hint and surplus_closer_hint build their text from a delimiter replay.

replay_delimiters walks the source from the top to just before the error position, keeping a stack of open parentheses, brackets and braces with their line and column, and skipping string literals and double semicolon comments. A closer pops only when it matches the stack top; otherwise the first mismatch is recorded, so the stale opener stays and is named as the culprit. A closure record_mismatch updates the first mismatch through a mutable reference. Match arms with guards using matches! on the stack top decide whether to pop. innermost_open_delimiter returns the last stack entry.

language_data_json_error is pub(crate) and builds a row for a missing or incompatible installed core or std package: a suggestion with the install command when the package is not installed, otherwise a note to run orb update with the global flag. It is environment information, never a schema authoring error. The validation file and the parse commands use it, and the utils mod file re-exports detect_syntax, the parse functions, TypedParseError and typed_parse_error_to_json.
