## What this file is for
Lines: 1-107
This file turns an effect written as an S-expression, a nested array whose first element names the operator, into the Effect enum. It is a child of effect_types and starts with use super::star, which brings in Effect, FetchEmit, Value and the rest. Parsing is lenient by design: most helpers return Option, where None means malformed, and the question mark operator on Option lets a helper bail out at the first missing piece.

parse_effect is the entry point. It returns Result of Option of Effect, with a LanguageDataError as the error. A let-else takes the array and then its first element as a string, returning Ok(None) when either is missing. It then asks OsOp::from_name whether the head names an os operation, and if so calls parse_os. Otherwise it calls parse_non_os. The double wrapper separates two failures: Ok(None) means a malformed effect, while Err means the installed operator table could not answer.

parse_non_os first checks for a tab operation, then matches on the operator name and sends each to its own parse function. One arm uses a match guard that binds the name as admin and tests it against CredentialAdminOp::from_name. The final wildcard arm builds a Custom effect: it converts the arguments to Values, splits off a trailing emit options object with parse_emit_config, lifts out its key, and puts any other option fields back as the last argument. A comment says notify is sugar removed during lowering, so a stale one lands in Custom and never crashes.

is_known_effect_name asks the language registry for the operator and checks has_side_effects or a host, or falls back to is_substrate_operator. It uses is_some_and on an Option, which runs a closure only when a value is present.

```mermaid
flowchart LR
A[parse_effect] --> B[parse_os]
A --> C[parse_non_os]
C --> D[parse_tab]
C --> E[Named parsers]
C --> F[Custom]
```

## Options helpers
Lines: 109-227
parse_emit and parse_set read the first one or two arguments and return None when too few are given. parse_set uses as_shared_str and clones the Shared value, which is a cheap clone of a reference-counted string.

strip_trailing_emit_options is public. It looks at the last argument and, if it is an object holding an emit or where key, returns the slice without it. The match uses a guard on Some(obj). It returns a sub-slice, a borrow of the input with the same lifetime, and no allocation. The comment explains the bug it prevents: a trailing options object being read as positional data.

parse_emit_config reads an emit object from an options Value into a FetchEmit. A chain of and_then calls descends through Options, a local closure named route reads one string route by key, and then_some turns a bool into an Option. It returns Some only if an event is declared. The same function serves fetch, persist and the other keyed effects, so there is one reader of one shape.

parse_persist first handles the batch form, then reads the operation with PersistOperation::from_str and an entity type. It strips trailing options and matches on the operation to decide how many positional arguments mean an id and data: delete takes an id only, update with four arguments takes both, and anything else takes data. A where object at the end becomes the guard.

```mermaid
sequenceDiagram
participant P as parse_persist
participant S as strip_trailing
participant E as parse_emit_config
P->>S: args
S->>P: positional slice
P->>E: last argument
E->>P: FetchEmit option
```

## Fetch, call-service and browser effects
Lines: 229-420
parse_fetch reads an entity type, then an optional config object. It builds an eleven-element tuple of options with destructuring let, and a local closure named option reads a key and drops null values. deliver and total match on a string and fall back to a default. Two branches repeat a tuple of defaults, which is verbose but explicit. Finally it builds Effect::Fetch.

parse_call_service needs a service and a method, then an optional argument and an options object. The key is read only when the fourth argument is an SExpression::Object, matched with a pattern. parse_page_facts shows the arity check idiom: the range 1..=2 with the contains method tests the argument count. keyed_options returns a tuple of key and emit from a trailing options argument, and the prompt, embed and tab parsers share it. parse_prompt takes text and a schema, parse_embed takes texts, and parse_tab takes a TabOp and a request.

## Os, credential and remaining effects
Lines: 422-599
parse_os calls split_envelope to tell the keyed options object from the operation's own options object, then accepts_arity to check the count. Both can fail with a LanguageDataError, and the question mark operator forwards that error. The result is Ok(Some(Effect::Os)) with the positional arguments mapped into Values.

parse_random_bytes, parse_credential, parse_credential_admin, parse_credential_connect and parse_access_check share the same arity-check style. parse_credential uses a bool to choose between the status and forget variants. parse_credential_admin asks the op whether it takes a request, converts that bool to a usize with usize::from, and builds the allowed argument range from it. parse_cancel_call accepts a string or an array and uses matches with then_some.

parse_render_ui needs a slot and content. parse_navigate takes a path, optional params and an optional third options object. It uses if let on a Value::Object pattern and into_inner to unwrap the object. parse_spawn, parse_despawn and parse_log finish the file; parse_log maps a level string through a nested match, returning None for an unknown level.

The rest of the crate uses this file through the re-exports in mod.rs: parse_effect, is_known_effect_name and strip_trailing_emit_options. The comments say the compiler's resolve phase calls is_known_effect_name, and that the compiler's validator has its own matching rule for emit objects. That code is defined elsewhere.
