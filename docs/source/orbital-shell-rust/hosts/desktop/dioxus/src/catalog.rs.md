## What this file is for
Lines: 1-16
This file is the native behavior catalog, a Dioxus application shown in one winit window. The doc comment says it has a sidebar of every behavior and a content pane that mounts the selected behavior's program through shell::mount_core and paints it with the existing root App. Event chips pulled from the schema drive the state machine, so it doubles as a native parity harness.

The inner attribute cfg with all and not compiles the whole file only when the native feature is on and the target is not wasm32. The imports bring in the Dioxus prelude, OnceLock from std, and the crate's app and shell modules. OnceLock is a cell that can be written once, used below for lazily built global tables.

## Finding the installed std
Lines: 18-75
The public module std_registry discovers the installed almadar-std package. std_package reads the current directory, uses the user store directory or the current directory as fallback with unwrap_or_else, calls discover, and finds the package whose prefix is almadar-std. The question mark operator on an Option returns None early, which keeps the function short.

std_registry_rows walks the registry folder without recursion by keeping an explicit stack of directories. let else skips entries that cannot be read, directories are pushed on the stack, and files with the wrong extension are skipped. Each match yields a pair of the canonical import name std/behaviors/stem and the real path. read_orb delegates to crate::shell::orb_resolve, so resolving a program is done by orb and not by this file.

```mermaid
flowchart LR
A[std_package] --> B[std_registry_rows]
B --> C[read_orb]
C --> D[shell orb_resolve]
```

## Rows, tiers and themes
Lines: 77-163
CatalogRow holds a name, a level, a topic and a file path. TIER_ORDER lists atom, molecule, organism and template. tier_label maps a level to a plural label with a match, and tier_rank gives its position with position and unwrap_or, so an unknown level sorts last.

theme_names returns a static reference to a Vec of strings, built once in a OnceLock. It reads the injected CSS text from a thread local and scans for data-theme selectors by repeated find and slicing, accepting only names made of lowercase letters, digits and hyphens, collected in a BTreeSet so they are unique and sorted. cycle_theme moves an index with rem_euclid, which is a modulo that stays positive, stores the chosen theme in a thread local cell, pokes a re-render and bumps a revision signal. A Signal is Dioxus reactive state. std_missing caches whether the package is missing.

## Building the catalog rows
Lines: 165-250
catalog_rows builds the list once. It returns an empty Vec when std is not installed. Otherwise it maps each registry row with filter_map, where the question mark inside the closure drops rows that fail. The folder path under the registry root gives the tier, from the last directory name, and a topic, from the rest joined with slashes. The rows are sorted with sort_by, comparing the tier rank, then the topic, then the name, chained with then.

extract_events parses a schema JSON into a serde_json Value and walks it recursively with an inner function, collecting every string under a key named event. The result is sorted and made unique with dedup. The function is tolerant of different schema shapes because it only needs names.

## Swapping behaviors
Lines: 252-278
SIDEBAR_STYLE and MAIN_STYLE are const strings of CSS. request_swap performs the first phase of a swap in two phases: it sets the event list, marks the behavior selected, clears errors, unmounts the current circuit through shell::unmount and stores the new schema in a pending signal. The comment explains why: mounting a different behavior directly into the long lived native tree corrupted the layout node graph, so the document is first emptied and the new circuit mounted on the next effect.

## The CatalogApp component
Lines: 280-372
CatalogApp is marked with the component attribute and returns an Element. It makes several signals with use_signal. A use_effect closure runs after the render commits: it reads the pending schema, mounts it with shell::mount_core, reports any error, clears pending and pokes a re-render. That is the second phase of the swap.

When the environment variable ORBITAL_CATALOG_AUTOSWAP is set, a use_future loop cycles over every behavior with a 400 millisecond Delay between swaps, to reproduce crashes in the real event loop. The rest of the function filters the rows by the search text and the tier, then groups them by tier and topic by comparing against the last group with last_mut.

```mermaid
sequenceDiagram
participant U as user click
participant R as request_swap
participant E as use_effect
U->>R: pick behavior
R->>R: unmount and set pending
E->>E: mount_core pending
```

## The view
Lines: 373-527
The rsx macro builds the interface: a sidebar with a filter input, tier chips, a count or a warning that std is not installed, group headers and one clickable row per behavior. Clicking a row reads the program through read_orb and calls request_swap. The main pane has a header with the selected name and state, a theme cycler with two buttons, an error line, and one button per event that calls shell::drive_event. The content area holds a hidden span reading rev, which subscribes the subtree to updates, and the root App component.

Inside the macro, braces open Rust blocks so that values can be computed before a nested rsx. Closures use move so each captures its own copy of the name or path.

```mermaid
flowchart LR
A[CatalogApp] --> B[sidebar rows]
A --> C[event chips]
A --> D[theme cycler]
A --> E[App]
```

## How the rest of the crate uses it
Lines: 527-527
The crate's native entry points mount CatalogApp as the window root. A separate swap stress binary shares std_registry. The component relies on shell for mounting, unmounting and driving events, and on app for the root App, the CSS and THEME cells and poke_rerender.
