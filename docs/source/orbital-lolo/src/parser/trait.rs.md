## What this file is for
Lines: 1-184

This file extends the .lolo Parser with everything inside a trait: the trait header, trait references, states, transitions, emits, listens, ticks and config blocks. Like the type parsing file, it does not declare the Parser struct. It pulls the parser's names in with use super star and adds methods in an impl Parser block, so the parser is split across files by topic while remaining one type.

parse_trait is the entry point. It reads the trait keyword and the name, then temporarily sets current_hoist_producer to that name with Option::replace, runs parse_trait_body, and restores the previous value. This save and restore pattern guarantees the field is reset on both success and failure, because the result is stored in a local before the restore. The comment explains why: an inline reference hoisted while parsing the body must be tagged with this trait so it mounts only on pages that declare it.

parse_trait_body first reads optional type parameters and an optional double colon annotation. If an equals sign follows, it hands off to parse_trait_reference. Otherwise it reads an optional arrow with an optional rebindable sigil and the linked entity name, an optional bracketed dispatch word, and then a body in brace form or indented form. The loop keeps mutable vectors for states, emits, listens, ticks and config, and dispatches on the next word with check_ident. In indented form it stops at the next top level keyword. Body level description and synonyms annotations are stored for the entity binding. Anything unexpected returns a ParseError::UnexpectedToken that names what was expected. The result is a Trait struct built with field init shorthand, with the span from scoped_span.

```mermaid
flowchart LR
A[parse_trait] --> B[parse_trait_body]
B --> C[parse_state]
B --> D[parse_emits_block]
B --> E[parse_trait_listens_block]
B --> F[parse_ticks_block]
B --> G[parse_config_block]
```

## Header words and type parameters
Lines: 186-290

parse_trait_header_words reads the bracket after a trait header. Each word is canonicalized through three lookups chained with or_else, which tries the next lookup only if the previous returned None. client, optimistic and server become a TraitDispatch enum value, at most one is allowed, and every other word is kept in a vector of RetiredWord so that lowering can reject it with a fix hint. This is a deliberate split: the parser records, and a later stage reports.

parse_trait_type_params reads an optional parenthesized list of name, colon and kind, with an optional default after an equals sign. It reuses type_param_name_error and VALID_TYPE_PARAM_KINDS from the type module through the path crate::parser::r#type. The r# prefix is a raw identifier, needed because type is a keyword. Commas are optional between pairs. The function returns an empty Vec when no parenthesis follows, which is cheaper than returning an Option.

## Trait references
Lines: 292-554

parse_trait_reference handles the form trait Name = Alias.traits.Upstream, with an optional entity override and dispatch word, followed by a brace body. It builds a Trait whose own states, emits and ticks are empty and whose reference field holds a TraitRefData with the dotted path and the parsed body. A trait here is either an inline definition or a reference, and the two are told apart by the reference field being Some.

parse_trait_ref_body reads the brace block shared by the declaration form and an inline at-sign form defined elsewhere. Its loop accepts events and fields rename maps, a config override block, a name override, a listens block and an emitsScope word, each in any order. It reports an UnclosedDelimiter error carrying the opening span when the file ends early. The old on EVENT effects override is rejected with a message that points to a coordinator trait. The function returns a TraitRefBody, a struct defined elsewhere.

## Config overrides
Lines: 556-661

parse_config_override_block reads a config block at a reference call site. Each entry is either plain wiring, key colon value, or a full declaration with a type, an equals sign, a default and annotations. The two are told apart by has_equals_before_entry_end, a lookahead defined later in the file, unless the value starts with a less-than sign, because a JSX style value has equals signs of its own. Plain wiring gets the placeholder type Primitive unknown. Both branches yield a ConfigField, and the value of the if expression is bound to a single variable, which is how Rust lets branches build the same type. Duplicate keys are rejected through reject_duplicate_config_key.

## States and transitions
Lines: 663-864

parse_state reads a state name, an optional for duration, and a body. Annotations in the body are checked: a single holds is stored, a repeated holds or an ensures in a state is an error. The loop stops at any block keyword and parses a transition whenever the next identifier looks like an event name, using is_event_name, defined elsewhere.

parse_transition reads an event, an arrow and a target, then an optional when guard. It wraps the guard parse in capture_expr_spans, which takes a closure and returns both the parsed value and the spans recorded during the call. Closures are anonymous functions that can borrow their environment, and here the closure receives the parser as an argument. Then it reads ensures lines and either a term level match or a series of effects, one s-expression per line. A match combined with when is an error, because a transition gets one dispatch mechanism.

parse_ensures_lines peeks ahead with peek_n without consuming and only advances when an ensures annotation really follows. check_ident_after_newlines does a similar look through newlines.

