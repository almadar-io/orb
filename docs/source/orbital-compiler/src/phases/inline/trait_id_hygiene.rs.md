## What this file is for
Lines: 1-9
This small module fixes a problem that appears when one atom is composed twice, in two orbitals or twice in one. The copies of its traits carry the source atom's ids, so one trait id ends up on several declarations. Every reader that works by id, such as listen sources, page references and embeds, would then confuse them.

The rule in the module comment is that the first declaration keeps the id. Each later one gets a new id from derive_id, built from the original id and the text orbital name dot trait name. References in its own orbital follow it by name, and the ledger gains a row for the derived id. The imports bring derive_id and LedgerEntry from the identity module of orbital_core_base, plus the schema types and a HashMap.

## Finding and renaming duplicates
Lines: 11-60
uniquify_instance_trait_ids is visible to the parent module only, through pub(super). It takes a mutable OrbitalSchema. The owners map records, for each id, the orbital and trait pair that first used it. The derived vector collects the old id, the fresh id and the trait name for later ledger work.

For each orbital it first gathers declared pairs of name and id by calling for_each_trait_ref_mut with a closure that pushes into a local vector. The closure borrows the vector mutably, so it is passed as a mutable reference to an FnMut. Then a match on owners.get decides the case. None means this is the first owner, so it is recorded. A match arm with a guard, Some(first) if the owner is the same, ignores a repeat of the same declaration. Any other owner means a clash, so derive_id makes a fresh id and the name is stored in a renamed map, once per name. When an orbital has renames, follow is called.

After the loop, a let else on the optional ledger returns early if there is none. Otherwise each derived row is cloned from the old entry and inserted under the new id, using struct update syntax with the dots operator to copy the remaining fields from the old row while resetting id, cur_name and renames.

```mermaid
stateDiagram-v2
[*] --> Declared
Declared --> FirstOwner : id unseen
Declared --> Skipped : same owner
Declared --> Derived : id owned elsewhere
Derived --> LedgerRow : ledger exists
```

## Following the renamed ids
Lines: 62-121
follow updates one orbital so that everything pointing at a renamed trait uses the derived id. It uses for_each_trait_ref_mut with a closure that matches the TraitReference enum. For an Inline trait, Arc::make_mut gives mutable access to a possibly shared definition, copying it only if needed. It then sets its own id, rewrites the trait_id of listens whose source is a ListenSource::Trait, and rewrites trait_embed_ids values. For a Reference variant it sets ref_id. The last arm ignores references with no name. Pages that are objects have parallel trait lists and trait_ref_ids, which are walked together with zip.

for_each_trait_ref_mut takes a closure through the bound impl FnMut. It visits the orbital's own traits and then the traits listed in inline pages or page objects. A page that is only a reference has none.

```mermaid
flowchart LR
A[uniquify ids] --> B[follow]
B --> C[for_each_trait_ref_mut]
C --> D[orbital traits]
C --> E[page traits]
```

## Tests and how the crate uses it
Lines: 123-195
The tests build a two orbital program from JSON with from_json_value. The same trait id appears in both orbitals, and a listener in the second orbital points at the copy. One test checks that the first keeps its id, the copy gets the deterministic derived id, the listener's source and embed ids follow, and an unshared id is untouched. A control test checks that a program with unique ids serializes to the same JSON before and after.

The function is called by the parent inline module, defined elsewhere, over the whole schema after atoms have been composed.
