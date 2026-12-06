## What this file is for
Lines: 1-32
This is the root of the terminal renderer crate in the Rust shell. Its doc comment says it is terminal UI rendering built on ratatui and crossterm. It declares the components module, which holds the generated pattern renderers, and defines the pieces every renderer shares: an error type, the PatternRenderer trait, a registry, and TuiApp, the host that draws a running circuit.

The attribute above the components module allows dead code, unused variables and unused imports, because the generated renderers differ in what they use. An attribute is a compiler directive attached to the item below it. The imports bring in ClientCore, host_ask_route and HostAskOutcome from the orbital_core client, its helpers, and Value, plus ratatui layout, style, text and widget types, a HashMap, io, thiserror and tracing.

TuiError is an enum deriving Debug and Error. The thiserror derive writes the Display and Error impls from the error attribute on each variant: Schema and Runtime carry a String, and Io wraps io::Error with a from attribute that generates a From conversion, so the question mark operator turns an io error into a TuiError.

```mermaid
classDiagram
TuiError <|-- Schema
TuiError <|-- Runtime
TuiError <|-- Io
```

## The renderer trait and the registry
Lines: 34-120
PatternRenderer is a trait with the bounds Send and Sync, which means any renderer can be shared across threads. It has two methods: pattern_name returns the pattern it handles, and render draws it into a Frame and Rect from props, an optional entity, and a RenderContext defined elsewhere in orbital_core helpers.

TuiChildTarget holds a mutable reference to a Frame and an area Rect. It has two lifetime parameters, one for the borrow and one for the frame's own buffer, and the doc says parents pass it type erased through render_one. PatternRegistry holds a HashMap from names to Box of dyn PatternRenderer, and a boxed fallback. A boxed trait object lets values of different types live in one map.

The new function builds the registry with UnsupportedPatternRenderer as the fallback and calls register_defaults. That calls register_terminal from the generated register module and then registers nine hand written renderers, which replace any generated ones with the same pattern name, since register uses insert on the map. The method coverage returns the sorted names, supports checks a key, and get_renderer returns the match or else the fallback, through unwrap_or_else so the fallback is only touched when needed. Default is implemented by calling new.

```mermaid
classDiagram
PatternRenderer <|-- PageHeaderRenderer
PatternRenderer <|-- UnsupportedPatternRenderer
PatternRegistry --> PatternRenderer : holds boxes
```

## The app and its request log
Lines: 122-246
RequestLog is a plain struct deriving Debug and Clone, holding the event name, a timestamp, a success flag, a duration and an optional error. An include style path attribute then loads the file hosts/terminal/src/lib.rs as the private module terminal_host, and re-exports run and run_with_renderers. The path attribute lets a module come from a file outside the normal folder layout.

TuiApp holds a ClientCore, a vector of RequestLog entries and a PatternRegistry. The constructor with_core builds a default registry, registers the caller's extra renderers, and mounts the first page. The accessors core, core_mut and registry return borrows. The mount method checks whether the core is online. If not, it sends the INIT event through handle_offline_event and sets an offline status message. Otherwise it runs mount_page_blocking through timed.

The private timed method takes an event name and a closure of type impl FnOnce taking a mutable ClientCore. It records the start time, clears the status message, runs the closure, refuses host asks, and then checks for an error status. A failed event is logged with the tracing error macro, and a RequestLog is pushed. The history is capped at 50 entries by removing the oldest.

The method refuse_host_asks drains pending_host_asks with std::mem::take, which swaps in an empty default and returns the old value. For each ask it logs an unavailable message. Without a completion it sets the status message. With one, it builds a HostAskOutcome::Refused, asks host_ask_route for the event and payload, and uses let else to skip when there is none. Then it begins a host completion and settles it through the client kernel, or sets an error message. The terminal host never performs a host action; it answers each one with a declared refusal.

```mermaid
sequenceDiagram
participant A as TuiApp
participant C as ClientCore
participant K as Kernel
A->>C: timed drive
C->>A: pending host asks
A->>C: begin host completion
C->>K: settle refused
```

## Events, keys and drawing
Lines: 248-332
The method send_event dispatches an event as the active trait. Offline, it records the event and an error message. Online, it calls drive_blocking through timed. The method settle_round drains the queued follow up events and drives each one as the trait that emitted it.