```mermaid
stateDiagram-v2
[*] --> Event : expect_ident
Event --> Target : arrow
Target --> Guard : when
Target --> Effects : no guard
Guard --> Effects : ensures lines
Effects --> [*] : no more parens
```

## Term level match
Lines: 866-1001

parse_term_match reads a match scrutinee, a brace, and arms. Each arm has a pattern from parse_match_pattern, defined in the type file, an arrow, and effect expressions. The effect loop mirrors the transition one. reject_match_effect_head, defined elsewhere, rejects a match used as an effect head.

parse_term_match_scrutinee reads a sigil token and uses let-else to require one. It strips an entity or payload prefix and splits the remainder with split_term_match_path into a field and an optional member, returning MatchScrutinee::Entity or MatchScrutinee::Payload. Config and user scrutinees get their own error codes explaining why they are not supported. split_term_match_path walks the path with a split iterator and rejects an empty segment or a third segment.

## Emits
Lines: 1003-1231

parse_emits_block reads the emits keyword, an optional colon, and a list of event declarations in brace or indented form. In brace form an unexpected token is reported right away, because breaking silently would leave the closing brace unread and cause a confusing error later.

parse_event_annotations loops over description, synonyms and tier sigils, each followed by a string, and returns a tuple of three options. The unreachable macro marks the match arm the code proves cannot happen. parse_emit_decl reads an event name, an optional arrow with internal or external, an optional field list, and the annotations. parse_event_field_list reads a brace list of fields. A three-dot prefix creates a spread field. A field type is either after a colon or after a double colon, which names a type to flatten later. A bang marks it required, a description sigil is optional, and a match type is allowed only as the whole type, checked with type_expr_contains_match, defined elsewhere.

## Listens
Lines: 1233-1600

parse_listens_block reads handlers until a line that does not start with an identifier or lifecycle token. parse_trait_listens_block calls it and then rejects any handler that targets another trait, since a trait's own listens deliver to itself.

parse_listen_handler is a long match on the token after the first identifier, and each arm builds a Listen struct. A lifecycle token is accepted only if it is the mount announcement. An opening brace means a local incoming event with a payload. An arrow followed by input or inbound declares an input event, and the inbound form reads a hook name, an answers event and an optional verifies clause with two strings. That clause uses a local closure named take that is declared mut because it advances the parser, and it builds the error text from its argument. A newline, closing brace or end of file means a payloadless local event. A dot means a routed listen of two or three parts, joined into one dotted string for the lowering step to split.

parse_routed_listen_tail reads what follows the arrow: a trigger, an optional dotted target, and then per, when and with lines in any order. A second per is an error, and an annotation sigil after a routed listen returns ParseError::SourcedListenAnnotation.

```mermaid
sequenceDiagram
Caller->>parse_listen_handler: first identifier
parse_listen_handler->>parse_event_field_list: brace found
parse_listen_handler->>parse_routed_listen_tail: dot or lifecycle
parse_routed_listen_tail-->>Caller: Listen
```

## Ticks
Lines: 1602-1800

parse_ticks_block reads named timers. Each is a name, then either at with an expression or every with an interval, then an optional in list of states, optional bracket tags, an optional guard, and effects. It stops when the identifier is a block keyword, using is_block_keyword. The result is a vector of Tick structs.

parse_tick_tags reads background or visible and returns two booleans, rejecting unknown tags with InvalidTickTag and both together with ConflictingTickTags. parse_tick_interval turns a string into TickInterval::Cron and an integer with an optional unit suffix into TickInterval::Millis. The helper duration_to_ms, defined elsewhere, converts the unit, and canon_unit canonicalizes the suffix.

## Config blocks
Lines: 1801-1856

parse_config_block reads a trait's own config declarations. Each field is a name, a colon and a type, which may not contain a match. A bang marks it required, an equals sign gives a default through parse_config_value, which returns the value and event references, and a trailing string is a legacy description that annotations may override. Each field is checked against earlier ones before it is pushed.

## Annotations
Lines: 1858-1913

parse_config_annotations collects label, description, synonyms and tier lines. It returns a tuple of four options, and it stops at the first token that is not one of those annotations. Its shape is the same as the event annotation loop, so the two are close cousins.

## Lookahead, duplicates and use
Lines: 1915-1960

has_equals_before_entry_end is pure lookahead. It calls fill_all, then scans the token slice from the current position and counts nesting depth for parentheses, brackets and braces, so an equals sign inside a value counts as the operator and not as a declaration. It uses saturating_sub so the depth never underflows. Guards on match arms, such as depth equals zero, let one match handle all the cases.

reject_duplicate_config_key is a free function that finds an earlier field with the same name and returns an error naming both positions. Without it, a later entry would silently shadow the earlier one. The rest of the parser calls these methods from the orbital and top level parsing code, which is defined in other files.
