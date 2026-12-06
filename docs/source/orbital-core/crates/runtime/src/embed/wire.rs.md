## What this file is for
Lines: 1-23

This file is the embedded kernel's wire: the JSON shapes every host, whether a C ABI, JNI or WASM host, receives across its boundary. The module comment says the field names are the hosts' contract and that golden fixtures under tests pin them. It is a parent module with child modules io_wire, io_convert and two test modules.

The imports are a long list of types from the credential admin, effects, resumable, row query, kernel and base modules. Most are named in the struct fields below. The file itself holds only data types, with serde derives, and a few conversions.

## Dispatch wire types
Lines: 25-108

RoutedLeg pairs an orbital with an EventRequest leg to post. SeedWire names the trait and event that began a dispatch, and renames trait_name to trait because trait is a keyword. DispatchWire is the answer to one dispatch: the orbital, an optional flight number, the seed, the local response, the server legs to post, the mode, an optional snapshot, the already delivered pairs, the awaiting traits, an optional stateful leg, the fold seeded traits, and a steps vector. The steps field is marked serde skip, so it never goes on the wire.

BatchStep is a plain Debug and Clone struct with no serde, used inside the kernel. StatefulLegWire and MountLegWire carry a leg together with the traits awaiting its answer. Every one of these types derives Serialize with the camelCase rename, and under the test and ts-export features also derives ts_rs::TS, which generates TypeScript declarations.

```mermaid
classDiagram
DispatchWire --> SeedWire : seed
DispatchWire --> RoutedLeg : server_legs
DispatchWire --> StatefulLegWire : stateful_leg
MountWire --> DispatchWire : seeds
MountWire --> MountLegWire : legs
```

## Mount, fold and frame types
Lines: 110-251

MountWire answers a mount batch: an announced dispatch, each seed's dispatch, legs per host topology, stateful legs, hops and an optional failure. MountFailure names the seed that stopped the batch. Left and Entered answer entering a page's traits with seeds to mount and traits that left.

AppliedWire describes a folded server response: the applied pairs of trait and new state, the merged response, host paints, legs the fold owes and an optional resync when a frame delta started past the version held. FoldProgressWire and FoldedNextWire are enums tagged with serde tag, an internally tagged representation where a status or outcome field names the variant. The expect attribute for clippy::large_enum_variant states a reason and records that the layout mirrors another type, which is stricter than allow because it warns if the lint stops firing.

FiredTick, FrameDispatch, FrameWire, AmbiguousTrait and SnapshotWire describe the tick clock frame, ambiguous trait names and the snapshot of states with the theme, canvas theme and motion. FrameDispatch uses serde flatten to merge a DispatchWire into its own object.

## Call, settle and convert types
Lines: 253-329

CallerWire names who a call service runs for. CallRoutesWire holds the success, failure, cancelled and on-message event routes, and CallSiteWire holds the orbital, trait, follow-on flag, an optional entity id and the routes. SubstrateFailureWire holds a message and a list of error values. These derive both Serialize and Deserialize because hosts send them back.

Settled is a generic enum over a success type T and an error type E, with variants Ok and Error. Two From impls convert between Settled and the standard Result in both directions, with a match in each. Generic impls with two type parameters let the conversion work for any pair. The file ends this part with a re-export of SecretText from the base crate.

## Child modules and how the crate uses it
Lines: 331-349

Under cfg test with the ts-export feature the file declares ts_export and serde_index. It always declares io_wire and io_convert and re-exports the wire types of io_wire, such as IoRequestWire, IoAnswerWire and PendingRequestWire, with pub use, which makes them part of this module's own public face. Two test modules, call_site_tests and tab_wire_tests, are compiled only for tests.

The embedded kernel and its server, defined in the parent embed module and elsewhere, build these values and serialize them for the hosts. The golden fixtures pin the field names.