handle_key_event returns true to quit. Ctrl+C always quits. Otherwise it looks at the main slot contents with find_map, for a code-block pattern that takes keys, using the key_event function of the code_block renderer to turn the key into an event and payload; a hit is queued and the key is consumed. If none, handle_key gets the plain key code. It quits on q, switches the orbital for digit keys within range, and on Escape clears the form data and editing entity and sends CANCEL. switch_orbital sets the orbital, clears form data and mounts again.

The draw method splits the frame horizontally into a sidebar and a content area at 80 percent, then splits the content vertically into a main area and a one row status bar, and calls three render methods. A Layout is a ratatui value that divides a Rect by constraints.

```mermaid
flowchart LR
A[draw] --> B[render_sidebar]
A --> C[render_main_content]
A --> D[render_status_bar]
```

## Sidebar, main content and screenshots
Lines: 334-502
render_sidebar lists the orbitals with a marker, number and name, highlighting the current one in black on cyan. A footer line shows the current state and a green Connected or red Offline label, drawn on the second row from the bottom with inner_rect, a helper at the end of this section that clamps a sub rectangle using min and saturating_sub, which stops at zero rather than wrapping.

render_main_content takes the main slot contents and adds the circuit fault content. If there are none it draws a centered message. Otherwise it resolves row set markers in the trait content with resolve_row_set_markers and a closure that calls core.resolve_rows. It splits the area into equal rows, each at least three tall, and builds a child_render closure. That closure receives a raw pointer, casts it back to a TuiChildTarget inside an unsafe block, finds the renderer for the child's type, and renders into the target's frame and area. This is the other half of the type erased handoff that parents use through render_one. Unsafe code lets the program do things the compiler cannot check, here trusting that the pointer really points at a TuiChildTarget.

For each content and area, a RenderContext is built from borrows of the core: trait name, orbital name, state, entities, mutable form data, editing entity, mutable pending events, the child closure, the trait content, the source trait, and no canvas theme. The renderer draws with the painted props.

render_status_bar shows key hints, the status message in red or green, and the request count, failures and average duration from the history. render_to_text draws onto a ratatui TestBackend of the given size and reads the buffer cell by cell into a String, trimming trailing spaces. It is the terminal's screenshot, and it returns an anyhow Result.

```mermaid
stateDiagram-v2
[*] --> Slots
Slots --> Empty : no content
Slots --> Context : content found
Context --> Renderer : build RenderContext
Renderer --> [*]
Empty --> [*]
```

## The default renderers and the fallback
Lines: 504-893
The rest of the file holds hand written renderers as unit structs, each implementing PatternRenderer. PageHeaderRenderer draws a bold cyan title, an optional gray subtitle, and yellow bracketed action labels above a bottom border. EntityDetailRenderer looks up rows for an entity with entity_data and finds the one whose id matches, then lists the chosen fields with humanized names, or says the entity was not found. FormSectionRenderer shows each field with its current form value and a star for required fields. StatCardRenderer shows a gray title, a bold green value and an optional subtitle. MessageRenderer draws wrapped text, red for errors and green otherwise. LoadingStateRenderer, EmptyStateRenderer and ErrorStateRenderer draw centered text, the last in red. ButtonRenderer draws a bold label between dark gray brackets in a cyan border.

The last part is the declared answer for unknown patterns. RENDERER_ID is the constant rust-tui. UnsupportedPatternRenderer has the name star, and its function unsupported_pattern_message builds a message naming the pattern, the renderer id and the crate version from the env macro. A static OnceLock holding a Mutex of a HashSet remembers which patterns were already seen, so the warning with code ORB_PATTERN_UNSUPPORTED_BY_RENDERER is logged only the first time. A OnceLock is a cell that is filled once and shared safely across threads. The renderer draws the message in red, so an unsupported pattern is visible and never replaced by a made up drawing.

Other code uses this file in three ways: the generated register module fills the registry, the terminal host module re-exported here drives the app, and callers use with_core, send_event, handle_key_event, draw and render_to_text. Those callers are defined elsewhere.

```mermaid
flowchart LR
A[PatternRegistry] --> B[PageHeaderRenderer]
A --> C[ButtonRenderer]
A --> D[7 more renderers]
A --> E[UnsupportedPatternRenderer]
```
