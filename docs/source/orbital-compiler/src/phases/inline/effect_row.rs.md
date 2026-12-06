## Why effect rows are recomputed after inline
Lines: 1-18
This module re-derives each trait's effect row once inlining is done. The first lowering layer, L1, stamps a row from a trait's own source, but at that point a config slot such as the surface has no value because one file cannot see a call site's config. Inline then merges the call site's config into the atom's defaults, substitutes it into the effect bodies, and turns every trait reference into a full inline trait.

So the row has to be rebuilt from the substituted bodies. Otherwise a composed trait would show an empty row and a config-bound slot would stay unresolved, and a resource check would pass without checking anything. The module comment names this as worse than having no check.

## The recompute function
Lines: 19-50
The imports bring in EffectRowBuilder and EffectSite from the core base crate, Arc, and the Orbital and TraitReference types. recompute_effect_rows is pub(crate), meaning visible only inside this crate, and takes the orbital by mutable reference.

It loops over the traits. The let else form binds the Inline variant or runs the else block; here the block continues the loop, because a reference that survived inlining is reported by other phases and deriving a row from it would invent a surface. Arc::make_mut gives a mutable trait definition, cloning only if the pointer is shared.

A fresh EffectRowBuilder receives the effects of every transition tagged with EffectSite::Transition. If the trait has non-empty ticks, declare_ticks is called, and each tick's effects are added tagged EffectSite::Tick. Finally finish consumes the builder and its result replaces effect_row on the definition.

```mermaid
flowchart LR
A[Inline traits] --> B[EffectRowBuilder]
B --> C[Transition effects]
B --> D[Tick effects]
C --> E[finish]
D --> E
E --> F[effect_row]
```

## How the rest of the crate uses it
Lines: 50-50
The inline phase calls recompute_effect_rows once per orbital after inline_orbital. The builder is shared with the lowerer, as the module comment says, so both layers agree on what a row contains. The builder itself is defined in orbital_core_base.
