## What this file is for
Lines: 1-31
This file is a hygiene pass that runs after the inliner expands atoms. An atom's event ids are minted once and copied unchanged into every instance the inliner expands. If one orbital uses the same atom several times, several traits then share the same event ids, which the module comment calls variable capture, the same problem hygienic macros solve by renaming. Any lookup from id to name over the whole document becomes ambiguous, and an instance that renames an event can have its settings overwritten by its unrenamed siblings.

The pass restores the rule that ids are unique in the document. Any event id declared by two or more different owning traits is re-derived for each owner with derive_id from the core base identity module. The result is deterministic and uses no randomness, so page copies of one instance get the same new id and repeated runs do not change anything. A document without shared ids passes through unchanged.

The imports bring in derive_id, IdKind, LedgerEntry and LedgerOwner, Arc, the schema types, and HashMap and HashSet.

## The entry point and the ledger
Lines: 33-92
uniquify_instance_event_ids is pub(super), visible to the inline module only. It collects derived_rows and retired_ids while calling uniquify_orbital on each orbital by mutable reference. If nothing was derived, or the schema has no ledger, it returns early; let else with a return in the else branch is the early exit form for failed patterns.

For each derived row it reads the old ledger entry, if any, for its baked_name and owner, falling back to the key and LedgerOwner::Workspace, and inserts a new LedgerEntry of kind IdKind::Event. Then it computes which retired ids are still declared in any orbital, since collisions are per orbital while the ledger is for the whole program, and removes only the ids no longer declared. The visiting closures take a mutable closure argument that itself receives closures; the bound impl FnMut says a parameter is any closure that may change captured state.

DerivedRow is a private struct holding old_id, new_id, the event key and the parent trait id.

```mermaid
flowchart LR
A[uniquify_instance_event_ids] --> B[uniquify_orbital]
B --> C[DerivedRow list]
C --> D[ledger entries]
B --> E[retired ids]
E --> D
```

## Walking traits
Lines: 94-154
owner_key returns the trait's name, as a string slice borrowed from the trait. The comment explains why the name and not the id: sibling copies pulled for two owners keep the source atom's id, so the id would merge two distinct declarations. declared_event_ids reports every id a trait declares, from its state machine events and its emits, through a closure passed as impl FnMut of a string slice. Option fields are iterated with iter().flatten().

for_each_inline_trait visits every inline trait of an orbital and of its inline pages, with a lifetime a that ties the closure's argument to the borrowed orbital. for_each_trait_ref_mut is the mutable twin, matching PageRef variants to pick the trait list. Having a shared and a mutable twin is the usual Rust answer to the rule that you cannot borrow data both ways at once.

## The three passes of uniquify_orbital
Lines: 156-301
Pass one is a census. A HashMap from id to a set of owner keys records who declares each id, and an id with more than one owner is colliding. If none collide, the function returns, which keeps unrelated schemas unchanged.

Pass two rewrites each trait. For every colliding id declared by the trait it computes derive_id of the old id and the trait name, saving the mapping in subs, an IndexMap that keeps insertion order. A key_of map records each event name for the ledger row. Then the old id is replaced in events, transitions, emits, listens event ids and triggers ids, and config refId values, using the edit method with a closure, and Arc::make_mut to clone shared data on write.

Pass three repairs references that still hold a retired id. It builds a map from event key to the first declared id, and re-resolves each listen and config knob by its event name, with the first declaration winning. A name that resolves nowhere becomes None.

```mermaid
stateDiagram-v2
[*] --> Census
Census --> Rewrite : collision found
Census --> [*] : no collision
Rewrite --> Reresolve : ids derived
Reresolve --> [*]
```

## Small helpers
Lines: 303-340
swap_id replaces an Option of String in place when its value is a key in subs. reresolve replaces a retired id with the id found by name, or clears it. reresolve_config applies that to config fields whose type is event, taking the name from a string default that does not start with an at sign, using a match with a guard.

## Tests
Lines: 342-560
The tests build a schema from JSON in which two traits share the id evt_shared and one renames its event. They show that a second orbital still declaring the id keeps its ledger row, that otherwise the shared row is dropped, that every position in an owner moves together and results are deterministic, that derived rows get the baked name from the old row and the owning trait as parent, that a cross-trait listen re-resolves by key to the first declaration, and that a document without shared ids stays byte for byte equal.

## How the rest of the crate uses it
Lines: 560-560
The inline module calls uniquify_instance_event_ids after expansion, and the two for_each helpers are pub(super) so sibling modules in inline can reuse them.
