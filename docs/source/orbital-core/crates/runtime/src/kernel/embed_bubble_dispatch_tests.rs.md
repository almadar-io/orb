## What this file is for
Lines: 1-60

This is a test module of the kernel in the runtime crate. It checks one behavior of RuntimeKernel dispatch: when an event is sent to a trait that is embedded inside another trait, the event bubbles up to the hosts that embed it, so listeners sourced from those hosts fire.

The file starts with use super::star, which pulls in everything the parent kernel module has in scope, plus from_json_value, InMemoryEntityCache and ListenSource. Importing the parent's names is the usual way a Rust test module reaches private items: a child module can see its parent's private items.

The first helper, notes_like_schema, builds an OrbitalSchema from a serde_json json! literal and unwraps the parse. It mirrors a real reproduction from gap 158: a button trait embedded by NoteCatalog, which declares that it emits CREATE_DRAFT, and a NotePersistor trait that listens to CREATE_DRAFT from the source NoteCatalog.

```mermaid
flowchart LR
A[InlineButtonRender3] -->|embedded by| B[NoteCatalog]
B -->|emits CREATE_DRAFT| C[NotePersistor]
```

## Fixtures and the kernel helper
Lines: 61-141

internal_emit_schema builds a second fixture. A Child trait has a transition on SEED whose effect is an emit of INTERNAL. A Host embeds the child, and two listener traits listen to INTERNAL, one sourced from Child and one sourced from Host. It is used to prove that an emit produced inside a transition does not bubble past the trait that produced it.

kernel_with takes a schema and returns a RuntimeKernel. It constructs the kernel with RuntimeEnvironment::Server, an InMemoryEntityCache wrapped in Arc and cast to a dyn EntitySource trait object, and a default KernelConfig, then calls register_schema. Arc is a shared reference-counted pointer, and the cast to a trait object lets the kernel accept any entity source through one interface.

## Bubbling and lifecycle tests
Lines: 143-227

dispatch_bubbles_embedded_emit_to_host_listener is the reproduction of the gap. Dispatching CREATE_DRAFT to the embedded button must produce an outcome for NotePersistor in the state created. The outcomes are a list of pairs of trait name and result, searched with iter and find, and expect gives a readable failure message.

The lifecycle test says a seed such as INIT, LOAD or MOUNT is a mount and not a UI event, so it runs on the trait it names and is not offered to the hosts that embed it. It loops over the three event names with a fresh kernel each time, and keeps controls showing the host's own INIT still runs and a UI event still bubbles.

dispatch_unembedded_trait_is_single_scope checks that a trait with no ancestors yields exactly one outcome. dispatch_does_not_bubble_internal_emit_effects checks that the emitting trait's own scope receives its emit, while the host listener does not fire. The assertions use closures passed to iter().any, a closure being an inline anonymous function that can capture local variables.

```mermaid
sequenceDiagram
participant T as Test
participant K as Kernel
participant C as Child
participant L as ListenerOnChild
T->>K: dispatch Child SEED
K->>C: run SEED
C->>L: emit INTERNAL
K->>T: outcomes without host
```

## Checking every declared listener
Lines: 229-290

embed_bubble_realizes_every_declared_host_transition_listener walks the schema itself. It collects inline trait definitions into a HashMap of name to Arc of TraitDefinition using filter_map with a match on TraitReference, builds an EmbedIndex from them, and for each listens entry whose source is a trait that emits that event, it dispatches the event from every embedded descendant and asserts the listener fires.

The let-else form with a pattern such as ListenSource::Trait is used to skip entries that do not match, using continue in the else branch. A counter named checked guards against a fixture that tests nothing. EmbedIndex is defined elsewhere in the kernel.

## Double delivery tests
Lines: 292-441

double_delivery_schema takes a route JSON value and a via_mid flag. A Child is embedded by a Host either directly or through a Mid trait, Host handles REQUEST from idle and from open, and Host's listens array is the route. The helper route builds that array, and deliveries counts the outcomes for one trait name.

The tests state the rule from gap RUNTIME-053: one physical event must run the host once, even when it arrives through the embed chain and through a same-name listen route. Controls show that no route gives one delivery, a route from an unembedded source still fires, a route to a differently named trigger counts as a second delivery, the dedup does not leak between dispatches, and a dispatch seeded on the host is unaffected.

## How the crate uses it
Lines: 441-441

This file is compiled only in test builds, as a child module of the kernel module, and nothing else in the crate imports it. It documents and guards the dispatch behavior implemented elsewhere in the kernel: embed-chain bubbling, lifecycle seeds staying local, internal emits not bubbling, and one delivery per physical event.
