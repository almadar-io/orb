## What this file is for
Lines: 1-99

This is the root of the .lolo parser in the orbital-lolo crate. The parser is recursive descent over a flat token stream produced by the lexer, and it is driven by keywords and punctuation, not by indentation. The file owns the Parser struct, the token cursor helpers, the top-level program and orbital parsing, and a set of shared helper functions. The other parts of the grammar live in submodules that each add an impl Parser block: entity, trait, page, type, expression, grants, jsx and orbital.

The imports bring in the AST, the error types, the token types, the language table type Lang and the SExpression type. Four constant slices of string slices list the legal keys of the app bracket, the orbital bracket (which reuses the grant keys), the page bracket and the page remap bracket. Constants like these are checked at runtime by the bracket parser, so a typo in a key becomes an error that lists the valid keys. The mod declarations at the end expose some submodules to the whole crate and keep others private, which shows how pub(crate) and private modules limit visibility.

```mermaid
flowchart LR
A[parser mod] --> B[entity]
A --> C[trait]
A --> D[expression]
A --> E[grants]
A --> F[orbital]
A --> G[4 more modules]
```

## Entry points and the Parser struct
Lines: 100-224

parse_str lexes a source with tokenize_with_comments, detects the language from the first identifier, builds a Parser, parses the program, and attaches the comments. parse_app_header reads only the app header: it uses a LazyTokens lexer so that a body that does not lex cannot make the header fail. Its final match chooses between a stored lex error and the header result. parse is an alias, and detect_language returns the language code of a source. detect_lang uses find_map over the tokens and and_then to look up the language by the first token, falling back to English.

The Parser struct is private. It holds the tokens and a position, an optional lazy lexer, a stored lex error, and the state for inline trait hoisting: pending traits, their producers, and a counter. It also tracks binding scopes for let and lambda, quasiquote and template depths, span capture buffers, two one-shot flags, and a reference to the language table. The field lang has a static lifetime reference to a Lang, which means the table lives for the whole program, so the Parser needs no lifetime parameter.

## Span capture and literal helpers
Lines: 225-452

synthetic_trait_name builds a collision-free name from the producing trait, the word Inline, the referenced trait and a counter, looping until the candidate is unused. Parser::new fills every field.

capture_expr_spans takes a closure, impl FnOnce(&mut Self) -> Result<T, ParseError>, runs it, and returns its value together with the spans recorded during the run. It saves and restores state with Option::replace and std::mem::take. record_expr_span, reserve_expr_span and widen_reserved_span record a token span under the current path trail and later widen it so the span covers a full construct on one line.

parse_config_value is the same pattern for dotted event references. take_trait_value_literal and take_relative_trait_value_literal read run-of-token literals such as Alias.traits.Name by looking ahead with peek_n and destructuring tuples of token kinds in let-else statements. The relative form also checks that the tokens are flush against each other. take_dotted_event_ref extends an identifier into a dotted event address. with_trail_seg pushes a path segment for the length of a closure and truncates it back. is_lexically_bound checks binding scopes with nested any calls.

## The token cursor
Lines: 453-647

The cursor helpers are small methods. peek returns a reference to the current token kind, peek_n looks ahead and clamps to the last token, and peek_span returns the span. scoped_span sets the scope end of a span to the end of the last non-blank token consumed. advance moves the position forward unless at end of file, and when a lazy lexer is active it refills a lookahead window of 64 tokens, the associated constant LOOKAHEAD. fill_to hands the work to the lazy lexer and converts a lex failure into an Eof token plus a stored error.

skip_newlines, expect_newline_or_eof, expect_ident and expect_kind consume expected tokens or return typed ParseError values. expect_kind compares token kinds using std::mem::discriminant, which ignores the data inside variants. The canon_ methods convert annotation, sigil and event words through the language table. expect_keyword and check_ident add debug assertions that the word is in the known vocabulary, and accept a word either as English or as any canonical native spelling.

```mermaid
sequenceDiagram
participant P as Parser
participant L as LazyTokens
P->>P: peek and peek_n
P->>P: advance
P->>L: fill_ahead
L->>P: next tokens
```

## The program and the app header
Lines: 648-900

parse_program skips newlines, reads the app header if present, and then loops over top-level items: a type alias, a uses declaration, or an orbital. Anything else returns an error naming the three valid starters. The result is a Program.

