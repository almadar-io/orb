## What this file is for
Lines: 1-49
This file builds the "who embeds whom" graph over the traits of one orbital. A trait embeds another when a `@trait.X` token appears in its declared config defaults or, for inline traits, in the guards and effects of its state machine. The graph is built once from the raw list of TraitReference values, which may mix Inline and Reference entries, and is shared by two consumers. One is the inline phase's forwarder for `@config.<knob>`, and the other is the validator's reachability check for dangling config references. The comment says the point is one walk with one contract, so what the resolver folds is exactly what the validator judges reachable.

EmbedGraph is a struct with two private HashMaps. The referrers map goes from a child trait name to the names of the traits that reference it, in first-seen order. The declared map goes from a trait name to its IndexMap of ConfigField values. The struct is pub(crate), which is a visibility level that makes it usable anywhere inside this crate and nowhere outside it.

## Building the graph
Lines: 50-90
build takes a slice of TraitReference and returns Self. A match on each entry yields a name and a config map. An Inline trait uses its own name and a clone of its config, with unwrap_or_default for a missing one. A Reference with a name override uses that name and its call-site config. A Reference with no name has no identity before resolution, so the match arm uses continue to skip it. The pattern with `name: Some(name)` shows matching inside an enum variant's fields.

For each entry it gathers child tokens into a HashSet by calling collect_trait_tokens on each default value and, for inline traits, collect_state_machine_trait_tokens. Both helpers come from the base schema module. For each child that is not the trait itself, it pushes the trait's name into the child's referrer list using the entry API, where or_default creates an empty Vec when the key is new.

```mermaid
flowchart LR
A[TraitReference list] --> B[build]
B --> C[referrers]
B --> D[declared]
```

## Querying the graph
Lines: 91-138
direct_host returns the first recorded referrer of a trait, as an Option of a borrowed str. The lifetime of the returned reference is tied to the graph by elision. The comment says it feeds the host_trait field of OirTrait in the resolver, which is defined elsewhere.

embedder_chain returns the declared maps of the ancestors, innermost first, without the trait's own map. It follows the first referrer at each hop. The loop is bounded by the number of known traits and guarded by a visited set, so a cyclic graph still terminates. The let-else form leaves the loop when there is no referrer, and visited.insert returns false for a repeated name.

```mermaid
stateDiagram-v2
[*] --> Start : trait name
Start --> Hop : first referrer
Hop --> Hop : next referrer
Hop --> [*] : none or seen
```

## Tests and use
Lines: 139-299
The tests build fixtures with serde_json json! macros and deserialize them into TraitReference values. The timeline-shaped fixture models a Feed trait that embeds Stack8, then Stack5, then Typography4, whose override forwards the title. Tests check that the chain is innermost first and excludes the trait itself, that a trait embedded by two parents follows the first recorded one, that a cycle terminates, that a nameless reference contributes nothing, and that unknown names give an empty chain. Two more tests check direct_host.

Inside the crate, the inline phase's trait code and the config-type validation call build and then embedder_chain or direct_host. Those files are defined elsewhere.
