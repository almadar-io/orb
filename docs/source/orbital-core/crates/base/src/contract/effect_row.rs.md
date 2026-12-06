## What this file is for
Lines: 1-70
This file defines the effect row, the effect surface of a trait as a type. The header explains the problem. A trait's type was always an entity to state machine mapping, and its effects hid inside transitions, so composing a trait with uses was all or nothing: a consumer inherited every render and every tick with no gate able to see it. The effect row is inferred, never authored, and stamped on the trait beside its entity contract. It answers what composing the trait brings along.

The header also says why this lives in orbital-core. The lolo crate (L1) and the compiler crate (L2) are siblings, and a check both need belongs in the crate they share. Effect names stay owned by is_known_effect_name, so this file only adds where an effect's resource sits in its arguments. L1 knows one file and leaves a binding like config surface unresolved. L2 knows the whole program after inlining and re-resolves those entries.

The imports are serde's derive traits, SExpression from the schema module and is_known_effect_name. The cfg line pulls in the std prelude when the std feature is off. EffectSite is an enum with Transition and Tick, deriving Default through a default attribute on Transition. Its two helper functions, is_true and default_true, exist for serde attributes. A tick render repaints every frame while a transition render happens once, which is why the site matters.

```mermaid
classDiagram
EffectRow --> EffectUse : effects
EffectUse --> EffectSite : site
EffectRowBuilder --> EffectRow : finish
```

## EffectUse and EffectRow
Lines: 71-153
EffectUse is a struct with the effect kind, an optional resource, a resolved flag and a site. Its serde attributes keep the JSON small: the resource is skipped when None, resolved is skipped when true and defaults to true, and the site is skipped when it is a transition. The struct derives PartialOrd and Ord, which compare field by field in order, so a list of them can be sorted. resolved_resource is the one correct way to read a resource for comparison: it returns Option<&str> and gives None while the resource is still an unresolved binding. as_deref turns Option of String into Option of a string slice without copying.

EffectRow wraps a Vec of EffectUse and uses serde transparent, which makes it serialize as the plain list. normalize sorts and removes duplicates in place, so the emitted file is the same on every run. has_ticks looks for the ticks kind. tick_rendered_slots returns impl Iterator with a lifetime tied to self, built from filter_map over the effects. For each one, then and flatten combine a bool test with an Option to yield only resolved render slots at the tick site.

## EffectRowBuilder and the resource table
Lines: 154-280
EffectRowBuilder accumulates a row, and the comment says both inference sites use it so the rules exist once. add_effects is generic over a lifetime and an iterator type I with the bound IntoIterator of references to SExpression, so it accepts a slice, a Vec or any iterator. declare_ticks pushes a ticks marker even for a tick whose body has no effects. finish takes self by value, returns None when no effects exist, and otherwise normalizes and returns Some row. Taking self by value means the builder cannot be reused after it finishes.

TICKS_KIND is the constant for the marker. resource_arg_index is a match from an effect name to the position of its resource, for example render-ui at zero and persist at one, because persist has its operation first. The comment says to keep it in sync with parse_effect, defined elsewhere.

CALL_SITE_BINDING_PREFIX is the text config dot. Only such bindings are unresolved, because other bindings such as entity score are stable identities. effect_resource uses let else to return early when there is no resource or it is not a plain string. For call-service it joins the service and method with a dot. It returns a tuple of the resource and whether it is resolved.

```mermaid
flowchart LR
A[effect resource] --> B[resource arg index]
A --> C[call site prefix]
D[builder] --> E[add effects]
D --> F[finish]
```

## The walker and tests
Lines: 281-493
collect_effect_uses is an inherent method added to SExpression, which is defined in another module. This works because an impl block may be placed anywhere in the same crate. The walk is iterative, with a Vec used as a stack of node references, and a comment explains that deeply nested render trees would overflow the thread stack if it recursed. A while let pops nodes. For an array whose first item is a string, it handles persist batches specially, through batch_ops_arg and batch_entities from the persist_batch file, pushing one use per entity or one without a resource. For any other known effect name it records the kind, resource and resolved flag. Then all children are pushed on the stack. Objects push their values. The result is a superset of what a run will do, which the comment says is the honest direction.

The tests build S-expressions from JSON strings. They check literal slots are resolved, config bound slots are unresolved and kept verbatim, non-config bindings stay resolved, persist addresses its entity and not its operation, persist batches give one use per distinct entity, opaque batches have no resource, call-service gives service dot method, cancel-call has no resource, nested effects are found, tick renders are told apart from transition renders, unresolved tick slots are not yielded, and guards are not collected.

The rest of the crate uses this file through the lolo lowerer and the compiler's post-inline pass, which both build rows with the builder, as the comments say. The code that stamps the row on TraitDefinition and the tick contention check are defined elsewhere.

```mermaid
stateDiagram-v2
[*] --> Pending
Pending --> Pending : push children
Pending --> Recorded : known effect
Recorded --> Pending : continue
Pending --> [*] : stack empty
```
