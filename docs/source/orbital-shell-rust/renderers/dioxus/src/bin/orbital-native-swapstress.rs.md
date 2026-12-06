## What this file is for
Lines: 1-36
This binary is a headless stress test for a crash seen in the Blitz document library, a slab invalid key panic, which occurs when behaviors are swapped inside one long lived VirtualDom. It uses no window and no GPU. It builds the same DioxusDocument and head sink that the wasm shell uses, then repeatedly mounts each baked behavior and lets the document flush its changes. An exit code of zero means every swap was clean, and a panic is the failure signal.

The top level main either does nothing on wasm32 or calls desktop::main. Putting the real code in a private module desktop with a cfg attribute keeps all the desktop only imports out of the wasm build.

```mermaid
flowchart LR
A[Std registry] --> B[mount_core]
B --> C[poke_rerender]
C --> D[settle]
D --> E[Click path]
```

## The head sink
Lines: 37-72
HeadOp records a head element: a name, a list of attribute pairs and optional contents. StressHeadSink holds a shared queue of these in Rc of RefCell of VecDeque. Rc is a single threaded shared pointer and RefCell checks borrows at runtime, which suits code that stays on one thread.

StressHeadSink implements the dioxus_document Document trait. Its eval method delegates to the NoOpDocument, and create_head_element converts borrowed strings into owned ones and pushes them on the queue. The catalog app emits style elements for its CSS, and this sink collects them so they can be forwarded to the Blitz document later.

## Setting up the loop
Lines: 73-180
main reads the optional filter and rounds flags. It finds the installed standard package with std_registry::std_package and exits if absent. It lists the registry rows, strips the std/behaviors prefix with strip_prefix inside filter_map, applies the filter with then_some, and sorts by name. The question mark inside the closure returns None for rows without the prefix, which shows how the operator works in functions returning Option.

CSS_TEXT is set to the real stylesheets unless the no-css flag is present, so the root app emits head operations on every render. A VirtualDom is built from CatalogApp and given the sink through provide_context inside in_scope at the root scope. A DioxusDocument is created with a viewport of 1400 by 900 and initial_build is called.

Two closures follow. click_at sends a mouse down and mouse up pair through handle_ui_event. settle polls the document up to four times, drains the queued head operations into the document, and calls resolve. Closures capture what they need from the environment, here the head operation queue.

## Direct swaps
Lines: 181-222
For each round and each behavior, the code reads the program with read_orb, calls shell::mount_core, then poke_rerender and settle, and counts the mount. Failures are printed and skipped with continue. Every fifty swaps it prints progress. Unless the no-interact flag is given, it clicks four fixed points inside the content area before swapping away. The comment explains why: primitives spawn async focus tasks on click, and a task that fires after the next swap removed its node is the suspected cause of the slab crash.

## The click path
Lines: 223-246
The second phase drives swaps from inside handle_ui_event, as a real user does by clicking the sidebar. It scans the sidebar column from top to bottom in steps of twelve pixels, sending a click and settling each time, so each hit row mounts its behavior while the virtual dom is re-entered mid event. The totals are printed, and finishing without a panic is the pass.

No other file calls this one. It relies on catalog, std_registry, shell and app from the crate, which are defined elsewhere.
