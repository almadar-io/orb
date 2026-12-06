## What this file is for
Lines: 1-72
This file holds the key and emit contract shared by every keyed call. The module comment defines a keyed call as an async one shot whose trailing options object carries a key and an emit block with success, failure, cancelled and onMessage slots, and says that cancel-call aborts one by key. The module sits in the effect folder and exposes most items only to its parent, using pub(super).

Three constants are fixed size arrays of string slices: KEYED_CALL_EMIT_KEYS, KEYED_CALL_OPERATORS with call-service, and ON_DEVICE_OPERATORS with the browser prompt and embed effects. Using arrays with a declared length makes the size part of the type.

The lookup functions return borrowed data. on_device_or_tab_key takes a head word and an argument slice with a lifetime a, picks the options position by operator kind with an if chain, and returns the key expression if the options are an object. trailing_options returns the last element when the call is longer than four elements and the last is an object with emit or key, which mirrors the resolver's split. substrate_key does the same for substrate operators. declared_key reads the key from an object.

## Programs with keyed calls
Lines: 74-179
program_has_keyed_call defines a nested function scan inside itself. scan is recursive over arrays and objects and returns true on a call with a declared key, an on device key, a tab key or a substrate key. The outer function then walks the effects of every inline trait, chaining transition effects with tick effects using flat_map and chain, and uses any to stop at the first match.

is_call_key_typed lowers an expression and infers its type, strips an Optional wrapper with a match that moves the box out, and answers true for CallKey or a list of CallKey. CallKeyFacts is a struct with Default derived: the paths of typed cancel calls and the number of calls keyed by a CallKey typed key. collect_call_key_facts is recursive and records both kinds of fact into a mutable reference.

```mermaid
flowchart LR
A[program_has_keyed_call] --> B[trailing_options]
A --> C[on_device_or_tab_key]
A --> D[substrate_key]
E[collect_call_key_facts] --> F[CallKeyFacts]
```

## Cancel and key checks
Lines: 181-254
check_cancel_call_arg reports a cancel-call when the program has no keyed call at all, unless the argument is typed CallKey, in which case the type says the key was made on purpose and the composing program supplies it. It returns early unless the head is cancel-call and the context carries a schema, and then adds a CancelCallNoKeyedCall error with a suggestion.

check_key_expression_type checks that a key which is a typed expression and not a literal evaluates to a string. It skips literal keys and null, which another lint owns, resolves the expression and compares the inferred type with the string type through oir_type_satisfies. A mismatch gives OperatorArgTypeMismatch with the type kind in the message.

## Literal kinds and use
Lines: 256-278
literal_kind returns an Option of a static string slice naming the kind of a literal value, or None for dynamic values such as bindings, computed forms and null. A string that starts with an at sign, a question mark or a dollar sign is dynamic. An array is a literal only if its first element is not a string, because a leading string makes it a call. The match is exhaustive over every SExpression variant.

The parent effect module uses the constants and checks from this file. program_has_keyed_call and CallKeyFacts are used by the final validation that checks cancel keys across a finished program.
