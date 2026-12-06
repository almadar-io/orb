## What this file is for
Lines: 1-77

This file holds ClientCore, the shared client circuit. Its header says it owns the non-render state machine that the desktop app, the game app and any future client all need: the entity cache, the index of UI slots and per-trait content, form state, and the pipeline from process_response through execute_client_effect to parse_pattern. Backends keep only window and renderer glue and delegate every circuit operation here, so there is one event circuit and one trait index.

The imports show its neighbours in the runtime crate: ClientKernel and its Begun types from client_kernel, SlotContent and helpers from helpers, BridgeError from http, and EventResponse. The std-gated prelude import keeps the file buildable without the standard library.

extract_entity_id reads an id from a payload by trying row.id, then id, then data.id. It uses a small closure and or_else chaining on Option, which tries each fallback only if the earlier one gave None.

PendingHostAsk, MountFault and a few constants for test ids follow. The pub use line re-exports a function and a type from the base crate under new names, so there is one implementation of the host-ask return route.

## The ClientCore struct
Lines: 78-183

ClientCore is a struct with many fields, and each field is a piece of client state. schema is the resolved program. server_bridge is an optional Arc of dyn ServerBridge, the legacy path. client_kernel is an optional Arc of ClientKernel, the preferred path. Option here means a core runs in one of two modes, and Arc lets the kernel be shared across threads.

The slot state is ui_slots, a HashMap from slot name to a Vec of SlotContent, with trait_content holding each trait's main render so a reference like @trait.X can be resolved. Other public fields hold form data, entities, a status message, mount and circuit faults, queued events, pending host asks, the current page and its route params. Private fields such as embedded, page_history and awaiting keep internals hidden, which is how Rust enforces encapsulation at the module level.

PendingPageMount is an enum of a Batch or a Single begun dispatch, with methods that match on self to forward awaiting, has_legs and settle. AwaitingEntry is a small private struct that remembers when a skeleton wait started.

```mermaid
classDiagram
ClientCore --> ClientKernel : client_kernel
ClientCore --> ServerBridge : server_bridge
ClientCore --> SlotContent : ui_slots
ClientCore --> PendingPageMount : page mount
```

## Construction, lazy pages and rows
Lines: 185-333

ClientCore::new picks the start page with default_page, finds the first trait as the active one, and computes the embedded traits. It fills every field explicitly, and the struct literal syntax requires all fields.

load_lazy_route finds lazy pages that are not yet loaded, ranks them with the route matcher against the path, reads the best one from the lazy source and registers it with the kernel. It uses let-else to leave early and a closure named failed to build a status message. On success it extends the schema with the new orbitals.

resolve_rows matches on a tuple of the two Options, preferring the kernel and then the bridge, and returns an error when neither exists. with_client_kernel builds a core with no bridge, copies the awaiting motion and sets the route locale. is_online asks whichever transport exists.

## Mounting pages
Lines: 335-587

Helpers return the active orbital's name and traits and find the orbital that owns a trait. init_all_traits_blocking turns trait names into INIT seeds and mounts them. begin_mount clears the last fault, and fail_mount removes what the failing traits painted, using retain with an is_none_or test, and records a MountFault. circuit_fault_content and mount_fault_content build an error-state SlotContent from a ValueMap, as the web paints it.

mount_seeds_blocking either drives INIT for the active trait, runs a route mount through the client kernel and processes each local answer before the settled one, or falls back to driving each seed. page_mount_seeds, page_mount_traits, page_mount_payload and page_mount_route answer what a page mount runs. begin_mount_page and finish_mount_page split a mount in two, so a host can run the local part now and settle server legs on a worker thread. The ok_or_else call turns a missing kernel into an error value.

```mermaid
stateDiagram-v2
[*] --> Begun : begin_mount_page
Begun --> Settled : finish_mount_page ok
Begun --> Faulted : finish_mount_page error
Settled --> [*]
Faulted --> [*]
```

## Driving events and frames
Lines: 589-847

dispatch_control and begin_control send a control's event as the trait whose content rendered it. begin_host_completion returns a host ask answer to its authored trait. slot_contents gives main only the current page's writers. settle drains pending_events for at most a number of rounds, using std::mem::take to swap the queue out so it can be iterated while the loop pushes to a fresh one. The round cap stops a runaway emit cycle.