parse_app_header reads the app keyword, a name, and an optional positional version, either vN or a string, which marks the program as using a legacy form. Next comes an optional modifier bracket. A closure passed to parse_modifier_bracket matches on the key: version, description, theme, themes, locales, formatLocale, egress, inbound, store, deployment, site metadata, and every grant key, via a guard arm that checks GRANT_KEYS. Without a bracket, the older line-based form is parsed and flagged as legacy. An optional app-level config block follows.

parse_string_items reads a bracketed list of strings. parse_format_locale validates a language-region tag with three small closures for language, script and region, and matches a slice pattern on the number of parts, either two or three.

## Modifier brackets and option values
Lines: 901-1070

parse_locale_items reads a bracketed list of identifiers. parse_modifier_bracket is the shared bracket parser for the app header and pages. It takes a context string, the list of valid keys, and a mutable closure on_entry, bound as impl FnMut(&mut Self, &str). The closure receives the parser itself, so it can consume the value after each key. The parser canonicalizes each key through the language table, rejects unknown keys and repeated keys, and accepts commas or newlines between entries.

parse_head_modifier fills a PageModifiers record for access, indexing, title, description, translation, label, icon, roles and image. parse_role_list splits a quoted comma list, trims, filters and collects. parse_option_string and parse_option_word read a quoted string or a canonical word from an allowed list, returning a static string slice, so the result needs no allocation.

## Page metadata, themes and the orbital
Lines: 1071-1344

parse_page_meta accepts a string literal or an i18n call with a constant key and builds a PageMeta. parse_theme_items and parse_theme_value read a theme key string or an inline theme.

parse_orbital reads the orbital keyword and name, an optional grant bracket handled with the same bracket parser and the grant value parser, an optional type annotation, and the reference form check: an equals sign hands off to parse_orbital_reference in the orbital module. For the inline form it loops over uses, expects, type, entity, trait, page, theme, config and top-level s-expressions. The first entity is the primary one and later ones go to a list of extra entities.

After the loop, hoisted inline trait fragments are flushed. Fragments are appended to the traits, and a fragment without its own dispatch mode inherits that of the trait that produced it. Each inline page gets the fragments that belong to it: those whose producer the page declares, those with no producer, or all of them if there is only one inline page. The counter is not reset, because names must be unique across the whole file.

```mermaid
flowchart LR
A[parse_orbital] --> B[parse_entity]
A --> C[parse_trait]
A --> D[parse_page]
A --> E[parse_expects_decls]
A --> F[parse_orbital_reference]
```

## Inline themes
Lines: 1345-1611

parse_orbital_theme reads the theme keyword and either a quoted registry key or an inline block. parse_inline_theme loops over name, displayName, tokens and variants. It uses match arms with guards on the identifier text, since keywords here are plain identifiers. The name is required, and ok_or turns a missing Option into an error.

parse_theme_token_categories reads category blocks such as colors, radii and spacing. For categories that have typed axes, the entries are checked against tables of allowed keys, THEME_TYPED_AXIS_KEYS, and of allowed values, THEME_TYPED_AXIS_VALUES, which are defined elsewhere. A long match assigns the entries to the right field of ThemeTokenMaps. parse_theme_string_map reads key and quoted value pairs, and accepts numeric keys for scales.

## Uses and expects
Lines: 1612-1800

parse_use_decl reads uses, an optional lazy marker, an alias, the word from, a path string and an optional brace block with a config override.

parse_expects_decls handles the expects declaration in four forms: entity, trait, page and config. For an entity, the tags are read by parse_expects_entity_tags and the shape by parse_expects_shape; an identity entity is stated as a shape only. For a trait, parse_expects_trait_body is called. For a page, the target is either a quoted route or a protocol word. Retired spellings, expects identity and expects event, produce errors that name their replacements. Each parsed kind is wrapped in an ExpectsDecl that carries the span.

## Expects bodies and shapes
Lines: 1801-2050

parse_expects_page_traits reads an optional arrow and a comma-separated list of trait names. parse_expects_config reuses the real config block parser and then refuses annotations on knobs, because annotations describe a provider and not a requirement. parse_expects_entity_tags reuses parse_tag_list with the self mark allowed, then refuses retired words, a collection name, a store, and identity combined with other tags.

parse_expects_trait_body reads emits blocks, states with a holds proposition, and states with transitions. A state may name only the state and its edges: a guard, effects, a match or a time bound is refused. The method builds ExpectsKind values of Event, State and Transition. parse_expects_emits reuses parse_emits_block and refuses scope and annotations. parse_expects_shape reads an optional brace block of fields, access directives and invariants using the entity parsing methods, requires it to be non-empty, and rejects config-only types.

