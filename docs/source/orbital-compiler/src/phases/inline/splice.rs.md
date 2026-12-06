## What this file is for
Lines: 1-35
This module implements lambda scope splicing for render-only trait references. A string such as @trait.X inside a fn lambda in a render tree, for example a renderItem prop, cannot stay a reference, because the referenced trait would render in its own context and the prop expressions would resolve outside the lambda's per item scope. When the referenced trait is structurally render-only, this pass copies its render template into the place of the reference string, and merges the wrapper's emits into the host trait.

The module comment lists the eligibility rules: at most one state, guard free self loops whose effects are all render-ui, exactly one render-ui, no listens and no ticks. Eligibility is structural, never by name. A stateful trait inside a lambda is a hard error. Outside lambda scope references are left alone.

The imports pull helpers from sibling modules, such as collect_sibling_trait_refs from the trait module (written r#trait because trait is a Rust keyword) and trait_ref_name from rewrite. The type alias SpliceEntry names an Option of a pair: a render template and the wrapper's emit declarations, or None when the trait is present but not eligible. A type alias gives a long type a short name without creating a new type.

## The driver function
Lines: 37-139
splice_lambda_trait_refs takes a mutable Orbital and a path string, and returns a Result holding the names or ids of removed wrappers, or an InlineError. It first builds side indexes in HashMap and IndexMap values: a templates map from trait name to SpliceEntry, id_to_name from embedded trait id to current name, and embed_ids_by_name. These support id first resolution, so a renamed sibling is still found when the token kept its old name.

Then it loops over the inline traits mutably. Arc::make_mut gives write access to a trait that may be shared, cloning it first if needed. For each host it keeps a visiting list seeded with the host's own name, so a self reference never splices itself, a scope list, and a merged list. The state machine is edited through an edit closure. Inside the closure a nested immediately called closure returns a Result so the question mark operator can be used and the outcome saved, then checked after the edit finishes. Transition effects and tick effects are then passed to splice_expr. Finally merge_wrapper_emits and remove_consumed_wrappers finish the job.

```mermaid
flowchart LR
A[build templates] --> B[splice_expr per effect]
B --> C[merge_wrapper_emits]
C --> D[remove_consumed_wrappers]
```

## Eligibility and config resolution
Lines: 141-218
render_only_template applies the structural test and returns the one render-ui pattern as an Option. Early returns of None handle listens, ticks and more than one state. For each transition a match on the StringOrArray enum decides whether it is a self loop. Guards and non render effects disqualify the trait, and so does a second render-ui effect. The question mark on an Option returns None from the function when the value is missing, for example when the effect array has no third item.

resolve_wrapper_config rewrites the wrapper's own @config knob forwards using the knob default, which already holds the call site prop. It uses a closure knob_field, recursion over Array and Object variants, and retain to drop object fields whose knob has no default.

## The recursive splice walker
Lines: 220-421
splice_expr is a recursive function with an allow for clippy's too many arguments warning. It walks an SExpression tree in place by match. A string that starts with @trait. is a candidate when in a lambda or when a let scope is active. The name is resolved by embed id first, then by the token itself. If a template exists, the code checks scope reading, guards against cycles with the visiting list, clones the template, pushes the name, recurses with in_lambda true and the wrapper's own embed map, pops the name, records emits and replaces the expression through the mutable reference. An ineligible trait gives InlineError::LambdaStatefulTrait inside a lambda. Unknown names are left for the binding validator.

For arrays, a form of three items starting with fn marks the body as lambda scope. A let form evaluates each binding value, then pushes bound names onto scope, and truncates the scope back afterward so names are not visible outside the let. Other arrays and objects are simply walked.

```mermaid
stateDiagram-v2
[*] --> Outside
Outside --> InLambda : fn form
Outside --> InLet : let form
InLet --> Outside : let ends
InLambda --> InLambda : nested splice
```

## Scope check, emit merge and wrapper removal
Lines: 423-584
template_reads_scope returns whether a template, including nested wrapper references, reads a binding in scope. It follows nested wrappers with a seen list to stop cycles, and uses any over items for arrays and objects.

merge_wrapper_emits takes the host's emits with Option::take, then for each incoming emit either pushes it or compares it to the existing one by serializing both to JSON values. A different definition under the same event name returns InlineError::EmitMergeConflict, after putting the emits back so the host is not left emptied. There is no silent union.

remove_consumed_wrappers loops until nothing more drops. Each pass scans guards, effects, tick effects and config defaults for remaining references, collects removable names into a HashSet, protects pages that would end up with zero traits, records removed ids, and then uses retain to delete the wrappers from pages and the orbital. Retain keeps only elements for which the closure returns true.

## Tests and how the crate uses the file
Lines: 586-1096
The tests build small traits and orbitals by hand with helper functions such as s, arr, obj, render_only_trait, emit and make_orbital. They check that emits do not disqualify a wrapper, that multiple states, listens, ticks, guards and other effects do, and that splicing works with merging of emits, nested wrappers, renamed embeds through trait_embed_ids, and name fallback. They also check that references outside a lambda stay, a conflict is rejected, a cycle terminates, and let bindings are visible only inside the let.

splice_lambda_trait_refs is the only crate visible item. The inline phase, defined elsewhere, calls it for each orbital after traits are inlined.