drive_blocking is the main entry point. With a client kernel it dispatches and processes the response. Without one it uses the bridge and logs with tracing, and offline it calls handle_offline_event. Ticks have a blocking and a split form. report_presence marks every trait on screen, and drive_ticks_blocking converts elapsed time to milliseconds with u64::try_from and runs the kernel frame. begin_frame and finish_frame are the split version. drain_host_feed folds items from the live stream by matching on the FeedItem enum, either a host dispatch or a peer emit.

```mermaid
sequenceDiagram
Host->>ClientCore: drive_blocking
ClientCore->>ClientKernel: dispatch
ClientKernel-->>ClientCore: EventResponse
ClientCore->>ClientCore: process_response
```

## Active trait, orbital and page contents
Lines: 849-900

set_active_trait switches the orbital, remembers the trait, shows its page and clears slots. set_orbital switches orbital by index and resets the page and params. page_main_contents filters the main slot with a match on a tuple, so a writer outside the page's traits is dropped. page_traits builds the current page's trait names as a set, and the rest of it continues in the second part of this file.

## Pages and navigation
Lines: 901-1014

show_page_of finds the first page holding a trait. navigate_to is the router. It loads a lazy page, then finds the most specific route in the current orbital and then any other with find_map, falls back to a not-found page, merges explicit params over the route's, and returns early if the same page with the same params is already open. It pushes a PageVisit with std::mem::take so the old params move into the history without cloning. enter_page applies the change and sets page_entered, so the host mounts the page. navigate_back pops a PageVisit. set_route_locale and locale tie the viewer locale to the route. handle_offline_event is a minimal fallback with no server.

## Theme and awaiting skeletons
Lines: 1016-1181

The theme methods forward to the kernel, each wrapped in Option so a core without a kernel answers None. set_await_renders keeps only predictions for slots that are not portals. begin_awaiting raises the predictions for a dispatch whose server legs are in flight. The question mark on an Option at the start returns None when the theme shows no skeletons. It filters rows with nested closures, pushes an AwaitingEntry with a fresh token and returns the token, and end_awaiting retains all other entries.

visible_awaiting returns impl Iterator with a borrowed lifetime, which hides the concrete iterator type. It uses move in the filter closure so the closure owns the time values. skeleton_content builds a skeleton pattern from JSON. awaiting_main_contents, trait_content_with_awaiting and awaiting_slot_contents select which skeletons are shown, and has_awaiting tells the host to keep repainting.

## process_response and effects
Lines: 1183-1432

write_main replaces a trait's earlier main render in place, appends a first one, or removes it on a null render. A match over the tuple of the new component and its index covers all four cases.

process_response is the heart. On failure it sets an error status. Otherwise it caches entities, pairs each client effect with the trait that produced it, and indexes every render-ui under its source trait so @trait references resolve. It advances the displayed state only if the active trait is in the answer, tracks the edited entity for EDIT and VIEW, clears the non-main slots about to be repainted, records repaint failures, and then walks the effects with a match. RenderUi is handled inline and other effects go to execute_client_effect. It queues emitted events only when no client kernel exists, since the kernel already delivered them. A failed effect during INIT becomes a mount fault.

execute_client_effect matches on the ClientEffect enum: RenderUi, Navigate, NavigateBack and HostAsk. A match must cover every variant, so a new variant is a compile error until it is handled here.

```mermaid
flowchart LR
A[process_response] --> B[write_main]
A --> C[parse_pattern]
A --> D[execute_client_effect]
D --> E[navigate_to]
```

## Helpers, tests and how the crate uses this file
Lines: 1434-1562

is_embedded and parse_pattern turn a render-ui value into a SlotContent, with a bare trait reference becoming a trait-frame. The free functions after the impl are pages_of and route_pages_of, which return impl Iterator over inline pages, default_page, initial_page, the PageVisit struct, fill_route which substitutes :param segments, init_seeds, and embedded_traits which builds an EmbedIndex from the inline traits and keeps those that have ancestors.

The last line declares mod tests, whose body is in the client_core/tests.rs file. The desktop and game backends and the verifier use ClientCore as described in the header. Their code is defined elsewhere.