## Duplicate expectations and shared helpers
Lines: 2051-2200

ExpectedTags is a small struct with derive Default. expects_duplicate compares a new declaration with the existing ones using find_map over a match on a pair of ExpectsKind references. Each arm has a guard comparing the names, and returns a human-readable description of the duplicate. Matching a tuple of two enums with guards is the idiom used to compare like with like and ignore the rest.

duration_to_ms maps a suffix to milliseconds. reject_match_effect_head rejects a match at the head of an effect, because a match produces a value, not a list of effects. is_primitive_type asks the crate's keyword vocabulary whether a word is a primitive type.

## Config-only types and match detection
Lines: 2201-2340

type_expr_config_only_type returns the name of a config-only type found anywhere inside a type expression, such as trait, slot, pattern, secret or a payload sigil type. It forwards to type_expr_config_only_type_allowing, which takes a list of brands to allow; a runtime entity may hold an SExpr, as the constant RUNTIME_ENTITY_ALLOWED records. The function is an exhaustive match on TypeExpr that recurses into arrays, tuples, maps, optionals, unions and objects, using find_map and or_else to find the first hit.

type_expr_contains_match and type_body_contains_match detect a type-level match anywhere inside a type or a type alias body, used to forbid it outside an event payload field. is_block_keyword lists the words that start a block.

## Event names and sigils
Lines: 2341-2396

is_event_name checks that a name begins with an uppercase ASCII letter or a letter in a caseless script, and that the rest are alphanumeric or underscores. is_event_name_at_peek applies this to a token. config_ref_knob accepts only config dot knob with a plain name. canon_sigil_root_for is a free function so that code without a Parser can use it; it splits at the first dot with split_once and canonicalizes only the root.

## The tests, part one
Lines: 2397-2750

The test module starts with a helper p that parses and panics on failure. The first tests cover a minimal orbital, header-only parsing with a body that does not lex, and a header read compared with a whole parse. App header tests check the version forms, theme and description, and that an app theme is not captured by an orbital theme. Inline theme tests check tokens, variants, typed axes, unknown keys, nested scale keys and numeric spacing keys. Entity tests check persistence tags: persistent with a collection, runtime and shared, and their order independence. Trait tests check dispatch words, retired header words, and the refusal of two dispatch modes. Further tests cover s-expression basics: payload sigils, let bindings, emit and render-ui forms.

```mermaid
flowchart LR
A[parse_str] --> B[Program]
B --> C[orbitals]
B --> D[type aliases]
C --> E[entity and traits]
C --> F[pages]
```

## The tests, part two
Lines: 2751-3050

These tests check the rebindable entity binding, time-bound states, and type aliases: enums, mixed unions, arrays, parameters with kinds, and reserved type words such as SExpr and Map. They also check that a question mark after a type makes it nullable, that a bracket headed by an operator basename with a nested call is marked as a data list, and that derived fields parse. Emits blocks, including the config-reference event name, and the config_ref_knob shapes are tested. Page tests cover paths, protocol words with an address record, reference pages with an address override, and routes with no protocol. Entity browser tags and retired tags, and the listen input and retired external words, are covered.

## The tests, part three
Lines: 3051-3500

The page annotation tests check icon and label. Config tests check tier annotations, duplicate keys in call-site and declared config, nested equals inside call-site values, and the rule that a bracket is a data list. The expects tests are the largest group: all forms, bare and named identity, a missing name, event expectations per emitted event, duplicates, payload fields, refused scope or annotations, retired spellings and their replacement text, storage marks and access directives, collection names that are refused, page mounts, protocol pages, trait states and edges, and refusal of guards and time bounds. Each test names its edge cases so a reader can see which rule it guards.

## How the crate uses it
Lines: 3501-3567

The last test checks that expects is a block keyword. After the test module, behavior_value_object parses a raw run such as spec.traits.Name or spec.orbitals.Name into the wire object with behavior and trait or orbital keys, using TraitValueRef::parse and OrbitalValueRef::parse from core and returning an Option. The take_ methods earlier call it.

The rest of the crate calls parse_str, parse_app_header, parse and detect_language, which are the public entry points. The lowering stage reads the Program that parse_str returns. The submodules call the cursor helpers defined here, and the expression module calls duration_to_ms.
