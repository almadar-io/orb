## What this file is for
Lines: 1-208

This is a test module for the kernel's client dispatch path. It exercises RuntimeKernel in the Client environment, where a browser or native shell runs the program locally and posts the work only a server can do as a leg to the host. It also exercises the server side of the same contract, apply_server_response.

The imports use the parent module through use super::star, plus InMemoryEntityCache, ServerLegCollector, BusEventSource, EmittedEvent and ClientEffect from other crates and modules. The file defines no production code. It is a long list of schema builder functions, each returning an OrbitalSchema built from a serde_json json! literal and parsed by from_json_value, followed by tests that use them.

The helper client_kernel_with builds a kernel with environment Client and a ServerLegCollector installed as the effect delegate, which is an Arc cast to a trait object so the kernel can call it through the EffectDelegate trait. Struct update syntax with the double-dot default fills the rest of KernelConfig. server_kernel_with builds the plain Server twin.

```mermaid
flowchart LR
A[schema builders] --> B[client kernel with]
A --> C[server kernel with]
B --> D[dispatch with server leg]
D --> E[server legs]
```

## Legs, modes and optimistic snapshots
Lines: 209-426

The first tests pin the dispatch mode. A trait declared dispatch client never produces a server leg even if its schema carries a persist, which the schema comment calls deliberately malformed. A trait with no dispatch and a persist effect reports DispatchMode::PersistedAwaited and yields one leg whose event, target trait and traits list the test checks. Later tests show a cascade leg naming the event each trait fired on, and that a posted dispatch marks each non-local trait as awaiting, using an AwaitingTrait struct compared with assert_eq, which needs PartialEq and Debug on the type.

A small serde test shows a TraitFrom entry without an event still deserializes and serializes back to the same JSON. The optimistic test dispatches MOVE, takes the snapshot the dispatch returns, and uses snapshot_trait and restore_trait to roll the trait back to idle. The render test shows render-ui resolves binding tokens even in a Client kernel, using let-else with unreachable to destructure ClientEffect::RenderUi.

## Theme, pages and the i18n locale
Lines: 428-768

The theme test shows the at-currentTheme sigil resolves to the app-level theme key. The pages tests use pages_schema and rendered_items to show the at-pages binding resolves to root navigation entries: only labeled pages without route parameters appear, a duplicate path is dropped, and a second registered program adds entries after the first.

The i18n tests cover i18n/t and i18n/direction. enter_locale returns a guard value held in a local named with an underscore prefix, so the locale is restored when the guard drops: this is Rust's RAII idiom, where cleanup runs in Drop. The tests show the locale of the viewer, the first declared locale as a default, refusal of an undeclared locale, set_viewer_locale, effective_locale, and that a dispatch's own locale wins over the viewer's. A program with no locales accepts any.

```mermaid
stateDiagram-v2
[*] --> FirstDeclared
FirstDeclared --> ViewerSet : set viewer locale
ViewerSet --> DispatchOwn : enter locale
DispatchOwn --> ViewerSet : guard dropped
```

## Folding server responses into a client
Lines: 770-1052

A store-bound entity is persistent and bound to a store driver orbital. A client kernel keeps the rows the server sent for it, while a server kernel refuses with a message saying the entity is answered only on the resumable path. apply_server_response merges data rows, frame deltas created by FrameDelta::absolute, and trait states, and returns outcomes. A test with a browser-run listener shows the same event emitted twice in one reply is folded twice in order, so the listener's seen field reads ab.

The echo test passes a HashSet of already delivered pairs and shows an event already delivered locally does not fire the listener again, while an event not in the set does. The rollback test uses restore_trait after an optimistic dispatch. already_delivered_from builds the set from a ClientDispatch value, written out with every field of ProcessEventResult by hand, and includes the local emits and the seed.

## Concurrency, local seeds and ticks
Lines: 1054-1413

kernel_concurrent_dispatch_and_apply_no_deadlock wraps the kernel in an Arc and runs two std threads, 200 iterations each, one dispatching and one applying server responses. Moving clones of the Arc into each closure with the move keyword gives each thread shared ownership, and join checks neither panicked or deadlocked.

Next, a local seed whose cascade reaches a persistor posts the cascade's server work as a leg. The tick tests use dispatch_tick on a Ticker with ticks named beat, quiet, saver and never. A tick emit reaches its listener through the cascade, the emitter is not re-seeded by its own emit, an emitter with its own arm still runs it, a persist reached through a listener yields a tick-stamped leg, and a tick's own server effect is counted in discarded_server_effects rather than silently kept. A guard-blocked tick runs nothing, and unknown ticks or traits are errors.

## Leg row and refusal of mistyped data
Lines: 1415-1576

