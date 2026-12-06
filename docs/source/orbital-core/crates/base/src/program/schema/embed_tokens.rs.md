## What this file is for
Lines: 1-35

This file finds which traits a trait embeds, by looking for at-trait tokens in the trait's own body. The header says it is one walker shared by two checks: the button-reachability check in orbital-lolo and the EmbedGraph in orbital-compiler. Both read the statement that A embeds B from the same tokens, which avoids two copies drifting apart. It sits in the schema module of orbital-core, so both crates can depend on it.

collect_trait_tokens takes a reference to an SExpression and a mutable HashSet of names. It matches on the expression variant. For a string that starts with the at-trait prefix, strip_prefix returns the rest, find with an array of two characters looks for a dot or an opening bracket, and unwrap_or falls back to the whole length. A name longer than zero is inserted. For an array it recurses into each item, and for an object into each value. The wildcard arm ignores everything else.

```mermaid
flowchart LR
A[trait_embed_children] --> B[collect_state_machine_trait_tokens]
A --> C[collect_trait_tokens]
B --> C
C --> C
```

## State machine and children
Lines: 37-69

collect_state_machine_trait_tokens visits every transition's guard and effects and every tick's guard and effects. Optional fields are handled with as_ref and flatten on Option, which turn an optional list into an iterator over its items. The word flatten on an Option of a Vec gives zero or many items.

trait_embed_children builds a HashSet, adds tokens from config field defaults by chaining flat_map over the optional config map's values, adds the state machine tokens, and removes the trait's own name so a trait is never its own child. It returns the set.

How the crate uses it: the schema module re-exports all three functions. The lolo and compiler crates call trait_embed_children to learn the embedding edges, and the first version of this idea, collecting tokens from an S-expression, lives in this one place.
