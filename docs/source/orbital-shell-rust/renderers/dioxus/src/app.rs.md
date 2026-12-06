## What this file is for
Lines: 1-108
This file holds the root Dioxus component, App, and the glue between the Orbital circuit and the screen. The doc comment says the component reads the circuit, a ClientCore, and the pattern registry from a thread local cell called APP, paints the current ui_slots, and sends user events back through an EventSink, a Callback that drives ClientCore and bumps a version signal so Dioxus re-renders. It is the same closed circuit as the other shells with a different paint layer.

The first functions are behind cfg attributes that compile them only with the native-http feature on non wasm targets. spawn_server_leg is generic over a result type T with Send and static bounds. It runs a job on a new thread, which cannot be done in the same thread because the job may block on the network, and sends the result through a futures oneshot channel. A spawn call on the Dioxus runtime awaits the receiver and runs the finish closure on the UI side. Closures are passed as impl FnOnce, since each runs once. bump increments a Signal of u32 with wrapping_add, so overflow wraps instead of panicking.

remote_mount begins a page mount against a server. It borrows the APP cell mutably inside a closure, uses the question mark operator on Options to leave early when there is no state or kernel, opens the feed and begins the mount. A refusal is logged and stored as a status message. After that it optionally starts an awaiting state, bumps the version, and either finishes at once when no server legs are owed, or spawns the legs on a thread and finishes in the callback.

```mermaid
flowchart LR
A[remote_mount] --> B[begin_mount_page]
B --> C[spawn_server_leg]
C --> D[finish_mount_page]
D --> E[bump version]
```

## Remote controls, follow ups and frames
Lines: 110-271
remote_control has the same shape for a control event: begin_control, optional awaiting state, then either settle at once or send the legs to a worker thread, and finish. The worker closure returns the begun value together with the result, moving ownership of begun through the thread boundary and back.

remote_followups drains work that finishing may leave behind. It uses REMOTE_PUMPING, a Cell of bool in a thread local, with replace to test and set a re-entrancy guard, so a nested call returns at once. It loops at most eight times, takes the pending events with std::mem::take, and calls remote_mount for a needed page mount and remote_control for each pending event. Resetting the guard at the end lets later calls pump again.

remote_frame is the per frame driver for a server mounted app. It drains the host feed, which delivers live push events, keeps repainting while something awaits, begins a frame and settles it either at once or on a worker thread. On mobile it first handles identity events.

## Shared state and thread locals
Lines: 273-376
AppState holds the circuit, the registry that paints slots, and a flag telling whether server legs go over HTTP. A std::thread_local block declares APP, a RefCell of an Option of AppState, a VERSION cell for the root component's signal so code outside a render can invalidate it, an optional frame callback, CSS_TEXT for stylesheet texts, THEME for the host chosen theme, and the re-entrancy cell. A RefCell checks borrowing at run time, so two overlapping mutable borrows would panic, which is why each use is short.

poke_rerender reads the stored signal and sets it to the next value. drive_remote_frame calls the stored callback when the app is remote and returns whether it did, so the host's frame hook knows to skip its own tick path.

painted_slot_contents asks the circuit for a slot's contents, adds awaiting content when main is empty or an awaiting slot has none, and replaces each row set marker in the props with the rows the kernel's resolver returns now. The struct update syntax dots dots content copies the other fields. painted_trait_content does the same for composed trait content, collecting into a ValueMap.

```mermaid
flowchart LR
A[APP cell] --> B[ClientCore]
B --> C[painted_slot_contents]
C --> D[resolve_row_set_markers]
```

## Answering host asks and signing in
Lines: 378-591
HostAskFailure is a crate visible struct with a kind and an error text. answer_host_ask settles one ask the kernel made of the host. It logs failures, stops if the ask has no completion route, turns the answer into a HostAskOutcome with a match, asks core's host_ask_route for the event and payload, and runs the return as an ordinary dispatch with begin_host_completion. If the app is remote and legs are owed, it spawns them. Otherwise it settles synchronously.

desktop_identity_ask answers sign in and sign out on the desktop host. A let else guards the site and the kernel. Sign out forgets the stored token and clears the bearer. Sign in needs method google, reads the method through a chain of Option combinators, and runs the browser hand off on a worker thread, then stores the bearer, keeps the refresh token in the keychain and starts keep_fresh. desktop_restore_sign_in signs a remembered viewer back in at launch.

