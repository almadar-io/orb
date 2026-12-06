## What this file is for
Lines: 1-27

This test module covers config_forward.rs: the config defaults of a trait, wrapper forwards, and the cache the kernel keeps of the built table. It uses use super::star, so it sees config_defaults_value, bind_user_forwards and the kernel types.

trait_with_config builds a TraitDefinition from a json! literal. It maps a slice of key and default pairs into a serde_json Map with an iterator and collect, since the kernel reads only config defaults and an empty state machine suffices. traits turns a Vec of definitions into a HashMap keyed by name, again with map and collect.

## Forward resolution
Lines: 29-85

The first test shows a peer Button1 whose label default is a forward to buttonLabel gets the host ExportMenu's value, exposed under both names. The second shows a host override flows through. The third shows that when no host declares the knob, the forward is left as the literal token for the binding validator to flag, so nothing is fabricated. The fourth shows a self-referential forward terminates, which exercises the visited set.

```mermaid
flowchart LR
A[Button1 label] -->|forward| B[buttonLabel]
B --> C[ExportMenu default]
```

## The cached config table
Lines: 87-166

kernel_with builds a Server kernel and registers each definition with register_trait, taking an Arc. shared_map extracts the shared map from an object value with a match that panics on other variants. Shared::ptr_eq checks two values share the same allocation, which proves a table is built once and reused, not rebuilt on every read.

Other tests show registering another trait rebuilds a forward it answers, that an at-user forward binds each viewer over the cached table without changing the cache, that a listener guard reads the same built table as a step, and that listener_config for an unknown trait yields Null, matched with matches! on a Result.

## How the crate uses it
Lines: 166-166

These tests are compiled only for testing and document the contract that trait_config_defaults and listener_config keep one cached table per registered trait.
