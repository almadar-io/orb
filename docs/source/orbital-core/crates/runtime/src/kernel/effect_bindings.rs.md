## What this file is for
Lines: 1-8

This file resolves an effect's bindings against the step's context before it runs, or before it is reported. A binding is a token like at-payload or at-entity inside an effect's content, and the canonical resolver is BindingContext from the eval crate. This file is part of the kernel module and starts with use super::star.

resolve_effect_bindings takes an Effect by value and returns Result of Effect or EvalError. It matches on the effect enum and rebuilds the variant with its fields resolved. Client-facing effects such as render-ui and emit are resolved, and other effects pass through at the final arm, which returns the effect unchanged.

## Resolving each effect kind
Lines: 9-161

RenderUi first resolves its slot with resolve_render_slot, then resolves the content with resolve_value_checked and logs the before and after text through debug. Emit, Log and CallService resolve their payload, message or args with resolve_data_checked, where Cow values are turned into owned values by into_owned, since the resolver returns a Cow that borrows when nothing needed to change.

Navigate resolves the path and refuses a path that is not text with EvalError::InvalidArgument, using a match with an at-binding. It resolves params and options with map and transpose, which turns an Option of Result into a Result of Option, so the question mark can propagate errors. The browser operators, credential operators, Os, RandomBytes and AccessCheck each resolve their own argument fields. A call key is resolved with resolve_call_key.

```mermaid
flowchart LR
A[effect] --> B[resolve effect bindings]
B --> C[resolve render slot]
B --> D[resolve call key]
B --> E[resolved effect]
```

## Substrate and failure helpers
Lines: 163-255

resolved_custom_or_failed resolves a substrate operator's arguments the way the JS executor does before the host sees them. A typed mismatch becomes the effect's failure: the function pushes an EffectResult::failed into the vector and returns None. It uses a let-else to return the clone of any effect that is not Custom. resolved_or_failed does the same for the other kinds and takes a closure of type FnOnce for the site, called only on failure so building a site description costs nothing otherwise.

resolve_effect_result resolves an already-run effect for reporting, unless resolved_when_run says it was resolved when it ran. That list includes every emit and each kind that exec_leaf_effect passes through resolved_or_failed. Resolving them again would evaluate data as code, such as a quoted payload whose lists have operator heads.

## Failures, page facts, slots and keys
Lines: 257-329

os_failure and http_failure build a failed EffectResult whose return value carries an error and kind payload. page_fact_fields checks the fields of a browser/page-facts effect: a non-empty list of unique words from the closed set hostname, referrer, screenWidth and href, parsed with PageFactField::parse and errors returned as strings.

resolve_render_slot lets a render-ui slot be written as a binding like at-config.detailSlot, as the JS executor does, and one that names no slot is the effect's failure. resolve_call_key resolves a key and turns it into text with call_key_text, from orbital_core_base.

The effect executor and kernel step code in dispatch.rs call these functions, and the step_effects module defines the EffectSite type used in resolved_or_failed.