On mobile, the platform side answers sign in. A thread local holds the one waiting ask. mobile_identity_ask refuses a second ask while one waits and asks the platform to start. mobile_identity_events drains events and matches an enum of token, signed in, failed and signed out to update the bearer and answer the waiting ask.

```mermaid
sequenceDiagram
participant K as Kernel
participant A as answer_host_ask
participant H as host action
K->>A: pending host ask
A->>H: sign in or audio
H-->>A: ok or failure
A->>K: completion event
```

## Choosing the theme and starting the App component
Lines: 593-727
effective_theme picks the theme key and mode: a host chosen key first, then the circuit's resolved theme, then a wireframe light default. When the schema has no theme, the key is wireframe followed by the mode.

App is marked with the component attribute and returns Element. It makes a version signal with use_signal and reads the native viewport width through try_use_context when compiled for native. Several effects are compiled in only with certain features. The first mounts a remote app and restores the sign in. The component stores its signal in VERSION so outside code can poke it, registers the frame callback, and reads the version value, which subscribes the component to changes. Another use_effect takes the pending host asks and answers each one: audio asks go to the audio module, sign in asks go to the desktop or mobile functions, and anything else is refused as unavailable.

The routed callback dispatches a control event as the trait named by the source, or the active trait. For a remote app it calls remote_control. Otherwise it dispatches, settles for eight rounds and bumps the version. The navigate callback moves the circuit to a path and mounts the page.

## Theme toggle, sinks and the page tree
Lines: 728-900
toggle_theme flips between light and dark through the kernel's set_theme_mode, and updates the host theme key to the matching variant. The sink table is stored with use_hook as an Rc of RefCell of HashMap from source trait to EventSink. source_sink returns one sink per source trait, created once with or_insert_with, because the comment says a callback made on every render would live as long as the root scope.

The render step borrows APP, and if no schema is mounted it returns a message. Otherwise it builds the list of slot names from the circuit, adds sidebar and main, sorts by slot_paint_rank with sort_by_cached_key, which computes each key once, removes duplicates and partitions them into layout slots and overlay slots. It resolves the theme and reduced motion, sets the locale and messages, and builds a DioxusView holding borrowed data.

The rsx macro then writes the page. It injects each stylesheet with document::Style, sets a root style, and writes the root div with theme, state and reduced motion attributes. Mouse and key down handlers tell the audio module about a user gesture. Layout slots go in a flex row, and overlay slots follow. The main slot also paints circuit and mount faults. keyed_slot_entries gives each entry its own key, so a different trait's entry mounts fresh while the same trait's repaint reconciles. paint_slot_content renders a bare trait reference as a node and anything else through the registry. in_layout_row says whether a slot sits in the sidebar and main row.

```mermaid
flowchart LR
A[App] --> B[slot names]
B --> C[layout slots]
B --> D[overlay slots]
C --> E[paint_slot_content]
D --> E
```

## Slot order, wrapper classes and the substrate probe
Lines: 901-951
slot_paint_rank returns a tuple of two small numbers and the name, so tuples sort by group first, then by position within the group, then by name. A match on the pair of role and name gives the web's order: sidebar and main first, then dock, modal, drawer, overlay, center, toast, hud top, hud bottom and floating, with other slots after by role. Tuples implement Ord field by field, which makes this sort easy.

slot_wrapper_class builds the classes the web's slot renderer gives each slot, chosen by core's slot_role: sidebar and main get layout classes, hud and floating slots get fixed positions, and other slots get only the base classes. probe_shared_substrate calls nothing at run time. Its comment says that if it type checks, the shared circuit links into this crate without the egui renderer.

## Tests for keyed slots
Lines: 953-1031
The test module defines a small component Probe that counts how many times its hook ran, through a thread local Cell. slot_app renders one slot entry whose source trait comes from another thread local. created_after builds a VirtualDom, renders it, changes the source, marks the root dirty and renders again, then reads the count. The first test says a slot entry from another trait mounts fresh, giving two creations. The control says the same trait repainting keeps its subtree, giving one. A third test pins the wrapper classes of main, sidebar, hud, floating and a portal slot.

## Slot order test and how the crate uses the file
Lines: 1034-1068
The last test sorts a list of slot names with slot_paint_rank and checks that they come out in the web's order instead of alphabetical order, and that only sidebar, main and content count as layout slots. Other files use this one heavily: the native module sets CSS_TEXT and calls drive_remote_frame, the catalog calls poke_rerender and App, the shell module fills the APP cell, and the offscreen module renders App.