The clearing composer schema persists a draft and then clears it. The test shows the leg carries the pre-dispatch row in entity_by_trait, because the host replays SEND from the earlier state and the cleared row would fail the replayed guard.

The G-CROSS-335 tests show data is checked where the client folds it in. A server row whose count field is a string refuses the whole fold before any row is written, a mistyped trait frame is refused, and a row without an id becomes the runtime singleton. A UI event whose payload contradicts the declared event payload schema is refused, while a fitting payload runs. The KernelBridge seed entry point applies the same check, shown with the Result and is_err_and combinators.

## Held asks and client chains
Lines: 1577-1796

held_client_ask_schema has a client-only Picker that asks from its INIT and a server Asker. The tests show that when mounted in that order through mount_traits, the ask is held until Asker's own INIT and then leaves as its own leg, per EXEC-SEED-2 and EXEC-DIST-10. With a seed that itself delegates, the legs are the seed's replay first, then the held ask once. A server trait with no held delivery posts only its own replay.

client_chain_schema has a client Asker, a pure Mid and a Deep that persists. The helper leg_shapes maps legs into tuples of event, target and source. The tests assert the host runs the cascade from Mid, the first server trait the client-only emitter reached, and that a chain with no server work posts nothing.

```mermaid
flowchart LR
A[Asker client] -->|GO| B[Mid server]
B -->|NEXT| C[Deep server]
B --> D[one leg]
```

## Server client server chains and host reports
Lines: 1798-2034

client_server_client_server_schema models a launchpad CI board: Board asks Retry, which answers back, and Board then asks Github. The test shows the second server trait is posted as its own leg, so two legs in all, and a single hop posts one leg.

The loading board test shows EXEC-DIST-4: a host's report that a client trait is idle is ignored unless the response shows the host ran it, while a server-resident trait's state is applied. server_listen_schema uses _metadata.serverListens: an emit only a server-only orbital hears makes the step leave as a leg, and an emit nobody off the client hears posts nothing.

program_wide_schema, with a boot protocol page, supports browser_runs tests. A store driver trait and a boot-only trait are not browser run, while page-mounted traits are, in both dispatch modes.

## Program-wide emits and host paint
Lines: 2035-2124

program_wide_emits returns the boot trait emits a browser listens to, after stamp_emitted_sources fills the event sources. The test shows PING is returned while NOISE is not, because only a boot-only Relay listens to NOISE and no browser runs Relay. A route trait's emits are not program-wide.

The host-painted shelf tests show EXEC-STEP-5 with EXEC-RENDER-4: a slot the host painted through client_effects_by_trait is what an unfired step repaints, not the entering transition's render. repainted_main collects RenderUi effects for the main slot with filter_map and a match guard.

## Sessions, server fields and trust
Lines: 2126-2425

These tests cover EXEC-FIELD-1 and 2. A field declared update server, or an entity with a create_server access waiver, changes only in a program-session step. A viewer session's own write is denied, shown with ServerEffectCode::Denied, while a step the viewer asked for through an emit, run by a boot-only trait, succeeds. enter_session returns a guard, and bind_test_identity sets the user.

handover_schema shows an event is not a trust boundary: a session may send any event of a session-run trait, so the program step must check its input. checking_schema has Claimer fetch the Team and create an Invite only when the owner matches the user the step reads. The tests show a step reads its asker as the user and is not narrowed by read policy, that the anonymous viewer stays scoped, that the answer a step emits is heard in its own run, and that a host-answered read driven through drive_blocking and BlockingHost keeps the asker.

## Identity repaint and host writes
Lines: 2426-2555

EXEC-IDENTITY-4: a client renders before the server's first identity frame. mirror_identity records the identity and rerender_stale returns repaints only for renders that read the user, including a config knob that is an expression over the user. Mirroring the same identity again repaints nothing.

host_wrote_note builds an EventResponse with a ServerEffectResult for a persist update. A successful host write replaces the browser's copy of a held row, a failed one leaves it, and a write for an entity the browser holds none of adds nothing.

## Server seeds, program steps and the rest of the crate
Lines: 2557-2688

server_seed_chain_schema is the live timer of std-time-tracking, G-CROSS-655. When a server seed's listener needs the server, the leg replays the seed so a stateful host moves its own copy, and seed_carried_request prepares the host's dispatch. With no server work downstream, the dispatch gives a stateful_leg replay instead of legs.

The last tests cover EXEC-FIELD-1 and 3: a dispatch from the program session, with no viewer session, to a boot trait is a program step, while a viewer session's own dispatch of a boot trait, a signed-in program session, or a page trait is not.

These tests are compiled only under test and nothing in the crate calls them. They document the guarantees that client_leg.rs, cascade.rs and the dispatch code provide.
