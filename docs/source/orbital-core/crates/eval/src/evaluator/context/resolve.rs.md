## What this file is for
Lines: 1-75
This file adds the methods that turn binding paths and binding strings into values, as a second impl block on BindingContext. It is a child of the context module and starts with use super::star. The methods here are the ones every effect and render pattern goes through when a string like at-payload.data.email has to become data.

resolve takes a path without the leading at sign and returns an Option of an owned Value. It answers now as an ISO instant by calling the system operators module. It splits the path at the first dot into a root and an optional rest, using find and slicing. Entity is special, since the entity is held field by field: it reads a path with get_path_owned, or the whole value with to_value. For other roots a match picks a reference to the Arc held in the context: payload, state, config, user, theme, pages, locale, event or callsite payload. Match arms with guards handle the computed roots: prevEvents, prevStates, fromState and toState answer only when no rest path is given, and pages answers None if it is null. A wildcard arm falls back to a local variable, then to the single-read linear local through read_linear. The question is whether the match arms have the same type, and they do: each yields a reference to a Value. The arms that return early use return inside the match.

With a rest path, the value is walked with get_path_owned, so virtual fields such as length work, and config uses a quote-aware walk.

## Borrowed lookup and token grammar
Lines: 77-188
resolve_borrowed is the same lookup that returns a reference, with no clone. It answers None for the roots that are computed rather than held, now and the dispatch logs and states, and for paths the borrowed walk cannot finish. The return type is Option of a reference tied to the context's lifetime. root_is_held checks whether the root of a token holds a non-null value.

call_expression turns a Value into an SExpression, and when a map memo is held it keeps the converted expression in the memo, so a callback inside it is the same allocation from one render to the next. It uses Arc and the memo's mutex through lock.

resolve_binding strips an at sign and calls resolve. binding_token_end is a hand-written scanner: given a string and an index, it returns the end of a binding token that starts there, or None for a lone at sign. It works on bytes. It reads a word root, then loops over optional bracket indexes and dot segments. The comment says the grammar mirrors a regular expression of the JavaScript runtime and was hand-rolled so the crate does not need a regex dependency.

```mermaid
flowchart LR
A[binding text] --> B[binding_token_end]
B --> C[resolve_binding]
C --> D[resolve]
D --> E[Value]
```

## Interpolation and resolve_value
Lines: 190-267
interpolate_embedded walks a string looking for tokens, copying the text between them, and replacing each with the resolved value's text. A token that starts with at-trait is copied verbatim, because the client renders those. An unresolved token is left as it was. It builds the output in a String with capacity.

resolve_value is the main entry. It returns a Cow, a clone-on-write type with Borrowed and Owned forms. Cow lets the function return a reference to the original subtree when nothing changed and an owned value only when something did, so a binding-free value is never cloned. The explicit lifetime v ties the borrowed result to the input value. resolve_value_checked reports the first fault of an embedded operator call. resolve_data does the same walk for effect data, with the data flag set, where an unset binding becomes null. Both pairs call resolve_value_guarded with a Walk. The Walk type is defined in context.rs.

## The recursive walk
Lines: 269-477
resolve_config_leaves_in_lambda_body handles a render-time lambda body, where only at-config leaves are resolved and the rest stays raw for the renderer. It matches on string, array and object and recurses, rebuilding the value with map and collect.

resolve_value_guarded is the core. For a string it first checks whether the whole string is one binding token. If it is, a stack of tokens being expanded stops cycles: a value that contains its own token is left as a literal. Runtime roots such as payload or entity are returned as values and never walked again, so data that happens to look like a binding stays data. Config and trait tokens are authored structure, so a resolved object or array is walked again with the token pushed on the stack, and a string that forwards to another pure binding is followed one more hop. A string with embedded tokens goes through interpolate_embedded and returns Borrowed when nothing changed.

For an object, it loops over the entries and lazily clones the map only when the first change appears, using get_or_insert_with on an Option. That is a common way to defer allocation. Unset config bindings are removed from objects and set to null in arrays. For an array, a head that names an operator makes it a call: fn is left as a render-time lambda, and a registered operator is evaluated against this same context through eval_expr. Errors are stored in the walk and the code falls through to resolve the elements.

is_unset_config_binding says whether a whole-string binding of config, callsite payload or event holds no value, and resolves_to_nothing follows forwarding knobs for at most eight hops.

The context's callers, the kernel and the renderer, are defined elsewhere. This file is where the doc says the one canonical value resolver lives.
